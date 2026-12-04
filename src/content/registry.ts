/**
 * Everything on the site that can be changed from the dashboard, apart from events and news:
 * texts (a sentence in two languages), prices, photos and a few contact details. The short labels
 * inside the components (the `strings.ts` files under `src/components/vl/`) are not: they change in the code.
 * A component's heading or sentence the studio may want to word differently lives in `copy` instead (`copy.shared`
 * for one that several pages show), and the page hands it to the component through `shown()`.
 *
 * The wording in `src/data/` is the starting content. The registry walks those modules and gives
 * each editable value a stable key. `scripts/seed-content.ts` writes one dashboard entry per key,
 * and `applyContent()` puts the values saved in the dashboard back into the same objects, so the
 * pages keep reading `copy`, `site`, `tiers` and the rest as before.
 */
import { copy } from "@/data/copy";
import { faq } from "@/data/faq";
import { flyers, photos, sizeOf } from "@/data/photos";
import * as prices from "@/data/prices";
import { site, venues } from "@/data/site";
import type { L10n, Lang, Photo } from "@/data/types";
import { viewTexts } from "@/data/view-texts";
import { formCollection, pageForms } from "@/site/routes";
import { columnLabels, isSearchTitle, labelOf, pageRole } from "./labels";

/** The pages with a form, named in `src/site/routes.ts`. */
export const pages = pageForms;
export type Page = (typeof pages)[number];

interface Leaf {
	/** Stable id, such as "copy.home.hero.headline". Entries in the dashboard carry it. */
	key: string;
	page: Page;
	/** Where the value shows, in words: "Hero › Headline". */
	place: string;
}

export interface TextLeaf extends Leaf {
	/** Its field in the page's form, which has one entry per language. */
	field: string;
	/** The field's name in the dashboard, in both languages: "水曜日の補足" and "Wednesday: note" (see labels.ts). */
	label: L10n;
	initial: L10n;
	set: (value: L10n) => void;
	/**
	 * The page's title and its intro, which are also its title and description for search engines, and the
	 * texts in `alsoRequired` (how to book and pay): the form will not save them empty. Every other text may be
	 * emptied, and the page then leaves it out.
	 */
	required?: boolean;
}

/**
 * One column of a list's rows. A shared column (a time, a year) is not a sentence to translate and is
 * kept under its own name; a text is kept twice in the row, as `<key>_ja` and `<key>_en`, so the list is
 * one value for both languages of the page.
 */
export interface ListColumn {
	key: string;
	label: L10n;
	shared?: boolean;
	long?: boolean;
}

export type ListRow = Record<string, string>;

/** A list on a page whose items editors can add, remove and reorder: bullets, steps, a timeline. */
export interface ListLeaf extends Leaf {
	/** Its field in the page's form. */
	field: string;
	/** The field's name in the dashboard, in both languages (see labels.ts). */
	label: L10n;
	columns: ListColumn[];
	/** The rows the list starts with. */
	initial: ListRow[];
	/**
	 * Rebuilds the list from the saved rows. With nothing saved, the starting list comes back.
	 * `track` is for edit mode: it is told of each text of a saved row (see `Tracker`).
	 */
	apply: (saved: unknown, track?: (text: L10n) => void) => void;
}

/** A page's form in the dashboard: its texts and lists, in the order the code holds them. */
export interface PageForm {
	page: Page;
	/** The form's collection, such as "page_home". */
	collection: string;
	/** The slug of the form's one entry, which is also where "View published" goes. */
	slug: string;
	label: string;
	/**
	 * The field an entry is titled by in the dashboard (its list, its breadcrumb): the page's own title, so the
	 * English Schedule entry reads "Schedule", not the first price card's day.
	 */
	titleField: string;
	/** Its texts and lists: the page's title and intro first, then its own texts, then those from shared data. */
	fields: (TextLeaf | ListLeaf)[];
}

