import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Component tests run in a real browser, separate from the Astro and
// Cloudflare build, so a component can be iterated on without the dev server.
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
	test: {
		include: ["src/**/*.test.tsx"],
		setupFiles: ["./src/test/setup.ts"],
		browser: {
			enabled: true,
			provider: playwright(),
			instances: [{ browser: "chromium", viewport: { width: 1280, height: 800 } }],
		},
	},
});
