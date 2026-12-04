import { sizeOf } from "@/data/photos";
import { osakaDay, textOf } from "@/lib/format";
import type { Booking, DanceStyle, L10n, Lang, Photo, PriceTier, Slot, VenueId, VLEvent } from "@/data/types";

/** An event entry as the dashboard stores it. There is one per language. */
export interface EventRecord {
	/** The entry's database id. */
	id?: string;
	slug: string | null;
	locale: string;
	translationGroup: string;
	title: string;
	date: Date | string;
	venue: string;
	kind: string;
	styles?: string[] | null;
	booking: string;
	flyer?: { src?: string; alt?: string; width?: number; height?: number; meta?: { storageKey?: unknown } } | null;
	summary: string;
	body?: string | null;
	slots?: unknown;
	prices?: unknown;
	capacity?: number | null;
	organizer?: string | null;
	organizer_url?: string | null;
	performer?: string | null;
	publishedAt?: Date | string | null;
	bring?: string | null;
}

export const venues: VenueId[] = ["studio", "w-osaka", "moxy-honmachi"];
const kinds: VLEvent["kind"][] = ["party", "concert", "show", "workshop", "family", "open-stage"];
export const bookings: Booking[] = ["walk-in", "recommended", "required"];
export const danceStyles: DanceStyle[] = ["salsa", "bachata", "zouk", "kizomba", "social", "show"];
const slotKinds: Slot["kind"][] = ["doors", "lesson", "party", "show", "other"];

export const oneOf = <T extends string>(options: T[], value: unknown, fallback: T): T =>
	options.includes(value as T) ? (value as T) : fallback;

const rows = (value: unknown): Record<string, unknown>[] =>
	Array.isArray(value) ? value.filter((row) => row !== null && typeof row === "object") : [];

/** Where an uploaded image is served from: its own address, or the site's media route for a stored file. */
export const imageSrc = (image: { src?: string; meta?: { storageKey?: unknown } }) => {
	if (image.src) return image.src;
	const key = image.meta?.storageKey;
	return typeof key === "string" && /^[A-Za-z0-9._-]+$/.test(key) ? `/_emdash/api/media/file/${key}` : undefined;
};

/**
 * "9:30" and "09:30" both become "09:30"; anything else is dropped. Hours run to 29, the way a Japanese
 * timetable writes a night that goes past midnight ("25:00" for 1 am).
 */
/** A time typed in the dashboard ("9:00", "21：00") as "09:00", or undefined when it is not one. */
export const clock = (value: unknown) => {
	const match = /^([01]?\d|2\d)[:：]([0-5]\d)$/.exec(textOf(value));
	return match ? `${match[1]?.padStart(2, "0")}:${match[2]}` : undefined;
};

/** Both languages of a row's text; a missing English text shows the Japanese. */
const both = (row: Record<string, unknown>, key: string): L10n | undefined => {
	const ja = textOf(row[key]);
	const en = textOf(row[`${key}_en`]);
	return ja || en ? { ja: ja || en, en: en || ja } : undefined;
};

/** The time rows of a dashboard form, as the site uses them. Rows it cannot use are dropped. */
export function toSlots(value: unknown): Slot[] {
	return rows(value).flatMap((row) => {
		const start = clock(row.start);
		const label = both(row, "label");
		if (!start || !label) return [];
		const end = clock(row.end);
		const style = danceStyles.find((s) => s === row.style);
		return [{ start, ...(end ? { end } : {}), label, kind: oneOf(slotKinds, row.kind, "other"), ...(style ? { style } : {}) }];
	});
}

