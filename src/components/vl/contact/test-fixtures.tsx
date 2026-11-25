import { vi } from "vitest";
import type { ContactInfo } from "./types";

export const contact: ContactInfo = {
	dmUrl: "https://ig.me/m/vidalatinajapan",
	instagramHandle: "vidalatinajapan",
	phone: "090-8574-3272",
	phoneHref: "tel:+819085743272",
	email: "vidalatinajapan@hotmail.com",
};

export const shot = (name: string) => `../../../../.screenshots/contact/${name}.png`;

/** Keep link clicks from leaving the test page, and record the clipboard. */
export function stubBrowser() {
	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
	const block = (e: MouseEvent) => {
		if ((e.target as Element | null)?.closest?.("a[href]")) e.preventDefault();
	};
	window.addEventListener("click", block, true);
	return { writeText, restore: () => window.removeEventListener("click", block, true) };
}

/** Screenshot the whole rendered component at a given width, however tall it is. */
export async function snap(element: Element, name: string, width = 1280) {
	const { page } = await import("vitest/browser");
	document.documentElement.style.background = "var(--background)";
	await page.viewport(width, 844);
	await new Promise((r) => requestAnimationFrame(() => r(null)));
	const height = Math.ceil(element.getBoundingClientRect().height + 48);
	await page.viewport(width, Math.max(844, height));
	await page.screenshot({ path: shot(name) });
}
