import * as v from "valibot"
import { beforeEach, describe, expect, it } from "vitest"
import { mockMalformedGithubResourceDto } from "#utilities/github/api/FetchGithubResourceDto.fakes.ts"
import { fetchGithubResourceDto } from "#utilities/github/api/FetchGithubResourceDto.ts"
import { mockGithubEnv } from "#utilities/github/env/GithubEnv.fakes.ts"

const resourceUrl = "https://api.github.com/repos/rainstormy/comet/pulls/1/commits"
const schema = v.object({ sha: v.string() })

beforeEach(() => {
	mockGithubEnv()
})

describe("when the first of two pages does not match the schema and the second page is delayed", () => {
	beforeEach(() => {
		mockMalformedGithubResourceDto(resourceUrl, { firstPage: { text: '[{ "name": "no sha" }]' } })
	})

	it("raises an error", async () => {
		await expect(fetchGithubResourceDto(schema, resourceUrl, { pageSize: 100 })).rejects.toThrow(
			`Failed to parse the response from '${resourceUrl}?per_page=100'`,
		)
	})
})

describe("when the first of two pages has an invalid JSON body and the second page is delayed", () => {
	beforeEach(() => {
		mockMalformedGithubResourceDto(resourceUrl, { firstPage: { text: "{ not json" } })
	})

	it("raises an error", async () => {
		await expect(fetchGithubResourceDto(schema, resourceUrl, { pageSize: 100 })).rejects.toThrow(
			`Failed to parse the response from '${resourceUrl}?per_page=100'`,
		)
	})
})
