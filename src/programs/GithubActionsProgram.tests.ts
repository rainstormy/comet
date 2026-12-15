import { bold, gray as grey, red } from "ansis"
import { beforeEach, describe, expect, it } from "vitest"
import { fakeCrudeCommit, fakeCrudeCommits } from "#commits/CrudeCommit.fakes.ts"
import { mockGithubPullRequestCrudeCommits } from "#commits/github/GetGithubPullRequestCrudeCommits.fakes.ts"
import type { JsonConfigurationDto } from "#configurations/json/dtos/JsonConfigurationDto.ts"
import { githubActionsProgram } from "#programs/GithubActionsProgram.ts"
import { ruleLink } from "#rules/reports/RuleLink.ts"
import { fakeCommitSha } from "#types/CommitSha.fakes.ts"
import {
	EXIT_CODE_GENERAL_ERROR,
	EXIT_CODE_INVALID_CONFIGURATION,
	EXIT_CODE_RULE_VIOLATION,
	EXIT_CODE_SUCCESS,
	type ExitCode,
} from "#types/ExitCode.ts"
import type { JsonValue } from "#types/JsonValue.ts"
import { mockFile, mockJsonFile, mockNonexistingFile } from "#utilities/files/Files.fakes.ts"
import {
	mockNonexistingGithubResourceDto,
	mockSabotagedGithubResourceDto,
} from "#utilities/github/api/FetchGithubResourceDto.fakes.ts"
import type { GithubUrlString } from "#utilities/github/api/GithubUrlString.ts"
import { mockGithubEnv } from "#utilities/github/env/GithubEnv.fakes.ts"
import type { GithubPullRequestEventDto } from "#utilities/github/event/dtos/GithubPullRequestEventDto.ts"
import {
	mockEmptyGithubEventDto,
	mockGithubPullRequestEventDto,
} from "#utilities/github/event/FetchGithubEventDto.fakes.ts"
import {
	printGithubActionsError,
	printGithubActionsWarning,
	printMessage,
} from "#utilities/logging/Logger.ts"

beforeEach(() => {
	mockGithubEnv()
})

describe("when the event payload is not a pull request", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockEmptyGithubEventDto()
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
		expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
	})

	it("prints an error message that describes the expected event payload", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			"The 'rainstormy/comet' action expects the workflow trigger to be a 'pull_request' event.",
		)
	})
})

describe("when the event payload is missing in the file system", () => {
	const eventPath = "/github/workflow/event.json"
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ eventPath })
		mockNonexistingFile(eventPath)
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
		expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
	})

	it("prints the error message raised by the file system", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			`Failed to read '${eventPath}': File not found`,
		)
	})
})

describe("when the event payload contains malformed JSON", () => {
	const eventPath = "/github/workflow/event.json"
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ eventPath })
		mockFile(eventPath, "{ not json")
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
		expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
	})

	it("prints an error message that describes the parsing failure", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			expect.stringContaining(`Failed to parse '${eventPath}' as JSON`),
		)
	})
})

describe("when the 'github-token' input parameter is missing", () => {
	const eventPath = "/github/workflow/event.json"
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ eventPath, __secretToken__: "" })
		mockJsonFile<GithubPullRequestEventDto>(eventPath, { pull_request: { number: 1 } })
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
	})

	it("prints an error message that describes the expected input parameter", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			"The 'rainstormy/comet' action expects the 'github-token' input parameter to be set",
		)
	})
})

describe("when the pull request does not exist", () => {
	let resourceUrl: `${GithubUrlString}/${string}`
	let exitCode: ExitCode

	beforeEach(async () => {
		resourceUrl = mockGithubPullRequestEventDto()
		mockNonexistingGithubResourceDto(resourceUrl, {
			documentationUrl: "https://docs.github.com/rest/pulls/pulls#list-commits-on-a-pull-request",
		})
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
		expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
	})

	it("prints the error message returned by the GitHub REST API", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			`Failed to fetch '${resourceUrl}?per_page=100': 404 Not Found`,
		)
	})
})

describe("when a network error occurs while fetching data from the GitHub REST API", () => {
	let resourceUrl: `${GithubUrlString}/${string}`
	let exitCode: ExitCode

	beforeEach(async () => {
		resourceUrl = mockGithubPullRequestEventDto()
		mockSabotagedGithubResourceDto(resourceUrl)
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
		expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
	})

	it("prints an error message that describes the network error and the URL", () => {
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			`Failed to fetch '${resourceUrl}?per_page=100': fetch failed`,
		)
	})
})

describe("when there are no commits", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises no concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([fakeCrudeCommit({ message: "Release the robot butler" })])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 4 commits that raise no concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({ message: "Establish the repository" }),
			fakeCrudeCommit({ message: "Enable the coffee machine integration tests" }),
			fakeCrudeCommit({ message: "Drop the legacy spaghetti tower module" }),
			fakeCrudeCommit({ message: "Help fix the annoying bug" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "98634c15dcab46ae1f23ca87a8d66467093415b3",
				message: "fix!",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`98634c1`} fix!
        ${red`┬`}
        ${red`╰─ Change the first letter to uppercase.`}
        ${red`   ${ruleLink("useCapitalisedSubjects", "plain")}`}

${grey`98634c1`} fix!
        ${red`─┬─`}
         ${red`╰─ Use at least two words in the subject.`}
         ${red`   ${ruleLink("noSingleWordSubjects", "plain")}`}

${grey`98634c1`} fix!
           ${red`┬`}
           ${red`╰─ Remove trailing punctuation.`}
           ${red`   ${ruleLink("noUnexpectedPunctuation", "plain")}`}

Found 3 concerns in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 2 commits that raise concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "61a95da418709622ebb04c6bc08977c96ea915b5",
				message: "Document the tea set\n\nA  small note",
			}),
			fakeCrudeCommit({
				sha: "d677c3124551246b6e8b65c7708538e93d3f2a19",
				message:
					"Review the tea set\n\nThis body line is intentionally longer than the default seventy-two character wrapping limit",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`61a95da`} Document the tea set
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} A  small note
    ${grey`· `} ${red`┬─`}
    ${grey`· `} ${red`╰─ Delete excessive whitespace.`}
    ${grey`· `} ${red`   ${ruleLink("noExcessiveWhitespace", "plain")}`}
    ${grey`╰──`}

