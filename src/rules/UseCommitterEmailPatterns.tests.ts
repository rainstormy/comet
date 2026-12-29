import { describe, expect, it } from "vitest"
import { fakeCommitFactory } from "#commits/Commit.fakes.ts"
import type { Commit } from "#commits/Commit.ts"
import { emptyRulesetConfiguration } from "#configurations/GetConfiguration.fakes.ts"
import type { RuleKey } from "#configurations/RulesetConfiguration.ts"
import { type Concerns, mapCommitsToConcerns } from "#rules/concerns/Concern.ts"
import { userIdentityConcern } from "#rules/concerns/UserIdentityConcern.ts"
import type { Vector } from "#types/Vector.ts"

const rule: RuleKey = "useCommitterEmailPatterns"

const disabled = emptyRulesetConfiguration()
const enabled = emptyRulesetConfiguration({
	[rule]: {
		level: "error",
		options: {
			patterns: [
				String.raw`\d+\+.+@users\.noreply\.github\.com`,
				String.raw`noreply@github\.com`,
				String.raw`.+@fastforward\.com`,
			],
		},
	},
})

const fakeCommit = fakeCommitFactory()

describe.each`
	committerEmail
	${""}
	${" "}
	${"\t\t"}
	${"claus@santasworkshop.com"}
	${"12345678+unicorn@github.com"}
	${"bunny@theeastercompany.com"}
	${"  tmnt@fastforward.com "}
	${"baxter.stockman@tmnt.com"}
	${"  scl@fictivecompany.com  "}
	${"12345678+santaclaus@users.noreply.github.com.northpole.org"}
	${"definitely-not-noreply@github.com"}
	${"noreply@github.com.northpole.org"}
`(
	"when the committer's email address of $committerEmail does not satisfy any of the accepted patterns",
	(props: { committerEmail: string }) => {
		const commit = fakeCommit({ committerEmail: props.committerEmail })

		describe("and the rule is enabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], enabled)

			it("raises a concern about the committer's email address", () => {
				expect(actualConcerns).toEqual<Concerns>([
					userIdentityConcern(rule, commit, { field: "committer:email" }),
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
	committerEmail
	${"12345678+santaclaus@users.noreply.github.com"}
	${"87654321+littlemermaid@users.noreply.github.com"}
	${"25199993+noname@users.noreply.github.com"}
	${"noreply@github.com"}
	${"april.oneil@fastforward.com"}
	${"cj@fastforward.com"}
`(
	"when the committer's email address of $committerEmail satisfies some accepted pattern",
	(props: { committerEmail: string }) => {
		const commit = fakeCommit({ committerEmail: props.committerEmail })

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

describe("when verifying a set of multiple commits and some commits have committer email addresses that do not satisfy any of the accepted patterns", () => {
	const commits: Vector<Commit, 7> = [
		fakeCommit({ committerEmail: "" }),
		fakeCommit({ committerEmail: "bunny@theeastercompany.com" }),
		fakeCommit({ committerEmail: "25199993+noname@users.noreply.github.com" }),
		fakeCommit({ committerEmail: "  op@fastforward.com  " }),
		fakeCommit({ committerEmail: "tmnt@fastforward.com" }),
		fakeCommit({ committerEmail: "claus@santasworkshop.com" }),
		fakeCommit({ committerEmail: "hello@fictivecompany.com" }),
	]

	describe("and the rule is enabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, enabled)

		it("raises concerns about the commits with invalid committer email addresses", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, commits[0], { field: "committer:email" }),
				userIdentityConcern(rule, commits[1], { field: "committer:email" }),
				userIdentityConcern(rule, commits[3], { field: "committer:email" }),
				userIdentityConcern(rule, commits[5], { field: "committer:email" }),
				userIdentityConcern(rule, commits[6], { field: "committer:email" }),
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

describe("when verifying a set of multiple commits and all commits have committer email addresses that satisfy some accepted pattern", () => {
	const commits: Vector<Commit, 6> = [
		fakeCommit({ committerEmail: "12345678+santaclaus@users.noreply.github.com" }),
		fakeCommit({ committerEmail: "87654321+littlemermaid@users.noreply.github.com" }),
		fakeCommit({ committerEmail: "25199993+noname@users.noreply.github.com" }),
		fakeCommit({ committerEmail: "noreply@github.com" }),
		fakeCommit({ committerEmail: "april.oneil@fastforward.com" }),
		fakeCommit({ committerEmail: "cj@fastforward.com" }),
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
		const commit = fakeCommit({ committerEmail: "claus@santasworkshop.com" })
		const actualConcerns = mapCommitsToConcerns([commit], blank)

		it("accepts every committer's email address", () => {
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
				options: { patterns: [props.blankPattern, String.raw`\w+@fastforward\.com`] },
			},
		})
		const rejectedCommit = fakeCommit({ committerEmail: "claus@santasworkshop.com" })
		const acceptedCommit = fakeCommit({ committerEmail: "tmnt@fastforward.com" })
		const actualConcerns = mapCommitsToConcerns([rejectedCommit, acceptedCommit], withBlank)

		it("ignores the blank patterns and enforces the valid pattern", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, rejectedCommit, { field: "committer:email" }),
			])
		})
	},
)
