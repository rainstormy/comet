import { describe, expect, it } from "vitest"
import { isHttpUrlString } from "#types/HttpUrlString.ts"

describe.each`
	value
	${"https://example.com"}
	${"https://api.github.com/repos/a/b"}
	${"https://x"}
`("when the input is $value", (props: { value: string }) => {
	it("is an HTTP URL string", () => {
		expect(isHttpUrlString(props.value)).toBe(true)
	})
})

describe.each`
	value
	${"https://"}
	${"http://example.com"}
	${"example.com"}
	${" https://example.com"}
	${""}
	${null}
	${undefined}
	${42}
`("when the input is $value", (props: { value: unknown }) => {
	it("is not an HTTP URL string", () => {
		expect(isHttpUrlString(props.value)).toBe(false)
	})
})
