import { type ContentEntry, type EmDashCollections, getEmDashCollection, getSiteSettings } from "emdash";
import { pageEntry } from "@/content/page";
import { startingEvents } from "@/data/events";
import { flyers, photos as sitePhotos, sizeOf } from "@/data/photos";
import { hireRates, privateLessonPrices, tiers } from "@/data/prices";
import { type CalendarChange, changeKinds, priceGroupNames, type RegularNight, weekdays } from "@/data/schedule";
import { venues as siteVenues } from "@/data/site";
import type { EditAttrs, L10n, Lang, Photo, PriceTier, Venue, VenueId, VLEvent } from "@/data/types";
import { bookings, clock, danceStyles, type EventRecord, imageSrc, oneOf, toEvents, toSlots, venues as venueIds } from "@/lib/event-records";
import { osakaDay, textOf } from "@/lib/format";

/** The dashboard lists a page can show, each kept as one entry per language. */
const collections = ["events", "regular_nights", "calendar_changes", "month_calendars", "prices", "photos"] as const;
type Collection = (typeof collections)[number];

/** What EmDash keeps beside an entry's fields. */
interface Meta {
	id: string;
	slug: string | null;
	locale: string;
	translationGroup: string;
	draftRevisionId?: string | null;
	liveRevisionId?: string | null;
}
type Entry<C extends Collection = Collection> = ContentEntry<EmDashCollections[C] & Meta>;
/** One entry of a list: its Japanese entry and its English translation, each when it has one. */
type Pair<C extends Collection> = Partial<Record<Lang, Entry<C>>>;

/** Every published entry of a list in both languages, joined by translation group. In edit mode, with the drafts. */
async function pairsOf<C extends Collection>(type: C): Promise<{ pairs: Pair<C>[]; entries: Entry<C>[] }> {
	const answers = await Promise.all((["ja", "en"] as const).map((locale) => getEmDashCollection(type, { locale, status: "published" })));
	const entries = answers.flatMap((answer) => {
		if (answer.error) throw answer.error;
		return answer.entries as unknown as Entry<C>[];
	});
	const groups = new Map<string, Pair<C>>();
	for (const entry of entries) {
		const { locale, translationGroup } = entry.data;
		if (locale !== "ja" && locale !== "en") continue;
		groups.set(translationGroup, { ...groups.get(translationGroup), [locale]: entry });
	}
	return { pairs: [...groups.values()], entries };
}

/** The entry that speaks for a pair's shared values: the page language's own (it shows an editor's draft), or the other. */
const mainOf = <C extends Collection>(pair: Pair<C> | undefined, lang: Lang) => pair?.[lang] ?? pair?.ja ?? pair?.en;

/** A text of an entry in both languages, each falling back to the other; nothing when both are empty. */
function bothOf(pair: Partial<Record<Lang, { data: object }>>, field: string): L10n | undefined {
	const ja = textOf(pair.ja && Reflect.get(pair.ja.data, field));
	const en = textOf(pair.en && Reflect.get(pair.en.data, field));
	return ja || en ? { ja: ja || en, en: en || ja } : undefined;
}

/** EmDash's edit attribute as a plain object (a page hands it to components in the browser), or nothing. */
const attrs = (entry: Entry | undefined, field: string): EditAttrs | undefined => {
	const found = entry && (Reflect.get(entry.edit, field) as EditAttrs | undefined);
	return found?.["data-emdash-ref"] ? { ...found } : undefined;
};

/** The text with the edit attribute of the page language's own entry: a language without one has nothing to type over. */
const editable = (text: L10n | undefined, entry: Entry | undefined, field: string): L10n | undefined => {
	const edit = attrs(entry, field);
	return text && edit ? { ...text, edit } : text;
};

const parsedDate = (value: unknown) => (value instanceof Date || typeof value === "string" ? osakaDay(value) : undefined);

/* The weekly schedule and the calendar changes */

