import { beforeEach, vi } from "vitest"
import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"
// oxlint-disable-next-line no-restricted-imports -- Match the `package.json` import in `Package.ts`.
import packagejson from "../../../package.json" with { type: "json" }

vi.mock(import("#utilities/package/Package.ts"), () => ({
	get PACKAGE_VERSION(): SemanticVersionString {
		return mockedPackageVersion
	},
}))

let mockedPackageVersion = packagejson.version as SemanticVersionString

export function mockPackage(): void {
	beforeEach(() => {
		mockedPackageVersion = packagejson.version as SemanticVersionString
	})
}

export function mockPackageVersion(version: SemanticVersionString): void {
	mockedPackageVersion = version
}
