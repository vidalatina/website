import { env } from "cloudflare:workers";
import { createEditable, getSiteSettings } from "emdash";
import { applyContent, applySocial, leafAt, registry, type SavedContent, type SavedText, type Tracker } from "@/content/registry";
import { eachEntry, eachLanguage, sharedOf, translated } from "@/content/translated";
import { faq, type FaqGroup, type FaqItem } from "@/data/faq";
import { type CalendarChange, changeKinds, priceGroupNames, type RegularNight, weekdays } from "@/data/schedule";
import { sizeOf } from "@/data/photos";
import type { EditAttrs, L10n, Lang, Photo, VLEvent } from "@/data/types";
import { bookings, clock, danceStyles, imageSrc, oneOf, toSlots, venues } from "@/lib/event-records";
import { osakaDay, textOf } from "@/lib/format";
import { syncedLists } from "@/site/routes";
import { refreshContact } from "@/site/shared";

type Row = Record<string, unknown> & { slug: string | null; locale: string; translationGroup: string };

interface Statement {
	all: <T>() => Promise<{ results: T[] }>;
}
interface Database {
	prepare: (sql: string) => Statement;
	/** Every statement in one trip to the database. One that fails, fails them all. */
	batch: <T>(statements: Statement[]) => Promise<{ results: T[] }[]>;
}

type TableRow = Record<string, unknown> & { slug: string | null; locale: string; translation_group: string };
interface Pending {
	id: string;
	data: string;
	draft_at: string;
}

const publishedSql = (collection: string) => `SELECT * FROM "ec_${collection}" WHERE status = 'published' AND deleted_at IS NULL`;
const pendingSql = (collection: string) =>
	`SELECT e.id AS id, r.data AS data, r.created_at AS draft_at FROM "ec_${collection}" e JOIN revisions r ON r.id = e.draft_revision_id
	 WHERE e.status = 'published' AND e.deleted_at IS NULL
	 AND (e.live_revision_id IS NULL OR e.draft_revision_id != e.live_revision_id)`;

/** A table's rows as the site reads them, with the unpublished edits laid over them when there are any. */
function toRows(results: TableRow[], pending: Pending[] = []): Row[] {
	const edits = new Map(pending.map((row) => [row.id, row]));
	return results.map((found) => {
		const row: Row = { ...found, translationGroup: found.translation_group ?? String(found.id) };
		const edit = edits.get(String(row.id));
		if (!edit) return row;
		try {
			// The published values stay beside the draft, so a list can tell whether the draft changed it.
			return { ...row, ...(JSON.parse(edit.data) as Record<string, unknown>), hasDraft: true, draftAt: edit.draft_at, published: found };
		} catch {
			return row;
		}
	});
}

/**
 * Every published entry of a collection. An unknown collection gives none.
 *
 * This reads EmDash's content table directly instead of going through `getEmDashCollection()`. Building
 * 600 full entries on every refresh costs hundreds of milliseconds of processing time per request (more
 * than the Workers free plan allowed at all); plain rows cost almost none. A content table holds the published values of each entry, and
 * unpublished edits live in the revisions table. With `drafts`, those edits are laid over the published
 * values: that is only for a signed-in editor looking at their own changes.
 */
async function rows(collection: string, drafts = false): Promise<Row[]> {
	const db = (env as unknown as { DB?: Database }).DB;
	if (!db || !/^[a-z_]+$/.test(collection)) return [];
	try {
		const { results } = await db.prepare(publishedSql(collection)).all<TableRow>();
		if (!drafts) return toRows(results);
		const pending = await db.prepare(pendingSql(collection)).all<Pending>();
		return toRows(results, pending.results);
	} catch {
		return [];
	}
}

/**
 * The same for several collections, in the order asked, in one trip to the database.
 *
 * Asked one by one, sixteen lists are sixteen trips, and they queue up at the database with EmDash's own
 * reads: on a Worker that had just started, a page took a second to arrive. A batch is all or nothing,
 * though, so if it fails (a list that does not exist yet, on a site still being set up) each list is
 * asked on its own, and a missing one gives none.
 */
