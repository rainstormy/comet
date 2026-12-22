import type { Commit } from "#commits/Commit.ts"
import type { CharacterRange } from "#types/CharacterRange.ts"
import type { CommitSha } from "#types/CommitSha.ts"

export type SubjectConcern = {
	location: "subject"
	key: `${CommitSha | "pending"}:C${CharacterRange[0]}-${CharacterRange[1]}:${SubjectConcernRuleKey}`
	rule: SubjectConcernRuleKey
	commit: Commit
	range: CharacterRange
}

export type SubjectConcernRuleKey =
	| "noBlankSubjects"
	| "noCapitalisedSubjects"
	| "noExcessiveWhitespace"
	| "noRevertReverts"
	| "noSingleWordSubjects"
	| "noSquashMarkers"
	| "noUnexpectedPunctuation"
	| "useCapitalisedSubjects"
	| "useConciseSubjects"
	| "useConventionalCommits"
	| "useImperativeSubjects"
	| "useIssueLinks"

export function subjectConcern(
	rule: SubjectConcernRuleKey,
	commit: Commit,
	props: Pick<SubjectConcern, "range">,
): SubjectConcern {
	return {
		location: "subject",
		key: `${commit.sha ?? "pending"}:C${props.range[0]}-${props.range[1]}:${rule}`,
		rule,
		commit,
		...props,
	}
}

export function subjectConcerns(
	rule: SubjectConcernRuleKey,
	commit: Commit,
	ranges: Array<CharacterRange>,
): Array<SubjectConcern> {
	return ranges.map((range) => subjectConcern(rule, commit, { range }))
}