${grey`d677c31`} Review the tea set
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} This body line is intentionally longer than the default seventy-two character wrapping limit
    ${grey`· `}                                                                        ${red`──────────┬─────────`}
    ${grey`· `}                               ${red`Wrap message body lines at 72 characters or less. ─╯`}
    ${grey`· `}                               ${red`${ruleLink("useLineWrapping", "plain")}`}
    ${grey`╰──`}

Found 2 concerns in 2 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 3 commits that raise concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "335aee65f7a82c2f85771f45d9cfec47efab1547",
				message: "polish the tea set",
			}),
			fakeCrudeCommit({
				sha: "6f8dafa2608a817129c2ff899c5122eb69ba45cb",
				message: "Document the tea set\n\nA  small note",
			}),
			fakeCrudeCommit({
				sha: "b58de17b4d44256ffaa44a1068d743288fc6beda",
				message: "Sign the pantry inventory",
				signatures: [],
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`335aee6`} polish the tea set
        ${red`┬`}
        ${red`╰─ Change the first letter to uppercase.`}
        ${red`   ${ruleLink("useCapitalisedSubjects", "plain")}`}

${grey`6f8dafa`} Document the tea set
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} A  small note
    ${grey`· `} ${red`┬─`}
    ${grey`· `} ${red`╰─ Delete excessive whitespace.`}
    ${grey`· `} ${red`   ${ruleLink("noExcessiveWhitespace", "plain")}`}
    ${grey`╰──`}

${grey`b58de17`} Sign the pantry inventory
      ${red`╭──────────────────────────`}
      ${red`╰─ Sign this commit cryptographically with your signing key.`}
      ${red`   ${ruleLink("useSignedCommits", "plain")}`}

Found 3 concerns in 3 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 6 commits where 4 of them raise concerns in the default configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "b676d3809038f6c2dc2e5b3feb98877f773dfd4c",
				message: "fixup! polish the tea set!",
			}),
			fakeCrudeCommit({ message: "Refactor the teapot module" }),
			fakeCrudeCommit({
				sha: "3cfe8b3d1909b1ce937fbf9dc7fc443f675c7ee2",
				message: "Document the tea set\n\nA  small note",
			}),
			fakeCrudeCommit({
				sha: "41a0e1d9c151ac41962836e4f02b2b47d39ffd61",
				message:
					"Review the tea set\nWell well well would you look at this.\n\nThis body line is _also_ a bit longer than the default seventy-two character wrapping limit\nWe'll have to fix that, don't we?",
				signatures: [],
			}),
			fakeCrudeCommit({
				sha: "7f811b212b8e79d85a3cab7acb276942c565fb4a",
				message: "Merge the old tea ledger",
				parents: [fakeCommitSha(), fakeCommitSha()],
			}),
			fakeCrudeCommit({ message: "Sign the pantry inventory" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`b676d38`} fixup! polish the tea set!
        ${red`──┬───`}
          ${red`╰─ Rebase interactively to combine this commit with its target commit.`}
          ${red`   ${ruleLink("noSquashMarkers", "plain")}`}

${grey`b676d38`} fixup! polish the tea set!
               ${red`┬`}
               ${red`╰─ Change the first letter to uppercase.`}
               ${red`   ${ruleLink("useCapitalisedSubjects", "plain")}`}

${grey`b676d38`} fixup! polish the tea set!
                                 ${red`┬`}
   ${red`Remove trailing punctuation. ─╯`}
   ${red`${ruleLink("noUnexpectedPunctuation", "plain")}`}

${grey`3cfe8b3`} Document the tea set
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} A  small note
    ${grey`· `} ${red`┬─`}
    ${grey`· `} ${red`╰─ Delete excessive whitespace.`}
    ${grey`· `} ${red`   ${ruleLink("noExcessiveWhitespace", "plain")}`}
    ${grey`╰──`}

${grey`41a0e1d`} Review the tea set
      ${red`╭───────────────────`}
      ${red`╰─ Sign this commit cryptographically with your signing key.`}
      ${red`   ${ruleLink("useSignedCommits", "plain")}`}

${grey`41a0e1d`} Review the tea set
    ${grey`╭──`}
${red`•`} ${grey`${bold`1`} │`} Well well well would you look at this.
    ${grey`· `}${red`┬`}
    ${grey`· `}${red`╰─ Separate the subject and message body with one blank line.`}
    ${grey`· `}${red`   ${ruleLink("useEmptyLineBeforeBody", "plain")}`}
  ${grey`2 │ `}
    ${grey`╰──`}

${grey`41a0e1d`} Review the tea set
    ${grey`╭──`}
  ${grey`2 │ `}
${red`•`} ${grey`${bold`3`} │`} This body line is _also_ a bit longer than the default seventy-two character wrapping limit
    ${grey`· `}                                                                        ${red`─────────┬─────────`}
    ${grey`· `}                              ${red`Wrap message body lines at 72 characters or less. ─╯`}
    ${grey`· `}                              ${red`${ruleLink("useLineWrapping", "plain")}`}
  ${grey`4 │ We'll have to fix that, don't we?`}
    ${grey`╰──`}

${grey`7f811b2`} Merge the old tea ledger
      ${red`╭─────────────────────────`}
      ${red`╰─ Rebase the branch and drop the merge commits.`}
      ${red`   ${ruleLink("noMergeCommits", "plain")}`}

Found 8 concerns in 4 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe.each`
	configuration                  | expectedError
	${[{ rules: {}, tokens: {} }]} | ${`Failed to parse 'comet.json' as a Comet configuration: The configuration must be a JSON object, but it is an array: [ { "rules": {}, "tokens": {} …`}
	${{ rules: 31 }}               | ${"Failed to parse 'comet.json' as a Comet configuration: 'rules' must be an object, but it is a number: 31"}
	${{ extends: 1000 }}           | ${"Failed to parse 'comet.json' as a Comet configuration: 'extends' must be a string, but it is a number: 1000"}
`(
	"when the default 'comet.json' configuration file is invalid due to $configuration",
	(props: { configuration: JsonValue; expectedError: string }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("./comet.json", props.configuration)
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
			expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
		})

		it("prints an error message", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(props.expectedError)
		})
	},
)

