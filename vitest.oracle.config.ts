import { defineConfig } from "vitest/config";

// Oracle tests (@tanstack/oracles) run in Node, apart from the browser suite in vitest.config.ts.
export default defineConfig({
	resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
	test: { include: ["oracles/**/*.oracle.ts"], environment: "node" },
});
