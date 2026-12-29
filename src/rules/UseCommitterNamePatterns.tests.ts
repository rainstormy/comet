import { describe, expect, it } from "vitest"
import { fakeCommitFactory } from "#commits/Commit.fakes.ts"
import type { Commit } from "#commits/Commit.ts"
import { emptyRulesetConfiguration } from "#configurations/GetConfiguration.fakes.ts"
import type { RuleKey } from "#configurations/RulesetConfiguration.ts"
import { type Concerns, mapCommitsToConcerns } from "#rules/concerns/Concern.ts"
import { userIdentityConcern } from "#rules/concerns/UserIdentityConcern.ts"
import type { Vector } from "#types/Vector.ts"

const rule: RuleKey = "useCommitterNamePatterns"

const disabled = emptyRulesetConfiguration()
const enabled = emptyRulesetConfiguration({
	[rule]: {
		level: "error",
		options: {
			patterns: [
				String.raw`\p{Lu}.*\s.+`,
				String.raw`dependabot\[bot\]`,
				String.raw`renovate\[bot\]`,
				String.raw`GitHub`,
			],
		},
	},
})

const fakeCommit = fakeCommitFactory()

describe.each`
	committerName
	${""}
	${" "}
	${"\t\t"}
	${"master splinter"}
	${"Santa.claus"}
	${"Leonardo"}
	${"  Santa Claus  "}
	${"dependabot"}
	${"renovate[bot"}
	${"github"}
	${"not-dependabot[bot]"}
	${"renovate[bot]-the-second"}
	${"NotGitHub"}
`(
	"when the committer's name of $committerName does not satisfy any of the accepted patterns",
	(props: { committerName: string }) => {
		const commit = fakeCommit({ committerName: props.committerName })

		describe("and the rule is enabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], enabled)

			it("raises a concern about the committer's name", () => {
				expect(actualConcerns).toEqual<Concerns>([
					userIdentityConcern(rule, commit, { field: "committer:name" }),
				])
			})
		})

		describe("and the rule is disabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], disabled)

			it("does not raise any concerns", () => {
				expect(actualConcerns).toEqual<Concerns>([])
			})
		})
	},
)

describe.each`
	committerName
	${"Santa Claus"}
	${"The Little Mermaid"}
	${"Leonardo da Vinci"}
	${"Jeanne d'Arc"}
	${"Master Splinter"}
	${"dependabot[bot]"}
	${"renovate[bot]"}
	${"GitHub"}
`(
	"when the committer's name of $committerName satisfies some accepted pattern",
	(props: { committerName: string }) => {
		const commit = fakeCommit({ committerName: props.committerName })

		describe("and the rule is enabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], enabled)

			it("does not raise any concerns", () => {
				expect(actualConcerns).toEqual<Concerns>([])
			})
		})

		describe("and the rule is disabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], disabled)

			it("does not raise any concerns", () => {
				expect(actualConcerns).toEqual<Concerns>([])
			})
		})
	},
)

describe("when verifying a set of multiple commits and some commits have committer names that do not satisfy any of the accepted patterns", () => {
	const commits: Vector<Commit, 7> = [
		fakeCommit({ committerName: "santa claus" }),
		fakeCommit({ committerName: "Bebop" }),
		fakeCommit({ committerName: "Jeanne d'Arc" }),
		fakeCommit({ committerName: "Santa Claus" }),
		fakeCommit({ committerName: "dependabot" }),
		fakeCommit({ committerName: "Master Splinter" }),
		fakeCommit({ committerName: "dependabot[bot]" }),
	]

	describe("and the rule is enabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, enabled)

		it("raises concerns about the commits with invalid committer names", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, commits[0], { field: "committer:name" }),
				userIdentityConcern(rule, commits[1], { field: "committer:name" }),
				userIdentityConcern(rule, commits[4], { field: "committer:name" }),
			])
		})
	})

	describe("and the rule is disabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, disabled)

		it("does not raise any concerns", () => {
			expect(actualConcerns).toEqual<Concerns>([])
		})
	})
})

describe("when verifying a set of multiple commits and all commits have committer names that satisfy some accepted pattern", () => {
	const commits: Vector<Commit, 5> = [
		fakeCommit({ committerName: "Santa Claus" }),
		fakeCommit({ committerName: "Leonardo da Vinci" }),
		fakeCommit({ committerName: "Jeanne d'Arc" }),
		fakeCommit({ committerName: "Master Splinter" }),
		fakeCommit({ committerName: "renovate[bot]" }),
	]

	describe("and the rule is enabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, enabled)

		it("does not raise any concerns", () => {
			expect(actualConcerns).toEqual<Concerns>([])
		})
	})

	describe("and the rule is disabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, disabled)

		it("does not raise any concerns", () => {
			expect(actualConcerns).toEqual<Concerns>([])
		})
	})
})

describe.each`
	patterns
	${[""]}
	${["", ""]}
	${["", "  "]}
	${["\t", " \n "]}
`(
	"when the configured patterns of $patterns are all blank",
	(props: { patterns: Array<string> }) => {
		const blank = emptyRulesetConfiguration({
			[rule]: { level: "error", options: { patterns: props.patterns } },
		})
		const commit = fakeCommit({ committerName: "claus" })
		const actualConcerns = mapCommitsToConcerns([commit], blank)

		it("accepts every committer's name", () => {
			expect(actualConcerns).toEqual<Concerns>([])
		})
	},
)

describe.each`
	blankPattern
	${""}
	${" "}
	${"\t"}
`(
	"when a blank pattern of $blankPattern is configured alongside a valid, non-blank pattern",
	(props: { blankPattern: string }) => {
		const withBlank = emptyRulesetConfiguration({
			[rule]: {
				level: "error",
				options: { patterns: [props.blankPattern, String.raw`\p{Lu}\p{L}+ \p{Lu}\p{L}+`] },
			},
		})
		const rejectedCommit = fakeCommit({ committerName: "claus" })
		const acceptedCommit = fakeCommit({ committerName: "Santa Claus" })
		const actualConcerns = mapCommitsToConcerns([rejectedCommit, acceptedCommit], withBlank)

		it("ignores the blank patterns and enforces the valid pattern", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, rejectedCommit, { field: "committer:name" }),
			])
		})
	},
)
