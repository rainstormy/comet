export type HttpUrlString = `https://${string}`

export function isHttpUrlString(value: unknown): value is HttpUrlString {
	return (
		typeof value === "string" && value.startsWith("https://") && value.length > "https://".length
	)
}
