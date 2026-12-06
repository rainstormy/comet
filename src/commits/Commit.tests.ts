import { describe, expect, it } from "vitest"
import { mapCrudeCommitToCommit } from "#commits/Commit.ts"
import { fakeCrudeCommit } from "#commits/CrudeCommit.fakes.ts"
import { fakeTokenConfiguration } from "#commits/TokenConfiguration.fakes.ts"
import { fakeCommitSha } from "#types/CommitSha.fakes.ts"
import type { CommitSha } from "#types/CommitSha.ts"

const configuration = fakeTokenConfiguration()

describe.each`
	sha
	${fakeCommitSha()}
	${fakeCommitSha()}
`("when the commit SHA is $sha", (props: { sha: CommitSha }) => {
	const crudeCommit = fakeCrudeCommit({ sha: props.sha })

	it("preserves the commit SHA", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.sha).toBe(props.sha)
	})
})

describe("when the commit has no parents", () => {
	const crudeCommit = fakeCrudeCommit({ parents: [] })

	it("is not a merge commit", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.isMergeCommit).toBe(false)
	})
})

describe("when the commit has one parent", () => {
	const crudeCommit = fakeCrudeCommit({ parents: [fakeCommitSha()] })

	it("is not a merge commit", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.isMergeCommit).toBe(false)
	})
})

describe("when the commit has two parents", () => {
	const crudeCommit = fakeCrudeCommit({ parents: [fakeCommitSha(), fakeCommitSha()] })

	it("is a merge commit", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.isMergeCommit).toBe(true)
	})
})

describe("when the commit has three parents", () => {
	const crudeCommit = fakeCrudeCommit({
		parents: [fakeCommitSha(), fakeCommitSha(), fakeCommitSha()],
	})

	it("is a merge commit", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.isMergeCommit).toBe(true)
	})
})

describe.each`
	authorName
	${"tmnt"}
	${"renovate[bot]"}
	${"Nimbus (Bot)"}
`("when the author's name is $authorName", (props: { authorName: string }) => {
	const crudeCommit = fakeCrudeCommit({ authorName: props.authorName })

	it("preserves the author's name", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.authorName).toBe(props.authorName)
	})
})

describe.each`
	authorEmail
	${"tmnt@fastforward.com"}
	${"29139614+renovate[bot]@users.noreply.github.com"}
	${"146315497+rainstormybot-nimbus@users.noreply.github.com"}
`("when the author's email address is $authorEmail", (props: { authorEmail: string }) => {
	const crudeCommit = fakeCrudeCommit({ authorEmail: props.authorEmail })

	it("preserves the author's email address", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.authorEmail).toBe(props.authorEmail)
	})
})

describe.each`
	committerName
	${"baxter.stockman"}
	${"GitHub"}
	${"Michelangelo di Lodovico Buonarroti Simoni"}
`("when the committer's name is $committerName", (props: { committerName: string }) => {
	const crudeCommit = fakeCrudeCommit({ committerName: props.committerName })

	it("preserves the committer's name", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.committerName).toBe(props.committerName)
	})
})

describe.each`
	committerEmail
	${"baxter.stockman@fastforward.com"}
	${"noreply@github.com"}
	${"28317649+cowabunga@users.noreply.github.com"}
`("when the committer's email address is $committerEmail", (props: { committerEmail: string }) => {
	const crudeCommit = fakeCrudeCommit({ committerEmail: props.committerEmail })

	it("preserves the committer's email address", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.committerEmail).toBe(props.committerEmail)
	})
})

describe("when the commit has a signature", () => {
	const crudeCommit = fakeCrudeCommit({
		signatures: [
			"-----BEGIN SSH SIGNATURE-----\n" +
				"MzEwM2JkMTMtNmJiMy00N2YxLWEyNTUtOWMxZmFmYTAyMGZlNDI3MWYyMmEtMjU4MS00YTky\n" +
				"LWFhNTEtMjI5YjRiZWIxYzMxNTZiMzAwYmMtYmU5ZC00NjUxLWFmODAtY2U3N2I2NmZmNDIy\n" +
				"-----END SSH SIGNATURE-----",
		],
	})

	it("has a signature", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.hasSignature).toBe(true)
	})
})

describe("when the commit has signatures for both SHA-1 and SHA-256", () => {
	const crudeCommit = fakeCrudeCommit({
		signatures: [
			"-----BEGIN SSH SIGNATURE-----\n" +
				"YTc0ZWQ5NjEtM2RjMi00YjA0LWE4NGQtOWY3ZDQ5NjM2NWJh\n" +
				"-----END SSH SIGNATURE-----",
			"-----BEGIN SSH SIGNATURE-----\n" +
				"OGE0NjE0ZGQtNjJiNC00ZWMxLWI1ZDEtOWYxNmE4NzA0YmQz\n" +
				"-----END SSH SIGNATURE-----",
		],
	})

	it("has a signature", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.hasSignature).toBe(true)
	})
})

describe("when the commit has no signatures", () => {
	const crudeCommit = fakeCrudeCommit({ signatures: [] })

	it("does not have a signature", () => {
		const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
		expect(commit.hasSignature).toBe(false)
	})
})

describe.each`
	message                                                           | expectedRawSubject                    | expectedRawBodyLines
	${""}                                                             | ${""}                                 | ${[]}
	${"Release the robot butler"}                                     | ${"Release the robot butler"}         | ${[]}
	${"Release the robot butler\n"}                                   | ${"Release the robot butler"}         | ${[""]}
	${"Teach the sloth to sprint\n\nIt takes  a while.\n  Patience!"} | ${"Teach the sloth to sprint"}        | ${["", "It takes  a while.", "  Patience!"]}
	${"Add \u2764\uFE0F to the footer"}                               | ${"Add \u2764\uFE0F to the footer"}   | ${[]}
	${"Welcome \u{1F469}\u200D\u{1F4BB}\n\nServe cafe\u0301 au lait"} | ${"Welcome \u{1F469}\u200D\u{1F4BB}"} | ${["", "Serve cafe\u0301 au lait"]}
`(
	"when the commit message is $message",
	(props: { message: string; expectedRawSubject: string; expectedRawBodyLines: Array<string> }) => {
		const crudeCommit = fakeCrudeCommit({ message: props.message })

		it("preserves the raw subject as committed", () => {
			const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
			expect(commit.rawSubject).toBe(props.expectedRawSubject)
		})

		it("preserves the raw body lines as committed", () => {
			const commit = mapCrudeCommitToCommit(crudeCommit, configuration)
			expect(commit.rawBodyLines).toEqual(props.expectedRawBodyLines)
		})
	},
)
