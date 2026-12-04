import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Component tests run in a real browser, separate from the Astro and
// Cloudflare build, so a component can be iterated on without the dev server.
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
	optimizeDeps: {
		// Pre-bundle up front: discovering these mid-run reloads the page and
		// loads React twice.
		include: [
			"react",
			"react-dom",
			"react-dom/client",
			"react-dom/server",
			"react/jsx-dev-runtime",
			"vitest-browser-react",
			"@tanstack/react-form",
			"zod",
			"lucide-react",
			"@ramka/react/lightbox",
			"@ui-sdk/react/button",
			"embla-carousel-react",
			"embla-carousel-wheel-gestures",
			"@ui-sdk/react/input",
			"@ui-sdk/react/separator",
			"@ui-sdk/react/tabs",
			"@ui-sdk/react/toast",
			"class-variance-authority",
			"cn",
			"fast-check",
		],
	},
	test: {
		include: ["src/**/*.test.{ts,tsx}"],
		setupFiles: ["./src/test/setup.ts"],
		browser: {
			enabled: true,
			provider: playwright(),
			instances: [{ browser: "chromium", viewport: { width: 1280, height: 800 } }],
		},
	},
});
