import { isNotBlankString, isNotEmptyString } from "#utilities/Arrays.ts"

/**
 * Creates a regular expression that accepts strings satisfying at least one of the given patterns from start to end.
 * Returns `null` if every pattern is blank.
 */
export function fullMatchRegex(patterns: Array<string>): RegExp | null {
	const nonBlankPatterns = patterns.filter(isNotBlankString)

	return nonBlankPatterns.length > 0
		? new RegExp(`^(?:${regexUnion(nonBlankPatterns)})$`, "u")
		: null
}

export function regexEnum(literals: Array<string>): string {
	return literals
		.filter(isNotEmptyString)
		.map((literal) => RegExp.escape(literal))
		.join("|")
}

export function regexUnion(
	alternatives: Array<string>,
	options: Partial<{ preserveCapturingGroups?: boolean }> = {},
): string {
	const preserveCapturingGroups = options.preserveCapturingGroups ?? false
	const nonEmptyAlternatives = alternatives.filter(isNotEmptyString)

	return preserveCapturingGroups
		? nonEmptyAlternatives.join("|")
		: nonEmptyAlternatives.map((alternative) => `(?:${alternative})`).join("|")
}
