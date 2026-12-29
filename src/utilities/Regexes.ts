import { isNotBlankString, isNotEmptyString } from "#utilities/Arrays.ts"

/**
 * Creates a predicate that accepts strings satisfying at least one of the given patterns from start to end.
 * Each pattern is compiled separately to ensure that backreferences only refer to groups within the same pattern.
 * Returns `null` if every pattern is blank.
 */
export function fullRegexMatcher(patterns: Array<string>): ((value: string) => boolean) | null {
	const regexes = patterns
		.filter(isNotBlankString)
		.map((pattern) => new RegExp(`^(?:${pattern})$`, "u"))

	return regexes.length > 0
		? (value: string): boolean => regexes.some((regex) => regex.test(value))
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
