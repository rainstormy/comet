import type { Commits } from "#commits/Commit.ts"
import type { RulesetConfiguration } from "#configurations/RulesetConfiguration.ts"
import type { Concern } from "#rules/concerns/Concern.ts"
import { getUserIdentityConcerns } from "#rules/concerns/UserIdentityConcern.ts"

/**
 * Rejects commits where the author's name does not match one of the configured regex patterns.
 *
 * ## Rationale
 *
 * Restricting names to a trusted pattern keeps the commit history attributable and standardised for tooling and automated reports.
 * For example, by requiring authors to use a specific name format.
 *
 * It can prevent web-based edits and other kinds of automation from committing to the repository.
 * It can also prevent exposing private usernames in a public repository when the author has misconfigured Git.
 *
 * ## How to fix
 *
 * Update the author's name.
 *
 * ### Command-line interface (CLI)
 *
 * 1. Change your Git name to match one of the configured patterns, for instance:
 *
 *    ```shell
 *    git config --global user.name 'Santa Claus'
 *    ```
 *
 *    (omit the `--global` flag to change the name in the current repository only)
 *
 * 2. Rebase interactively from (the parent of) the commit SHA, for instance:
 *
 *    ```shell
 *    git rebase --interactive '7e0ff1ce^'
 *    ```
 *
 * 3. Set the commit to `edit`, then save and close the editor to proceed:
 *
 *    ```
 *    edit 7e0ff1ce Welcome to my convenience store
 *    ```
 *
 * 4. When the rebase pauses, update the author by amending the commit:
 *
 *    ```shell
 *    git commit --amend --reset-author --no-edit
 *    ```
 *
 * 5. Complete the rebase:
 *
 *    ```shell
 *    git rebase --continue
 *    ```
 *
 * 6. Force-push the rewritten branch to the remote repository:
 *
 *    ```shell
 *    git push --force-with-lease
 *    ```
 *
 * ## Options
 *
 * - `patterns` (array of strings): Regular expression patterns to accept. A pattern must match the entire name. If empty, every name is accepted. Default value: `[]`.
 *
 * ```json
 * {
 *   "rules": {
 *     "useAuthorNamePatterns": {
 *       "level": "error",
 *       "options": {
 *         "patterns": []
 *       }
 *     }
 *   }
 * }
 * ```
 *
 * ## Examples
 *
 * Rule configuration:
 *
 * ```json
 * "patterns": ["\\p{Lu}.*\\s.+", "dependabot\\[bot\\]", "renovate\\[bot\\]"]
 * ```
 *
 * The following examples display the `author` header of the commit rather than the commit message.
 *
 * ### Rejected ⛔️
 *
 * ```
 * author: santa claus <email>
 * ```
 *
 * ```
 * author: Jeanne <email>
 * ```
 *
 * ```
 * author: dependabot <email>
 * ```
 *
 * ### Accepted ✅
 *
 * ```
 * author: The Little Mermaid <email>
 * ```
 *
 * ```
 * author: Jeanne d'Arc <email>
 * ```
 *
 * ```
 * author: dependabot[bot] <email>
 * ```
 *
 * ## Related rules
 *
 * - [useAuthorEmailPatterns](./UseAuthorEmailPatterns.md)
 * - [useCommitterEmailPatterns](./UseCommitterEmailPatterns.md)
 * - [useCommitterNamePatterns](./UseCommitterNamePatterns.md)
 */
export function* useAuthorNamePatterns(
	commits: Commits,
	ruleset: RulesetConfiguration,
): Generator<Concern> {
	yield* getUserIdentityConcerns(ruleset, commits, "useAuthorNamePatterns", "author:name")
}
