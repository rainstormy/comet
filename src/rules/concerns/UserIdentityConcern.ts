import type { Commit, Commits } from "#commits/Commit.ts"
import type { RulesetConfiguration } from "#configurations/RulesetConfiguration.ts"
import type { Concern } from "#rules/concerns/Concern.ts"
import type { CommitSha } from "#types/CommitSha.ts"
import { isNotBlankString } from "#utilities/Arrays.ts"
import { regexUnion } from "#utilities/Regexes.ts"

export type UserIdentityConcern = {
	location: "user-identity"
	key: `${CommitSha | "pending"}:B:${UserIdentityConcernField}:${UserIdentityConcernRuleKey}`
	rule: UserIdentityConcernRuleKey
	commitSha: CommitSha | null
	field: UserIdentityConcernField
}

export type UserIdentityConcernField =
	| "author:email"
	| "author:name"
	| "committer:email"
	| "committer:name"

export type UserIdentityConcernRuleKey =
	| "useAuthorEmailPatterns"
	| "useAuthorNamePatterns"
	| "useCommitterEmailPatterns"
	| "useCommitterNamePatterns"

export function* getUserIdentityConcerns(
	ruleset: RulesetConfiguration,
	commits: Commits,
	rule: UserIdentityConcernRuleKey,
	field: UserIdentityConcernField,
): Generator<Concern> {
	const configuration = ruleset[rule]

	if (configuration.level === "off") {
		return
	}

	const patterns = configuration.options.patterns.filter(isNotBlankString)

	if (patterns.length === 0) {
		return
	}

	const selectValue = selectValueOf(field)
	const concernedField = { field }

	const regex = new RegExp(`^${regexUnion(patterns)}$`, "u")

	for (const commit of commits) {
		if (!regex.test(selectValue(commit))) {
			yield userIdentityConcern(rule, commit.sha, concernedField)
		}
	}
}

function selectValueOf(field: UserIdentityConcernField): (commit: Commit) => string {
	switch (field) {
		case "author:email": {
			return (commit) => commit.authorEmail
		}
		case "author:name": {
			return (commit) => commit.authorName
		}
		case "committer:email": {
			return (commit) => commit.committerEmail
		}
		case "committer:name": {
			return (commit) => commit.committerName
		}
	}
}

export function userIdentityConcern(
	rule: UserIdentityConcernRuleKey,
	commitSha: CommitSha | null,
	props: Pick<UserIdentityConcern, "field">,
): UserIdentityConcern {
	return {
		location: "user-identity",
		key: `${commitSha ?? "pending"}:B:${props.field}:${rule}`,
		rule,
		commitSha,
		...props,
	}
}