function toRegularNights(pairs: Pair<"regular_nights">[], lang: Lang): RegularNight[] {
	return pairs.flatMap((pair) => {
		// All but the name and the note is shared by both languages: the page's own entry shows an editor's draft.
		const main = mainOf(pair, lang)?.data;
		const title = bothOf(pair, "title");
		const weekday = weekdays.findIndex((day) => day === main?.weekday);
		if (!main || !title || weekday < 0) return [];
		const note = bothOf(pair, "note");
		const prices = priceGroupNames[textOf(main.price_group)];
		const validFrom = main.valid_from && parsedDate(main.valid_from);
		const validUntil = main.valid_until && parsedDate(main.valid_until);
		return [
			{
				weekday,
				...(validFrom ? { validFrom } : {}),
				...(validUntil ? { validUntil } : {}),
				weeks: (main.weeks ?? []).map(Number).filter((week) => week >= 1 && week <= 5),
				title,
				venue: oneOf(venueIds, main.venue, "studio"),
				styles: danceStyles.filter((style) => main.styles?.includes(style)),
				slots: toSlots(main.slots),
				...(prices ? { prices } : {}),
				booking: oneOf(bookings, main.booking, "walk-in"),
				...(note ? { note } : {}),
				...(main.slug ? { slug: main.slug } : {}),
			},
		];
	});
}