describe("when the default 'comet.jsonc' configuration file is invalid", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockFile(
			"comet.jsonc",
			// language=json5
			`{
	// This was accidentally changed from an object while updating the policy.
	"rules": 31
}`,
		)
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
	})

	it("prints the configuration error", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			"Failed to parse 'comet.jsonc' as a Comet configuration: 'rules' must be an object, but it is a number: 31",
		)
	})
})

describe.each`
	path             | content
	${"comet.json"}  | ${""}
	${"comet.jsonc"} | ${'{\n\t// Missing comma between the properties.\n\t"extends": "base.json"\n\t"rules": {}\n}'}
`(
	"when the default '$path' configuration file contains malformed JSON",
	(props: { path: string; content: string }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockFile(props.path, props.content)
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
			expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
		})

		it("prints an error message that describes the parsing failure", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
				expect.stringContaining(`Failed to parse '${props.path}' as JSON`),
			)
		})
	},
)

describe("when 'config-path' points to a custom configuration file that contains malformed JSON", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/team.json" })
		mockFile("configs/team.json", "{ not json")
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
	})

	it("prints an error message that describes the parsing failure", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			expect.stringContaining("Failed to parse 'configs/team.json' as JSON"),
		)
	})
})

describe("when the configuration files extend each other in a cycle", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", { extends: "base.json" })
		mockJsonFile("base.json", { extends: "./comet.json" })
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
	})

	it("prints an error message that describes the cyclic dependency", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			"Failed to parse 'comet.json' as a Comet configuration: 'extends' has a cyclic dependency in 'comet.json' -> 'base.json' -> 'comet.json'",
		)
	})
})

