/**
 * A client for a running site's dashboard API, shared by the scripts that read or write content.
 *
 * On localhost the dev server lets it in without signing in. Elsewhere it uses the sign-in the EmDash CLI
 * keeps (`bunx emdash login --url <site>`), and writes a refreshed token back, so the CLI's next command does
 * not start from an expired one.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { EmDashClient } from "emdash/client";

export function siteClient(origin: string) {
	if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(origin)) return new EmDashClient({ baseUrl: origin, devBypass: true });
	const path = join(homedir(), ".config", "emdash", "auth.json");
	const store = JSON.parse(readFileSync(path, "utf8")) as Record<string, { accessToken: string; refreshToken?: string; expiresAt?: string }>;
	const saved = store[origin];
	if (!saved) throw new Error(`Not signed in to ${origin}. Run: bunx emdash login --url ${origin}`);
	return new EmDashClient({
		baseUrl: origin,
		token: saved.accessToken,
		refreshToken: saved.refreshToken,
		onTokenRefresh: (accessToken, expiresIn) => {
			store[origin] = { ...saved, accessToken, expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString() };
			writeFileSync(path, JSON.stringify(store, null, "\t"), { mode: 0o600 });
		},
	});
}

/**
 * Runs a request again while the site fails it: it refuses one now and then (a 503 while the Worker is busy),
 * and the same request passes a moment later. A request it refused on its merits (invalid, not found, not
 * allowed) would be refused again, so that error comes back at once.
 */
export async function patiently<T>(what: string, run: () => Promise<T>): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await run();
		} catch (error) {
			// A request the site answered with an error can still have gone through: the retry then finds
			// the thing already there, which is what was wanted.
			if (attempt > 1 && error instanceof Error && /already exists/i.test(error.message)) return undefined as T;
			const refused = error instanceof Error && /invalid|validation|not found|forbidden|unauthor|migration/i.test(error.message);
			if (refused || attempt >= 10) throw new Error(`${what} failed after ${attempt} tries: ${error instanceof Error ? error.message : String(error)}`);
			await new Promise((resolve) => setTimeout(resolve, Math.min(attempt * 2000, 10_000)));
		}
	}
}
