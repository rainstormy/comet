import { vi } from "vitest"
import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"
// oxlint-disable-next-line no-restricted-imports -- Match the `package.json` import in `Package.ts`.
import packagejson from "../../../package.json" with { type: "json" }

export function mockPackageVersion(version: SemanticVersionString): void {
	vi.spyOn(packagejson, "version", "get").mockReturnValue(version)
}
