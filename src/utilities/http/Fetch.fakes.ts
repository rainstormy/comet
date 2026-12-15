import { beforeEach, vi } from "vitest"
import type { HttpMethod } from "#types/HttpMethod.ts"
import {
	HTTP_200_OK,
	HTTP_301_MOVED_PERMANENTLY,
	type HttpStatusCode,
	httpStatusTextFromCode,
} from "#types/HttpStatusCode.ts"
import type { JsonValue } from "#types/JsonValue.ts"
import { assertNotNullish } from "#utilities/Assertions.ts"
import { deepEquals } from "#utilities/Comparisons.ts"
import { delay } from "#utilities/Promises.ts"

const responsesByUrl = new Map<
	`${HttpMethod} ${string}`,
	Array<{
		request: Omit<RequestOptions, "method">
		delayMillis: number
		response: Response | Error
	}>
>()

export function mockFetch(): void {
	beforeEach(() => {
		responsesByUrl.clear()
		vi.stubGlobal(
			"fetch",
			async (url: string, options?: RequestOptions): ReturnType<typeof fetch> => {
				const { response, delayMillis } = getResponseByUrl(url, options)

				if (delayMillis > 0) {
					await delay(delayMillis)
				}
				if (response instanceof Error) {
					throw response
				}
				return response
			},
		)
	})
}

type RequestOptions = {
	headers?: Record<string, string>
	method?: HttpMethod
}

type ResponseOptions = {
	response: Response | Error
	delayMillis: number
}

const INDENT = "  "

function getResponseByUrl(url: string, options: RequestOptions = {}): ResponseOptions {
	const { headers: actualHeaders, method: actualMethod = "GET" } = options

	const potentialResponses =
		responsesByUrl.get(`${actualMethod} ${url}`) ??
		responsesByUrl.get(`${actualMethod} ${trimQueryString(url)}`) ??
		null

	if (potentialResponses === null) {
		throw new Error(
			`Unexpected ${actualMethod} request to ${url}\n\nExpected requests in the scope of this test case:\n${getExpectedRequests()}\n\n`,
		)
	}

	const matchingResponse =
		potentialResponses.find(({ request }) => deepEquals(actualHeaders, request.headers)) ?? null

	if (matchingResponse !== null) {
		return matchingResponse
	}

	throw new Error(
		`Unexpected headers in ${actualMethod} request to ${url}:\n${INDENT}${JSON.stringify(actualHeaders)}\n\nExpected headers in the scope of this test case:\n${getExpectedRequestHeaders(potentialResponses)}\n\n`,
	)
}

function trimQueryString(url: string): string {
	const queryStringIndex = url.indexOf("?")
	return queryStringIndex !== -1 ? url.slice(0, queryStringIndex) : url
}

function getExpectedRequests(): string {
	return [...responsesByUrl.keys()].map((key) => `${INDENT}${key}`).join("\n")
}

function getExpectedRequestHeaders(
	expectedRequests: Array<{
		request: Omit<RequestOptions, "method">
	}>,
): string {
	return expectedRequests
		.map(({ request }) => `${INDENT}${JSON.stringify(request.headers)}`)
		.join("\n")
}

export function mockFetchableJsonResource(
	request: {
		url: string
		headers?: Record<string, string>
	},
	response: {
		body: JsonValue
		statusCode?: HttpStatusCode
		headers?: Record<string, string>
		delayMillis?: number
	},
): void {
	const { body, ...rest } = response
	mockFetchableTextResource(request, { ...rest, text: JSON.stringify(body) })
}

export function mockFetchableTextResource(
	request: {
		url: string
		headers?: Record<string, string>
	},
	response: {
		text: string
		statusCode?: HttpStatusCode
		headers?: Record<string, string>
		delayMillis?: number
	},
): void {
	const method = "GET"
	const url = request.url

	const key = `${method} ${url}` as const

	const {
		text: responseText,
		statusCode = HTTP_200_OK,
		headers: responseHeaders = {},
		delayMillis = 0,
	} = response

	if (!responsesByUrl.has(key)) {
		responsesByUrl.set(key, [])
	}

	const existingResponses = responsesByUrl.get(key)
	assertNotNullish(existingResponses)

	existingResponses.push({
		request: {
			headers: toLowercaseHeaderNames(request.headers),
		},
		delayMillis,
		response: {
			url,
			ok: statusCode < HTTP_301_MOVED_PERMANENTLY,
			redirected: false,
			status: statusCode,
			statusText: httpStatusTextFromCode(statusCode),
			type: "basic",
			headers: new Headers({
				"content-type": "application/json",
				"content-length": `${responseText.length}`,
				...toLowercaseHeaderNames(responseHeaders),
			}),
			body: null,
			bodyUsed: false,
			json: async (): Promise<unknown> => JSON.parse(responseText),
			text: async () => responseText,
			arrayBuffer: () => {
				throw new Error("Not implemented")
			},
			blob: () => {
				throw new Error("Not implemented")
			},
			bytes: () => {
				throw new Error("Not implemented")
			},
			formData: () => {
				throw new Error("Not implemented")
			},
			clone: () => {
				throw new Error("Not implemented")
			},
		},
	})
}

export function mockFetchError(
	request: {
		url: string
		headers?: Record<string, string>
	},
	error: Error,
): void {
	const method = "GET"
	const url = request.url

	const key = `${method} ${url}` as const

	if (!responsesByUrl.has(key)) {
		responsesByUrl.set(key, [])
	}

	const existingResponses = responsesByUrl.get(key)
	assertNotNullish(existingResponses)

	existingResponses.push({
		request: {
			headers: toLowercaseHeaderNames(request.headers),
		},
		delayMillis: 0,
		response: error,
	})
}

function toLowercaseHeaderNames(headers: Record<string, string> = {}): Record<string, string> {
	return Object.fromEntries(
		Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]),
	)
}
