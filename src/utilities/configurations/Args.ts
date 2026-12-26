import { InvalidConfigurationError } from "#utilities/configurations/InvalidConfigurationError.ts"
import { pluralise } from "#utilities/Strings.ts"

export function parseArgs<Option extends string>(
	schema: OptionSchema<Option>,
	args: Array<string>,
): Record<Option, Array<string> | undefined> {
	const occurrences = parseOptionOccurrences(args)
	assertNoInvalidOptions(schema, occurrences)

	const parsedArgs = mergeOptionOccurrences(occurrences)
	assertRequiredOptions(schema, parsedArgs)

	for (const occurrence of occurrences) {
		assertExactNumberOfOptionArguments(schema, occurrence)
		assertMinimumNumberOfOptionArguments(schema, occurrence)
		assertMaximumNumberOfOptionArguments(schema, occurrence)
	}

	return parsedArgs
}

function parseOptionOccurrences(args: Array<string>): Array<OptionOccurrence<string>> {
	const occurrences: Array<OptionOccurrence<string>> = []
	let currentOccurrence: OptionOccurrence<string> | null = null

	for (const arg of args) {
		if (arg.startsWith("-")) {
			currentOccurrence = { option: arg, args: [] }
			occurrences.push(currentOccurrence)
		} else if (currentOccurrence === null) {
			throw new InvalidConfigurationError(`Unexpected argument '${arg}'`)
		} else {
			currentOccurrence.args.push(arg)
		}
	}

	return occurrences
}

function assertNoInvalidOptions<Option extends string>(
	schema: OptionSchema<Option>,
	occurrences: Array<OptionOccurrence<string>>,
): asserts occurrences is Array<OptionOccurrence<Option>> {
	for (const { option } of occurrences) {
		if (!(option in schema)) {
			throw new InvalidConfigurationError(`Unknown option '${option}'`)
		}
	}
}

function mergeOptionOccurrences<Option extends string>(
	occurrences: Array<OptionOccurrence<Option>>,
): Record<Option, Array<string> | undefined> {
	const parsedArgs = {} as Record<Option, Array<string> | undefined>

	for (const { option, args } of occurrences) {
		parsedArgs[option] = [...(parsedArgs[option] ?? []), ...args]
	}

	return parsedArgs
}

function assertRequiredOptions<Option extends string>(
	schema: OptionSchema<Option>,
	parsedArgs: Record<Option, Array<string> | undefined>,
): void {
	const constraints = Object.entries(schema) as Array<[Option, OptionConstraints]>

	for (const [option, { required }] of constraints) {
		if (required && !(option in parsedArgs)) {
			throw new InvalidConfigurationError(`${option} is required`)
		}
	}
}

function assertExactNumberOfOptionArguments<Option extends string>(
	schema: OptionSchema<Option>,
	{ option, args }: OptionOccurrence<Option>,
): void {
	const min = schema[option].args.min ?? null
	const max = schema[option].args.max ?? null
	const count = args.length

	if (min !== null && min === max && count !== min) {
		const constraint = `exactly ${min} ${pluralise(min, "argument")}`
		throw new InvalidConfigurationError(`'${option}' requires ${constraint}, but got ${count}`)
	}
}

function assertMinimumNumberOfOptionArguments<Option extends string>(
	schema: OptionSchema<Option>,
	{ option, args }: OptionOccurrence<Option>,
): void {
	const min = schema[option].args.min ?? null
	const count = args.length

	if (min !== null && count < min) {
		const constraint = `at least ${min} ${pluralise(min, "argument")}`
		throw new InvalidConfigurationError(`'${option}' requires ${constraint}, but got ${count}`)
	}
}

function assertMaximumNumberOfOptionArguments<Option extends string>(
	schema: OptionSchema<Option>,
	{ option, args }: OptionOccurrence<Option>,
): void {
	const max = schema[option].args.max ?? null
	const count = args.length

	if (max !== null && count > max) {
		const constraint = `at most ${max} ${pluralise(max, "argument")}`
		throw new InvalidConfigurationError(`'${option}' requires ${constraint}, but got ${count}`)
	}
}

export function defineOptions<Option extends string>(
	schema: OptionSchema<Option>,
): OptionSchema<Option> {
	return schema
}

export type OptionSchema<Option extends string> = Record<Option, OptionConstraints>

type OptionOccurrence<Option extends string> = {
	option: Option
	args: Array<string>
}

type OptionConstraints = {
	args: {
		min?: number
		max?: number
	}
	required?: true
}
