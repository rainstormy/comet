import { defineOxfmtConfig } from "@rainstormy/presets-web/oxfmt"
import { defineOxlintConfig, oxlintRestrictedImportPatterns } from "@rainstormy/presets-web/oxlint"
import { defineConfig } from "vite-plus"
import packagejson from "./package.json" with { type: "json" }

const bundledDependencies = ["ansis", "strip-json-comments", "valibot"]

/**
 * Configure Vite+.
 *
 * @see https://viteplus.dev/config
 */
export default defineConfig({
	/**
	 * Configure Oxfmt.
	 *
	 * @see https://viteplus.dev/config/fmt
	 * @see https://oxc.rs/docs/guide/usage/formatter/config.html
	 */
	fmt: defineOxfmtConfig({ ignorePatterns: ["dist/**/*", "**/*.md", "!README.md"] }),

	/**
	 * Configure Oxlint.
	 *
	 * @see https://viteplus.dev/config/lint
	 * @see https://oxc.rs/docs/guide/usage/linter/config.html
	 */
	lint: defineOxlintConfig({
		ignorePatterns: ["dist/**/*"],
		options: {
			denyWarnings: false,
			typeCheck: false,
		},
		overrides: [
			{
				files: [
					"src/main-*.ts",
					"src/utilities/commands/RunCommand.ts",
					"src/utilities/files/Files.ts",
					"src/utilities/files/RuleSourceFiles.ts",
					"src/utilities/github/env/GithubEnv.ts",
				],
				rules: {
					"eslint/no-restricted-imports": [
						"warn",
						{ patterns: oxlintRestrictedImportPatterns({ allowNodejs: true }) },
					],
				},
			},
		],
	}),

	/**
	 * Configure tsdown.
	 *
	 * @see https://viteplus.dev/config/pack
	 * @see https://tsdown.dev/options/config-file
	 */
	pack: [
		{
			entry: "src/main-cli.ts",
			minify: {
				compress: true,
			},
			inputOptions: {
				optimization: {
					inlineConst: { mode: "all" },
				},
			},
			deps: {
				alwaysBundle: bundledDependencies,
				onlyBundle: bundledDependencies,
			},
			define: {
				BUILD_PACKAGE_VERSION: JSON.stringify(packagejson.version),
			},
		},
		{
			entry: "src/main-gha.ts",
			minify: {
				compress: true,
			},
			inputOptions: {
				optimization: {
					inlineConst: { mode: "all" },
				},
			},
			deps: {
				alwaysBundle: bundledDependencies,
				onlyBundle: bundledDependencies,
			},
			define: {
				BUILD_PACKAGE_VERSION: JSON.stringify(packagejson.version),
			},
		},
	],

	/**
	 * Define tasks.
	 *
	 * @see https://viteplus.dev/config/run
	 */
	run: {
		// language=sh
		tasks: {
			build: { command: "vp pack && node tools/build.script.ts" },
			check: { command: "vp lint --type-check --deny-warnings" },
			comet: { command: "node src/main-cli.ts --config .github/comet.jsonc", cache: false },
			fmt: { command: "vp check --quiet --fix" },
			install: { command: "vp install --frozen-lockfile --ignore-scripts", cache: false },
			publint: { command: "publint --strict" },
			readme: { command: "node tools/readme.script.ts", cache: false },
			setup: { command: "node tools/setup.script.ts", cache: false },
			test: { command: "vp test" },
		},
	},

	/**
	 * Configure Vitest.
	 *
	 * @see https://viteplus.dev/config/test
	 * @see https://vitest.dev/config
	 */
	test: {
		fsModuleCache: true,
		include: ["src/**/*.tests.ts"],
		pool: "vmThreads",
		setupFiles: ["src/utilities/vitest/VitestSetup.fakes.ts"],
		mockReset: true,
		unstubEnvs: true,
		unstubGlobals: true,
	},
})