interface Tier {
	label: L10n;
	amount: number;
	note?: L10n;
	edit?: string;
}

export interface PriceLeaf extends Leaf {
	initial: { label: L10n; amount: number; note?: L10n };
	tier: Tier;
}

export interface DetailLeaf extends Leaf {
	label: L10n;
	initial: string;
	/** Returns false when the value cannot be used, and leaves the current one in place. */
	set: (value: string) => boolean;
	/** For a detail the pages write out as it is (the phone number): the object and the name the pages read it from. */
	at?: { holder: object; name: string };
}

export interface PhotoLeaf {
	/** "photos.<id>". */
	key: string;
	/** A readable name for the list in the dashboard. */
	name: string;
	photo: Photo;
	initial: Photo;
}

export interface Registry {
	/** Every text of the pages, each a field of its page's form. */
	texts: TextLeaf[];
	lists: ListLeaf[];
	forms: PageForm[];
	prices: PriceLeaf[];
	details: DetailLeaf[];
	photos: PhotoLeaf[];
}

/** The slug of the dashboard entry for a key: "copy.home.firstNight" becomes "copy-home-first-night". */
export const slugOf = (key: string) =>
	key
		.replace(/([a-z])([A-Z])/g, "$1-$2")
		.replace(/[^A-Za-z0-9]+/g, "-")
		.toLowerCase();

const isRecord = (value: unknown): value is Record<string, unknown> =>
	value !== null && typeof value === "object" && !Array.isArray(value);

const isL10n = (value: unknown): value is L10n =>
	isRecord(value) && Object.keys(value).length === 2 && typeof value.ja === "string" && typeof value.en === "string";

const isTier = (value: unknown): value is Tier =>
	isRecord(value) && typeof value.amount === "number" && isL10n(value.label);

const words = (segment: string) =>
	segment
		.replace(/([a-z])([A-Z0-9])/g, "$1 $2")
		.replace(/[-_]/g, " ")
		.toLowerCase()
		.replace(/^./, (c) => c.toUpperCase());

/** ["firstNight", "steps", "1", "title"] becomes "First night › Steps › 1 › Title". */
const placeOf = (segments: string[]) => segments.map(words).join(" › ");

/** Where each group of prices shows, in the editors' words. */
const priceGroups: Record<string, string> = {
	"tiers.barTime": "Bar time",
	"tiers.twoClasses": "Nights with two classes",
	"tiers.oneClass": "Nights with one class",
	"tiers.wOsaka": "W Osaka night",
	"tiers.moxy": "Moxy night",
	"hireRates.tiers": "Studio rental",
	privateLessonPrices: "Private lessons, per person per hour",
};

const formNames: Record<Page, { slug: string; label: string }> = {
	home: { slug: "home", label: "Home" },
	schedule: { slug: "schedule", label: "Schedule" },
	lessons: { slug: "lessons", label: "Lessons" },
	events: { slug: "events", label: "Events page" },
	rental: { slug: "venue-hire", label: "Venue hire" },
	about: { slug: "about", label: "About" },
	access: { slug: "access", label: "Access" },
	"first-time": { slug: "first-time", label: "First time" },
	site: { slug: "shared", label: "Shared texts" },
};

// Names an entry table already uses for its own columns.
const reserved = new Set(["id", "slug", "status", "locale", "version", "key", "order", "index", "group", "table", "select", "where", "from", "to"]);

/** A field name for a key: letters, digits and underscores, starting with a letter, at most 63 long. */
const fieldName = (key: string) => {
	const rest = key.replace(/^(copy\.[^.]+|views\.[^.]+|prices|site)\./, "");
	let name = rest
		.replace(/([a-z0-9])([A-Z])/g, "$1_$2")
		.replace(/[^A-Za-z0-9]+/g, "_")
		.replace(/^_+|_+$/g, "")
		.toLowerCase();
	if (!/^[a-z]/.test(name) || reserved.has(name)) name = `t_${name}`;
	return name.length > 60 ? name.slice(0, 60) : name;
};