describe.each`
	path                         | expectedError
	${"comet.local.json"}        | ${"Failed to read 'comet.local.json': File not found"}
	${"./configs/missing.jsonc"} | ${"Failed to read 'configs/missing.jsonc': File not found"}
	${".github/comet.base.json"} | ${"Failed to read '.github/comet.base.json': File not found"}
`(
	"when 'config-path' points to a non-existing configuration file $path",
	(props: { path: string; expectedError: string }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockGithubEnv({ configPath: props.path })
			mockNonexistingFile(props.path)
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_GENERAL_ERROR}`, () => {
			expect(exitCode).toBe(EXIT_CODE_GENERAL_ERROR)
		})

		it("prints an error message", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(props.expectedError)
		})
	},
)

describe.each`
	configuration                  | expectedError
	${[{ rules: {}, tokens: {} }]} | ${`Failed to parse 'configs/comet.json' as a Comet configuration: The configuration must be a JSON object, but it is an array: [ { "rules": {}, "tokens": {} …`}
	${{ rules: 31 }}               | ${"Failed to parse 'configs/comet.json' as a Comet configuration: 'rules' must be an object, but it is a number: 31"}
	${{ extends: 1000 }}           | ${"Failed to parse 'configs/comet.json' as a Comet configuration: 'extends' must be a string, but it is a number: 1000"}
	${{ extends: true }}           | ${"Failed to parse 'configs/comet.json' as a Comet configuration: 'extends' must be a string, but it is a boolean: true"}
	${{ whatIsThis: true }}        | ${"Failed to parse 'configs/comet.json' as a Comet configuration: 'whatIsThis' is not a valid option"}
	${"Release the robot butler"}  | ${"Failed to parse 'configs/comet.json' as a Comet configuration: The configuration must be a JSON object, but it is a string: Release the robot butler"}
`(
	"when 'config-path' points to a custom JSON configuration file that is invalid due to $configuration",
	(props: { configuration: JsonValue; expectedError: string }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockGithubEnv({ configPath: "configs/comet.json" })
			mockJsonFile("configs/comet.json", props.configuration)
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
			expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
		})

		it("prints the configuration error", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(props.expectedError)
		})
	},
)

describe("when 'config-path' points to a custom JSONC configuration file that is invalid", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/team.jsonc" })
		mockFile(
			"configs/team.jsonc",
			// language=json5
			`{
	"rules": false /* This invalid setting should identify the custom configuration path. */
}`,
		)
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_INVALID_CONFIGURATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_INVALID_CONFIGURATION)
	})

	it("prints the configuration error", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).toHaveBeenCalledExactlyOnceWith(
			"Failed to parse 'configs/team.jsonc' as a Comet configuration: 'rules' must be an object, but it is a boolean: false",
		)
	})
})

describe("when there are no commits in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: {
					level: "error",
					options: { maxCommits: 3 },
				},
				noRepeatedSubjects: "error",
				useIssueLinks: {
					level: "error",
					options: { position: "suffix" },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["COMET-", "#"],
					wildcards: ["[no-issue]", "[parking-lot]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises no concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "error",
				useImperativeSubjects: {
					level: "error",
					options: { whitelist: ["deployify"] },
				},
				useIssueLinks: {
					level: "error",
					options: { position: "prefix" },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["BOT-"],
					wildcards: ["[maintenance]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({ message: "BOT-71 Deployify the robot butler" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 3 commits that raise no concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noRestrictedTrailers: {
					level: "error",
					options: { restrictedKeys: ["Reviewed-by", "Refs"] },
				},
				useIssueLinks: {
					level: "error",
					options: { position: "anywhere" },
				},
				useLineWrapping: {
					level: "error",
					options: { maxLength: 30 },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["OPS-", "#"],
					wildcards: ["[maintenance]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				message: "OPS-17 Calibrate the arcade crane\n\nThe prizes stay put.",
			}),
			fakeCrudeCommit({
				message: "Update the lobby display #8\n\nUse `Vite+` as its voice.",
			}),
			fakeCrudeCommit({
				message: "Restore the keycards [maintenance]\n\nThe bell rings softly.",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises 1 concern in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noRestrictedTrailers: {
					level: "error",
					options: { restrictedKeys: ["Co-authored-by", "Reviewed-by"] },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "98634c15dcab46ae1f23ca87a8d66467093415b3",
				message: "Authenticate the library cards\n\nCo-authored-by: Ada Lovelace <ada@example.com>",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`98634c1`} Authenticate the library cards
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} Co-authored-by: Ada Lovelace <ada@example.com>
    ${grey`· `}${red`──────┬───────`}
    ${grey`· `}      ${red`╰─ Delete disallowed trailers.`}
    ${grey`· `}      ${red`   ${ruleLink("noRestrictedTrailers", "plain")}`}
    ${grey`· `}      ${red`   `}
    ${grey`· `}      ${red`   Disallowed trailers:`}
    ${grey`· `}      ${red`     ∙ Co-authored-by`}
    ${grey`· `}      ${red`     ∙ Reviewed-by`}
    ${grey`╰──`}

Found 1 concern in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises 2 concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noCapitalisedSubjects: "error",
				useCapitalisedSubjects: "off",
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "613001a016fc116a7b03e4278417c18272e94b62",
				message: "Teach the lighthouse to whistle\n\n\nThe foghorn was retired.",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`613001a`} Teach the lighthouse to whistle
        ${red`┬`}
        ${red`╰─ Change the first letter to lowercase.`}
        ${red`   ${ruleLink("noCapitalisedSubjects", "plain")}`}

${grey`613001a`} Teach the lighthouse to whistle
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} 
    ${grey`· `}${red`┬`}
    ${grey`· `}${red`╰─ Delete excessive blank lines.`}
    ${grey`· `}${red`   ${ruleLink("noExcessiveBlankLines", "plain")}`}
  ${grey`3 │ The foghorn was retired.`}
    ${grey`╰──`}

Found 2 concerns in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 2 commits where 1 of them raises concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				useAuthorNamePatterns: {
					level: "error",
					options: { patterns: ["Leonardo da Vinci", "Ada Lovelace"] },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "61a95da418709622ebb04c6bc08977c96ea915b5",
				message: "Map the paper trail",
			}),
			fakeCrudeCommit({
				authorName: "Ada Lovelace",
				sha: "d677c3124551246b6e8b65c7708538e93d3f2a19",
				message: "Install the brass telescope",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`61a95da`} Map the paper trail
${grey`╰─ authored by:`} Master Splinter
              ${red`╭────────────────`}
              ${red`╰─ Use an author name that matches an accepted pattern.`}
              ${red`   ${ruleLink("useAuthorNamePatterns", "plain")}`}
              ${red`   `}
              ${red`   Accepted patterns:`}
              ${red`     ∙ Leonardo da Vinci`}
              ${red`     ∙ Ada Lovelace`}

Found 1 concern in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 4 commits where 3 of them raise concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: {
					level: "error",
					options: { maxCommits: 1 },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "335aee65f7a82c2f85771f45d9cfec47efab1547",
				message: "Open the bakery dashboard",
			}),
			fakeCrudeCommit({
				sha: "6f8dafa2608a817129c2ff899c5122eb69ba45cb",
				message: "Add the cinnamon telemetry",
			}),
			fakeCrudeCommit({
				sha: "b58de17b4d44256ffaa44a1068d743288fc6beda",
				message: "Wire the oat milk alert",
			}),
			fakeCrudeCommit({
				sha: "9f1a1b2c3d4e5f678901234567890123456789ab",
				message: "Test the emergency toaster",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`6f8dafa`} Add the cinnamon telemetry
      ${red`╭───────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

${grey`b58de17`} Wire the oat milk alert
      ${red`╭────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

${grey`9f1a1b2`} Test the emergency toaster
      ${red`╭───────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

Found 3 concerns in 3 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 5 commits that raise concerns in the custom 'comet.json' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				useConciseSubjects: {
					level: "error",
					options: { maxLength: 22 },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "3cfe8b3d1909b1ce937fbf9dc7fc443f675c7ee2",
				message: "Calibrate the midnight bell",
			}),
			fakeCrudeCommit({
				sha: "41a0e1d9c151ac41962836e4f02b2b47d39ffd61",
				message: "Document the curious dial",
			}),
			fakeCrudeCommit({
				sha: "7f811b212b8e79d85a3cab7acb276942c565fb4a",
				message: "Rehearse the evacuation waltz",
			}),
			fakeCrudeCommit({
				sha: "a43a3f3359559a13d1e6fc05b7db7b661a4ab4f2",
				message: "Replace the ceremonial switch",
			}),
			fakeCrudeCommit({
				sha: "c0ffee1234567890abcdef1234567890abcdef12",
				message: "Untangle the improbable cables",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`3cfe8b3`} Calibrate the midnight bell
                              ${red`──┬──`}
                                ${red`╰─ Shorten the subject to 22 characters or less.`}
                                ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

${grey`41a0e1d`} Document the curious dial
                              ${red`─┬─`}
                               ${red`╰─ Shorten the subject to 22 characters or less.`}
                               ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

${grey`7f811b2`} Rehearse the evacuation waltz
                              ${red`───┬───`}
                                 ${red`╰─ Shorten the subject to 22 characters or less.`}
                                 ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

${grey`a43a3f3`} Replace the ceremonial switch
                              ${red`───┬───`}
                                 ${red`╰─ Shorten the subject to 22 characters or less.`}
                                 ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

${grey`c0ffee1`} Untangle the improbable cables
                              ${red`───┬────`}
                                 ${red`╰─ Shorten the subject to 22 characters or less.`}
                                 ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

Found 5 concerns in 5 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises no concerns in the custom 'comet.jsonc' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockFile(
			"comet.jsonc",
			// language=json5
			`{
	// Release commit subjects are intentionally lower-case in this repository.
	"rules": {
		"useCapitalisedSubjects": "off"
	}
}`,
		)
		mockGithubPullRequestCrudeCommits([fakeCrudeCommit({ message: "release the robot butler" })])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 3 commits where 2 of them raise concerns in the custom 'comet.jsonc' configuration", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockFile(
			"comet.jsonc",
			// language=json5
			`{
	// Keep the branch small enough for the release train to stay reviewable.
	"rules": {
		"noExcessiveCommitsPerBranch": {
			"level": "error",
			"options": { "maxCommits": 1 }
		}
	}
}`,
		)
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "335aee65f7a82c2f85771f45d9cfec47efab1547",
				message: "Open the bakery dashboard",
			}),
			fakeCrudeCommit({
				sha: "6f8dafa2608a817129c2ff899c5122eb69ba45cb",
				message: "Add the cinnamon telemetry",
			}),
			fakeCrudeCommit({
				sha: "b58de17b4d44256ffaa44a1068d743288fc6beda",
				message: "Wire the oat milk alert",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`6f8dafa`} Add the cinnamon telemetry
      ${red`╭───────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

${grey`b58de17`} Wire the oat milk alert
      ${red`╭────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

Found 2 concerns in 2 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when both 'comet.json' and 'comet.jsonc' are present", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: {
					level: "error",
					options: { maxCommits: 2 },
				},
				useAuthorNamePatterns: {
					level: "error",
					options: {
						patterns: [
							String.raw`\p{Lu}.*\s.+`,
							String.raw`dependabot\[bot\]`,
							String.raw`renovate\[bot\]`,
						],
					},
				},
				useConciseSubjects: {
					level: "error",
					options: { maxLength: 25 },
				},
				useLineWrapping: {
					level: "error",
					options: { maxLength: 24 },
				},
			},
		})
		mockFile(
			"comet.jsonc",
			// language=json5
			`{
	// These settings should be ignored in favour of comet.json.
	"rules": {
		/* The JSONC values differ deliberately so precedence is observable. */
		"noExcessiveWhitespace": "off",
		"noExcessiveCommitsPerBranch": {
			"level": "error",
			"options": { "maxCommits": 3 }
		},
		"useAuthorNamePatterns": {
			"level": "error",
			"options": { "patterns": ["anonymous"] }
		},
		"useConciseSubjects": {
			"level": "error",
			"options": { "maxLength": 50 }
		},
		"useLineWrapping": {
			"level": "error",
			"options": { "maxLength": 80 }
		}
	}
}`,
		)
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				authorName: "anonymous",
				sha: "e6f1b4a3d5c27980e1f4a6b7c9d1e3f4a5b6c7d8",
				message: "Document the extremely important tea ceremony",
			}),
			fakeCrudeCommit({
				sha: "f7a2c5b4e6d38091f2a5b7c8d0e2f4a5b6c7d8e9",
				message:
					"Review the tiny blueprint\n\nA line that is deliberately much longer than twenty-four characters to fit the rendered concern annotation.\nShort note.\nNote with  spaces.\nFinal note.",
			}),
			fakeCrudeCommit({
				sha: "a8b3d6c5f7e49102a3b6c8d9e1f3a5b6c7d8e9f0",
				message: "Merge the old tea ledger",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("makes 'comet.json' take precedence", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`e6f1b4a`} Document the extremely important tea ceremony
${grey`╰─ authored by:`} anonymous
              ${red`╭──────────`}
              ${red`╰─ Use an author name that matches an accepted pattern.`}
              ${red`   ${ruleLink("useAuthorNamePatterns", "plain")}`}
              ${red`   `}
              ${red`   Accepted patterns:`}
              ${red`     ∙ \\p{Lu}.*\\s.+`}
              ${red`     ∙ dependabot\\[bot\\]`}
              ${red`     ∙ renovate\\[bot\\]`}

${grey`e6f1b4a`} Document the extremely important tea ceremony
                                 ${red`─────────┬──────────`}
                                          ${red`╰─ Shorten the subject to 25 characters or less.`}
                                          ${red`   ${ruleLink("useConciseSubjects", "plain")}`}

${grey`f7a2c5b`} Review the tiny blueprint
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} A line that is deliberately much longer than twenty-four characters to fit the rendered concern annotation.
    ${grey`· `}                        ${red`─────────────────────────────────────────┬─────────────────────────────────────────`}
    ${grey`· `}              ${red`Wrap message body lines at 24 characters or less. ─╯`}
    ${grey`· `}              ${red`${ruleLink("useLineWrapping", "plain")}`}
  ${grey`3 │ Short note.`}
    ${grey`╰──`}

${grey`f7a2c5b`} Review the tiny blueprint
    ${grey`╭──`}
  ${grey`3 │ Short note.`}
${red`•`} ${grey`${bold`4`} │`} Note with  spaces.
    ${grey`· `}         ${red`┬─`}
    ${grey`· `}         ${red`╰─ Delete excessive whitespace.`}
    ${grey`· `}         ${red`   ${ruleLink("noExcessiveWhitespace", "plain")}`}
  ${grey`5 │ Final note.`}
    ${grey`╰──`}

${grey`a8b3d6c`} Merge the old tea ledger
      ${red`╭─────────────────────────`}
      ${red`╰─ Split the branch or reduce it to 2 commits or fewer.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

Found 5 concerns in 3 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are no commits in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				noRestrictedTrailers: {
					level: "error",
					options: { restrictedKeys: ["Signed-off-by"] },
				},
				noRevertReverts: "error",
				useIssueLinks: {
					level: "error",
					options: { position: "suffix" },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["DEV-"],
					wildcards: ["[not-planned]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises no concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				useAuthorEmailPatterns: {
					level: "error",
					options: {
						patterns: [String.raw`\d+\+.+@users\.noreply\.github\.com`],
					},
				},
				useIssueLinks: {
					level: "error",
					options: { position: "prefix" },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["CHORE-"],
					wildcards: ["[maintenance]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({ message: "CHORE-42 Repair the lunar calendar" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 7 commits that raise no concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				noRepeatedSubjects: "error",
				noExcessiveCommitsPerBranch: {
					level: "error",
					options: { maxCommits: 4 },
				},
				noMergeCommits: "off",
				noSquashMarkers: "off",
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({ message: "Map the odd socks drawer" }),
			fakeCrudeCommit({ message: "fixup! Map the odd socks drawer" }),
			fakeCrudeCommit({
				message: "Merge branch 'main' into feature/odd-socks",
				parents: [fakeCommitSha(), fakeCommitSha()],
			}),
			fakeCrudeCommit({ message: "Add the cardigan forecast" }),
			fakeCrudeCommit({ message: "squash! Make the program less theatrical" }),
			fakeCrudeCommit({ message: "Tune the lint whistle" }),
			fakeCrudeCommit({ message: "Polish the biscuit dashboard" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				useCommitterEmailPatterns: {
					level: "error",
					options: { patterns: [String.raw`.+@fastforward\.com`] },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "98634c15dcab46ae1f23ca87a8d66467093415b3",
				message: "Refactor the signal lantern",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`98634c1`} Refactor the signal lantern
${grey`╰─ committed by:`} 71091436+katanaturtle@users.noreply.github.com
               ${red`╭───────────────────────────────────────────────`}
               ${red`╰─ Use a committer email address that matches an accepted pattern.`}
               ${red`   ${ruleLink("useCommitterEmailPatterns", "plain")}`}
               ${red`   `}
               ${red`   Accepted patterns:`}
               ${red`     ∙ .+@fastforward\\.com`}

Found 1 concern in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 2 commits that raise concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: {
					level: "error",
					options: { maxCommits: 1 },
				},
				useAuthorNamePatterns: {
					level: "error",
					options: { patterns: ["Ada Lovelace"] },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "61a95da418709622ebb04c6bc08977c96ea915b5",
				message: "Patch the rain gauge",
			}),
			fakeCrudeCommit({
				authorName: "Ada Lovelace",
				sha: "d677c3124551246b6e8b65c7708538e93d3f2a19",
				message: "Tune the observatory clock",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`61a95da`} Patch the rain gauge
${grey`╰─ authored by:`} Master Splinter
              ${red`╭────────────────`}
              ${red`╰─ Use an author name that matches an accepted pattern.`}
              ${red`   ${ruleLink("useAuthorNamePatterns", "plain")}`}
              ${red`   `}
              ${red`   Accepted patterns:`}
              ${red`     ∙ Ada Lovelace`}

${grey`d677c31`} Tune the observatory clock
      ${red`╭───────────────────────────`}
      ${red`╰─ Reduce the branch to 1 commit.`}
      ${red`   ${ruleLink("noExcessiveCommitsPerBranch", "plain")}`}

Found 2 concerns in 2 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 4 commits where 3 of them raise concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				noRestrictedTrailers: {
					level: "error",
					options: { restrictedKeys: ["Reviewed-by"] },
				},
				useLineWrapping: {
					level: "error",
					options: { maxLength: 32 },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "335aee65f7a82c2f85771f45d9cfec47efab1547",
				message: "Stabilise the ferry schedule\n\nThe crew has coffee.",
			}),
			fakeCrudeCommit({
				sha: "6f8dafa2608a817129c2ff899c5122eb69ba45cb",
				message: "Document the emergency lantern\n\nReviewed-by: Grace Hopper <grace@example.com>",
			}),
			fakeCrudeCommit({
				sha: "b58de17b4d44256ffaa44a1068d743288fc6beda",
				message:
					"Calibrate the wind tunnel\n\nThe flight path is deliberately long enough to outgrow the tiny configured wrapping limit.",
			}),
			fakeCrudeCommit({
				sha: "a43a3f3359559a13d1e6fc05b7db7b661a4ab4f2",
				message: "Archive the noisy bell!",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`6f8dafa`} Document the emergency lantern
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} Reviewed-by: Grace Hopper <grace@example.com>
    ${grey`· `}${red`─────┬─────`}
    ${grey`· `}     ${red`╰─ Delete disallowed trailers.`}
    ${grey`· `}     ${red`   ${ruleLink("noRestrictedTrailers", "plain")}`}
    ${grey`· `}     ${red`   `}
    ${grey`· `}     ${red`   Disallowed trailers:`}
    ${grey`· `}     ${red`     ∙ Reviewed-by`}
    ${grey`╰──`}

${grey`b58de17`} Calibrate the wind tunnel
    ${grey`╭──`}
  ${grey`1 │ `}
${red`•`} ${grey`${bold`2`} │`} The flight path is deliberately long enough to outgrow the tiny configured wrapping limit.
    ${grey`· `}                                ${red`─────────────────────────────┬────────────────────────────`}
    ${grey`· `}          ${red`Wrap message body lines at 32 characters or less. ─╯`}
    ${grey`· `}          ${red`${ruleLink("useLineWrapping", "plain")}`}
    ${grey`╰──`}

${grey`a43a3f3`} Archive the noisy bell!
                              ${red`┬`}
                              ${red`╰─ Remove trailing punctuation.`}
                              ${red`   ${ruleLink("noUnexpectedPunctuation", "plain")}`}

Found 3 concerns in 3 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 5 commits where 1 of them raises concerns in the custom configuration from 'configs/strict-comet.json'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/strict-comet.json" })
		mockJsonFile("comet.json", {
			rules: {
				noRepeatedSubjects: "off",
				useCapitalisedSubjects: "error",
				useIssueLinks: "off",
			},
			tokens: {
				issueLinks: {
					prefixes: ["OTHER-"],
				},
			},
		})
		mockJsonFile("configs/strict-comet.json", {
			rules: {
				noRevertReverts: "error",
				useIssueLinks: {
					level: "error",
					options: { position: "prefix" },
				},
			},
			tokens: {
				issueLinks: {
					prefixes: ["INC-"],
					wildcards: ["[maintenance]"],
				},
			},
		})
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({ message: "INC-1 Repair the broken compass" }),
			fakeCrudeCommit({ message: "[maintenance] Polish the rain gauge" }),
			fakeCrudeCommit({ message: 'Revert "Move the stage lights"' }),
			fakeCrudeCommit({
				sha: "7f811b212b8e79d85a3cab7acb276942c565fb4a",
				message: 'Revert "Revert "Disable the alarm""',
			}),
			fakeCrudeCommit({ message: "INC-2 Update the vending machine" }),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`7f811b2`} Revert "Revert "Disable the alarm""
        ${red`──────┬───────`}
              ${red`╰─ Cherry-pick the original commit instead of reverting it over.`}
              ${red`   ${ruleLink("noRevertReverts", "plain")}`}

Found 1 concern in 1 commit.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there is 1 commit that raises no concerns in the custom configuration from 'configs/team.jsonc'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/team.jsonc" })
		mockFile(
			"configs/team.jsonc",
			// language=json5
			`{
	/* Automated release subjects retain the legacy lower-case convention. */
	"rules": {
		"useCapitalisedSubjects": "off"
	}
}`,
		)
		mockGithubPullRequestCrudeCommits([fakeCrudeCommit({ message: "release the robot butler" })])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when there are 3 commits where 2 of them raise concerns in the custom configuration from 'configs/team.jsonc'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockGithubEnv({ configPath: "configs/team.jsonc" })
		mockFile(
			"configs/team.jsonc",
			// language=json5
			`{
	/* Only commits authored by Ada may enter the team branch. */
	"rules": {
		"useAuthorNamePatterns": {
			"level": "error",
			"options": { "patterns": ["Ada Lovelace"] }
		}
	}
}`,
		)
		mockGithubPullRequestCrudeCommits([
			fakeCrudeCommit({
				sha: "61a95da418709622ebb04c6bc08977c96ea915b5",
				message: "Map the paper trail",
			}),
			fakeCrudeCommit({
				authorName: "Ada Lovelace",
				sha: "d677c3124551246b6e8b65c7708538e93d3f2a19",
				message: "Install the brass telescope",
			}),
			fakeCrudeCommit({
				sha: "b58de17b4d44256ffaa44a1068d743288fc6beda",
				message: "Calibrate the wind tunnel",
			}),
		])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_RULE_VIOLATION}`, () => {
		expect(exitCode).toBe(EXIT_CODE_RULE_VIOLATION)
	})

	it("prints a sorted commitwise report of all concerns", () => {
		expect(printMessage).toHaveBeenCalledExactlyOnceWith(
			`
${grey`61a95da`} Map the paper trail
${grey`╰─ authored by:`} Master Splinter
              ${red`╭────────────────`}
              ${red`╰─ Use an author name that matches an accepted pattern.`}
              ${red`   ${ruleLink("useAuthorNamePatterns", "plain")}`}
              ${red`   `}
              ${red`   Accepted patterns:`}
              ${red`     ∙ Ada Lovelace`}

${grey`b58de17`} Calibrate the wind tunnel
${grey`╰─ authored by:`} Master Splinter
              ${red`╭────────────────`}
              ${red`╰─ Use an author name that matches an accepted pattern.`}
              ${red`   ${ruleLink("useAuthorNamePatterns", "plain")}`}
              ${red`   `}
              ${red`   Accepted patterns:`}
              ${red`     ∙ Ada Lovelace`}

Found 2 concerns in 2 commits.`.trim(),
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe.each`
	rules
	${{ noCapitalisedSubjects: "error" }}
	${{ noCapitalisedSubjects: "error", useCapitalisedSubjects: "error" }}
	${{ noCapitalisedSubjects: { level: "error", options: {} }, useCapitalisedSubjects: { level: "error", options: {} } }}
`(
	"when 'noCapitalisedSubjects' is enabled alongside 'useCapitalisedSubjects' of $rules",
	(props: { rules: object }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", { rules: props.rules })
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("prints a configuration warning", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
				`${bold`1 issue detected in the Comet configuration:`}\n- 'noCapitalisedSubjects' and 'useCapitalisedSubjects' are mutually exclusive and should not be enabled at the same time\n`,
			)
			expect(printGithubActionsError).not.toHaveBeenCalled()
		})
	},
)

describe.each`
	rules
	${{ noCapitalisedSubjects: "error", useCapitalisedSubjects: "off" }}
	${{ noCapitalisedSubjects: { level: "error", options: {} }, useCapitalisedSubjects: { level: "off", options: {} } }}
	${{ noCapitalisedSubjects: "off", useCapitalisedSubjects: "error" }}
	${{ noCapitalisedSubjects: "off" }}
	${{ useCapitalisedSubjects: "error" }}
`(
	"when 'noCapitalisedSubjects' and 'useCapitalisedSubjects' do not conflict in $rules",
	(props: { rules: object }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", { rules: props.rules })
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("does not print any configuration warnings", () => {
			expect(printGithubActionsWarning).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
		})
	},
)

describe("when 'useConventionalCommits' is enabled without 'conventionalCommits'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: { useConventionalCommits: "error" },
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("prints a configuration warning", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
			`${bold`1 issue detected in the Comet configuration:`}\n- 'conventionalCommits' in 'tokens' should be defined when 'useConventionalCommits' is enabled\n`,
		)
		expect(printGithubActionsError).not.toHaveBeenCalled()
	})
})

