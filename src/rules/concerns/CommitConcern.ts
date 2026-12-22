import type { Commit } from "#commits/Commit.ts"
import type { CommitSha } from "#types/CommitSha.ts"

export type CommitConcern = {
	location: "commit"
	key: `${CommitSha | "pending"}:A:${CommitConcernRuleKey}`
	rule: CommitConcernRuleKey
	commit: Commit
}

export type CommitConcernRuleKey =
	| "noExcessiveCommitsPerBranch"
	| "noMergeCommits"
	| "noRepeatedSubjects"
	| "useSignedCommits"

export function commitConcern(rule: CommitConcernRuleKey, commit: Commit): CommitConcern {
	return { location: "commit", key: `${commit.sha ?? "pending"}:A:${rule}`, rule, commit }
}
