import { link } from "ansis"
import { beforeEach, describe, expect, it } from "vitest"
import { ALL_RULE_KEYS, type RuleKey } from "#configurations/RulesetConfiguration.ts"
import { ruleLink } from "#rules/reports/RuleLink.ts"
import { mockPackageVersion } from "#utilities/package/Package.fakes.ts"
import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"
import { capitalise } from "#utilities/Strings.ts"

describe.each`
	packageVersion
	${"1.0.0"}
	${"2.1.6"}
	${"3.4.5-beta.2"}
`(
	"when the package version is $packageVersion",
	(props: { packageVersion: SemanticVersionString }) => {
		beforeEach(() => {
			mockPackageVersion(props.packageVersion)
		})

		describe.each(ALL_RULE_KEYS)(
			"and there is a link to the rule documentation of '%s'",
			(rule: RuleKey) => {
				const expectedUrl = `https://github.com/rainstormy/comet/blob/v${props.packageVersion}/docs/rules/${capitalise(rule)}.md`

				it("embeds a clickable OSC 8 hyperlink into the rule key in the 'hyperlink' style, which is the default", () => {
					expect(ruleLink(rule, "hyperlink")).toBe(link(expectedUrl, `(${rule})`))
					expect(ruleLink(rule)).toBe(ruleLink(rule, "hyperlink"))
				})

				it("prints the rule key and documentation URL as plain text in the 'plain' style", () => {
					expect(ruleLink(rule, "plain")).toBe(`(${rule}) ${expectedUrl}`)
				})
			},
		)
	},
)
