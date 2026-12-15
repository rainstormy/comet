import type { JsonValue } from "#types/JsonValue.ts"
import { isNotNullish, splitToChunks } from "#utilities/Arrays.ts"
import type { GithubUrlString } from "#utilities/github/api/GithubUrlString.ts"
import { githubEnv } from "#utilities/github/env/GithubEnv.ts"
import {
	mockFetchError,
	mockFetchableJsonResource,
	mockFetchableTextResource,
} from "#utilities/http/Fetch.fakes.ts"

/**
 * Mocks a paginated resource.
 */
export function mockGithubResourceDto(
	url: `${GithubUrlString}/${string}`,
	items: Array<JsonValue>,
	options: { pageSize?: number } = {},
): void {
	const { pageSize = 100 } = options

	if (items.length === 0) {
		mockFetchableJsonResource(
			{ url: `${url}?per_page=100`, headers: expectedRequestHeaders() },
			{
				body: [],
				headers: {
					link: linkHeader({ url, pageSize, pageNumber: 1, pageCount: 1 }),
				},
			},
		)
		return
	}

	const pages = [...splitToChunks(items, pageSize)]
	const pageCount = pages.length

	for (const [index, page] of pages.entries()) {
		const pageNumber = index + 1

		mockFetchableJsonResource(
			{
				url:
					pageNumber === 1
						? `${url}?per_page=100`
						: `${url}?per_page=${pageSize}&page=${pageNumber}`,
				headers: expectedRequestHeaders(),
			},
			{
				body: page,
				headers: {
					link: linkHeader({ url, pageSize, pageNumber, pageCount }),
				},
			},
		)
	}
}

/**
 * Mocks a paginated resource with a malformed page 1 and a well-formed, but delayed, page 2.
 */
export function mockMalformedGithubResourceDto(
	url: `${GithubUrlString}/${string}`,
	props: { firstPage: { text: string } },
): void {
	const pageSize = 1
	const pageCount = 2

	mockFetchableTextResource(
		{ url: `${url}?per_page=100`, headers: expectedRequestHeaders() },
		{
			text: props.firstPage.text,
			headers: { link: linkHeader({ url, pageSize, pageNumber: 1, pageCount }) },
		},
	)
	mockFetchableJsonResource(
		{ url: `${url}?per_page=${pageSize}&page=2`, headers: expectedRequestHeaders() },
		{
			body: [],
			headers: { link: linkHeader({ url, pageSize, pageNumber: 2, pageCount }) },
			delayMillis: 10,
		},
	)
}

function linkHeader(props: {
	url: `${GithubUrlString}/${string}`
	pageSize: number
	pageNumber: number
	pageCount: number
}): string {
	return [
		props.pageNumber > 1
			? `<${props.url}?per_page=${props.pageSize}&page=${props.pageNumber - 1}>; rel="prev"`
			: null,
		props.pageNumber < props.pageCount
			? `<${props.url}?per_page=${props.pageSize}&page=${props.pageNumber + 1}>; rel="next"`
			: null,
		`<${props.url}?per_page=${props.pageSize}&page=${props.pageCount}>; rel="last"`,
		`<${props.url}?per_page=${props.pageSize}&page=1>; rel="first"`,
	]
		.filter(isNotNullish)
		.join(", ")
}

export function mockNonexistingGithubResourceDto(
	url: `${GithubUrlString}/${string}`,
	props: {
		documentationUrl: string
	},
): void {
	mockFetchableJsonResource(
		{ url: `${url}?per_page=100`, headers: expectedRequestHeaders() },
		{
			body: {
				message: "Not Found",
				documentation_url: props.documentationUrl,
				status: "404",
			},
			statusCode: 404,
		},
	)
}

export function mockSabotagedGithubResourceDto(url: `${GithubUrlString}/${string}`): void {
	mockFetchError(
		{ url: `${url}?per_page=100`, headers: expectedRequestHeaders() },
		new TypeError("fetch failed"),
	)
}

function expectedRequestHeaders(): Record<string, string> {
	const env = githubEnv()
	return {
		accept: "application/vnd.github+json",
		authorization: `Bearer ${env.__secretToken__}`,
		"x-github-api-version": "2026-03-10",
	}
}
