export { contact } from "@/test/studio";

export const shot = (name: string) => `../../../../.screenshots/contact/${name}.png`;

/** Screenshot the page at a given width, as tall as the rendered component. */
export async function snap(element: Element, name: string, width = 1280) {
	const { page } = await import("vitest/browser");
	document.documentElement.style.background = "var(--background)";
	await page.viewport(width, 844);
	await new Promise((r) => requestAnimationFrame(() => r(null)));
	const height = Math.ceil(element.getBoundingClientRect().height + 48);
	await page.viewport(width, Math.max(844, height));
	await page.screenshot({ path: shot(name) });
}
