import * as v from "valibot"
import { assertError } from "#utilities/Assertions.ts"
import type { GithubUrlString } from "#utilities/github/api/GithubUrlString.ts"
import { githubEnv } from "#utilities/github/env/GithubEnv.ts"

export type GithubQueryParams = Partial<{
	/**
	 * The number of items per page (`per_page`). The GitHub REST API allows at most 100.
	 */
	pageSize: number
}>

const nextPageRegex = /<(?<nextResourceUrl>\S*)>; rel="next"/iu

/**
 * Retrieves a paginated resource from the GitHub REST API and returns a flattened array.
 *
 * @see https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api?apiVersion=2026-03-10#example-creating-a-pagination-method
 */
export async function fetchGithubResourceDto<Schema extends v.GenericSchema>(
	schema: Schema,
	resourceUrl: `${GithubUrlString}/${string}`,
	queryParams: GithubQueryParams = {},
): Promise<Array<v.InferOutput<Schema>>> {
	const env = githubEnv()
	const pageSize = queryParams.pageSize ?? 0

	const arraySchema = v.array(schema)
	const checkedPages: Array<Array<v.InferOutput<Schema>>> = []

	let nextResourceUrl: string | null =
		pageSize > 0 ? `${resourceUrl}?per_page=${pageSize}` : resourceUrl

	while (nextResourceUrl !== null) {
		// oxlint-disable-next-line eslint/no-await-in-loop -- The paginated API makes each loop iteration depend on the result of the previous iteration.
		const response: Response = await fetchGithubResource(nextResourceUrl, env.__secretToken__)

		if (!response.ok) {
			throw new Error(
				`Failed to fetch '${nextResourceUrl}': ${response.status} ${response.statusText}`,
			)
		}

		// oxlint-disable-next-line eslint/no-await-in-loop -- Await each page sequentially to ensure that a rejection never goes unhandled while the next page is being fetched.
		checkedPages.push(await parseGithubResponse(response, nextResourceUrl, arraySchema))

		const link = response.headers.get("link")
		const nextPageMatch = link !== null ? nextPageRegex.exec(link) : null

		nextResourceUrl = nextPageMatch?.groups?.nextResourceUrl ?? null
	}

	return checkedPages.flat()
}

async function parseGithubResponse<Schema extends v.GenericSchema>(
	response: Response,
	url: string,
	schema: Schema,
): Promise<v.InferOutput<Schema>> {
	try {
		const data: unknown = await response.json()
		return v.parse(schema, data)
	} catch (error) {
		assertError(error)
		throw new Error(`Failed to parse the response from '${url}': ${error.message}`, {
			cause: error,
		})
	}
}

async function fetchGithubResource(url: string, secretToken: string): Promise<Response> {
	try {
		return await fetch(url, {
			headers: {
				accept: "application/vnd.github+json",
				authorization: `Bearer ${secretToken}`,
				"x-github-api-version": "2026-03-10",
			},
		})
	} catch (error) {
		assertError(error)
		throw new Error(`Failed to fetch '${url}': ${error.message}`, { cause: error })
	}
}