describe.each`
	types
	${[]}
	${[" ", ""]}
`(
	"when 'useConventionalCommits' is enabled with blank 'conventionalCommits' of $types",
	(props: { types: Array<string> }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: { useConventionalCommits: "error" },
				tokens: { conventionalCommits: props },
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("prints a configuration warning", () => {
			expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
				`${bold`1 issue detected in the Comet configuration:`}\n- 'conventionalCommits' in 'tokens' should contain at least one non-blank type when 'useConventionalCommits' is enabled\n`,
			)
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
		})
	},
)

describe.each`
	types
	${["feat"]}
	${["feat", "fix"]}
`(
	"when 'useConventionalCommits' is enabled with 'conventionalCommits' of $types",
	(props: { types: Array<string> }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: { useConventionalCommits: "error" },
				tokens: { conventionalCommits: props },
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("remains silent", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
			expect(printGithubActionsWarning).not.toHaveBeenCalled()
		})
	},
)

describe("when 'useConventionalCommits' is disabled with blank 'conventionalCommits' types", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: { useConventionalCommits: "off" },
			tokens: { conventionalCommits: { types: [] } },
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe.each`
	whitelist                                                       | expectedRedundantWordsList
	${[" DISCOMBOBULATE "]}                                         | ${"discombobulate"}
	${["OBFUSCATE", "abjure"]}                                      | ${"obfuscate, abjure"}
	${[" ABJURE ", "StReAmLiNe", "obfuscate", "abjure", "chatify"]} | ${"abjure, streamline, obfuscate"}
`(
	"when 'useImperativeSubjects' is enabled with a whitelist of $whitelist that contains redundant words",
	(props: { whitelist: Array<string>; expectedRedundantWordsList: string }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: {
					useImperativeSubjects: {
						level: "error",
						options: { whitelist: props.whitelist },
					},
				},
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("prints a configuration warning", () => {
			expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
				`${bold`1 issue detected in the Comet configuration:`}\n- 'whitelist' of 'useImperativeSubjects' contains words that are already recognised as imperative verbs: ${props.expectedRedundantWordsList}\n`,
			)
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
		})
	},
)