async function rowsOfAll(lists: { collection: string; drafts: boolean }[]): Promise<Row[][]> {
	const db = (env as unknown as { DB?: Database }).DB;
	if (!db) return lists.map(() => []);
	try {
		if (lists.some((list) => !/^[a-z_]+$/.test(list.collection))) throw new Error("Not a list's name.");
		const answers = await db.batch<TableRow | Pending>(
			lists.flatMap((list) => [
				db.prepare(publishedSql(list.collection)),
				...(list.drafts ? [db.prepare(pendingSql(list.collection))] : []),
			]),
		);
		let next = 0;
		return lists.map((list) => {
			const results = answers[next++]?.results as TableRow[];
			return toRows(results, list.drafts ? (answers[next++]?.results as Pending[]) : undefined);
		});
	} catch {
		return Promise.all(lists.map((list) => rows(list.collection, list.drafts)));
	}
}

/**
 * One row per entry of a list that is the same in both languages (the contact details). A translation
 * added from the Translations panel is only a copy: the Japanese row stands for the entry, or whichever
 * row there is.
 */
function entries(list: Row[]) {
	const found = new Map<string, Row>();
	for (const row of list) {
		const kept = found.get(row.translationGroup);
		if (!kept || (kept.locale !== "ja" && row.locale === "ja")) found.set(row.translationGroup, row);
	}
	return [...found.values()];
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

/** Whether two stored values hold the same list: a draft holds it parsed, a table row as text. */
const same = (a: unknown, b: unknown) => JSON.stringify(parsed(a) ?? null) === JSON.stringify(parsed(b) ?? null);

/** A text of an entry in each language: what the entry in that language holds, "" without one. */
const textsOf = (rows: Partial<Record<Lang, Row>>, field: string): SavedText => ({ ja: textOf(rows.ja?.[field]), en: textOf(rows.en?.[field]) });

/** The entries of a list with one entry per language, by their `key` (prices and photos are picked by it). */
const byKey = (list: Row[]) =>
	new Map(
		translated(list).flatMap((rows) => {
			const key = textOf((rows.ja ?? rows.en)?.key);
			return key ? [[key, rows] as const] : [];
		}),
	);

const startingFaq = new Map(faq.map((group) => [group.id, group.items]));

function applyFaq(list: Row[], edits?: Edits) {
	const items = new Map<FaqGroup["id"], (FaqItem & { order: number })[]>();
	for (const rows of translated(list)) {
		// The section, the order and the slug are shared by both languages.
		const main = sharedOf(rows, ["question", "answer"]);
		const asked = eachLanguage(rows, "question");
		const answered = eachLanguage(rows, "answer");
		const group = faq.find((g) => g.id === main?.section);
		if (!main?.slug || !asked || !answered || !group) continue;
		const order = typeof main.order === "number" ? main.order : 1000;
		edits?.add("faq", eachEntry(rows, "question"), asked);
		edits?.add("faq", eachEntry(rows, "answer"), answered);
		items.set(group.id, [...(items.get(group.id) ?? []), { id: main.slug, question: asked, answer: answered, order }]);
	}
	// With no questions saved at all, the dashboard has not been filled yet: keep the starting ones.
	for (const group of faq) {
		const saved = items.get(group.id)?.sort((a, b) => a.order - b.order);
		group.items = items.size ? (saved ?? []).map(({ order: _order, ...item }) => item) : (startingFaq.get(group.id) ?? []);
	}
}

/*
 * Edit mode: which entry and field each text on the page comes from.
 *
 * A page puts EmDash's own edit attribute on the element that shows a text, with `editOf()`, as
 * `{...entry.edit.field}` does on a page that renders an entry itself. The texts reach the page from the
 * data modules, not from entries, so `editOf()` finds the field from the text's object: a page's text and a
 * detail by where they live in the modules (`leafAt()`), and a text written anew with the drafts (a row of a
 * list, a price's name or note, a question, an event's text) by the object written, noted here.
 */

/** The entry and the field a text is saved in. */
interface EditTarget {
	id: string;
	field: string;
}
type EditTargets = Partial<Record<Lang, EditTarget>>;
interface Found {
	collection: string;
	targets: EditTargets;
}

interface Edits {
	/** Notes that `text`, written into the content, is the field of these entries. */
	add: (collection: string, targets: EditTargets, text: L10n) => void;
	/** What `applyContent()` calls for the rows of the lists and the prices' names and notes. */
	tracker: Tracker;
	/** The entries and field of a text, by its object, or by the object it is kept in and its name. */
	targetOf: (holder: object, key?: string) => Found | undefined;
}

const formOf = new Map(registry.forms.flatMap((form) => form.fields.map((leaf) => [leaf.key, form] as const)));

function createEdits(lists: Record<string, Row[]>): Edits {
	// A text written into the content with the drafts is a new object, so it names its entry by itself.
	const written = new WeakMap<object, Found>();
	const add: Edits["add"] = (collection, targets, text) => void written.set(text, { collection, targets });
	const prices = byKey(lists.prices ?? []);
	const detailIds = new Map(
		entries(lists.details ?? []).flatMap((row) => (typeof row.id === "string" && textOf(row.key) ? [[textOf(row.key), row.id] as const] : [])),
	);
	/** A page's form has one entry per language, and a text is the same field in both. */
	const inForm = (key: string, field: string): Found | undefined => {
		const form = formOf.get(key);
		if (!form) return undefined;
		const targets: EditTargets = {};
		for (const row of lists[form.collection] ?? []) {
			if ((row.locale === "ja" || row.locale === "en") && typeof row.id === "string") targets[row.locale] = { id: row.id, field };
		}
		return { collection: form.collection, targets };
	};
	return {
		add,
		tracker: (ref, text) => {
			if (ref.kind === "list") {
				const found = inForm(ref.leaf.key, ref.leaf.field);
				if (found) written.set(text, found);
			} else add("prices", eachEntry(prices.get(ref.leaf.key) ?? {}, ref.part), text);
		},
		targetOf: (holder, key) => {
			if (key === undefined && written.has(holder)) return written.get(holder);
			const leaf = leafAt(holder, key);
			if (!leaf) return undefined;
			if ("field" in leaf) return inForm(leaf.key, leaf.field);
			// A detail is one entry, shown in both languages.
			const id = detailIds.get(leaf.key);
			return { collection: "details", targets: id ? { ja: { id, field: "value" }, en: { id, field: "value" } } : {} };
		},
	};
}

// Only an editor in edit mode needs what follows, so it is worked out when asked for, from the rows of
// the last sync, not on every sync.
let lastRows: Record<string, Row[]> = {};
/** Where the texts in the content come from: set while an editor's page is rendered, with the drafts. */
let edits: Edits | undefined;

/**
 * EmDash's edit attribute for a text, for an editor in edit mode, and nothing otherwise: what
 * `{...entry.edit.field}` gives a page that renders an entry itself. Spread it on the element that shows the
 * text, whole and alone (a text cut short, or worded into a sentence, is not one to type over). `text` is the
 * text's `{ ja, en }`, or the object it is kept in with its name: a language's table of `viewTexts`, or `site`
 * for the phone number and the email address.
 */
export function editOf(lang: Lang, text: object | undefined, name?: string): EditAttrs {
	const found = edits && text ? edits.targetOf(text, name) : undefined;
	const target = found?.targets[lang];
	return target ? { ...createEditable(found.collection, target.id)[target.field] } : {};
}

const isText = (value: object): value is L10n =>
	typeof (value as L10n).ja === "string" && typeof (value as L10n).en === "string" && Object.keys(value).length === 2;

/**
 * What a page hands a component, for an editor in edit mode: a copy of `value` in which every dashboard text
 * (`{ ja, en }`) carries its edit attribute as `edit`, so the component spreads `{...text.edit}` where it
 * shows the text. Outside edit mode, `value` itself. Only plain objects and arrays are copied.
 */
export function shown<T>(lang: Lang, value: T): T {
	if (!edits) return value;
	const walk = (item: unknown): unknown => {
		if (Array.isArray(item)) return item.map(walk);
		if (!item || typeof item !== "object" || Object.getPrototypeOf(item) !== Object.prototype) return item;
		const copy = Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, walk(inner)]));
		if (!isText(item)) return copy;
		const attrs = editOf(lang, item);
		return attrs["data-emdash-ref"] ? { ...copy, edit: attrs } : copy;
	};
	return walk(value) as T;
}

