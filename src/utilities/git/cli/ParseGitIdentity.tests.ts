import { describe, expect, it } from "vitest"
import { parseGitIdentity } from "#utilities/git/cli/ParseGitIdentity.ts"

describe.each`
	line                                                                                  | expectedName         | expectedEmail
	${"Master Splinter <sensei@ninja-academy.com> 1769801867 -0500"}                      | ${"Master Splinter"} | ${"sensei@ninja-academy.com"}
	${"renovate[bot] <29139614+renovate[bot]@users.noreply.github.com> 1794259164 +0100"} | ${"renovate[bot]"}   | ${"29139614+renovate[bot]@users.noreply.github.com"}
	${"Nimbus <Bot> <146315497+nimbus@users.noreply.github.com> 1769801867 +0000"}        | ${"Nimbus <Bot>"}    | ${"146315497+nimbus@users.noreply.github.com"}
	${"  bmo  <bmo@adventure.time> 1769801867 -0500"}                                     | ${"  bmo "}          | ${"bmo@adventure.time"}
	${"R2-D2 <r2d2@droids.example> 1769801867 -0500"}                                     | ${"R2-D2"}           | ${"r2d2@droids.example"}
	${"Unit 1769801867 <unit@lab.example> 1769801867 -0500"}                              | ${"Unit 1769801867"} | ${"unit@lab.example"}
	${"Ky <ky@short.example> 1769801867 +0000"}                                           | ${"Ky"}              | ${"ky@short.example"}
	${"Ada Lovelace <Ada.Lovelace@Analytical.Example> 1769801867 -1200"}                  | ${"Ada Lovelace"}    | ${"Ada.Lovelace@Analytical.Example"}
`(
	"when the Git identity is $line",
	(props: { line: string; expectedName: string; expectedEmail: string }) => {
		const [actualName, actualEmail] = parseGitIdentity(props.line)

		it(`has a name of '${props.expectedName}'`, () => {
			expect(actualName).toBe(props.expectedName)
		})

		it(`has an email address of '${props.expectedEmail}'`, () => {
			expect(actualEmail).toBe(props.expectedEmail)
		})
	},
)

describe.each`
	line                                                    | expectedEmail
	${"<sensei@ninja-academy.com> 1769801867 -0500"}        | ${"sensei@ninja-academy.com"}
	${" <sensei@ninja-academy.com> 1769801867 -0500"}       | ${"sensei@ninja-academy.com"}
	${"<ford@heart-of-gold.example> 0 +0000"}               | ${"ford@heart-of-gold.example"}
	${" <r2d2@droids.example> 1769801867 -0500"}            | ${"r2d2@droids.example"}
	${"<Ada.Lovelace@Analytical.Example> 2147483647 +1400"} | ${"Ada.Lovelace@Analytical.Example"}
`(
	"when the Git identity of $line does not have a name",
	(props: { line: string; expectedEmail: string }) => {
		const [actualName, actualEmail] = parseGitIdentity(props.line)

		it("has an empty name", () => {
			expect(actualName).toBe("")
		})

		it("preserves the email address", () => {
			expect(actualEmail).toBe(props.expectedEmail)
		})
	},
)

describe.each`
	line                                                            | expectedName
	${"Master Splinter 1769801867 -0500"}                           | ${"Master Splinter"}
	${"Master Splinter <sensei@ninja-academy.com 1769801867 -0500"} | ${"Master Splinter"}
	${"Ford Prefect  1769801867  -0500"}                            | ${"Ford Prefect"}
	${"R2-D2 1769801867 -0500"}                                     | ${"R2-D2"}
	${"Unit 1769801867 1769801867 -0500"}                           | ${"Unit 1769801867"}
`(
	"when the Git identity of $line does not have an email address",
	(props: { line: string; expectedName: string }) => {
		const [actualName, actualEmail] = parseGitIdentity(props.line)

		it("has an empty email address", () => {
			expect(actualEmail).toBe("")
		})

		it(`has a name of '${props.expectedName}'`, () => {
			expect(actualName).toBe(props.expectedName)
		})
	},
)

describe.each`
	line
	${undefined}
	${""}
	${"   "}
	${"Master Splinter"}
	${"1769801867"}
`(
	"when the Git identity of $line does not have a timestamp and a timezone",
	(props: { line: string | undefined }) => {
		const [actualName, actualEmail] = parseGitIdentity(props.line)

		it("has an empty name", () => {
			expect(actualName).toBe("")
		})

		it("has an empty email address", () => {
			expect(actualEmail).toBe("")
		})
	},
)
