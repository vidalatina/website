import type { ReactNode } from "react";
import { page } from "vitest/browser";

export const SHOTS = "../../../../.screenshots/schedule";

export const Frame = ({ children }: { children: ReactNode }) => (
	<div className="shell py-8">{children}</div>
);

export const widths = [
	{ name: "desktop", width: 1280, height: 900 },
	{ name: "phone", width: 390, height: 844 },
] as const;

export async function shoot(name: string, width: number, height: number) {
	document.body.style.padding = "0";
	await page.viewport(width, height);
	await document.fonts.ready;
	await page.viewport(width, Math.max(height, document.body.scrollHeight));
	await page.screenshot({ path: `${SHOTS}/${name}.png`, element: document.body });
}

export const eventHref = (slug: string) => `/en/events/${slug}`;
