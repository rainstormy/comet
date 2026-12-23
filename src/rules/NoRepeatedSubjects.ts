import type { Commits } from "#commits/Commit.ts"
import { isToken } from "#commits/Token.ts"
import type { RuleKey, RulesetConfiguration } from "#configurations/RulesetConfiguration.ts"
import { commitConcern } from "#rules/concerns/CommitConcern.ts"
import type { Concern } from "#rules/concerns/Concern.ts"

/**
 * Rejects subjects equal to a previous subject in the current branch.
 *
 * ## Rationale
 *
 * The subject is the first line of the commit message.
 * It is what readers see most often when scanning the commit history.
 *
 * A unique subject makes the commit distinguishable from other commits.
 * This keeps the commit history readable and makes the commit easier to find.
 *
 * Sometimes, a duplicated subject is meant to amend a previous commit.
 * In those cases, it should start with a squash marker such as `amend!`, `fixup!`, or `squash!` to make the intent clear and to enable tools for interactive rebasing.
 *
 * ## How to fix
 *
 * Change the subject to be unique in the current branch or add `fixup!` at the beginning.
 *
 * ### Command-line interface (CLI)
 *
 * 1. Rebase interactively from (the parent of) the commit SHA, for instance:
 *
 *    ```shell
 *    git rebase --interactive '7e0ff1ce^'
 *    ```
 *
 * 2. Set the commit to `reword`, then save and close the editor to proceed:
 *
 *    ```
 *    reword 7e0ff1ce Welcome to my convenience store
 *    ```
 *
 *    To combine the commit with the previous commit immediately, set the commit to `fixup` instead:
 *
 *    ```
 *    fixup 7e0ff1ce Welcome to my convenience store
 *    ```
 *
 * 3. For `reword`, in the commit message editor, change the subject (i.e. the first line) to be unique in the current branch or add `fixup!` at the beginning.
 *    Then save and close the editor to complete the rebase.
 *
 * 4. Force-push the rewritten branch to the remote repository:
 *
 *    ```shell
 *    git push --force-with-lease
 *    ```
 *
 * ### JetBrains IDEs (IntelliJ IDEA, WebStorm, etc.)
 *
 * 1. In the Git tool window, right-click the commit and select **Edit Commit Message...**.
 *    Change the subject (i.e. the first line) to be unique in the current branch or add `fixup!` at the beginning.
 *
 * 2. Select **Git** > **Push...** > **Force Push** to force-push the rewritten branch to the remote repository.
 *
 * ## Remarks
 *
 * It is case-insensitive, disregards leading and trailing whitespace, and collapses blocks of whitespace into a single space,.
 * Whitespace inside inline code phrases (enclosed in backticks) remains significant.
 *
 * The following kinds of commits are always accepted:
 *
 * - Merge commits, i.e. commits with more than one parent.
 * - Revert commits, e.g. `Revert "..."`.
 * - Commits with squash markers, e.g. `fixup!` and `squash!`.
 *
 * ## Options
 *
 * This rule has no configurable options.
 *
 * ```json
 * {
 *   "rules": {
 *     "noRepeatedSubjects": {
 *       "level": "error",
 *       "options": {}
 *     }
 *   }
 * }
 * ```
 *
 * ## Examples
 *
 * ### Rejected ⛔️
 *
 * 1. ```
 *    GL-27 Make some toast
 *    ```
 *
 * 2. ```
 *    GL-27   make  some    toast
 *    ```
 *
 * 3. ```
 *    GL-27 Make some toast
 *    ```
 *
 * ### Accepted ✅
 *
 * 1. ```
 *    Label the mystery switch
 *    ```
 *
 * 2. ```
 *    fixup! Label the mystery switch
 *    ```
 *
 * 3. ```
 *    fixup! Label the mystery switch
 *    ```
 *
 * 4. ```
 *    Make a synchronous request
 *    ```
 *
 * 5. ```
 *    Make asynchronous request
 *    ```
 */
export function* noRepeatedSubjects(
	commits: Commits,
	ruleset: RulesetConfiguration,
): Generator<Concern> {
	const rule: RuleKey = "noRepeatedSubjects"
	const configuration = ruleset[rule]

	if (configuration.level === "off") {
		return
	}

	const previousSubjects = new Set<string>()

	for (const commit of commits) {
		if (commit.subject.some(isToken("revert", "squash"))) {
			continue
		}

		const canonicalSubject = commit.subject
			.map((token) => (token.type === "whitespace" ? " " : token.value))
			.join("")
			.trim()
			.toLowerCase()

		if (previousSubjects.has(canonicalSubject) && !commit.isMergeCommit) {
			yield commitConcern(rule, commit)
		}

		previousSubjects.add(canonicalSubject)
	}
}