/** The texts of an event that can be typed over on the page. An event has one entry per language. */
const eventFields = ["title", "summary", "performer", "organizer", "bring"] as const;

/**
 * In edit mode, notes which entries the texts of the events a page has just loaded come from. Events come
 * through their own loader (`loadEvents()`), not through the content the sync writes, so it calls this itself.
 */
export function trackEvents(events: VLEvent[]) {
	if (!edits) return;
	const ids = getEntryIds("ja").events ?? {};
	const idsEn = getEntryIds("en").events ?? {};
	for (const event of events) {
		for (const field of eventFields) {
			const value = event[field];
			if (!value) continue;
			const ja = ids[event.slug];
			const en = idsEn[event.slug];
			edits.add("events", { ...(ja ? { ja: { id: ja, field } } : {}), ...(en ? { en: { id: en, field } } : {}) }, value);
		}
	}
}

/** The entries with an edit that is not published yet, in one language: the toolbar offers to publish them. */
export function getPendingEntries(lang: Lang): { collection: string; id: string }[] {
	const found = new Map<string, { collection: string; id: string }>();
	for (const [collection, list] of Object.entries(lastRows)) {
		// Every list has an entry per language, but the contact details, which are one entry for both.
		const mine = collection === "details" ? entries(list) : list.filter((row) => row.locale === lang);
		for (const row of mine) {
			if (row.hasDraft && typeof row.id === "string") found.set(`${collection}/${row.id}`, { collection, id: row.id });
		}
	}
	return [...found.values()];
}

