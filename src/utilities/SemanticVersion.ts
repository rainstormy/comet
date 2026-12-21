import { trimPrefix } from "#utilities/Strings.ts"

export type SemanticVersionString =
	| `${number}.${number}.${number}`
	| `${number}.${number}.${number}+${string}`
	| `${number}.${number}.${number}-${string}`
	| `${number}.${number}.${number}-${string}+${string}`

export function extractSemanticVersion(value: string): SemanticVersionString {
	if (!isSemanticVersion(value)) {
		throw new Error(`'${value}' is not a semantic version number`)
	}
	return trimPrefix(value, "v") as SemanticVersionString
}

export function isSemanticVersion(value: string): value is `${"" | "v"}${SemanticVersionString}` {
	const semver = /^v?(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9a-z.-]*)?$/u
	return semver.test(value)
}