/** The text each page's entries are titled by. The home page's title is the wordmark, so the line under it. */
const titleKeys: Record<Page, string> = {
	home: "views.home.heroLine",
	schedule: "views.schedule.title",
	lessons: "copy.lessons.title",
	events: "copy.events.title",
	rental: "views.venueHire.title",
	about: "copy.about.title",
	access: "copy.access.title",
	"first-time": "copy.firstTime.headline",
	site: "site.tagline",
};

/**
 * Texts the form will not save empty although they are not the first two of a form: the site's description
 * (the home page's, and any page's without its own), the blog's and the missing page's title and intro, and
 * the sentences that tell visitors how to book, how to pay and that a night is private, which a page left
 * empty would leave them guessing.
 */
const alsoRequired = new Set([
	"site.description",
	"views.news.title",
	"views.news.lead",
	"views.notFound.title",
	"copy.events.event.booking.required",
	"copy.events.event.booking.recommended",
	"copy.events.event.booking.walk-in",
	"copy.events.event.payAtDoor",
	"copy.shared.nights.booking.required",
	"copy.shared.nights.booking.recommended",
	"copy.shared.nights.booking.walk-in",
	"copy.shared.nights.privateNote",
]);

const isLong = (text: L10n) => text.ja.length > 40 || text.en.length > 80 || /\n/.test(text.ja + text.en);

/**
 * Texts whose box in the dashboard has several lines although the wording in code fits on one, so an editor
 * can break them: the note under a class night (the studio wants Wednesday's and Thursday's on two lines).
 * Their field keeps its name; only its box changes.
 */
const multiline = [/^prices\.groupPrices\.[^.]+\.note$/];

/** Whether a page text gets a box of several lines (a `text` field) rather than one line (`string`). */
export const isLongText = (leaf: Pick<TextLeaf, "key" | "initial">) =>
	isLong(leaf.initial) || multiline.some((pattern) => pattern.test(leaf.key));

/**
 * How many lines a page text's box has in the dashboard (a `text` field's `options.rows`; EmDash's default is
 * ten): the lines its starting wording takes at a phone's width, plus one to grow into, between three and eight.
 */
export const rowsOf = (text: L10n) => {
	const lines = (value: string, perLine: number) =>
		value.split("\n").reduce((sum, paragraph) => sum + Math.max(1, Math.ceil(paragraph.length / perLine)), 0);
	return Math.min(8, Math.max(3, Math.max(lines(text.ja, 22), lines(text.en, 45)) + 1));
};

/** The names of the class nights come from the weekly schedule, and the room's floor is shown without a label. */
const unshown = new Set([
	"prices.groupPrices.wednesday.title",
	"prices.groupPrices.thursday.title",
	"prices.groupPrices.friday.title",
	"prices.groupPrices.saturday.title",
	"prices.hireSpecs.floor.label",
]);

const copyPages: Record<string, Page> = { hire: "rental", firstTime: "first-time" };
const viewPages: Record<string, Page> = { firstTime: "first-time", notFound: "site", venueHire: "rental" };
const pricePages: [RegExp, Page][] = [
	[/^(tiers|groupPrices)/, "schedule"],
	[/^(private|lessonPacks)/, "lessons"],
	[/^hire/, "rental"],
];
const asPage = (name: string, map: Record<string, Page>): Page =>
	map[name] ?? (pages.includes(name as Page) ? (name as Page) : "site");

/**
 * Where each page text lives in the data modules: the `{ ja, en }` object of a text in `copy` and the others;
 * or an object and a name, for a text of `viewTexts` (the language's table) and a detail (`site.phone`).
 * Edit mode finds a text's field from it (`editOf()` in sync.ts).
 */
const leaves = new WeakMap<object, TextLeaf | Map<string, TextLeaf | DetailLeaf>>();

