const timestampPattern = /\s+\d+(?:\s+[+-]\d{4})?$/u

/**
 * Parses a Git identity string on the form `name <email> timestamp timezone` into a pair of name and email.
 *
 * This is the format of the `author` and `committer` fields in `git log --format=raw` as well as the output of `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`.
 */
export function parseGitIdentity(line: string | undefined): [name: string, email: string] {
	if (line === undefined) {
		return ["", ""]
	}

	const timestampMatch = timestampPattern.exec(line)

	if (timestampMatch === null) {
		return ["", ""]
	}

	const userLine = line.slice(0, timestampMatch.index)

	const emailStartIndex = userLine.lastIndexOf("<")
	const emailEndIndex = userLine.lastIndexOf(">")

	if (emailStartIndex !== -1 && emailEndIndex > emailStartIndex) {
		const name = userLine.slice(0, emailStartIndex)
		const email = userLine.slice(emailStartIndex + "<".length, emailEndIndex)
		return [emailStartIndex > 0 ? trimTrailingSpace(name) : "", email]
	}

	const name = emailStartIndex === -1 ? userLine : userLine.slice(0, emailStartIndex)
	return [trimTrailingSpace(name), ""]
}

function trimTrailingSpace(value: string): string {
	return value.endsWith(" ") ? value.slice(0, -" ".length) : value
}
