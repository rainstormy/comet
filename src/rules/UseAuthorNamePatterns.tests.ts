import { describe, expect, it } from "vitest"
import { fakeCommitFactory } from "#commits/Commit.fakes.ts"
import type { Commit } from "#commits/Commit.ts"
import { emptyRulesetConfiguration } from "#configurations/GetConfiguration.fakes.ts"
import type { RuleKey } from "#configurations/RulesetConfiguration.ts"
import { type Concerns, mapCommitsToConcerns } from "#rules/concerns/Concern.ts"
import { userIdentityConcern } from "#rules/concerns/UserIdentityConcern.ts"
import type { Vector } from "#types/Vector.ts"

const rule: RuleKey = "useAuthorNamePatterns"

const disabled = emptyRulesetConfiguration()
const enabled = emptyRulesetConfiguration({
	[rule]: {
		level: "error",
		options: {
			patterns: [
				String.raw`\p{Lu}.*\s.+`,
				String.raw`dependabot\[bot\]`,
				String.raw`renovate\[bot\]`,
			],
		},
	},
})

const fakeCommit = fakeCommitFactory()

describe.each`
	authorName
	${""}
	${" "}
	${"\t\t"}
	${"santa claus"}
	${"Santa.claus"}
	${"Jeanne"}
	${"  Santa Claus  "}
	${"dependabot"}
	${"renovate"}
	${"not-dependabot[bot]"}
	${"dependabot[bot]-the-second"}
	${"not-renovate[bot]"}
`(
	"when the author's name of $authorName does not satisfy any of the accepted patterns",
	(props: { authorName: string }) => {
		const commit = fakeCommit({ authorName: props.authorName })

		describe("and the rule is enabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], enabled)

			it("raises a concern about the author's name", () => {
				expect(actualConcerns).toEqual<Concerns>([
					userIdentityConcern(rule, commit, { field: "author:name" }),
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
	authorName
	${"Santa Claus"}
	${"The Little Mermaid"}
	${"Jeanne d'Arc"}
	${"Master Splinter"}
	${"dependabot[bot]"}
	${"renovate[bot]"}
`(
	"when the author's name of $authorName satisfies some accepted pattern",
	(props: { authorName: string }) => {
		const commit = fakeCommit({ authorName: props.authorName })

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

describe("when verifying a set of multiple commits and some commits have author names that do not satisfy any of the accepted patterns", () => {
	const commits: Vector<Commit, 7> = [
		fakeCommit({ authorName: "santa claus" }),
		fakeCommit({ authorName: "Bebop" }),
		fakeCommit({ authorName: "Jeanne d'Arc" }),
		fakeCommit({ authorName: "Santa Claus" }),
		fakeCommit({ authorName: "renovate" }),
		fakeCommit({ authorName: "Master Splinter" }),
		fakeCommit({ authorName: "dependabot[bot]" }),
	]

	describe("and the rule is enabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, enabled)

		it("raises concerns about the commits with invalid author names", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, commits[0], { field: "author:name" }),
				userIdentityConcern(rule, commits[1], { field: "author:name" }),
				userIdentityConcern(rule, commits[4], { field: "author:name" }),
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

describe("when verifying a set of multiple commits and all commits have author names that satisfy some accepted pattern", () => {
	const commits: Vector<Commit, 5> = [
		fakeCommit({ authorName: "Santa Claus" }),
		fakeCommit({ authorName: "The Little Mermaid" }),
		fakeCommit({ authorName: "Jeanne d'Arc" }),
		fakeCommit({ authorName: "Master Splinter" }),
		fakeCommit({ authorName: "dependabot[bot]" }),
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

describe("when multiple configured patterns have backreferences", () => {
	const backreferences = emptyRulesetConfiguration({
		[rule]: {
			level: "error",
			options: { patterns: [String.raw`(Alice|Bob) Smith`, String.raw`([A-Z]+)-\1`] },
		},
	})
	const commits: Vector<Commit, 3> = [
		fakeCommit({ authorName: "Alice Smith" }),
		fakeCommit({ authorName: "OPS-" }),
		fakeCommit({ authorName: "OPS-OPS" }),
	]
	const actualConcerns = mapCommitsToConcerns(commits, backreferences)

	it("resolves each backreference within its own pattern", () => {
		expect(actualConcerns).toEqual<Concerns>([
			userIdentityConcern(rule, commits[1], { field: "author:name" }),
		])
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
		const commit = fakeCommit({ authorName: "claus" })
		const actualConcerns = mapCommitsToConcerns([commit], blank)

		it("accepts every author's name", () => {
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
		const rejectedCommit = fakeCommit({ authorName: "claus" })
		const acceptedCommit = fakeCommit({ authorName: "Santa Claus" })
		const actualConcerns = mapCommitsToConcerns([rejectedCommit, acceptedCommit], withBlank)

		it("ignores the blank patterns and enforces the valid pattern", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, rejectedCommit, { field: "author:name" }),
			])
		})
	},
)