const leaveAt = (holder: object, name: string, leaf: TextLeaf | DetailLeaf) => {
	const found = leaves.get(holder);
	const byName = found instanceof Map ? found : new Map<string, TextLeaf | DetailLeaf>();
	byName.set(name, leaf);
	leaves.set(holder, byName);
};

/** The page text or detail kept in `holder`, or in `holder[name]`. */
export function leafAt(holder: object, name?: string): TextLeaf | DetailLeaf | undefined {
	const found = leaves.get(holder);
	if (found instanceof Map) return name === undefined ? undefined : found.get(name);
	return name === undefined ? found : undefined;
}

function build(): Registry {
	const texts: TextLeaf[] = [];
	const lists: ListLeaf[] = [];
	const priceLeaves: PriceLeaf[] = [];
	const seen = new WeakSet<object>();
	const byPage = new Map<Page, (TextLeaf | ListLeaf)[]>(pages.map((page) => [page, []]));
	const taken = new Map<Page, Set<string>>(pages.map((page) => [page, new Set<string>()]));

	/** Gives a page text or list its field in the page's form. */
	const place_ = <T extends TextLeaf | ListLeaf>(leaf: T): T => {
		const names = taken.get(leaf.page) ?? new Set<string>();
		const base = fieldName(leaf.key);
		let name = base;
		for (let n = 2; names.has(name); n++) name = `${base.slice(0, 57)}_${n}`;
		names.add(name);
		leaf.field = name;
		leaf.label = labelOf(leaf.key, leaf.page);
		byPage.get(leaf.page)?.push(leaf);
		return leaf;
	};

	const addText = (path: string[], page: Page, place: string[], target: L10n) => {
		if (!target.ja || !target.en) return;
		// The times of a class night in the price tables come from the weekly schedule.
		if (/^prices\.groupPrices\.[^.]+\.times$/.test(path.join("."))) return;
		// Texts the data needs but no page shows: a field for one would change nothing.
		if (unshown.has(path.join("."))) return;
		const count = texts.push(
			place_({
				field: "",
				label: { ja: "", en: "" },
				key: path.join("."),
				page,
				place: placeOf(place),
				initial: { ...target },
				set: (value) => {
					target.ja = value.ja;
					target.en = value.en;
				},
			}),
		);
		leaves.set(target, texts[count - 1]);
	};

	/** An item of a list that can be shown as one row: texts and plain values, nothing nested, no id other code relies on. */
	const isRow = (item: unknown): item is Record<string, unknown> =>
		isRecord(item) &&
		typeof item.id !== "string" &&
		!isTier(item) &&
		Object.values(item).some(isL10n) &&
		Object.values(item).every((value) => isL10n(value) || typeof value === "string" || typeof value === "number");

	const addList = (path: string[], page: Page, place: string[], target: unknown[]) => {
		const plain = target.every(isL10n);
		const sample = target as Record<string, unknown>[];
		const names = plain ? ["text"] : [...new Set(sample.flatMap((item) => Object.keys(item)))];
		const kind = (name: string) => sample.map((item) => item[name]).find((value) => value !== undefined);
		const columns: ListColumn[] = plain
			? [{ key: "text", label: columnLabels.text as L10n, long: (target as L10n[]).some(isLong) }]
			: names.map((name) => {
					const value = kind(name);
					const label = columnLabels[name] ?? { ja: words(name), en: words(name) };
					return isL10n(value)
						? { key: name, label, long: sample.some((item) => isL10n(item[name]) && isLong(item[name] as L10n)) }
						: { key: name, label, shared: true };
				});
		const numeric = new Set(names.filter((name) => typeof kind(name) === "number"));
		const starting = structuredClone(target);
		const initial = (starting as unknown[]).map((item) => {
			const row: ListRow = {};
			for (const column of columns) {
				const value = plain ? item : (item as Record<string, unknown>)[column.key];
				if (isL10n(value)) {
					row[`${column.key}_ja`] = value.ja;
					row[`${column.key}_en`] = value.en;
				} else if (value !== undefined) row[column.key] = String(value);
			}
			return row;
		});
		const cell = (row: Record<string, unknown>, name: string) => {
			const value = row[name];
			return typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
		};
		lists.push(
			place_({
				field: "",
				label: { ja: "", en: "" },
				key: path.join("."),
				page,
				place: placeOf(place),
				columns,
				initial,
				apply: (saved, track) => {
					if (!Array.isArray(saved)) return void target.splice(0, target.length, ...structuredClone(starting));
					const items: unknown[] = [];
					for (const row of saved as unknown[]) {
						if (row === null || typeof row !== "object") continue;
						// A text written in one language shows in both.
						const both = (name: string): L10n | undefined => {
							const ja = cell(row as Record<string, unknown>, `${name}_ja`);
							const en = cell(row as Record<string, unknown>, `${name}_en`);
							if (!ja && !en) return undefined;
							const text = { ja: ja || en, en: en || ja };
							track?.(text);
							return text;
						};
						if (plain) {
							const text = both("text");
							if (text) items.push(text);
							continue;
						}
						const item: Record<string, unknown> = {};
						let written = false;
						for (const column of columns) {
							if (column.shared) {
								const value = cell(row as Record<string, unknown>, column.key);
								if (value) item[column.key] = numeric.has(column.key) ? Number(value) : value;
							} else {
								const text = both(column.key);
								if (text) item[column.key] = text;
								written ||= !!text;
							}
						}
						if (written) items.push(item);
					}
					target.splice(0, target.length, ...items);
				},
			}),
		);
	};

	/** Visits every text and price under `value` once, however many places share it. */
	const walk = (value: unknown, path: string[], page: Page, place: string[]) => {
		if (value === null || typeof value !== "object" || seen.has(value)) return;
		seen.add(value);
		if (isL10n(value)) return addText(path, page, place, value);
		if (isTier(value)) {
			// A note shared between prices would make one entry silently change the others.
			if (value.note) value.note = { ...value.note };
			if (value.note) seen.add(value.note);
			seen.add(value.label);
			// Lets edit mode open this price's entry from wherever the amount shows.
			value.edit = `prices:${slugOf(path.join("."))}`;
			priceLeaves.push({
				key: path.join("."),
				page,
				place: priceGroups[path.slice(1, -1).join(".")] ?? placeOf(place),
				initial: { label: { ...value.label }, amount: value.amount, ...(value.note ? { note: { ...value.note } } : {}) },
				tier: value,
			});
			return;
		}
		if (Array.isArray(value)) {
			// Bullets, steps and timelines become lists editors can add to. Items that other code picks out
			// by id, and prices, stay as they are and are edited one by one.
			if (value.length && (value.every(isL10n) || value.every(isRow))) {
				for (const item of value) if (item && typeof item === "object") seen.add(item);
				return addList(path, page, place, value);
			}
			value.forEach((item, index) => {
				const id = isRecord(item) && typeof item.id === "string" ? item.id : undefined;
				walk(item, [...path, id ?? String(index)], page, [...place, id ?? String(index + 1)]);
			});
			return;
		}
		for (const [name, child] of Object.entries(value)) walk(child, [...path, name], page, [...place, name]);
	};

	// The shared texts of `copy` come last, after the shared form's older texts (below).
	const { shared, ...pageCopy } = copy;
	for (const [name, section] of Object.entries(pageCopy)) walk(section, ["copy", name], asPage(name, copyPages), []);

	// `tiers` first, so a price that the weekly rows share is named after the price, not after a row.
	const { tiers, ...otherPrices } = prices;
	const priceRoots: Record<string, unknown> = { tiers, ...otherPrices };
	for (const [name, section] of Object.entries(priceRoots)) {
		const page = pricePages.find(([pattern]) => pattern.test(name))?.[1] ?? "site";
		walk(section, ["prices", name], page, [name]);
	}

	for (const [name, section] of Object.entries(site)) {
		const page: Page = name === "address" || name === "access" ? "access" : "site";
		walk(section, ["site", name], page, [name]);
	}
	walk(venues, ["venues"], "access", ["venues"]);
	for (const group of faq) walk(group.title, ["faq", group.id, "title"], "first-time", ["questions", group.id, "heading"]);

	// The pages' own texts are kept as one table per language.
	for (const [view, table] of Object.entries(viewTexts) as [string, Record<Lang, Record<string, string>>][]) {
		for (const name of Object.keys(table.ja)) {
			const ja = table.ja[name];
			const en = table.en[name];
			// A text that is empty in one language on purpose (a unit, say) is not offered for editing.
			if (typeof ja !== "string" || typeof en !== "string" || !ja || !en) continue;
			const count = texts.push(
				place_({
					field: "",
					label: { ja: "", en: "" },
					key: `views.${view}.${name}`,
					page: asPage(view, viewPages),
					place: words(name),
					initial: { ja, en },
					set: (value) => {
						table.ja[name] = value.ja;
						table.en[name] = value.en;
					},
				}),
			);
			for (const lang of ["ja", "en"] as const) leaveAt(table[lang], name, texts[count - 1]);
		}
	}

	walk(shared, ["copy", "shared"], "site", []);

	// Every photo the pages use, and the event flyers that ship with the site.
	const photoLeaves: PhotoLeaf[] = [...photos, ...Object.values(flyers)].map((photo) => ({
		key: `photos.${photo.id}`,
		name: words(photo.id),
		photo,
		initial: { ...photo, alt: { ...photo.alt } },
	}));

	const forms: PageForm[] = pages.map((page) => {
		const fields = byPage.get(page) ?? [];
		const title = fields.find((leaf) => leaf.key === titleKeys[page]);
		if (!title || "columns" in title) throw new Error(`The ${page} form has no title text ${titleKeys[page]}`);
		// The page's title and intro, its title in search results, then the texts the page holds itself, then
		// those it shows from shared data (prices, contact details, venues, questions). Within each, the order
		// the code holds them. The blog's title in search results stays with the blog's texts in the shared form.
		const own = (leaf: TextLeaf | ListLeaf) => /^(copy|views)\./.test(leaf.key) || (page === "site" && leaf.key.startsWith("site."));
		const rank = (leaf: TextLeaf | ListLeaf) =>
			leaf === title ? 0 : pageRole(leaf.key) === "lead" ? 1 : page !== "site" && isSearchTitle(leaf.key) ? 1.5 : own(leaf) ? 2 : 3;
		for (const leaf of fields) if (!("columns" in leaf) && (rank(leaf) <= 1 || alsoRequired.has(leaf.key))) leaf.required = true;
		return {
			page,
			collection: formCollection(page),
			...formNames[page],
			titleField: title.field,
			fields: fields
				.map((leaf, index) => ({ leaf, index }))
				.sort((a, b) => rank(a.leaf) - rank(b.leaf) || a.index - b.index)
				.map(({ leaf }) => leaf),
		};
	});

	const details = buildDetails();
	for (const leaf of details) if (leaf.at) leaveAt(leaf.at.holder, leaf.at.name, leaf);
	return { texts, lists, forms, prices: priceLeaves, details, photos: photoLeaves };
}

