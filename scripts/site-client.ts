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
