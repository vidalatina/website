import oracles from "@tanstack/eslint-plugin-oracles";
import tsParser from "@typescript-eslint/parser";

// Lints the oracle tests (oracles/, @tanstack/oracles) and the probe form in src/. Nothing else uses ESLint.
export default [
	{ files: ["oracles/**/*.ts", "src/**/*.{ts,tsx}"], languageOptions: { parser: tsParser } },
	oracles.configs.recommended,
	oracles.configs.production,
];
