import * as v from "valibot"

// oxlint-disable-next-line typescript/explicit-function-return-type -- Rely on type inference for Valibot schemas.
export function regexPatternArray() {
	const errorMessage = "an array of strings"

	return v.array(
		v.pipe(
			v.string(errorMessage),
			v.check(isValidRegexPattern, "only contain valid regular expressions"),
			v.metadata({ format: "regex" }), // Expresses the custom check in the generated JSON Schema.
		),
		errorMessage,
	)
}

function isValidRegexPattern(pattern: string): boolean {
	try {
		return new RegExp(pattern, "u") instanceof RegExp
	} catch {
		return false
	}
}
