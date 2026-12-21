import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"
// oxlint-disable-next-line no-restricted-imports -- Access the `version` field directly from `package.json`.
import packagejson from "../../../package.json" with { type: "json" }

/**
 * Declared in `vite.config.ts` as a statically replaceable constant.
 * At build-time, it contains the current value of the `version` field of `package.json`.
 * It is undefined on runtime, including when running the source code directly, e.g. `node src/main-cli.ts`.
 */
declare const BUILD_PACKAGE_VERSION: SemanticVersionString | undefined

/**
 * The current value of the `version` field of `package.json`.
 *
 * CAUTION: Use this constant directly to help the minifier inline it into a static string.
 * Wrapping it in an intermediate function prevents proper minification.
 */
export const PACKAGE_VERSION: SemanticVersionString =
	typeof BUILD_PACKAGE_VERSION === "string"
		? BUILD_PACKAGE_VERSION
		: (packagejson.version as SemanticVersionString)
