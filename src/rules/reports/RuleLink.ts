import { link } from "ansis"
import type { RuleKey } from "#configurations/RulesetConfiguration.ts"
import { PACKAGE_VERSION } from "#utilities/package/Package.ts"
import type { SemanticVersionString } from "#utilities/SemanticVersion.ts"

/**
 * - `hyperlink`: Embeds a clickable hyperlink into the rule name. For terminals that support OSC 8 sequences.
 * - `plain`: Renders the documentation URL as autolinkable plain text after the rule name. For logs that do not render hyperlinks such as GitHub Actions.
 */
export type RuleLinkStyle = "hyperlink" | "plain"

export function ruleLink(rule: RuleKey, style: RuleLinkStyle = "hyperlink"): string {
	const docsUrl = ruleDocsUrl(rule)
	return style === "hyperlink" ? link(docsUrl, `(${rule})`) : `(${rule}) ${docsUrl}`
}

type RuleDocsUrlString =
	`https://github.com/rainstormy/comet/blob/v${SemanticVersionString}/docs/rules/${Capitalize<RuleKey>}.md`

function ruleDocsUrl(rule: RuleKey): RuleDocsUrlString {
	// CAUTION: The Socket vulnerability scanner dislikes URLs constructed from string fragments.
	// Declaring each URL string separately helps the minifier inline the package version statically into a complete string.
	switch (rule) {
		case "noBlankSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoBlankSubjects.md`
		}
		case "noCapitalisedSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoCapitalisedSubjects.md`
		}
		case "noExcessiveBlankLines": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoExcessiveBlankLines.md`
		}
		case "noExcessiveCommitsPerBranch": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoExcessiveCommitsPerBranch.md`
		}
		case "noExcessiveWhitespace": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoExcessiveWhitespace.md`
		}
		case "noMergeCommits": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoMergeCommits.md`
		}
		case "noRepeatedSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoRepeatedSubjects.md`
		}
		case "noRestrictedTrailers": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoRestrictedTrailers.md`
		}
		case "noRevertReverts": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoRevertReverts.md`
		}
		case "noSingleWordSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoSingleWordSubjects.md`
		}
		case "noSquashMarkers": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoSquashMarkers.md`
		}
		case "noUnexpectedPunctuation": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/NoUnexpectedPunctuation.md`
		}
		case "useAuthorEmailPatterns": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseAuthorEmailPatterns.md`
		}
		case "useAuthorNamePatterns": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseAuthorNamePatterns.md`
		}
		case "useCapitalisedSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseCapitalisedSubjects.md`
		}
		case "useCommitterEmailPatterns": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseCommitterEmailPatterns.md`
		}
		case "useCommitterNamePatterns": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseCommitterNamePatterns.md`
		}
		case "useConciseSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseConciseSubjects.md`
		}
		case "useConventionalCommits": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseConventionalCommits.md`
		}
		case "useEmptyLineBeforeBody": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseEmptyLineBeforeBody.md`
		}
		case "useImperativeSubjects": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseImperativeSubjects.md`
		}
		case "useIssueLinks": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseIssueLinks.md`
		}
		case "useLineWrapping": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseLineWrapping.md`
		}
		case "useSignedCommits": {
			return `https://github.com/rainstormy/comet/blob/v${PACKAGE_VERSION}/docs/rules/UseSignedCommits.md`
		}
	}
}
