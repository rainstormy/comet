import { getGithubPullRequestCrudeCommits } from "#commits/github/GetGithubPullRequestCrudeCommits.ts"
import { DEFAULT_GITHUB_ACTIONS_CONFIGURATION } from "#configurations/defaults/DefaultGithubActionsConfiguration.ts"
import {
	type Configuration,
	formatConfigurationIssues,
	getConfiguration,
	getConfigurationPath,
} from "#configurations/GetConfiguration.ts"
import { program } from "#programs/Program.ts"
import {
	EXIT_CODE_GENERAL_ERROR,
	EXIT_CODE_INVALID_CONFIGURATION,
	type ExitCode,
} from "#types/ExitCode.ts"
import { assertError } from "#utilities/Assertions.ts"
import { InvalidConfigurationError } from "#utilities/configurations/InvalidConfigurationError.ts"
import { githubEnv } from "#utilities/github/env/GithubEnv.ts"
import { printGithubActionsError, printGithubActionsWarning } from "#utilities/logging/Logger.ts"
import { deepMerge } from "#utilities/Objects.ts"

/**
 * The GitHub REST API lists at most 250 commits for a pull request.
 *
 * @see https://docs.github.com/en/rest/pulls/pulls?apiVersion=2026-03-10#list-commits-on-a-pull-request
 */
const GITHUB_API_PULL_REQUEST_COMMIT_LIMIT = 250

export async function githubActionsProgram(): Promise<ExitCode> {
	try {
		const [crudeCommits, configuration] = await Promise.all([
			getGithubPullRequestCrudeCommits(),
			resolveConfiguration(),
		])

		if (crudeCommits.length >= GITHUB_API_PULL_REQUEST_COMMIT_LIMIT) {
			printGithubActionsWarning(
				`Only the first ${GITHUB_API_PULL_REQUEST_COMMIT_LIMIT} commits of the pull request were checked. This is a GitHub REST API limit.`,
			)
		}

		// Logs of workflow runs in GitHub Actions do not support OSC 8 hyperlinks.
		return await program(crudeCommits, configuration, { ruleLinkStyle: "plain" })
	} catch (error) {
		assertError(error)
		printGithubActionsError(error.message)
		return error instanceof InvalidConfigurationError
			? EXIT_CODE_INVALID_CONFIGURATION
			: EXIT_CODE_GENERAL_ERROR
	}
}

async function resolveConfiguration(): Promise<Configuration> {
	const defaultConfiguration = DEFAULT_GITHUB_ACTIONS_CONFIGURATION
	const configPath = githubEnv().configPath
	const path = await getConfigurationPath(configPath !== null ? [configPath] : [], false)

	if (path === null) {
		return defaultConfiguration
	}

	const jsonConfiguration = await getConfiguration(path)
	const formattedIssues = formatConfigurationIssues(jsonConfiguration)

	if (formattedIssues !== "") {
		printGithubActionsWarning(formattedIssues)
	}

	return deepMerge(defaultConfiguration, jsonConfiguration)
}
