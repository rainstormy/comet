import type { Commit } from "#commits/Commit.ts"
import type { CharacterRange } from "#types/CharacterRange.ts"
import type { CommitSha } from "#types/CommitSha.ts"

export type BodyLineConcern = {
	location: "body-line"
	key: `${CommitSha | "pending"}:L${number}:C${CharacterRange[0]}-${CharacterRange[1]}:${BodyLineConcernRuleKey}`
	rule: BodyLineConcernRuleKey
	commit: Commit
	lineNumber: number
	range: CharacterRange
}

export type BodyLineConcernRuleKey =
	| "noExcessiveBlankLines"
	| "noExcessiveWhitespace"
	| "noRestrictedTrailers"
	| "useEmptyLineBeforeBody"
	| "useLineWrapping"

export function bodyLineConcern(
	rule: BodyLineConcernRuleKey,
	commit: Commit,
	props: Pick<BodyLineConcern, "lineNumber" | "range">,
): BodyLineConcern {
	return {
		location: "body-line",
		key: `${commit.sha ?? "pending"}:L${props.lineNumber}:C${props.range[0]}-${props.range[1]}:${rule}`,
		rule,
		commit,
		...props,
	}
}

export function bodyLineConcerns(
	rule: BodyLineConcernRuleKey,
	commit: Commit,
	props: Array<Pick<BodyLineConcern, "lineNumber" | "range">>,
): Array<BodyLineConcern> {
	return props.map((range) => bodyLineConcern(rule, commit, range))
}