describe.each`
	whitelist
	${[]}
	${["chatify", "deployify"]}
`(
	"when 'useImperativeSubjects' is enabled with a whitelist of $whitelist that does not contain any redundant words",
	(props: { whitelist: Array<string> }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: {
					useImperativeSubjects: {
						level: "error",
						options: { whitelist: props.whitelist },
					},
				},
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("remains silent", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
			expect(printGithubActionsWarning).not.toHaveBeenCalled()
		})
	},
)

describe("when 'useImperativeSubjects' is disabled a whitelist that contains redundant words", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				useImperativeSubjects: {
					level: "off",
					options: { whitelist: [" DISCOMBOBULATE ", "abjure"] },
				},
			},
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when 'useIssueLinks' is enabled without 'issueLinks'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: { useIssueLinks: "error" },
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("prints a configuration warning", () => {
		expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
			`${bold`1 issue detected in the Comet configuration:`}\n- 'issueLinks' in 'tokens' should be defined when 'useIssueLinks' is enabled\n`,
		)
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
	})
})

describe.each`
	prefixes     | wildcards
	${[]}        | ${[]}
	${[" ", ""]} | ${[]}
	${[]}        | ${[""]}
	${[""]}      | ${["", "  "]}
`(
	"when 'useIssueLinks' is enabled with blank 'issueLinks' of $prefixes and $wildcards",
	(props: { prefixes: Array<string>; wildcards: Array<string> }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: { useIssueLinks: "error" },
				tokens: { issueLinks: props },
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("prints a configuration warning", () => {
			expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
				`${bold`1 issue detected in the Comet configuration:`}\n- 'issueLinks' in 'tokens' should contain at least one non-blank prefix or wildcard when 'useIssueLinks' is enabled\n`,
			)
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
		})
	},
)

