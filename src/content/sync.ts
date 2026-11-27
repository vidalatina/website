import { env } from "cloudflare:workers";
import { getSiteSettings } from "emdash";
import { applyContent, applySocial, changedLabels, registry, type SavedContent, type SavedText } from "@/content/registry";
import { faq, type FaqGroup, type FaqItem } from "@/data/faq";
import { type CalendarChange, changeKinds, priceGroupNames, type RegularNight, weekdays } from "@/data/schedule";
import type { Lang } from "@/data/types";
import { bookings, danceStyles, imageSrc, oneOf, osakaDay, toSlots, venues } from "@/lib/event-records";
import { refreshContact } from "@/site/shared";

type Row = Record<string, unknown> & { slug: string | null; locale: string; translationGroup: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

interface Database {
	prepare: (sql: string) => { all: <T>() => Promise<{ results: T[] }> };
}

/**
 * Every published entry of a collection, in both languages. An unknown collection gives none.
 *
 * This reads EmDash's content table directly instead of going through `getEmDashCollection()`. Building
 * 600 full entries on every refresh costs more processing time than a Cloudflare free plan allows per
 * request; plain rows cost almost none. A content table holds the published values of each entry, and
 * unpublished edits live in the revisions table. With `drafts`, those edits are laid over the published
 * values: that is only for a signed-in editor looking at their own changes.
 */
async function rows(collection: string, drafts = false): Promise<Row[]> {
	const db = (env as unknown as { DB?: Database }).DB;
	if (!db || !/^[a-z_]+$/.test(collection)) return [];
	try {
		const { results } = await db
			.prepare(`SELECT * FROM "ec_${collection}" WHERE status = 'published' AND deleted_at IS NULL`)
			.all<Record<string, unknown> & { slug: string | null; locale: string; translation_group: string }>();
		const list: Row[] = results.map((row) => ({ ...row, translationGroup: row.translation_group }));
		if (!drafts) return list;
		const pending = await db
			.prepare(
				`SELECT e.id AS id, r.data AS data FROM "ec_${collection}" e JOIN revisions r ON r.id = e.draft_revision_id
				 WHERE e.status = 'published' AND e.deleted_at IS NULL
				 AND (e.live_revision_id IS NULL OR e.draft_revision_id != e.live_revision_id)`,
			)
			.all<{ id: string; data: string }>();
		const edits = new Map(pending.results.map((row) => [row.id, row.data]));
		return list.map((row) => {
			const edit = edits.get(String(row.id));
			if (!edit) return row;
			try {
				return { ...row, ...(JSON.parse(edit) as Record<string, unknown>), hasDraft: true };
			} catch {
				return row;
			}
		});
	} catch {
		return [];
	}
}

/** The two language versions of each entry, side by side. */
function pairs(list: Row[]) {
	const groups = new Map<string, Partial<Record<Lang, Row>>>();
	for (const row of list) {
		if (row.locale !== "ja" && row.locale !== "en") continue;
		const group = groups.get(row.translationGroup) ?? {};
		group[row.locale] = row;
		groups.set(row.translationGroup, group);
	}
	return [...groups.values()];
}

const both = (pair: Partial<Record<Lang, Row>>, field: string): SavedText => ({
	ja: text(pair.ja?.[field]),
	en: text(pair.en?.[field]),
});

/** Japanese and English of a field, each falling back to the other. */
const either = (pair: Partial<Record<Lang, Row>>, field: string) => {
	const { ja = "", en = "" } = both(pair, field);
	return ja || en ? { ja: ja || en, en: en || ja } : undefined;
};

const startingFaq = new Map(faq.map((group) => [group.id, group.items]));

function applyFaq(list: Row[]) {
	const items = new Map<FaqGroup["id"], (FaqItem & { order: number })[]>();
	for (const pair of pairs(list)) {
		const main = pair.ja ?? pair.en;
		const question = either(pair, "question");
		const answer = either(pair, "answer");
		const group = faq.find((g) => g.id === main?.section);
		if (!main?.slug || !question || !answer || !group) continue;
		const order = typeof main.order === "number" ? main.order : 1000;
		items.set(group.id, [...(items.get(group.id) ?? []), { id: main.slug, question, answer, order }]);
	}
	// With no questions saved at all, the dashboard has not been filled yet: keep the starting ones.
	for (const group of faq) {
		const saved = items.get(group.id)?.sort((a, b) => a.order - b.order);
		group.items = items.size ? (saved ?? []).map(({ order: _order, ...item }) => item) : (startingFaq.get(group.id) ?? []);
	}
}

/** A text on the page and the dashboard entry and field it comes from. */
export interface Editable {
	text: string;
	collection: string;
	id: string;
	field: string;
	/** The page the entry belongs to, when it has one. */
	page?: string;
	/** True when the text shown is an edit that has not been published yet. */
	draft?: boolean;
}

const editableFields: Record<string, string[]> = {
	labels: ["text"],
	details: ["value"],
	prices: ["name", "note"],
	faq: ["question", "answer"],
	events: ["title", "summary", "organizer", "bring"],
};
// Only an editor in edit mode needs these two lists, so they are worked out when asked for,
// from the rows of the last sync, not on every sync.
let lastRows: Record<string, Row[]> = {};
let editables: Record<Lang, Editable[]> | undefined;
/** What an editor can change by clicking it on the page, in one language. */
export const getEditables = (lang: Lang) => {
	editables ??= toEditables(lastRows);
	return editables[lang];
};

function toEditables(lists: Record<string, Row[]>) {
	const found: Record<Lang, Editable[]> = { ja: [], en: [] };
	for (const [collection, fields] of Object.entries(editableFields)) {
		for (const row of lists[collection] ?? []) {
			if ((row.locale !== "ja" && row.locale !== "en") || typeof row.id !== "string") continue;
			for (const field of fields) {
				const value = text(row[field]);
				const page = collection === "events" ? "events" : text(row.page);
				if (!value) continue;
				// Contact details are written once and show in both languages.
				const langs: Lang[] = collection === "details" ? ["ja", "en"] : [row.locale];
				for (const lang of langs) found[lang].push({
					text: value,
					collection,
					id: row.id,
					field,
					...(page ? { page } : {}),
					...(row.hasDraft ? { draft: true } : {}),
				});
			}
		}
	}
	// Each page's own texts and the rows of its lists, from the page's form.
	for (const form of registry.forms) {
		for (const row of lists[form.collection] ?? []) {
			if ((row.locale !== "ja" && row.locale !== "en") || typeof row.id !== "string") continue;
			const mark = (value: unknown, field: string) => {
				const words = text(value);
				if (!words) return;
				found[row.locale as Lang].push({
					text: words,
					collection: form.collection,
					id: row.id as string,
					field,
					page: form.page,
					...(row.hasDraft ? { draft: true } : {}),
				});
			};
			for (const leaf of form.fields) {
				if (!leaf.field) continue;
				if (!("columns" in leaf)) {
					mark(row[leaf.field], leaf.field);
					continue;
				}
				const saved = parsed(row[leaf.field]);
				for (const item of Array.isArray(saved) ? saved : []) {
					for (const column of leaf.columns) if (!column.shared) mark((item as Record<string, unknown>)?.[column.key], leaf.field);
				}
			}
		}
	}
	return found;
}

let labels: Record<string, [string, string]> = {};
/** Component labels changed in the dashboard, for the browser (see src/content/ui.ts). */
export const getChangedLabels = () => labels;

const pagePaths: Record<string, string> = { schedule: "/schedule", lessons: "/lessons", rental: "/venue-hire" };
const faqPaths: Record<string, string> = {
	"first-visit": "/first-time#faq",
	classes: "/lessons#faq",
	events: "/first-time#faq",
	"venue-hire": "/venue-hire#faq",
};
const listPaths: Record<string, string> = {
	labels: "/",
	regular_nights: "/schedule",
	calendar_changes: "/schedule?view=month",
	photos: "/",
	details: "/access",
};

/**
 * The page an entry of one of the dashboard lists shows on, for the dashboard's "View published" link.
 * These entries have no page of their own. (A page's form links straight to its page.)
 * Returns nothing for a list or an entry the site does not know.
 */
export function whereShown(collection: string, slug: string): string | undefined {
	if (listPaths[collection]) return listPaths[collection];
	if (collection !== "prices" && collection !== "faq") return undefined;
	const row = lastRows[collection]?.find((entry) => entry.slug === slug);
	if (!row) return undefined;
	return collection === "faq" ? faqPaths[text(row.section)] : (pagePaths[text(row.page)] ?? "/");
}

type EntryIds = Record<string, Record<string, string>>;
let entryIds: Record<Lang, EntryIds> | undefined;
/** Collection and slug to entry id, in one language: what a `data-vl-edit` mark on the page resolves to. */
export const getEntryIds = (lang: Lang) => {
	if (!entryIds) {
		const { prices = [], events = [], regular_nights = [], calendar_changes = [] } = lastRows;
		entryIds = toEntryIds({ prices, events, regular_nights, calendar_changes });
	}
	return entryIds[lang];
};

function toEntryIds(lists: Record<string, Row[]>) {
	const found: Record<Lang, EntryIds> = { ja: {}, en: {} };
	for (const [collection, list] of Object.entries(lists)) {
		for (const row of list) {
			if ((row.locale !== "ja" && row.locale !== "en") || !row.slug || typeof row.id !== "string") continue;
			(found[row.locale][collection] ??= {})[row.slug] = row.id;
		}
	}
	// A page in a language the entry is not written in still opens the entry.
	for (const [collection, slugs] of Object.entries(found.ja)) found.en[collection] = { ...slugs, ...found.en[collection] };
	for (const [collection, slugs] of Object.entries(found.en)) found.ja[collection] = { ...slugs, ...found.ja[collection] };
	return found;
}

let photoEntries: Record<string, string> = {};
/** The address each photo is served from right now, to the id of its dashboard entry. */
export const getPhotoEntries = () =>
	Object.fromEntries(registry.photos.flatMap((leaf) => (photoEntries[leaf.key] ? [[leaf.photo.src, photoEntries[leaf.key]]] : [])));

export interface Branding {
	/** A logo set under Settings › General. Without one the site draws its own seal. */
	logo?: string;
	favicon?: { url: string; type?: string };
	/** The accounts under Settings › Social. */
	social?: { instagram?: string; facebook?: string; youtube?: string };
}
let branding: Branding = {};
/** The logo and favicon chosen in the dashboard's settings, as of the last sync. */
export const getBranding = () => branding;

/** The logo, favicon and social accounts from the settings, or nothing when they cannot be read. */
async function loadBranding(): Promise<Branding | undefined> {
	try {
		const settings = await getSiteSettings();
		return {
			...(settings.logo?.url ? { logo: settings.logo.url } : {}),
			...(settings.favicon?.url ? { favicon: { url: settings.favicon.url, type: settings.favicon.contentType } } : {}),
			...(settings.social ? { social: settings.social } : {}),
		};
	} catch {
		return undefined;
	}
}

let calendarChanges: CalendarChange[] = [];
/** The one-off calendar changes saved in the dashboard, as of the last `syncContent()`. */
export const getCalendarChanges = () => calendarChanges;

function toChanges(list: Row[]): CalendarChange[] {
	return pairs(list).flatMap((pair) => {
		const main = pair.ja ?? pair.en;
		const kind = changeKinds.find((k) => k === main?.change);
		const date = main?.date instanceof Date || typeof main?.date === "string" ? main.date : undefined;
		if (!main || !kind || !date) return [];
		const note = either(pair, "note");
		const volume = typeof main.volume === "number" && main.volume > 0 ? main.volume : undefined;
		return [{ date: osakaDay(date), kind, ...(note ? { note } : {}), ...(volume ? { volume } : {}), ...(main.slug ? { slug: main.slug } : {}) }];
	});
}

/** A list or rows field read straight from the table is still text. */
const parsed = (value: unknown): unknown => {
	if (typeof value !== "string") return value;
	try {
		return JSON.parse(value);
	} catch {
		return undefined;
	}
};

let regularNights: RegularNight[] = [];
/** The weekly schedule saved in the dashboard. Empty until the dashboard has one. */
export const getRegularNights = () => regularNights;

function toRegularNights(list: Row[]): RegularNight[] {
	return pairs(list).flatMap((pair) => {
		const main = pair.ja ?? pair.en;
		const title = either(pair, "title");
		const weekday = weekdays.findIndex((day) => day === main?.weekday);
		if (!main || !title || weekday < 0) return [];
		const weeks = parsed(main.weeks);
		const styles = parsed(main.styles);
		const note = either(pair, "note");
		const prices = priceGroupNames[text(main.price_group)];
		return [
			{
				weekday,
				weeks: Array.isArray(weeks) ? weeks.map(Number).filter((week) => week >= 1 && week <= 5) : [],
				title,
				venue: oneOf(venues, main.venue, "studio"),
				styles: danceStyles.filter((style) => Array.isArray(styles) && styles.includes(style)),
				slots: toSlots(parsed(main.slots)),
				...(prices ? { prices } : {}),
				booking: oneOf(bookings, main.booking, "walk-in"),
				...(note ? { note } : {}),
				...(main.slug ? { slug: main.slug } : {}),
			},
		];
	});
}

/** The dashboard lists the pages read, in the order `load()` takes them apart. */
const tables = () => [
	"labels",
	"prices",
	"details",
	"faq",
	"calendar_changes",
	"events",
	"regular_nights",
	"photos",
	...registry.forms.map((form) => form.collection),
];

async function load(drafts: boolean) {
	const [texts, prices, details, questions, changes, events, regular, photos, ...formRows] = await Promise.all(
		tables().map(
			// Events are read by their own loader; here they only name what can be clicked.
			(collection) => rows(collection, drafts && collection !== "events"),
		),
	);
	const saved: SavedContent = { texts: {}, prices: {}, details: {}, photos: {} };
	const photoIds: Record<string, string> = {};
	for (const pair of pairs(photos ?? [])) {
		const main = pair.ja ?? pair.en;
		const key = text(main?.key);
		if (!main || !key || !saved.photos) continue;
		const image = parsed(main.image);
		const src = image && typeof image === "object" ? imageSrc(image as { src?: string }) : undefined;
		const size = (image ?? {}) as { width?: number; height?: number };
		saved.photos[key] = { ...(src ? { src, width: size.width, height: size.height } : {}), alt: both(pair, "alt") };
		if (typeof main.id === "string") photoIds[key] = main.id;
	}
	for (const pair of pairs(texts ?? [])) {
		const key = text((pair.ja ?? pair.en)?.key);
		if (key) saved.texts[key] = both(pair, "text");
	}
	// A page's form is one entry: each of its fields is a text or a list of that page.
	saved.lists = {};
	const pageRows: Record<string, Row[]> = {};
	registry.forms.forEach((form, index) => {
		const list = formRows[index] ?? [];
		pageRows[form.collection] = list;
		const entry: Partial<Record<Lang, Row>> = {};
		for (const row of list) if ((row.locale === "ja" || row.locale === "en") && !entry[row.locale]) entry[row.locale] = row;
		if (!entry.ja && !entry.en) return;
		for (const leaf of form.fields) {
			if (!leaf.field) continue;
			if ("columns" in leaf) {
				if (saved.lists) saved.lists[leaf.key] = { ja: parsed(entry.ja?.[leaf.field]), en: parsed(entry.en?.[leaf.field]) };
			} else {
				saved.texts[leaf.key] = both(entry, leaf.field);
			}
		}
	});
	for (const pair of pairs(prices ?? [])) {
		const main = pair.ja ?? pair.en;
		const key = text(main?.key);
		if (!key) continue;
		saved.prices[key] = {
			...(typeof main?.amount === "number" ? { amount: main.amount } : {}),
			label: both(pair, "name"),
			note: both(pair, "note"),
		};
	}
	for (const pair of pairs(details ?? [])) {
		const main = pair.ja ?? pair.en;
		const key = text(main?.key);
		if (key) saved.details[key] = text(main?.value);
	}
	return {
		saved,
		questions: questions ?? [],
		changes: toChanges(changes ?? []),
		regular: toRegularNights(regular ?? []),
		photoIds,
		rows: {
			...pageRows,
			labels: texts ?? [],
			details: details ?? [],
			prices: prices ?? [],
			faq: questions ?? [],
			events: events ?? [],
			regular_nights: regular ?? [],
			calendar_changes: changes ?? [],
		},
	};
}

/*
 * How often the database is read.
 *
 * Reading everything costs a row read for every entry of every list, and Cloudflare's free plan allows
 * 5 million a day. So the content is read in full only when something changed, and a cheap stamp says
 * whether anything did: see `contentStamp()`.
 */

/** A full read at least this often, in case a change left no mark the stamp can see. */
const REREAD_MS = 10 * 60_000;

type Loaded = Awaited<ReturnType<typeof load>> & { brand: Branding };
let published: Loaded | undefined;
let withDrafts: Loaded | undefined;
let stamp = "";
let readAt = 0;
/** Which of the two is in the site's content right now. */
let showing: Loaded | undefined;

/**
 * A mark that changes whenever something is saved, published, unpublished, trashed or restored in one of
 * the lists, or "" when it cannot be read. A save adds a row to `revisions`. Publishing adds none, but it
 * sets the entry's `updated_at`, and trashing sets `deleted_at`; each list has an index that gives the
 * newest of both in one row read. So the stamp costs about 40 row reads, against thousands for a full read.
 */
async function contentStamp(): Promise<string> {
	const db = (env as unknown as { DB?: Database }).DB;
	if (!db) return "";
	const marks = tables()
		.filter((table) => /^[a-z_]+$/.test(table))
		.flatMap((table) => [
			`(SELECT max(updated_at) FROM ec_${table} WHERE deleted_at IS NULL)`,
			`(SELECT max(deleted_at) FROM ec_${table})`,
		]);
	try {
		const result = await db
			.prepare(`SELECT (SELECT max(id) FROM revisions) AS m0, ${marks.map((mark, i) => `${mark} AS m${i + 1}`).join(", ")}`)
			.all<Record<string, string | null>>();
		return Object.values(result.results[0] ?? {}).join("|");
	} catch {
		// A list that does not exist yet (a site still being set up) fails the whole query.
		try {
			const result = await db.prepare("SELECT max(id) AS id FROM revisions").all<{ id: string | null }>();
			return result.results[0]?.id ?? "";
		} catch {
			return "";
		}
	}
}

function show(loaded: Loaded) {
	if (showing === loaded) return;
	applyContent(loaded.saved);
	applySocial(loaded.brand.social);
	applyFaq(loaded.questions);
	labels = changedLabels(loaded.saved);
	calendarChanges = loaded.changes;
	regularNights = loaded.regular;
	lastRows = loaded.rows;
	branding = loaded.brand;
	editables = undefined;
	entryIds = undefined;
	photoEntries = loaded.photoIds;
	refreshContact();
	showing = loaded;
}

/**
 * Puts what is saved in the dashboard into the site's content. The middleware calls it before each page.
 * Reading is async and applying is not, so a page never sees half of an update.
 *
 * `drafts` also shows unpublished edits. The content is shared by every request, so the caller must call
 * again with `restore` as soon as its page is rendered; that puts the published content back from memory.
 * If the dashboard cannot be read, the page keeps the content it had, and the answer is false: such a page
 * may be missing what editors saved, so it must not be kept for other visitors.
 */
export async function syncContent({ drafts = false, restore = false } = {}): Promise<boolean> {
	if (restore) {
		if (published) show(published);
		return true;
	}
	try {
		// Checked on every page: a page rendered now may be kept by Cloudflare for an hour, so it must not be
		// built from content that is a publish behind. The stamp is taken before the read: a save that lands
		// during the read is then caught by the next check.
		const [before, settings] = await Promise.all([contentStamp(), loadBranding()]);
		if (!before) throw new Error("The database gave no answer.");
		const brand = settings ?? published?.brand ?? {};
		if (!published || before !== stamp || Date.now() - readAt > REREAD_MS) {
			published = { ...(await load(false)), brand };
			withDrafts = undefined;
			stamp = before;
			readAt = Date.now();
		} else if (JSON.stringify(brand) !== JSON.stringify(published.brand)) {
			// Settings leave no mark in the lists; they are a handful of rows, read each time.
			published = { ...published, brand };
			withDrafts = undefined;
		}
		if (drafts && published) {
			if (!withDrafts) withDrafts = { ...(await load(true)), brand: published.brand };
			show(withDrafts);
		} else if (published) {
			show(published);
		}
		return true;
	} catch (error) {
		console.warn("Content could not be read from the dashboard; showing what the site already had.", error);
		return false;
	}
}
