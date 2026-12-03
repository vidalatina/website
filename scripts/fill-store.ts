/**
 * Asks a deployed site for every page in its sitemap, so Cloudflare has each one stored again.
 *
 *   bun scripts/fill-store.ts https://vidalatina.vidalatina.workers.dev
 *
 * A deploy empties Cloudflare's store of rendered pages. Few people visit, so without this a page stays
 * missing until someone clicks it, and that visitor waits for it to be rendered. `bun run deploy` runs this
 * last. Cloudflare stores pages per data centre: this fills the one nearest to whoever runs it.
 */
const site = process.argv[2]?.replace(/\/$/, "");
if (!site) {
	console.error("Give the site's address: bun scripts/fill-store.ts https://example.com");
	process.exit(1);
}

/** A page's answer, tried again when the Worker answers 503 because it is busy. */
async function ask(address: string): Promise<Response> {
	for (let attempt = 1; ; attempt++) {
		const answer = await fetch(address, { redirect: "manual" });
		await answer.arrayBuffer();
		if (answer.status !== 503 || attempt === 3) return answer;
		await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
	}
}

const sitemap = await fetch(`${site}/sitemap.xml`);
if (!sitemap.ok) {
	console.error(`The sitemap answered ${sitemap.status}; no page was asked for.`);
	process.exit(1);
}
const pages = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]!.replace(/&amp;/g, "&"));

// A few at a time: every one is a page to render, and too many at once make the Worker answer 503.
const failed: string[] = [];
const queue = [...pages];
await Promise.all(
	Array.from({ length: 4 }, async () => {
		for (let page = queue.shift(); page; page = queue.shift()) {
			const answer = await ask(page);
			if (answer.status !== 200) failed.push(`${answer.status} ${page}`);
		}
	}),
);

// Asked for again, a stored page says so. Some never are: Cloudflare decides.
let stored = 0;
for (const page of pages) {
	const answer = await fetch(page, { method: "HEAD", redirect: "manual" });
	if (answer.headers.get("cf-cache-status") === "HIT") stored++;
}
console.log(`Asked for ${pages.length} pages: ${pages.length - failed.length} answered, ${stored} are stored.`);
if (failed.length) {
	console.error(`These did not answer with a page:\n${failed.join("\n")}`);
	process.exit(1);
}

export {};
