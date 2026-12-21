import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"
// oxlint-disable-next-line no-restricted-imports -- Access the `version` field directly from `package.json`.
import packagejson from "../../../package.json" with { type: "json" }

export function getPackageVersion(): SemanticVersionString {
	return packagejson.version as SemanticVersionString
}
