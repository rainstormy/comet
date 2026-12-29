import { describe, expect, it } from "vitest"
import { fakeCommitFactory } from "#commits/Commit.fakes.ts"
import type { Commit } from "#commits/Commit.ts"
import { emptyRulesetConfiguration } from "#configurations/GetConfiguration.fakes.ts"
import type { RuleKey } from "#configurations/RulesetConfiguration.ts"
import { type Concerns, mapCommitsToConcerns } from "#rules/concerns/Concern.ts"
import { userIdentityConcern } from "#rules/concerns/UserIdentityConcern.ts"
import type { Vector } from "#types/Vector.ts"

const rule: RuleKey = "useAuthorEmailPatterns"

const disabled = emptyRulesetConfiguration()
const enabled = emptyRulesetConfiguration({
	[rule]: {
		level: "error",
		options: {
			patterns: [
				String.raw`\d+\+.+@users\.noreply\.github\.com`,
				String.raw`.+@fictivecompany\.com`,
			],
		},
	},
})

const fakeCommit = fakeCommitFactory()

describe.each`
	authorEmail
	${""}
	${" "}
	${"\t\t"}
	${"claus@santasworkshop.com"}
	${"12345678+unicorn@github.com"}
	${"bunny@theeastercompany.com"}
	${"  tmnt@fastforward.com "}
	${"baxter.stockman@fastforward.com"}
	${"  scl@fictivecompany.com  "}
	${"12345678+santaclaus@users.noreply.github.com.northpole.org"}
`(
	"when the author's email address of $authorEmail does not satisfy any of the accepted patterns",
	(props: { authorEmail: string }) => {
		const commit = fakeCommit({ authorEmail: props.authorEmail })

		describe("and the rule is enabled", () => {
			const actualConcerns = mapCommitsToConcerns([commit], enabled)

			it("raises a concern about the author's email address", () => {
				expect(actualConcerns).toEqual<Concerns>([
					userIdentityConcern(rule, commit, { field: "author:email" }),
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
	authorEmail
	${"12345678+santaclaus@users.noreply.github.com"}
	${"87654321+littlemermaid@users.noreply.github.com"}
	${"25199993+noname@users.noreply.github.com"}
	${"scl@fictivecompany.com"}
	${"lme@fictivecompany.com"}
`(
	"when the author's email address of $authorEmail satisfies some accepted pattern",
	(props: { authorEmail: string }) => {
		const commit = fakeCommit({ authorEmail: props.authorEmail })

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

describe("when verifying a set of multiple commits and some commits have author email addresses that do not satisfy any of the accepted patterns", () => {
	const commits: Vector<Commit, 7> = [
		fakeCommit({ authorEmail: "" }),
		fakeCommit({ authorEmail: "bunny@theeastercompany.com" }),
		fakeCommit({ authorEmail: "25199993+noname@users.noreply.github.com" }),
		fakeCommit({ authorEmail: "op@fictivecompany.com" }),
		fakeCommit({ authorEmail: "  tmnt@fastforward.com " }),
		fakeCommit({ authorEmail: "claus@santasworkshop.com" }),
		fakeCommit({ authorEmail: "hello@fictivecompany.com" }),
	]

	describe("and the rule is enabled", () => {
		const actualConcerns = mapCommitsToConcerns(commits, enabled)

		it("raises concerns about the commits with invalid author email addresses", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, commits[0], { field: "author:email" }),
				userIdentityConcern(rule, commits[1], { field: "author:email" }),
				userIdentityConcern(rule, commits[4], { field: "author:email" }),
				userIdentityConcern(rule, commits[5], { field: "author:email" }),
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

describe("when verifying a set of multiple commits and all commits have author email addresses that satisfy some accepted pattern", () => {
	const commits: Vector<Commit, 5> = [
		fakeCommit({ authorEmail: "12345678+santaclaus@users.noreply.github.com" }),
		fakeCommit({ authorEmail: "87654321+littlemermaid@users.noreply.github.com" }),
		fakeCommit({ authorEmail: "25199993+noname@users.noreply.github.com" }),
		fakeCommit({ authorEmail: "scl@fictivecompany.com" }),
		fakeCommit({ authorEmail: "lme@fictivecompany.com" }),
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
		const commit = fakeCommit({ authorEmail: "claus@santasworkshop.com" })
		const actualConcerns = mapCommitsToConcerns([commit], blank)

		it("accepts every author's email address", () => {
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
				options: { patterns: [props.blankPattern, String.raw`\w+@fictivecompany\.com`] },
			},
		})
		const rejectedCommit = fakeCommit({ authorEmail: "claus@santasworkshop.com" })
		const acceptedCommit = fakeCommit({ authorEmail: "scl@fictivecompany.com" })
		const actualConcerns = mapCommitsToConcerns([rejectedCommit, acceptedCommit], withBlank)

		it("ignores the blank patterns and enforces the valid pattern", () => {
			expect(actualConcerns).toEqual<Concerns>([
				userIdentityConcern(rule, rejectedCommit, { field: "author:email" }),
			])
		})
	},
)
