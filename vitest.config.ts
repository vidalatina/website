import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const timed = "src/components/vl/content/HireSlideshow.test.tsx";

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
		setupFiles: ["./src/test/setup.ts"],
		browser: {
			enabled: true,
			provider: playwright(),
			instances: [{ browser: "chromium", viewport: { width: 1280, height: 800 } }],
		},
		// Test files run side by side in one browser page and share its thread. The slideshow's swipe test sends
		// wheel events a frame apart and the carousel reads a swipe from their timing: beside other files a late
		// event made a swipe turn no photo, or two. It runs after the others, alone.
		projects: [
			{ extends: true, test: { name: "components", include: ["src/**/*.test.{ts,tsx}"], exclude: [timed] } },
			{ extends: true, test: { name: "timed", include: [timed], sequence: { groupOrder: 1 } } },
		],
	},
});