const instagramName = (value: string) => /^@?([A-Za-z0-9._]{1,30})$/.exec(value.trim())?.[1];
const webAddress = (value: string) => (/^https:\/\/\S+$/.test(value.trim()) ? value.trim() : undefined);

function buildDetails(): DetailLeaf[] {
	return [
		{
			key: "site.phone",
			page: "site",
			place: "Phone number",
			label: { ja: "電話番号", en: "Phone number" },
			initial: site.phone,
			set: (value) => {
				const digits = value.replace(/\D/g, "");
				if (!/^0\d{9,10}$/.test(digits)) return false;
				site.phone = value.trim();
				site.phoneHref = `tel:+81${digits.slice(1)}`;
				return true;
			},
			at: { holder: site, name: "phone" },
		},
		{
			key: "site.email",
			page: "site",
			place: "Email address",
			label: { ja: "メールアドレス", en: "Email address" },
			initial: site.email,
			set: (value) => {
				const email = value.trim();
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
				site.email = email;
				return true;
			},
			at: { holder: site, name: "email" },
		},
		{
			key: "site.mapUrl",
			page: "site",
			place: "Google Maps link to the studio",
			label: { ja: "スタジオのGoogleマップのリンク", en: "Google Maps link to the studio" },
			initial: site.mapUrl,
			set: (value) => {
				const url = webAddress(value);
				if (!url) return false;
				site.mapUrl = url;
				venues.studio.mapUrl = url;
				return true;
			},
		},
		{
			key: "site.spacemarketUrl",
			page: "site",
			place: "Spacemarket link on the Venue Hire page",
			label: { ja: "スペースマーケットのリンク(会場貸出)", en: "Spacemarket link (Venue hire)" },
			initial: site.spacemarketUrl,
			set: (value) => {
				const url = webAddress(value);
				if (!url) return false;
				site.spacemarketUrl = url;
				return true;
			},
		},
	];
}

