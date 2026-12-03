/**
 * The list of pages for search engines: the main pages and every event, each in both languages and naming
 * its other language, then every news post with the date it last changed. The main pages and events carry no
 * date: their texts come from many dashboard entries, and a wrong date is worse than none. It replaces EmDash's own sitemap, which only knows the news
 * posts. robots.txt (EmDash's) points here.
 */
import type { APIRoute } from "astro";
import type { Lang } from "@/data/types";
import { loadEvents } from "@/lib/events";
import { href } from "@/lib/format";
import { loadNews } from "@/lib/news";
import { originOf } from "@/lib/site-origin";
import { publicPages as pages } from "@/site/routes";

const langs: Lang[] = ["ja", "en"];
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = async ({ url }) => {
	const origin = originOf(url);
	const [{ events }, ...posts] = await Promise.all([loadEvents(), ...langs.map((lang) => loadNews(lang, 500))]);
	// An event stays listed for three months after its date, then drops out.
	const cutoff = new Date(Date.now() - 90 * 86_400_000).toISOString().slice(0, 10);
	const current = events.filter((event) => event.date >= cutoff);
	const paired = [...pages, ...current.map((event) => `/events/${event.slug}`)].flatMap((path) =>
		langs.map((lang) => {
			const links = [...langs.map((other) => [other, href(path, other)]), ["x-default", href(path, "ja")]]
				.map(([code, to]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${escape(origin + to)}"/>`)
				.join("");
			return `<url><loc>${escape(origin + href(path, lang))}</loc>${links}</url>`;
		}),
	);
	// A translated post can have an address of its own, so each language lists its posts by itself. A post
	// written in one language only is shown on both sites; it is listed once, in its own language.
	const news = langs.flatMap((lang, i) =>
		(posts[i] ?? []).filter((post) => post.lang === lang).map(
			(post) =>
				`<url><loc>${escape(origin + href(`/news/${post.slug}`, lang))}</loc>${post.updated ? `<lastmod>${post.updated}</lastmod>` : ""}</url>`,
		),
	);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...paired, ...news].join("\n")}\n</urlset>\n`;
	return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};
