import oracles from "@tanstack/eslint-plugin-oracles";
import tseslint from "typescript-eslint";

/*
 * Two sets of rules.
 *
 * The oracle tests (oracles/, @tanstack/oracles) and the probe form in src/ keep the oracle plugin's rules.
 *
 * The site's own code is held to typescript-eslint's strictest type-aware set, plus limits on how much one
 * function may branch and nest. They are the rules that catch what code written in a hurry (by a person or
 * an agent) tends to carry: an `any`, a cast or a `!` standing in for a check, a condition that can never be
 * false, a `switch` that forgets a case of a union, a function that grew a branch per feature. A rule cannot
 * be switched off from inside a file: change the code, or change the rule here where it is reviewed.
 */
const logic = ["src/**/*.ts", "scripts/**/*.ts"];
const tests = ["src/**/*.test.{ts,tsx}", "src/**/*fixtures.{ts,tsx}", "src/**/test-utils.tsx", "src/test/**"];

export default tseslint.config(
	{ ignores: ["dist", ".astro", ".claude", ".agents", "VLNewWebsite", "research", "**/*.d.ts", "**/*.js", "**/*.mjs", "src/components/ui"] },
	{ linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "error" } },
	{ files: ["oracles/**/*.ts", "src/**/*.{ts,tsx}"], languageOptions: { parser: tseslint.parser } },
	oracles.configs.recommended,
	oracles.configs.production,
	{
		files: ["src/**/*.{ts,tsx}", "scripts/**/*.ts"],
		extends: [tseslint.configs.strictTypeChecked],
		languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
		rules: {
			"@typescript-eslint/switch-exhaustiveness-check": ["error", { considerDefaultExhaustiveForUnions: true }],
			"@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
			"@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
			"@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
			// `onClick={() => close()}` and `void promise` say what they mean.
			"@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true, ignoreVoidOperator: true }],
			// A hook that answers at once is still `async`: that is the shape the CMS asks for.
			"@typescript-eslint/require-await": "off",
			// A component's markup is one long function: its conditions are what it draws. The ceiling is a guard
			// against growth, not a target.
			complexity: ["error", 30],
			"max-depth": ["error", 3],
		},
	},
	{
		files: logic,
		rules: { complexity: ["error", 15], "max-lines-per-function": ["error", { max: 80, skipBlankLines: true, skipComments: true }] },
	},
	{
		// The code the oracles own (see AGENTS.md) is reviewed by its laws: a branch added here to please a rule
		// would be a branch no law checks.
		files: ["src/lib/format.ts", "src/lib/structured-data.ts", "src/lib/cache-key.ts", "src/data/schedule.ts"],
		rules: { complexity: "off", "@typescript-eslint/no-non-null-assertion": "off" },
	},
	{
		// Tests reach into pages and scripts the types do not describe, and say so with `!` and `any`.
		files: tests,
		rules: {
			complexity: "off",
			"max-lines-per-function": "off",
			"@typescript-eslint/no-non-null-assertion": "off",
			"@typescript-eslint/no-confusing-void-expression": "off",
			"@typescript-eslint/no-meaningless-void-operator": "off",
			"@typescript-eslint/no-implied-eval": "off",
			"@typescript-eslint/no-base-to-string": "off",
			"@typescript-eslint/no-unsafe-assignment": "off",
			"@typescript-eslint/no-unsafe-member-access": "off",
			"@typescript-eslint/no-unsafe-call": "off",
			"@typescript-eslint/no-unsafe-return": "off",
		},
	},
);
