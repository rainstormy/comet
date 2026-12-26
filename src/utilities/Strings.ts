export function capitalise(value: string): string {
	return value.charAt(0).toUpperCase() + value.slice(1)
}

export function decapitalise(value: string): string {
	return value.charAt(0).toLowerCase() + value.slice(1)
}

/**
 * Counts the number of Unicode code points in the given string,
 * i.e. astral characters such as emoji count as 1 instead of 2 UTF-16 code units.
 */
export function codePointLength(value: string): number {
	let length = 0

	for (let index = 0; index < value.length; index += countCodeUnitsAt(value, index)) {
		length += 1
	}

	return length
}

/**
 * Returns the UTF-16 offset after the given number of code points in the string.
 */
export function codeUnitOffset(value: string, count: number): number {
	let offset = 0

	for (let index = 0; index < count; index += 1) {
		offset += countCodeUnitsAt(value, offset)
	}

	return offset
}

/**
 * Returns the number of UTF-16 code units of the code point at the given index.
 */
function countCodeUnitsAt(value: string, index: number): number {
	const firstAstralCodePoint = 0x10000 // U+10000.
	return (value.codePointAt(index) ?? 0) >= firstAstralCodePoint ? 2 : 1
}

/**
 * Replaces each block of one of more whitespace characters with a single regular space character.
 * Hence, it collapses multiple spaces to a single space, and it replaces newlines with spaces.
 */
export function collapseWhitespace(value: string): string {
	return value.replaceAll(/\s+/gu, " ")
}

export function formatCount(count: number, singular: string, plural: string): string {
	return `${count} ${count === 1 ? singular : plural}`
}

export function indentString(value: string, offset: number): string {
	return prefixStringLines(value, " ".repeat(offset))
}

export function pluralise(subject: number, singular: string, plural?: string): string {
	return subject === 1 ? singular : (plural ?? `${singular}s`)
}

export function prefixStringLines(value: string, prefix: string): string {
	return prefix + value.replaceAll("\n", `\n${prefix}`)
}

export function startsWithLowercaseLetter(value: string): boolean {
	const firstCharacter = value.trimStart()[0] ?? ""
	return firstCharacter !== firstCharacter.toUpperCase()
}

export function startsWithUppercaseLetter(value: string): boolean {
	const firstCharacter = value.trimStart()[0] ?? ""
	return firstCharacter !== firstCharacter.toLowerCase()
}

export function trimPrefix(value: string, prefix: string): string {
	return value.startsWith(prefix) ? value.slice(prefix.length) : value
}

export function truncate(value: string, limit: number): string {
	return value.length <= limit ? value : `${value.slice(0, limit)}…`
}