function toPrices(value: unknown): PriceTier[] {
	return rows(value).flatMap((row, index) => {
		const label = both(row, "label");
		const amount = Number(row.amount);
		if (!label || !Number.isFinite(amount) || row.amount === "" || row.amount == null) return [];
		const note = both(row, "note");
		const payUrl = textOf(row.pay_url);
		return [
			{
				id: `tier-${index + 1}`,
				label,
				amount,
				...(note ? { note } : {}),
				...(/^https?:\/\//.test(payUrl) ? { payUrl } : {}),
				...(row.sold_out === true ? { soldOut: true } : {}),
			},
		];
	});
}

/** The earlier of the two languages' publish times, as an ISO timestamp. */
const firstPublished = (times: (Date | string | null | undefined)[]) =>
	times
		.flatMap((time) => {
			const date = time ? new Date(time) : undefined;
			return date && !Number.isNaN(date.getTime()) ? [date.toISOString()] : [];
		})
		.sort()[0];

export interface EventSet {
	events: VLEvent[];
	/** Flyers uploaded in the dashboard, by the id their event points to. */
	photos: Photo[];
}

/**
 * Joins the Japanese and English entries of each event into one event.
 * Shared facts (date, place, times, prices) come from the Japanese entry when there is one.
 * A text missing in one language shows the other. `fallbackPhotos` gives a photo id by slug
 * for events without an uploaded flyer.
 */
export function toEvents(records: EventRecord[], fallbackPhotos: Record<string, string> = {}): EventSet {
	const groups = new Map<string, Partial<Record<Lang, EventRecord>>>();
	for (const record of records) {
		if (!record.slug || (record.locale !== "ja" && record.locale !== "en")) continue;
		const group = groups.get(record.translationGroup) ?? {};
		group[record.locale] = record;
		groups.set(record.translationGroup, group);
	}

	const events: VLEvent[] = [];
	const photos: Photo[] = [];
	for (const group of groups.values()) {
		const main = group.ja ?? group.en;
		if (!main?.slug) continue;
		const ja = group.ja ?? main;
		const en = group.en ?? main;
		const say = (pick: (record: EventRecord) => string | null | undefined): L10n | undefined => {
			const a = textOf(pick(ja));
			const b = textOf(pick(en));
			return a || b ? { ja: a || b, en: b || a } : undefined;
		};
		const title = say((r) => r.title);
		if (!title) continue;

		const slug = main.slug;
		const aliases = [group.ja?.slug, group.en?.slug].filter((s): s is string => !!s && s !== slug);
		const flyerSrc = main.flyer ? imageSrc(main.flyer) : undefined;
		const flyer = flyerSrc ? main.flyer : undefined;
		if (flyer && flyerSrc) {
			// Saved without a size (one of the site's own flyers, picked in the dashboard): its size from the photo list.
			const { width, height } =
				flyer.width && flyer.height ? { width: flyer.width, height: flyer.height } : (sizeOf(flyerSrc) ?? { width: 1200, height: 1500 });
			photos.push({
				id: `flyer:${slug}`,
				src: flyerSrc,
				width,
				height,
				alt: { ja: flyer.alt || title.ja, en: flyer.alt || title.en },
			});
		}
		const photoId = flyer ? `flyer:${slug}` : fallbackPhotos[slug];
		const organizer = say((r) => r.organizer);
		const organizerUrl = textOf(main.organizer_url);
		const performer = say((r) => r.performer);
		const publishedAt = firstPublished([group.ja?.publishedAt, group.en?.publishedAt]);
		const bring = say((r) => r.bring);

		const entries = {
			...(typeof group.ja?.id === "string" ? { ja: group.ja.id } : {}),
			...(typeof group.en?.id === "string" ? { en: group.en.id } : {}),
		};
		events.push({
			slug,
			...(aliases.length ? { aliases } : {}),
			...(entries.ja || entries.en ? { entries } : {}),
			title,
			date: osakaDay(main.date),
			venue: oneOf(venues, main.venue, "studio"),
			styles: danceStyles.filter((s) => main.styles?.includes(s)),
			kind: oneOf(kinds, main.kind, "party"),
			summary: say((r) => r.summary) ?? { ja: "", en: "" },
			body: say((r) => r.body) ?? { ja: "", en: "" },
			slots: toSlots(main.slots),
			prices: toPrices(main.prices),
			booking: oneOf(bookings, main.booking, "recommended"),
			...(main.capacity ? { capacity: main.capacity } : {}),
			...(organizer ? { organizer } : {}),
			...(/^https?:\/\//.test(organizerUrl) ? { organizerUrl } : {}),
			...(performer ? { performer } : {}),
			...(publishedAt ? { publishedAt } : {}),
			...(bring ? { bring } : {}),
			...(photoId ? { photoId } : {}),
		});
	}
	events.sort((a, b) => a.date.localeCompare(b.date));
	return { events, photos };
}