describe.each`
	prefixes    | wildcards
	${["FUT-"]} | ${[]}
	${[]}       | ${["[no-issue]"]}
`(
	"when 'useIssueLinks' is enabled with 'issueLinks' of $prefixes and $wildcards",
	(props: { prefixes: Array<string>; wildcards: Array<string> }) => {
		let exitCode: ExitCode

		beforeEach(async () => {
			mockJsonFile("comet.json", {
				rules: { useIssueLinks: "error" },
				tokens: { issueLinks: props },
			})
			mockGithubPullRequestCrudeCommits([])
			exitCode = await githubActionsProgram()
		})

		it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
			expect(exitCode).toBe(EXIT_CODE_SUCCESS)
		})

		it("remains silent", () => {
			expect(printMessage).not.toHaveBeenCalled()
			expect(printGithubActionsError).not.toHaveBeenCalled()
			expect(printGithubActionsWarning).not.toHaveBeenCalled()
		})
	},
)

describe("when 'useIssueLinks' is disabled without 'issueLinks'", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", { rules: { useIssueLinks: "off" } })
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe("when the configuration has 2 issues", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				useImperativeSubjects: {
					level: "error",
					options: { whitelist: ["release"] },
				},
				useIssueLinks: "error",
			},
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("prints all configuration issues in a single warning", () => {
		expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
			`${bold`2 issues detected in the Comet configuration:`}\n- 'whitelist' of 'useImperativeSubjects' contains words that are already recognised as imperative verbs: release\n- 'issueLinks' in 'tokens' should be defined when 'useIssueLinks' is enabled\n`,
		)
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
	})
})

