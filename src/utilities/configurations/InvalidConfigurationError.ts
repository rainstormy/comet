/**
 * Indicates that a command-line argument, a configuration file, or an action input is invalid.
 * Corresponds to `EXIT_CODE_INVALID_CONFIGURATION`.
 */
export class InvalidConfigurationError extends Error {
	constructor(message: string, options?: ErrorOptions) {
		super(message, options)
		this.name = "InvalidConfigurationError"
	}
}
