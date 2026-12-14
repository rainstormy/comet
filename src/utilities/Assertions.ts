export function requireNotNullish<Value>(
	value: Value | null | undefined,
	errorMessage?: (invalidValue: null | undefined) => string,
): Value {
	assertNotNullish(value, errorMessage)
	return value
}

export function assertNotNullish<Value>(
	value: Value | null | undefined,
	errorMessage: (invalidValue: null | undefined) => string = (invalidValue: null | undefined) =>
		`Expected a not-nullish value, but got ${invalidValue}`,
): asserts value is Value {
	if (value === null) {
		throw new Error(errorMessage(null))
	} else if (value === undefined) {
		throw new Error(errorMessage(undefined))
	}
}

export function assertError(error: unknown): asserts error is Error {
	if (!(error instanceof Error)) {
		throw error
	}
}