function toChanges(pairs: Pair<"calendar_changes">[], lang: Lang): CalendarChange[] {
	return pairs.flatMap((pair) => {
		// The date, the change, the number and the hours are shared by both languages.
		const main = mainOf(pair, lang)?.data;
		const kind = changeKinds.find((k) => k === main?.change);
		const date = parsedDate(main?.date);
		if (!main || !kind || !date) return [];
		const note = bothOf(pair, "note");
		const volume = typeof main.volume === "number" && main.volume > 0 ? main.volume : undefined;
		const start = clock(main.start);
		const end = clock(main.end);
		return [
			{
				date,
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

/* The printed calendars */

/** A printed calendar from the dashboard's "Monthly calendars" list, as the home page shows it. */
export interface MonthCalendar {
	slug: string;
	/** The month it is for, as "2027-01". */
	month: string;
	title: L10n;
	photo: Photo;
}

/**
 * Every calendar of the list, in month order (the oldest entry first within a month). Editors add a month's
 * calendar when it is ready; the home page stops showing it once the month is over. An entry with no month or no
 * picture is left out.
 */
function toCalendars(pairs: Pair<"month_calendars">[], lang: Lang): MonthCalendar[] {
	return pairs
		.flatMap((pair) => {
			// The month and the picture are shared by both languages; the heading and the description are each language's own.
			const main = mainOf(pair, lang)?.data;
			const title = editable(bothOf(pair, "title"), pair[lang], "title");
			const src = imageSrc(main?.image);
			const month = parsedDate(main?.month)?.slice(0, 7);
			if (!main || !title || !src || !month || !main.slug) return [];
			// Saved without a size (a picture of the site's own): its size from the photo list.
			const size = main.image.width && main.image.height ? { width: main.image.width, height: main.image.height } : (sizeOf(src) ?? { width: 1200, height: 1500 });
			const { edit: _edit, ...words } = title;
			// Its description is typed over under the picture opened large; one left empty shows the heading there.
			const edit = attrs(pair[lang], "alt");
			const photo = { id: `calendar:${main.slug}`, src, ...size, alt: { ...(bothOf(pair, "alt") ?? words), ...(edit ? { edit } : {}) } };
			return [{ slug: main.slug, month, title, photo, order: main.id }];
		})
		.sort((a, b) => a.month.localeCompare(b.month) || a.order.localeCompare(b.order))
		.map(({ order: _order, ...calendar }) => calendar);
}

/* Events */

// The starting events have no uploaded flyer: their pictures are files in /public.
const startingPhotos = Object.fromEntries(startingEvents.flatMap((event) => (event.photoId ? [[event.slug, event.photoId]] : [])));
/** The texts of an event that can be typed over on the page. */
const eventFields = ["title", "summary", "performer", "organizer", "bring"] as const;

/**
 * The events of the dashboard's list, both languages joined, soonest first. A list with no events shows none:
 * the pages say so with the shared form's "no events" text.
 */
function toEventSet(pairs: Pair<"events">[], entries: Entry<"events">[], lang: Lang) {
	const set = toEvents(entries.map((entry) => entry.data as unknown as EventRecord), startingPhotos);
	const mine = new Map(pairs.flatMap((pair) => (pair[lang] ? [[pair[lang].data.id, pair[lang]] as const] : [])));
	const events = set.events.map((event) => {
		const entry = mine.get(event.entries?.[lang] ?? "");
		if (!entry) return event;
		const marked: VLEvent = { ...event };
		for (const field of eventFields) {
			const text = editable(event[field], entry, field);
			if (text) marked[field] = text;
		}
		return marked;
	});
	return { events, flyers: set.photos };
}

/* Prices */

/** Each price in the code by its entry's `key` in the dashboard's price list ("prices.tiers.barTime.entry"). */
const priceKeys = new Map<PriceTier, string>([
	...Object.entries(tiers).flatMap(([group, list]) => list.map((tier) => [tier, `prices.tiers.${group}.${tier.id}`] as const)),
	...hireRates.tiers.map((tier) => [tier, `prices.hireRates.tiers.${tier.id}`] as const),
	...privateLessonPrices.map((tier) => [tier, `prices.privateLessonPrices.${tier.id}`] as const),
]);

const validAmount = (amount: unknown): amount is number => typeof amount === "number" && Number.isFinite(amount) && amount >= 0;

/** A price as the dashboard holds it: its amount, its name, and its note, which a saved price decides itself. */
function toPrice(tier: PriceTier, pair: Pair<"prices"> | undefined, lang: Lang): PriceTier {
	const main = mainOf(pair, lang)?.data;
	if (!pair || !main) return tier;
	const amount = validAmount(main.amount) ? main.amount : tier.amount;
	const name = bothOf(pair, "name") ?? tier.label;
	const edit = attrs(pair[lang], "name");
	const label: L10n = { ja: name.ja || tier.label.ja, en: name.en || tier.label.en, ...(edit ? { edit } : {}) };
	// Clearing the note removes it.
	const note = editable(bothOf(pair, "note"), pair[lang], "note");
	const { note: _note, ...rest } = tier;
	return { ...rest, amount, label, ...(note ? { note } : {}), ...(main.slug ? { edit: `prices:${main.slug}` } : {}) };
}

/* Photos */

/** A site file that is no longer there (renamed or removed in the code since): the photo in the code shows instead. */
const gone = (src: string) => /^\/(photos|flyers)\//.test(src) && !sizeOf(src);

/** A photo as the dashboard holds it: a file replaced there, and its description. */
function toPhoto(photo: Photo, pair: Pair<"photos"> | undefined, lang: Lang): Photo {
	const image = mainOf(pair, lang)?.data.image;
	const src = imageSrc(image);
	const alt = (pair && bothOf(pair, "alt")) ?? photo.alt;
	const edit = attrs(pair?.[lang], "alt");
	return {
		...photo,
		...(src && !gone(src) ? { src, width: image?.width || photo.width, height: image?.height || photo.height } : {}),
		alt: { ja: alt.ja || photo.alt.ja, en: alt.en || photo.alt.en, ...(edit ? { edit } : {}) },
	};
}

/* Venues */

/** The venues with their names and addresses from the Access form, in the page's language. */
function venuesIn(access: Record<string, unknown>, edit: Record<string, EditAttrs | undefined>, lang: Lang): Record<VenueId, Venue> {
	const text = (field: string, code: L10n): L10n => {
		const value = access[field];
		const attrs = edit[field]?.["data-emdash-ref"] ? { edit: { ...edit[field] } } : {};
		return { ...code, ...(typeof value === "string" ? { [lang]: value.trim() } : {}), ...attrs };
	};
	const field = (id: VenueId, part: string) => `venues_${id.replace(/-/g, "_")}_${part}`;
	return Object.fromEntries(
		Object.values(siteVenues).map((venue) => [
			venue.id,
			{
				...venue,
				name: text(field(venue.id, "name"), venue.name),
				// The studio's address is the Access form's own address.
				address: venue.isHome ? text("address", venue.address) : text(field(venue.id, "address"), venue.address),
			},
		]),
	) as Record<VenueId, Venue>;
}

export interface Lists {
	events: VLEvent[];
	/** The event's flyer, or the picture the code gives it. */
	photoFor: (event: VLEvent) => Photo | undefined;
	regular: RegularNight[];
	changes: CalendarChange[];
	/** The printed calendars of a month and the months after it ("2027-01"), in month order. */
	calendarsFrom: (month: string) => MonthCalendar[];
	/** One of the site's photos or flyers, as the dashboard has it. Throws on an unknown id. */
	photo: (id: string) => Photo;
	/** Every one of the site's photos and flyers, as the dashboard has them. */
	photos: Photo[];
	/** A copy of `value` in which every price of the code is the dashboard's, with its edit attributes. */
	priced: <T>(value: T) => T;
	venues: Record<VenueId, Venue>;
	/** The logo chosen in the dashboard's settings. */
	brand: { logo?: string };
	/** For edit mode: what the page's marks and pictures open, and the entries with an unpublished edit. */
	editing: {
		entryIds: Record<string, Record<string, string>>;
		photoIds: Record<string, string>;
		pending: { collection: string; id: string }[];
	};
}

/**
 * The dashboard lists the pages show, read for this request, in the page's language: the events, the weekly
 * schedule and its changes, the printed calendars, the prices, the photos and the venues. Every read starts at
 * once, so EmDash sends them to the database as one batch, and keeps each for the rest of the request: the
 * layout and a page can both ask. The venues' names and addresses are the Access form's.
 */
export async function getLists(lang: Lang): Promise<Lists> {
	const [events, regular, changes, calendars, prices, photos, access, settings] = await Promise.all([
		pairsOf("events"),
		pairsOf("regular_nights"),
		pairsOf("calendar_changes"),
		pairsOf("month_calendars"),
		pairsOf("prices"),
		pairsOf("photos"),
		pageEntry("page_access", "access", lang),
		getSiteSettings().catch(() => undefined),
	]);
	const byKey = <C extends "prices" | "photos">(pairs: Pair<C>[]) =>
		new Map(pairs.flatMap((pair) => {
			const key = (pair.ja ?? pair.en)?.data.key;
			return key ? [[key, pair] as const] : [];
		}));
	const priceByKey = byKey(prices.pairs);
	const photoByKey = byKey(photos.pairs);
	const dashboardPrices = new Map([...priceKeys].map(([tier, key]) => [tier, toPrice(tier, priceByKey.get(key), lang)] as const));
	const priced = <T>(value: T): T => {
		const walk = (item: unknown): unknown => {
			if (Array.isArray(item)) return item.map(walk);
			const price = dashboardPrices.get(item as PriceTier);
			if (price) return price;
			if (!item || typeof item !== "object" || Object.getPrototypeOf(item) !== Object.prototype) return item;
			return Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, walk(inner)]));
		};
		return walk(value) as T;
	};
	const shownPhotos = new Map([...sitePhotos, ...Object.values(flyers)].map((photo) => [photo.id, toPhoto(photo, photoByKey.get(`photos.${photo.id}`), lang)]));
	const photo = (id: string) => {
		const found = shownPhotos.get(id);
		if (!found) throw new Error(`Unknown photo id: ${id}`);
		return found;
	};
	const eventSet = toEventSet(events.pairs, events.entries, lang);
	const allCalendars = toCalendars(calendars.pairs, lang);
	const all = { events, regular_nights: regular, calendar_changes: changes, month_calendars: calendars, prices, photos };
	return {
		events: eventSet.events,
		photoFor: (event) => eventSet.flyers.find((flyer) => flyer.id === event.photoId) ?? (event.photoId ? shownPhotos.get(event.photoId) : undefined),
		regular: toRegularNights(regular.pairs, lang),
		changes: toChanges(changes.pairs, lang),
		calendarsFrom: (month) => allCalendars.filter((calendar) => calendar.month >= month),
		photo,
		photos: [...shownPhotos.values()],
		priced,
		venues: venuesIn(access.data as unknown as Record<string, unknown>, access.edit, lang),
		brand: {
			...(settings?.logo?.url ? { logo: settings.logo.url } : {}),
		},
		editing: {
			// A page in a language the entry is not written in still opens the entry.
			entryIds: Object.fromEntries(
				collections.map((collection) => [
					collection,
					Object.fromEntries(
						all[collection].pairs.flatMap((pair) => {
							const entry = pair[lang] ?? pair.ja ?? pair.en;
							return entry?.data.slug ? [[entry.data.slug, entry.data.id]] : [];
						}),
					),
				]),
			),
			photoIds: Object.fromEntries(
				[...shownPhotos.values()].flatMap((shown) => {
					const pair = photoByKey.get(`photos.${shown.id}`);
					const entry = pair?.[lang] ?? pair?.ja;
					return entry ? [[shown.src, entry.data.id]] : [];
				}),
			),
			pending: collections.flatMap((collection) =>
				(all[collection].entries as Entry[])
					.filter((entry) => entry.data.locale === lang && entry.data.draftRevisionId && entry.data.draftRevisionId !== entry.data.liveRevisionId)
					.map((entry) => ({ collection, id: entry.data.id })),
			),
		},
	};
}
