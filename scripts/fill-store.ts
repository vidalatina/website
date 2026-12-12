/**
 * `bun run fill-store`: asks the function in AWS Osaka (aws/fill-store.yaml) to fill Cloudflare's page store for
 * visitors in Japan, for the Worker version that is deployed (read with `cf`). The function waits until the site
 * answers with that version before asking for any page: Workers Cache keeps a store per version, and right after a
 * deploy some machines still run the old one. Run at the end of every deploy (`deploy:live`), and by hand after
 * editors publish a lot. Needs FILL_STORE_TOKEN (.env, or a Workers Builds secret) and `cf`'s sign-in (`cf auth login`, or CLOUDFLARE_API_TOKEN as in Workers Builds).
 */
import { execFileSync } from "node:child_process";

const FUNCTION_URL = "https://uhmpbfvkzirk5gikgl3k6g54uu0dbfrl.lambda-url.ap-northeast-3.on.aws/";

const token = process.env.FILL_STORE_TOKEN;
if (!token) throw new Error("FILL_STORE_TOKEN is not set (.env, or a Workers Builds secret).");

// The first deployment listed is the one serving traffic.
const listed = JSON.parse(
	execFileSync("bunx", ["cf", "workers", "deployments", "list", "--worker", "vidalatina", "--per-page", "1"], {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"],
	}),
) as { deployments?: { versions?: { version_id: string; percentage: number }[] }[] };
const versions = listed.deployments?.[0]?.versions ?? [];
const version = versions.find((entry) => entry.percentage === 100)?.version_id;
if (!version) throw new Error(`No version takes every request, so there is none to fill for: ${JSON.stringify(versions)}`);

console.log(`Filling the store for version ${version}…`);
const address = new URL(FUNCTION_URL);
address.searchParams.set("version", version);
const answer = await fetch(address, {
	method: "POST",
	headers: { Authorization: `Bearer ${token}` },
	signal: AbortSignal.timeout(600_000),
});
console.log((await answer.text()).trimEnd());
if (!answer.ok) process.exit(1);