describe("when the configuration has 3 issues", () => {
	let exitCode: ExitCode

	beforeEach(async () => {
		mockJsonFile("comet.json", {
			rules: {
				useConventionalCommits: "error",
				useImperativeSubjects: {
					level: "error",
					options: { whitelist: ["release"] },
				},
				useIssueLinks: "error",
			},
		})
		mockGithubPullRequestCrudeCommits([])
		exitCode = await githubActionsProgram()
	})

	it(`exits with ${EXIT_CODE_SUCCESS}`, () => {
		expect(exitCode).toBe(EXIT_CODE_SUCCESS)
	})

	it("prints all configuration issues in a single warning", () => {
		expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
			`${bold`3 issues detected in the Comet configuration:`}\n- 'conventionalCommits' in 'tokens' should be defined when 'useConventionalCommits' is enabled\n- 'whitelist' of 'useImperativeSubjects' contains words that are already recognised as imperative verbs: release\n- 'issueLinks' in 'tokens' should be defined when 'useIssueLinks' is enabled\n`,
		)
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
	})
})

describe("when there are 249 commits", () => {
	beforeEach(async () => {
		mockJsonFile<JsonConfigurationDto>("comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: "off", // Disabled to avoid a rule violation after 10 commits that would be irrelevant in this test case.
			},
		})
		mockGithubPullRequestCrudeCommits(fakeCrudeCommits(249))
		await githubActionsProgram()
	})

	it("remains silent", () => {
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
		expect(printGithubActionsWarning).not.toHaveBeenCalled()
	})
})

describe.each`
	count
	${250}
	${251}
`("when there are $count commits", (props: { count: number }) => {
	beforeEach(async () => {
		mockJsonFile<JsonConfigurationDto>("comet.json", {
			rules: {
				noExcessiveCommitsPerBranch: "off", // Disabled to avoid a rule violation after 10 commits that would be irrelevant in this test case.
			},
		})
		mockGithubPullRequestCrudeCommits(fakeCrudeCommits(props.count))
		await githubActionsProgram()
	})

	it("prints a warning about the GitHub REST API limit", () => {
		expect(printGithubActionsWarning).toHaveBeenCalledExactlyOnceWith(
			"Only the first 250 commits of the pull request were checked. This is a GitHub REST API limit.",
		)
		expect(printMessage).not.toHaveBeenCalled()
		expect(printGithubActionsError).not.toHaveBeenCalled()
	})
})
