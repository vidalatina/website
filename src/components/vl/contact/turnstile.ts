import { useEffect, useRef } from "react";
import type { Lang } from "@/data/types";

/**
 * The "Contact form" Turnstile widget on the studio's Cloudflare account, which answers at vidalatinajapan.com
 * only. The site key is public; the secret is in the forms plugin's settings (scripts/push-contact-forms.ts).
 */
export const liveSiteKey = "0x4AAAAAAGf_OhkbyrmE2JP5";

/** Cloudflare's test keys: they pass on any address, for `astro dev` and a local site. */
export const testKeys = { site: "1x00000000000000000000AA", secret: "1x0000000000000000000000000000000AA" };

interface Turnstile {
	render(element: HTMLElement, options: Record<string, unknown>): string;
	execute(widget: string): void;
	reset(widget: string): void;
	remove(widget: string): void;
}

declare global {
	interface Window {
		turnstile?: Turnstile;
	}
}

let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
	if (window.turnstile) return Promise.resolve(window.turnstile);
	loading ??= new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
		script.async = true;
		script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not start")));
		script.onerror = () => {
			loading = undefined;
			script.remove();
			reject(new Error("Turnstile did not load"));
		};
		document.head.appendChild(script);
	});
	return loading;
}

/**
 * Cloudflare Turnstile's check that a person sends the form. The widget is drawn into the returned element's ref,
 * and stays hidden unless Cloudflare wants the visitor to tick it; `token()` runs the check and gives the token the
 * forms plugin verifies, a new one each time (a token is good for one submission). Without a site key there is no
 * check, and `token()` gives undefined.
 */
export function useTurnstile(siteKey: string | undefined, lang: Lang) {
	const element = useRef<HTMLDivElement>(null);
	const widget = useRef<Promise<{ api: Turnstile; id: string }> | null>(null);
	const pending = useRef<{ resolve: (token: string) => void; reject: (error: Error) => void } | null>(null);

	/** Loads the script and draws the widget, once; a failed load is tried again on the next call. */
	function ready() {
		if (widget.current) return widget.current;
		const drawn = loadTurnstile().then((api) => {
			if (!element.current) throw new Error("The form is gone");
			const fail = (reason: string) => () => {
				pending.current?.reject(new Error(reason));
				pending.current = null;
				return true;
			};
			const id = api.render(element.current, {
				sitekey: siteKey,
				language: lang,
				execution: "execute",
				appearance: "interaction-only",
				size: "flexible",
				callback: (token: string) => {
					pending.current?.resolve(token);
					pending.current = null;
				},
				"error-callback": fail("Turnstile failed"),
				// The visitor left a challenge unanswered, or the token ran out before it was used.
				"timeout-callback": fail("Turnstile timed out"),
				"expired-callback": fail("Turnstile token expired"),
			});
			return { api, id };
		});
		widget.current = drawn;
		drawn.catch(() => {
			if (widget.current === drawn) widget.current = null;
		});
		return drawn;
	}

	useEffect(() => {
		if (!siteKey) return;
		const drawn = ready();
		return () => {
			widget.current = null;
			drawn.then(({ api, id }) => api.remove(id)).catch(() => {});
		};
	}, [siteKey, lang]);

	async function token(): Promise<string | undefined> {
		if (!siteKey) return undefined;
		const { api, id } = await ready();
		api.reset(id);
		return new Promise<string>((resolve, reject) => {
			const timer = setTimeout(() => reject(new Error("Turnstile timed out")), 120_000);
			pending.current = {
				resolve: (t) => {
					clearTimeout(timer);
					resolve(t);
				},
				reject: (e) => {
					clearTimeout(timer);
					reject(e);
				},
			};
			api.execute(id);
		});
	}

	return { element, token };
}