const startingSocial = { instagram: { ...site.instagram }, facebook: site.facebook.url, youtube: site.youtube.url };

/** A full link, or the account name turned into one. */
const socialLink = (value: string | undefined, base: string) => {
	const given = value?.trim();
	if (!given) return undefined;
	if (webAddress(given)) return webAddress(given);
	return /^@?[A-Za-z0-9._-]{1,60}$/.test(given) ? `${base}${given}` : undefined;
};

/**
 * The social accounts, from Settings › Social in the dashboard. Instagram may be given as a link or as
 * an account name; the profile link and the direct-message link both follow it. An account that is not
 * set, or cannot be read, keeps the one in the code.
 */
export function applySocial(social: { instagram?: string; facebook?: string; youtube?: string } = {}) {
	const given = social.instagram?.trim() ?? "";
	const name = instagramName(given) ?? /^https:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/.exec(given)?.[1];
	site.instagram.handle = name ? `@${name}` : startingSocial.instagram.handle;
	site.instagram.url = name ? `https://www.instagram.com/${name}/` : startingSocial.instagram.url;
	site.instagram.dmUrl = name ? `https://ig.me/m/${name}` : startingSocial.instagram.dmUrl;
	site.facebook.url = socialLink(social.facebook, "https://www.facebook.com/") ?? startingSocial.facebook;
	site.youtube.url = socialLink(social.youtube, "https://www.youtube.com/") ?? startingSocial.youtube;
}

