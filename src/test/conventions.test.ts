import { describe, expect, test } from "vitest";
import nodeVersion from "../../.node-version?raw";
import globalCssText from "../styles/global.css?raw";

// The project's rules that code can check, read from the source files as text. Each failure message says what to
// do instead; the reason is next to each check.

const sources: Record<string, string> = import.meta.glob(["/src/**/*.{ts,tsx,astro,js}", "!/src/**/*.test.{ts,tsx}", "!/src/dev/**", "!/src/pages/dev/**"], {
	query: "?raw",
	import: "default",
	eager: true,
});
/** The file without its comments, so a rule is not broken by a comment that names what it forbids. */
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/(^|[\s;{}(])\/\/.*$/gm, "$1");
/** global.css without its comments, so a commented-out directive counts for nothing. */
const globalCss = globalCssText.replace(/("[^"]*"|'[^']*')|\/\*[\s\S]*?\*\//g, (_, quoted) => quoted ?? "");
const files = Object.entries(sources).map(([path, text]) => [path, code(text)] as [string, string]);
const under = (...dirs: string[]) => files.filter(([path]) => dirs.some((dir) => path.startsWith(dir)));

/** Every string literal in a file (quotes and template literals), the places class names are written. */
const literals = (text: string) => [...text.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? "");
/** A literal that reads as a list of Tailwind classes: lowercase class-shaped words, one with a variant or a dash. */
const classy = (literal: string) => {
	const words = literal.trim().split(/\s+/);
	return words.every((w) => /^!?-?[a-z0-9@][\w:/.\[\]&>()%#=*,'"!-]*$/.test(w)) && words.some((w) => /[-:]/.test(w));
};
/** Class lists in a file: class and className attributes, and literals that read as class lists (cn(), cva(), style modules). */
const classLists = (text: string): string[] => [
	...[...text.matchAll(/\bclass(?:Name)?=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`]\s*\})/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? ""),
	...literals(text).filter(classy),
];
const markup = under("/src/components/", "/src/site/", "/src/layouts/", "/src/pages/");

describe("styles", () => {
	test("Tailwind's data-selected: variant is not used", () => {
		// shadcn's stylesheet makes `data-selected:` mean [data-selected="true"], which ui-sdk never writes.
		for (const [path, text] of markup) expect(text, `${path}: write data-[selected]: instead of data-selected:`).not.toMatch(/(^|[\s"'`])data-selected:/m);
	});

	test("page gutters use the shell utility, not the class container", () => {
		for (const [path, text] of markup) {
			for (const list of classLists(text)) expect(list.split(/\s+/), `${path}: use "shell" for the page column`).not.toContain("container");
		}
	});

	test("an outline-none focus outline also says focus-visible:outline-solid", () => {
		// Tailwind v4's outline-none sets the style to none, so a focus outline's width and colour alone never show.
		for (const [path, text] of under("/src/components/", "/src/site/", "/src/layouts/")) {
			for (const literal of literals(text)) {
				const classes = literal.split(/\s+/);
				if (!classes.includes("outline-none")) continue;
				const outlined = classes.some((c) => /^focus(-visible)?:outline-(?!none|hidden|solid)/.test(c));
				if (outlined) expect(classes, `${path}: "${literal.slice(0, 60)}…"`).toContain("focus-visible:outline-solid");
			}
		}
	});

	test("dark styles follow the theme button, not the device alone", () => {
		// The dark: variant (global.css) lets data-theme on <html> win over the device's choice; src/lib/theme.js sets it.
		const allowed = ["/src/lib/theme.js"];
		for (const [path, text] of files) {
			if (allowed.includes(path)) continue;
			expect(text, `${path}: use the dark: / light: variants, not prefers-color-scheme`).not.toMatch(/prefers-color-scheme/);
			expect(text, `${path}: there is no dark class; the theme is data-theme on <html>`).not.toMatch(/classList\.(add|toggle)\(\s*["']dark["']/);
		}
	});

	test("Tailwind scans every file that writes classes", () => {
		// global.css imports Tailwind with source(none): a class in a file no @source line names is never generated.
		const sourcesInCss = [...globalCss.matchAll(/@source\s+"([^"]+)"/g)].map((m) => new URL(m[1] ?? "", "file:///src/styles/").pathname);
		const scanned = (path: string) =>
			sourcesInCss.some((source) => {
				if (source.endsWith("/**/*.tsx")) return path.endsWith(".tsx") && path.startsWith(source.slice(0, -"**/*.tsx".length));
				return path === source || path.startsWith(`${source}/`);
			});
		const writesClasses = (path: string, text: string) =>
			path.endsWith(".tsx") || (path.endsWith(".astro") && /\bclass(Name|:list)?=/.test(text)) || (/\.(ts|js)$/.test(path) && (/\bcva\(/.test(text) || literals(text).some((l) => classy(l) && /(^|\s)((hover|focus|md|sm|lg|dark):|(bg|text|px|py|rounded|gap|font|border)-)/.test(l))));
		for (const [path, text] of files) {
			if (writesClasses(path, text)) expect(scanned(path), `${path}: add an @source line for it to src/styles/global.css`).toBe(true);
		}
	});

	test("the font list is not imported by global.css", () => {
		// Site.astro loads src/styles/fonts.css on its own; imported here it would block every first paint.
		expect(globalCss).not.toMatch(/@import\s+["'][^"']*(fontsource|fonts\.css)/);
	});
});

describe("pictures", () => {
	test("every <img> spreads sizedPhoto (or sizedPhotoAttrs in Astro)", () => {
		// Gives the browser Cloudflare's smaller copies (src/lib/photo-sizes.ts).
		for (const [path, text] of markup) {
			for (const tag of (text.match(/<img\s(?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^>"'{])*>/g) ?? []).filter((tag) => /\bsrc=/.test(tag))) {
				expect(tag, `${path}: spread {...sizedPhoto(src, sizes)} on the <img>`).toMatch(/\.\.\.sizedPhoto(Attrs)?\(/);
			}
		}
	});
});

describe("uploads", () => {
	test("no page or component names an uploaded file by its address", () => {
		// An address written in the code cannot be replaced in the dashboard: a picture is a Photos entry read with
		// getPhoto(id), a PDF a file field of the page's form.
		for (const [path, text] of markup) {
			expect(text, `${path}: use getPhoto(id) for a picture, a file field of the form for a PDF`).not.toMatch(/\/_emdash\/api\/media\/file\/[A-Za-z0-9]/);
		}
	});
});

describe("pages", () => {
	test("no page is prerendered", () => {
		// Content comes from the dashboard on each request; EmDash needs output: "server".
		for (const [path, text] of under("/src/pages/")) {
			expect(text, `${path}: render on request, no getStaticPaths()`).not.toMatch(/getStaticPaths|prerender\s*=\s*true/);
		}
	});

	test("a 404 is decided in the page file, before the view renders", () => {
		// A status set inside a view after an await comes too late: the page is already streaming.
		for (const [path, text] of under("/src/site/", "/src/layouts/", "/src/components/")) {
			expect(text, `${path}: set Astro.response.status in src/pages/**/[slug].astro`).not.toMatch(/Astro\.response\.status\s*=/);
		}
	});

	test("the view and layout share the Osaka day whose deadline middleware enforces", () => {
		for (const [path, text] of under("/src/site/", "/src/layouts/")) {
			expect(text, `${path}: use pageDay(Astro.locals) and let middleware expire the page`).not.toMatch(/(?:todayInOsaka|keepUntilMidnight)\(/);
		}
		for (const name of ["site/Home", "site/Events", "site/Lessons", "layouts/Site"]) {
			expect(sources[`/src/${name}.astro`]).toContain("pageDay(Astro.locals)");
		}
		expect(sources["/src/middleware.ts"]).toContain("pageLifetime(day)");
	});

	test("dashboard lists are read in src/content/, once per request", () => {
		// getLists() starts every list's read at once, so EmDash sends them to the database as one batch; a list read
		// on its own, later in the render, is another trip (about 80 ms). News posts (rich text, paged) are read in news.ts.
		for (const [path, text] of files) {
			if (path.startsWith("/src/content/") || path === "/src/lib/news.ts" || path === "/src/live.config.ts") continue;
			expect(text, `${path}: read the list in src/content/lists.ts instead`).not.toMatch(/getEmDashCollection\(/);
		}
	});

	test("nothing on a page depends on the request's address", () => {
		// Pages are stored by path alone; absolute links go through originOf()/siteOrigin (src/lib/site-origin.ts).
		for (const [path, text] of under("/src/site/", "/src/layouts/", "/src/components/", "/src/pages/")) {
			expect(text, `${path}: use originOf(Astro.url) or siteOrigin`).not.toMatch(/Astro\.(url|request\.url)\.(origin|host|hostname|href|port|protocol)|Astro\.site\b|new URL\(Astro\.request\.url\)/);
		}
	});
});

describe("modules", () => {
	test("code that runs in the browser does not import the dashboard's readers", () => {
		// src/content/ loads EmDash ("astro:content is only available server-side"). Components get edit attributes as
		// props (`text.edit`), never by reading entries themselves.
		const browser = [...under("/src/components/", "/src/site/islands/"), ...under("/src/site/shared.ts")];
		for (const [path, text] of browser) expect(text, path).not.toMatch(/from\s+["'](@\/content\/|[./]+content\/)/);
	});

	test("hand-kept shadcn files keep their changes after an add --overwrite", () => {
		const ui = Object.fromEntries(under("/src/components/ui/").map(([path, text]) => [path.split("/").pop(), text]));
		// A link styled as a button takes the classes without loading ui-sdk's button.
		expect(ui["button.tsx"], "button.tsx: import buttonVariants from ./button-variants").toMatch(/from\s+["']@\/components\/ui\/button-variants["']/);
		expect(ui["button.tsx"], "button.tsx: keep the variants in button-variants.ts").not.toMatch(/\bcva\(/);
		// ui-sdk's carousel left a trackpad to native snapping, which sprang swipes back: do not `add carousel`.
		// (The slideshow passes it embla-carousel-wheel-gestures.)
		expect(ui["carousel.tsx"], "carousel.tsx stays on Embla").toMatch(/from\s+["']embla-carousel-react["']/);
		// The site's link colour in field descriptions.
		expect(ui["field.tsx"], "field.tsx: put back [&>a:hover]:text-highlight").toContain("[&>a:hover]:text-highlight");
		// The contact form's toasts come in from the top centre.
		expect(ui["toast.tsx"], "toast.tsx: put back the top-centre region (translate-none)").toContain("translate-none");
		for (const [path, text] of under("/src/components/vl/", "/src/site/")) {
			expect(text, `${path}: import buttonVariants from @/components/ui/button-variants`).not.toMatch(/import\s*\{[^}]*buttonVariants[^}]*\}\s*from\s*["']@\/components\/ui\/button["']/);
		}
	});
});

test(".node-version names the Node major only", () => {
	expect(nodeVersion.trim()).toMatch(/^\d+$/);
});
