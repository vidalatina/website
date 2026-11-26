/**
 * Everything on the site that can be changed from the dashboard, apart from events:
 * texts (a sentence in two languages), prices and a few contact details.
 *
 * The wording in `src/data/` is the starting content. The registry walks those modules and gives
 * each editable value a stable key. `scripts/seed-content.ts` writes one dashboard entry per key,
 * and `applyContent()` puts the values saved in the dashboard back into the same objects, so the
 * pages keep reading `copy`, `site`, `tiers` and the rest as before.
 */
// Imported for their side effect: each registers its labels with `editable()`.
import "@/components/vl/contact/strings";
import "@/components/vl/content/strings";
import "@/components/vl/events/strings";
import "@/components/vl/pricing/strings";
import "@/components/vl/schedule/strings";
import "@/components/vl/shell/strings";
import { isTable, setUi, uiRoots } from "@/content/ui";
import { copy } from "@/data/copy";
import { recurringFormats } from "@/data/events";
import { faq } from "@/data/faq";
import { flyers, photos } from "@/data/photos";
import * as prices from "@/data/prices";
import { site, venues } from "@/data/site";
import type { L10n, Lang, Photo } from "@/data/types";
import { viewTexts } from "@/data/view-texts";

export const pages = [
	"home",
	"schedule",
	"lessons",
	"events",
	"rental",
	"about",
	"access",
	"first-time",
	"site",
] as const;
export type Page = (typeof pages)[number];

interface Leaf {
	/** Stable id, such as "copy.home.hero.headline". Entries in the dashboard carry it. */
	key: string;
	page: Page;
	/** Where the value shows, in words: "Hero › Headline". */
	place: string;
}

export interface TextLeaf extends Leaf {
	/** The slug of its dashboard entry. Two keys that would give the same slug get a number. */
	slug: string;
	initial: L10n;
	set: (value: L10n) => void;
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
	texts: TextLeaf[];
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
	"partyPackage.tiers": "Private party",
	"partyPackage.showAddOn": "Private party, dance show",
	privateLessonPrices: "Private lessons, per person per hour",
};

const copyPages: Record<string, Page> = { hire: "rental", firstTime: "first-time" };
const viewPages: Record<string, Page> = { firstTime: "first-time", notFound: "site", venueHire: "rental" };
const pricePages: [RegExp, Page][] = [
	[/^(tiers|groupPrices)/, "schedule"],
	[/^(private|lessonPacks)/, "lessons"],
	[/^(hire|partyPackage)/, "rental"],
];
const asPage = (name: string, map: Record<string, Page>): Page =>
	map[name] ?? (pages.includes(name as Page) ? (name as Page) : "site");

function build(): Registry {
	const texts: TextLeaf[] = [];
	const priceLeaves: PriceLeaf[] = [];
	const seen = new WeakSet<object>();

	const addText = (path: string[], page: Page, place: string[], target: L10n) => {
		if (!target.ja || !target.en) return;
		texts.push({
			slug: "",
			key: path.join("."),
			page,
			place: placeOf(place),
			initial: { ...target },
			set: (value) => {
				target.ja = value.ja;
				target.en = value.en;
			},
		});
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
			value.forEach((item, index) => {
				const id = isRecord(item) && typeof item.id === "string" ? item.id : undefined;
				walk(item, [...path, id ?? String(index)], page, [...place, id ?? String(index + 1)]);
			});
			return;
		}
		for (const [name, child] of Object.entries(value)) walk(child, [...path, name], page, [...place, name]);
	};

	for (const [name, section] of Object.entries(copy)) walk(section, ["copy", name], asPage(name, copyPages), []);

	// `tiers` first, so a price that the weekly rows share is named after the price, not after a row.
	const { tiers, ...otherPrices } = prices;
	const priceRoots: Record<string, unknown> = { tiers, ...otherPrices };
	for (const [name, section] of Object.entries(priceRoots)) {
		const page = pricePages.find(([pattern]) => pattern.test(name))?.[1] ?? "site";
		walk(section, ["prices", name], page, [name]);
	}

	for (const [name, section] of Object.entries(site)) {
		const page: Page = name === "timeline" || name === "press" ? "about" : name === "address" || name === "access" ? "access" : "site";
		walk(section, ["site", name], page, [name]);
	}
	walk(venues, ["venues"], "access", ["venues"]);
	walk(recurringFormats, ["events", "recurringFormats"], "events", ["regular events"]);
	for (const group of faq) walk(group.title, ["faq", group.id, "title"], "first-time", ["questions", group.id, "heading"]);

	// The pages' own texts are kept as one table per language.
	for (const [view, table] of Object.entries(viewTexts) as [string, Record<Lang, Record<string, string>>][]) {
		for (const name of Object.keys(table.ja)) {
			const ja = table.ja[name];
			const en = table.en[name];
			// A text that is empty in one language on purpose (a unit, say) is not offered for editing.
			if (typeof ja !== "string" || typeof en !== "string" || !ja || !en) continue;
			texts.push({
			slug: "",
				key: `views.${view}.${name}`,
				page: asPage(view, viewPages),
				place: placeOf(["page", name]),
				initial: { ja, en },
				set: (value) => {
					table.ja[name] = value.ja;
					table.en[name] = value.en;
				},
			});
		}
	}

	// Labels inside the page components. Their keys start with "ui." (see src/content/ui.ts).
	for (const [name, root] of Object.entries(uiRoots)) {
		const add = (path: string[], initial: L10n) => {
			if (!initial.ja || !initial.en) return;
			texts.push({
			slug: "",
				key: ["ui", name, ...path].join("."),
				page: "site",
				place: placeOf(["labels", name, ...path]),
				initial,
				set: (value) => setUi(root, path, [value.ja, value.en]),
			});
		};
		if (isTable(root)) {
			const pair = (ja: unknown, en: unknown, path: string[]) => {
				if (typeof ja === "string" && typeof en === "string") return add(path, { ja, en });
				if (!isRecord(ja) && !Array.isArray(ja)) return;
				for (const [step, child] of Object.entries(ja)) pair(child, (en as Record<string, unknown> | undefined)?.[step], [...path, step]);
			};
			pair(root.ja, root.en, []);
		} else {
			const each = (node: unknown, path: string[]) => {
				if (isL10n(node)) return add(path, { ...node });
				if (node === null || typeof node !== "object") return;
				for (const [step, child] of Object.entries(node)) each(child, [...path, step]);
			};
			each(root, []);
		}
	}

	// Every photo the pages use, and the event flyers that ship with the site.
	const photoLeaves: PhotoLeaf[] = [...photos, ...Object.values(flyers)].map((photo) => ({
		key: `photos.${photo.id}`,
		name: words(photo.id),
		photo,
		initial: { ...photo, alt: { ...photo.alt } },
	}));

	// "booking.required" and "bookingRequired" would both be "booking-required": the later one gets a number.
	const used = new Set<string>();
	for (const leaf of texts) {
		const base = slugOf(leaf.key);
		let slug = base;
		for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
		used.add(slug);
		leaf.slug = slug;
	}

	return { texts, prices: priceLeaves, details: buildDetails(), photos: photoLeaves };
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
				site.emailHref = `mailto:${email}`;
				return true;
			},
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
			key: "prices.partyPackage.minPeople",
			page: "rental",
			place: "Private party: smallest group",
			label: { ja: "貸切パーティーの最少人数", en: "Private party: smallest group" },
			initial: String(prices.partyPackage.minPeople),
			set: (value) => {
				const people = Number(value);
				if (!Number.isInteger(people) || people < 1) return false;
				prices.partyPackage.minPeople = people;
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
	prices: Record<string, SavedPrice>;
	details: Record<string, string>;
	photos?: Record<string, SavedPhoto>;
}