const pagePaths: Record<string, string> = { schedule: "/schedule", lessons: "/lessons", rental: "/venue-hire" };
const faqPaths: Record<string, string> = {
	"first-visit": "/first-time#faq",
	classes: "/first-time#faq",
};
const listPaths: Record<string, string> = {
	regular_nights: "/schedule",
	calendar_changes: "/schedule?view=month",
	photos: "/",
	month_calendars: "/#schedule",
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
	return collection === "faq" ? faqPaths[textOf(row.section)] : (pagePaths[textOf(row.page)] ?? "/");
}

type EntryIds = Record<string, Record<string, string>>;
let entryIds: Record<Lang, EntryIds> | undefined;
/** Collection and slug to entry id, in one language: what a `data-vl-edit` mark on the page resolves to. */
export const getEntryIds = (lang: Lang) => {
	if (!entryIds) {
		const { prices = [], events = [], regular_nights = [], calendar_changes = [], month_calendars = [] } = lastRows;
		entryIds = toEntryIds({ prices, events, regular_nights, calendar_changes, month_calendars });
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

let photoEntries: Record<Lang, Record<string, string>> = { ja: {}, en: {} };
/** The address each photo is served from right now, to the id of its dashboard entry in the page's language. */
export const getPhotoEntries = (lang: Lang) =>
	Object.fromEntries(registry.photos.flatMap((leaf) => (photoEntries[lang][leaf.key] ? [[leaf.photo.src, photoEntries[lang][leaf.key]]] : [])));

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
	return translated(list).flatMap((rows) => {
		// The date, the change, the number and the hours are shared by both languages.
		const main = sharedOf(rows, ["note"])!;
		const kind = changeKinds.find((k) => k === main.change);
		const date = main.date instanceof Date || typeof main.date === "string" ? main.date : undefined;
		if (!kind || !date) return [];
		const note = eachLanguage(rows, "note");
		const volume = typeof main.volume === "number" && main.volume > 0 ? main.volume : undefined;
		const start = clock(main.start);
		const end = clock(main.end);
		return [
			{
				date: osakaDay(date),
				kind,
				...(note ? { note } : {}),
				...(volume ? { volume } : {}),
				...(start ? { start } : {}),
				...(end ? { end } : {}),
				...(main.slug ? { slug: main.slug } : {}),
			},
		];
	});
}

let regularNights: RegularNight[] = [];
/** The weekly schedule saved in the dashboard. Empty until the dashboard has one. */
export const getRegularNights = () => regularNights;

function toRegularNights(list: Row[]): RegularNight[] {
	return translated(list).flatMap((rows) => {
		// All but the name and the note is shared by both languages.
		const main = sharedOf(rows, ["title", "note"])!;
		const title = eachLanguage(rows, "title");
		const weekday = weekdays.findIndex((day) => day === main.weekday);
		if (!title || weekday < 0) return [];
		const weeks = parsed(main.weeks);
		const styles = parsed(main.styles);
		const note = eachLanguage(rows, "note");
		const prices = priceGroupNames[textOf(main.price_group)];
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

/** A printed calendar from the dashboard's "Monthly calendars" list, as the home page shows it. */
export interface MonthCalendar {
	slug: string;
	/** The month it is for, as "2027-01". */
	month: string;
	title: L10n;
	photo: Photo;
}

let monthCalendars: MonthCalendar[] = [];
/** The printed calendars of a month and the months after it ("2027-01"), in month order. */
export const getMonthCalendars = (from: string) => monthCalendars.filter((calendar) => calendar.month >= from);

/**
 * Every published calendar of the list, in month order (the oldest entry first within a month). Editors
 * add a month's calendar when it is ready; the home page stops showing it once the month is over. An
 * entry with no month or no picture is left out.
 */
function toCalendars(list: Row[], edits?: Edits): MonthCalendar[] {
	return translated(list)
		.flatMap((rows) => {
			// The month and the picture are shared by both languages; the heading and the description are each language's own.
			const main = sharedOf(rows, ["title", "alt"])!;
			const heading = eachLanguage(rows, "title");
			const image = parsed(main.image);
			const src = image && typeof image === "object" ? imageSrc(image as { src?: string }) : undefined;
			const date = main.month instanceof Date || typeof main.month === "string" ? main.month : undefined;
			if (!heading || !src || !date) return [];
			edits?.add("month_calendars", eachEntry(rows, "title"), heading);
			const saved = image as { width?: number; height?: number };
			// Saved without a size (a picture of the site's own): its size from the photo list.
			const size =
				saved.width && saved.height ? { width: saved.width, height: saved.height } : (sizeOf(src) ?? { width: 1200, height: 1500 });
			const slug = textOf(main.slug);
			return [
				{
					slug,
					month: osakaDay(date).slice(0, 7),
					id: String(main.id ?? ""),
					title: heading,
					photo: { id: `calendar:${slug}`, src, ...size, alt: eachLanguage(rows, "alt") ?? heading },
				},
			];
		})
		.sort((a, b) => a.month.localeCompare(b.month) || a.id.localeCompare(b.id))
		.map(({ id: _id, ...calendar }) => calendar);
}

/** The dashboard lists the pages read (named in src/site/routes.ts), then each page's form. */
const tables = (): string[] => [...syncedLists, ...registry.forms.map((form) => form.collection)];

async function load(drafts: boolean) {
	const names = tables();
	const answers = await rowsOfAll(
		// Events are read by their own loader; here they only name what can be clicked.
		names.map((collection) => ({ collection, drafts: drafts && collection !== "events" })),
	);
	const found = new Map(names.map((name, index) => [name, answers[index] ?? []]));
	const listed = (name: (typeof syncedLists)[number]) => found.get(name) ?? [];
	const [prices, details, questions, changes, events, regular, photos, calendars] = [
		listed("prices"),
		listed("details"),
		listed("faq"),
		listed("calendar_changes"),
		listed("events"),
		listed("regular_nights"),
		listed("photos"),
		listed("month_calendars"),
	];
	const saved: SavedContent = { texts: {}, lists: {}, prices: {}, details: {}, photos: {} };
	// Each photo's entry in each language, for a click on it in edit mode.
	const photoIds: Record<Lang, Record<string, string>> = { ja: {}, en: {} };
	for (const [key, rows] of byKey(photos ?? [])) {
		// The photo is shared by both languages; its description is each language's own.
		const main = sharedOf(rows, ["alt"])!;
		if (!saved.photos) continue;
		const image = parsed(main.image);
		const src = image && typeof image === "object" ? imageSrc(image as { src?: string }) : undefined;
		const size = (image ?? {}) as { width?: number; height?: number };
		saved.photos[key] = { ...(src ? { src, width: size.width, height: size.height } : {}), alt: textsOf(rows, "alt") };
		for (const lang of ["ja", "en"] as const) {
			const id = (rows[lang] ?? main).id;
			if (typeof id === "string") photoIds[lang][key] = id;
		}
	}
	// A page's form is one entry per language: each of its fields is a text or a list of that page.
	const pageRows: Record<string, Row[]> = {};
	registry.forms.forEach((form) => {
		const list = found.get(form.collection) ?? [];
		pageRows[form.collection] = list;
		const ja = list.find((row) => row.locale === "ja");
		const en = list.find((row) => row.locale === "en");
		// A list is one value shared by both entries. An edit not published yet sits on the entry it was made
		// in, and the other entry's draft can still hold the old list: take the copy whose draft changed it,
		// the newest if both did.
		const listFrom = (field: string) =>
			[ja, en]
				.filter((row): row is Row => !!row?.hasDraft && same(row[field], (row.published as Row | undefined)?.[field]) === false)
				.sort((a, b) => String(b.draftAt ?? "").localeCompare(String(a.draftAt ?? "")))[0] ??
			ja ??
			en;
		if (!ja && !en) return;
		for (const leaf of form.fields) {
			if ("columns" in leaf) {
				if (saved.lists) saved.lists[leaf.key] = parsed(listFrom(leaf.field)?.[leaf.field]);
			} else {
				// Nothing stored (null, or no entry in that language) is not the same as emptied (""): see SavedText.
				const stored = (row: Row | undefined) => (typeof row?.[leaf.field] === "string" ? textOf(row[leaf.field]) : undefined);
				saved.texts[leaf.key] = { ja: stored(ja), en: stored(en) };
			}
		}
	});
	for (const [key, rows] of byKey(prices ?? [])) {
		// The amount is shared by both languages; the name and the note are each language's own.
		const amount = sharedOf(rows, ["name", "note"])?.amount;
		saved.prices[key] = {
			...(typeof amount === "number" ? { amount } : {}),
			label: textsOf(rows, "name"),
			note: textsOf(rows, "note"),
		};
	}
	for (const main of entries(details ?? [])) {
		const key = textOf(main.key);
		if (key) saved.details[key] = textOf(main.value);
	}
	return {
		saved,
		// With drafts this is an editor's page: its texts are marked with the entry they come from.
		edits: drafts
			? createEdits({ ...pageRows, prices: prices ?? [], details: details ?? [] })
			: undefined,
		questions: questions ?? [],
		changes: toChanges(changes ?? []),
		regular: toRegularNights(regular ?? []),
		calendars: calendars ?? [],
		photoIds,
		rows: {
			...pageRows,
			details: details ?? [],
			prices: prices ?? [],
			faq: questions ?? [],
			events: events ?? [],
			regular_nights: regular ?? [],
			calendar_changes: changes ?? [],
			month_calendars: calendars ?? [],
		},
	};
}

/*
 * How often the database is read.
 *
 * Reading everything costs a row read for every entry of every list, and D1 bills row reads (Workers Paid
 * includes 25 billion a month, the free plan 5 million a day). So the content is read in full only when something changed, and a cheap stamp says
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
	// The rows first: marking the content looks entries up in them.
	lastRows = loaded.rows;
	entryIds = undefined;
	edits = loaded.edits;
	applyContent(loaded.saved, registry, edits?.tracker);
	applySocial(loaded.brand.social);
	applyFaq(loaded.questions, edits);
	calendarChanges = loaded.changes;
	regularNights = loaded.regular;
	monthCalendars = toCalendars(loaded.calendars, edits);
	branding = loaded.brand;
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
