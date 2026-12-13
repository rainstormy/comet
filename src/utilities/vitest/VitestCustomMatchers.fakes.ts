import type { MatcherResult, MatcherState } from "vitest"
import {
	type TokenType,
	type Tokens,
	isNotToken,
	isToken,
	tokenOf,
	tokenRangeEnd,
} from "#commits/Token.ts"
import type { NonEmptyArray } from "#utilities/Arrays.ts"

export function toContainToken(
	this: MatcherState,
	received: unknown,
	...desiredTypes: NonEmptyArray<TokenType>
): MatcherResult {
	const pass = Array.isArray(received) && received.flat().some(isToken(...desiredTypes))

	const withoutDesiredTokens =
		this.isNot && Array.isArray(received)
			? received.flat().filter(isNotToken(...desiredTypes))
			: null

	return {
		pass,
		message: (): string => {
			const formattedTypes = desiredTypes.map((type) => `'${type}'`).join(" or ")
			return `expected tokens ${this.isNot ? "not " : ""}to contain ${formattedTypes}`
		},
		actual: received,
		expected: withoutDesiredTokens,
	}
}

/**
 * Verifies that the line of tokens start at index 0, that each token range spans exactly as many UTF-16 code units as the token value, and that each token starts where the previous token ends.
 */
export function toHaveContiguousTokenRanges(this: MatcherState, received: Tokens): MatcherResult {
	const contiguousTokens: Tokens = []

	for (const token of received) {
		contiguousTokens.push(tokenOf(token.type, token.value, tokenRangeEnd(contiguousTokens)))
	}

	return {
		pass: this.equals(received, contiguousTokens),
		message: () =>
			`expected tokens ${this.isNot ? "not " : ""}to have contiguous ranges that match their values`,
		actual: received,
		expected: contiguousTokens,
	}
}
