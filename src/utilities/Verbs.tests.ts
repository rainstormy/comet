import { expect, it } from "vitest"
import { ALPHABETICALLY } from "#utilities/Arrays.ts"
import { SORTED_IMPERATIVE_VERBS, SORTED_MODAL_VERBS, isImperativeVerb } from "#utilities/Verbs.ts"

it("has a sorted list of imperative verbs", () => {
	const explicitlySortedVerbs = SORTED_IMPERATIVE_VERBS.toSorted(ALPHABETICALLY)
	const unexpectedDifference = SORTED_IMPERATIVE_VERBS.find(
		(value, index) => value !== explicitlySortedVerbs[index],
	)

	expect(unexpectedDifference).toBeUndefined()
})

it("has a sorted list of modal verbs", () => {
	const explicitlySortedVerbs = SORTED_MODAL_VERBS.toSorted(ALPHABETICALLY)
	const unexpectedDifference = SORTED_MODAL_VERBS.find(
		(value, index) => value !== explicitlySortedVerbs[index],
	)

	expect(unexpectedDifference).toBeUndefined()
})

it("has no duplicates in the list of imperative verbs", () => {
	const duplicates = SORTED_IMPERATIVE_VERBS.filter(
		(verb, index) => SORTED_IMPERATIVE_VERBS.indexOf(verb) !== index,
	)

	expect(duplicates).toEqual([])
})

it("has no duplicates in the list of modal verbs", () => {
	const duplicates = SORTED_MODAL_VERBS.filter(
		(verb, index) => SORTED_MODAL_VERBS.indexOf(verb) !== index,
	)

	expect(duplicates).toEqual([])
})

it("has no verbs that are both imperative and modal", () => {
	const overlappingVerbs = SORTED_MODAL_VERBS.filter((verb) => isImperativeVerb(verb))

	expect(overlappingVerbs).toEqual([])
})