export const registry: Registry = build();

/**
 * A text as saved in the dashboard, per language. For a page's text, `undefined` means nothing is stored
 * (a field the code added that push-content has not filled yet) and the starting wording shows; `""` means
 * an editor emptied it, and the page leaves it out.
 */
export interface SavedText {
	ja?: string;
	en?: string;
}

export interface SavedPrice {
	amount?: number;
	label?: SavedText;
	note?: SavedText;
}

/** A photo replaced in the dashboard. Without `src` the site's own file is used. */
export interface SavedPhoto {
	src?: string;
	width?: number;
	height?: number;
	alt?: SavedText;
}

export interface SavedContent {
	texts: Record<string, SavedText>;
	/** The rows saved for a list. */
	lists?: Record<string, unknown>;
	prices: Record<string, SavedPrice>;
	details: Record<string, string>;
	photos?: Record<string, SavedPhoto>;
}

const clean = (saved: SavedText | undefined) => ({ ja: saved?.ja?.trim() ?? "", en: saved?.en?.trim() ?? "" });

/** A page's text: what was saved, even empty, and the starting wording only where nothing is stored. */
const own = (saved: SavedText | undefined, initial: L10n): L10n => ({
	ja: saved?.ja === undefined ? initial.ja : saved.ja.trim(),
	en: saved?.en === undefined ? initial.en : saved.en.trim(),
});