const clean = (saved: SavedText | undefined) => ({ ja: saved?.ja?.trim() ?? "", en: saved?.en?.trim() ?? "" });

/** The saved wording, with the starting wording for whatever is missing. */
const resolve = (saved: SavedText | undefined, initial: L10n): L10n => {
	const { ja, en } = clean(saved);
	return { ja: ja || initial.ja, en: en || initial.en };
};

/**
 * Puts the values saved in the dashboard into the site's content. Every value is written on each
 * call, saved or not, so an entry that was removed or unpublished goes back to the starting wording.
 */
export function applyContent(saved: SavedContent, target: Registry = registry) {
	for (const leaf of target.texts) leaf.set(resolve(saved.texts[leaf.key], leaf.initial));

	for (const leaf of target.prices) {
		const entry = saved.prices[leaf.key];
		const amount = entry?.amount;
		leaf.tier.amount = typeof amount === "number" && Number.isFinite(amount) && amount >= 0 ? amount : leaf.initial.amount;
		const label = resolve(entry?.label, leaf.initial.label);
		leaf.tier.label.ja = label.ja;
		leaf.tier.label.en = label.en;
		// A saved price decides its own note, so clearing the note removes it. English falls back to Japanese.
		const own = clean(entry?.note);
		const note = entry
			? own.ja || own.en
				? { ja: own.ja || own.en, en: own.en || own.ja }
				: undefined
			: leaf.initial.note && { ...leaf.initial.note };
		if (note) leaf.tier.note = note;
		else delete leaf.tier.note;
	}

	for (const leaf of target.details) {
		const value = saved.details[leaf.key]?.trim();
		if (!value || !leaf.set(value)) leaf.set(leaf.initial);
	}

	for (const leaf of target.photos) {
		const entry = saved.photos?.[leaf.key];
		const replaced = !!entry?.src;
		leaf.photo.src = replaced && entry.src ? entry.src : leaf.initial.src;
		leaf.photo.width = (replaced && entry.width) || leaf.initial.width;
		leaf.photo.height = (replaced && entry.height) || leaf.initial.height;
		const alt = resolve(entry?.alt, leaf.initial.alt);
		leaf.photo.alt.ja = alt.ja;
		leaf.photo.alt.en = alt.en;
	}

	// The party calculator multiplies by the per-person price, which is one of the prices above.
	const perPerson = prices.partyPackage.tiers[0]?.amount;
	if (typeof perPerson === "number") prices.partyPackage.perPerson = perPerson;
}

/**
 * The component labels whose saved wording differs from the code, as the browser needs them:
 * "name.path" to [Japanese, English]. Hydrated components start from the code's wording, so the page
 * passes these on for both sides to show the same text.
 */
export function changedLabels(saved: SavedContent, target: Registry = registry) {
	const changed: Record<string, [string, string]> = {};
	for (const leaf of target.texts) {
		if (!leaf.key.startsWith("ui.")) continue;
		const value = resolve(saved.texts[leaf.key], leaf.initial);
		if (value.ja !== leaf.initial.ja || value.en !== leaf.initial.en) changed[leaf.key.slice(3)] = [value.ja, value.en];
	}
	return changed;
}