/** The saved wording, with the starting wording for whatever is missing or empty. */
const resolve = (saved: SavedText | undefined, initial: L10n): L10n => {
	const { ja, en } = clean(saved);
	return { ja: ja || initial.ja, en: en || initial.en };
};

/**
 * What a text written anew into the content is, for edit mode: a row of a list, or a price's name or note.
 * (A page's text and a detail are found by where they live: `leafAt()`.)
 */
export type TrackRef = { kind: "list"; leaf: ListLeaf } | { kind: "price"; leaf: PriceLeaf; part: "name" | "note" };

/** Told, in edit mode, of each text object `applyContent()` writes into the content, so a page can find its field. */
export type Tracker = (ref: TrackRef, text: L10n) => void;

/**
 * Puts the values saved in the dashboard into the site's content. Every value is written on each
 * call, saved or not, so an entry that was removed or unpublished goes back to the starting wording.
 * `track` is for edit mode: it is told of the text objects written anew (see `Tracker`).
 */
export function applyContent(saved: SavedContent, target: Registry = registry, track?: Tracker) {
	for (const leaf of target.texts) {
		// A required text the dashboard somehow holds empty (written around the form) keeps the starting wording.
		const text = (leaf.required ? resolve : own)(saved.texts[leaf.key], leaf.initial);
		leaf.set(text);
	}
	for (const leaf of target.lists) leaf.apply(saved.lists?.[leaf.key], track && ((text) => track({ kind: "list", leaf }, text)));

	for (const leaf of target.prices) {
		const entry = saved.prices[leaf.key];
		const amount = entry?.amount;
		leaf.tier.amount = typeof amount === "number" && Number.isFinite(amount) && amount >= 0 ? amount : leaf.initial.amount;
		const label = resolve(entry?.label, leaf.initial.label);
		leaf.tier.label.ja = label.ja;
		leaf.tier.label.en = label.en;
		track?.({ kind: "price", leaf, part: "name" }, leaf.tier.label);
		// A saved price decides its own note, so clearing the note removes it. English falls back to Japanese.
		const own = clean(entry?.note);
		const note = entry
			? own.ja || own.en
				? { ja: own.ja || own.en, en: own.en || own.ja }
				: undefined
			: leaf.initial.note && { ...leaf.initial.note };
		if (note) {
			leaf.tier.note = note;
			track?.({ kind: "price", leaf, part: "note" }, note);
		} else delete leaf.tier.note;
	}

	for (const leaf of target.details) {
		const value = saved.details[leaf.key]?.trim();
		const used = value && leaf.set(value) ? value : leaf.initial;
		if (used !== value) leaf.set(leaf.initial);
	}

	for (const leaf of target.photos) {
		const entry = saved.photos?.[leaf.key];
		// Each entry holds the file it shows, the site's own to start with (push-content fills it in). A site file
		// that is no longer there (renamed or removed in the code since) gives way to the photo in the code.
		const gone = !!entry?.src && /^\/(photos|flyers)\//.test(entry.src) && !sizeOf(entry.src);
		const replaced = !!entry?.src && !gone;
		leaf.photo.src = replaced && entry.src ? entry.src : leaf.initial.src;
		leaf.photo.width = (replaced && entry.width) || leaf.initial.width;
		leaf.photo.height = (replaced && entry.height) || leaf.initial.height;
		const alt = resolve(entry?.alt, leaf.initial.alt);
		leaf.photo.alt.ja = alt.ja;
		leaf.photo.alt.en = alt.en;
	}
}
