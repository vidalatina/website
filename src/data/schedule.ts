import { type GroupPriceRow, tiers } from "@/data/prices";
import type { L10n, Night, PriceTier, Slot, VLEvent } from "@/data/types";
import { viewTexts } from "@/data/view-texts";
import { addDays, parseDay } from "@/lib/format";

/* Building blocks */

const styleName: Record<"salsa" | "bachata" | "zouk", L10n> = {
	salsa: { ja: "サルサ", en: "Salsa" },
	bachata: { ja: "バチャータ", en: "Bachata" },
	zouk: { ja: "ズーク", en: "Zouk" },
};

const lesson = (start: string, end: string, style: "salsa" | "bachata" | "zouk"): Slot => ({
	start,
	end,
	label: style === "salsa" ? { ja: "サルサ(On1)", en: "Salsa On1" } : styleName[style],
	kind: "lesson",
	style,
});

const party = (start: string, end: string): Slot => ({
	start,
	end,
	label: { ja: "パーティー", en: "Party" },
	kind: "party",
	style: "social",
});

// The note under a hotel night, read from the schedule page's texts each time, so an edit in the dashboard shows.
const studioClosedForHotel: L10n = {
	get ja() {
		return viewTexts.schedule.ja.hotelNote;
	},
	get en() {
		return viewTexts.schedule.en.hotelNote;
	},
};

const base = (date: string): Omit<Night, "title" | "status"> => ({
	date,
	venue: "studio",
	styles: [],
	slots: [],
	prices: [],
	booking: "walk-in",
});

const closed = (date: string, note?: L10n): Night => ({
	...base(date),
	status: "closed",
	title: { ja: "定休日", en: "Closed" },
	...(note ? { note } : {}),
});

const privateBooking = (date: string, note?: L10n): Night => ({
	...base(date),
	status: "private",
	title: { ja: "貸切", en: "Private booking" },
	...(note ? { note } : {}),
});

const barTime = (date: string): Night => ({
	...base(date),
	status: "open",
	title: { ja: "バータイム&ラテンダンス・ソーシャル", en: "Bar time and social dancing" },
	styles: ["social"],
	slots: [
		{
			start: "19:00",
			end: "23:00",
			label: { ja: "バータイム&ソーシャルダンス", en: "Bar time and social dancing" },
			kind: "party",
			style: "social",
		},
	],
	prices: tiers.barTime,
	note: { ja: "レッスンはありません。予約不要です。", en: "No class tonight. No booking needed." },
});

const wednesday = (date: string, second: "salsa" | "bachata"): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `ズーク&${styleName[second].ja}、パーティー`,
		en: `Zouk and ${styleName[second].en.toLowerCase()}, then party`,
	},
	styles: ["zouk", second],
	slots: [lesson("19:00", "20:00", "zouk"), lesson("20:00", "21:00", second), party("21:00", "23:00")],
	prices: tiers.twoClasses,
});

const thursday = (date: string, style: "salsa" | "bachata"): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `${style === "salsa" ? "サルサ(On1)" : "バチャータ"}レッスン&パーティー`,
		en: `${style === "salsa" ? "Salsa On1" : "Bachata"} class and party`,
	},
	styles: [style],
	slots: [lesson("19:30", "20:30", style), party("20:30", "23:00")],
	prices: tiers.oneClass,
});

const fridayStudio = (date: string, note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: { ja: "バチャータ&サルサ、パーティー", en: "Bachata and salsa, then party" },
	styles: ["bachata", "salsa"],
	slots: [lesson("19:00", "20:00", "bachata"), lesson("20:00", "21:00", "salsa"), party("21:00", "24:00")],
	prices: tiers.twoClasses,
	...(note ? { note } : {}),
});

const saturday = (date: string, style: "salsa" | "bachata", note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `${style === "salsa" ? "サルサ(On1)" : "バチャータ"}レッスン&パーティー`,
		en: `${style === "salsa" ? "Salsa On1" : "Bachata"} class and party`,
	},
	styles: [style],
	slots: [lesson("19:30", "20:30", style), party("20:30", "24:00")],
	prices: tiers.oneClass,
	...(note ? { note } : {}),
});

const wOsaka = (date: string, vol?: number): Night => ({
	...base(date),
	status: "open",
	venue: "w-osaka",
	title: {
		ja: `W大阪 サルサ&ラテンダンスナイト${vol ? ` Vol.${vol}` : ""}`,
		en: `W Osaka Salsa & Latin Dance Night${vol ? ` Vol.${vol}` : ""}`,
	},
	styles: ["salsa"],
	slots: [
		{
			start: "19:00",
			end: "20:00",
			label: { ja: "初心者向けサルサレッスン", en: "Beginner salsa lesson" },
			kind: "lesson",
			style: "salsa",
		},
		{ start: "20:00", end: "23:00", label: { ja: "DJパーティー", en: "DJ party" }, kind: "party", style: "social" },
	],
	prices: tiers.wOsaka,
	booking: "recommended",
	note: studioClosedForHotel,
});

const moxy = (date: string, vol?: number): Night => ({
	...base(date),
	status: "open",
	venue: "moxy-honmachi",
	title: {
		ja: `モクシー ラテンダンスパーティー${vol ? ` Vol.${vol}` : ""}`,
		en: `Moxy Latin Dance Party${vol ? ` Vol.${vol}` : ""}`,
	},
	styles: ["salsa", "bachata"],
	slots: [
		{ start: "19:00", end: "19:30", label: { ja: "初心者向けサルサ", en: "Beginner salsa" }, kind: "lesson", style: "salsa" },
		{
			start: "19:30",
			end: "20:00",
			label: { ja: "初心者向けバチャータ", en: "Beginner bachata" },
			kind: "lesson",
			style: "bachata",
		},
		{ start: "20:00", end: "23:00", label: { ja: "DJ Mioのパーティー", en: "Party with DJ Mio" }, kind: "party", style: "social" },
	],
	prices: tiers.moxy,
	booking: "recommended",
	note: studioClosedForHotel,
});

/** Notes for the calendar on dates where an event changes the usual week. */
const eventNotes: Record<string, L10n> = {
	"2026-11-23": {
		ja: "勤労感謝の日。祝日のため月曜日ですが営業します。",
		en: "Labour Thanksgiving Day: open on a Monday for the holiday.",
	},
	"2026-12-20": {
		ja: "昼間の子ども向け公演です。夜は営業していません。",
		en: "A daytime show for children. There is no evening programme.",
	},
};

/** A night that is a special event: its details come from the event record. */
const fromEvent = (event: VLEvent): Night => {
	const note = eventNotes[event.date] ?? (event.venue !== "studio" ? studioClosedForHotel : undefined);
	return {
		date: event.date,
		status: "open",
		title: event.title,
		venue: event.venue,
		styles: event.styles,
		slots: event.slots,
		prices: event.prices,
		booking: event.booking,
		eventSlug: event.slug,
		edit: `events:${event.slug}`,
		...(note ? { note } : {}),
	};
};

/* The recurring weekly pattern */

/** 1 for days 1-7, 2 for 8-14, and so on. */
const weekOfMonth = (date: string) => Math.ceil(parseDay(date).getUTCDate() / 7);

const patternNight = (date: string): Night => {
	const day = parseDay(date).getUTCDay();
	const week = weekOfMonth(date);
	const odd = week % 2 === 1;
	switch (day) {
		case 2:
			return barTime(date);
		case 3:
			return wednesday(date, odd ? "salsa" : "bachata");
		case 4:
			return thursday(date, odd ? "salsa" : "bachata");
		case 5:
			if (week === 1) return wOsaka(date);
			if (week === 3) return moxy(date);
			return fridayStudio(date);
		case 6:
			return saturday(date, odd ? "bachata" : "salsa");
		default:
			return closed(date);
	}
};

/* Dated exceptions, as printed on the studio's November and December 2026 calendars */

const overrides: Record<string, (date: string) => Night> = {
	"2026-11-03": (date) => ({
		...base(date),
		status: "open",
		title: { ja: "オープンステージ Vol.3、夜はバータイム", en: "Open Stage Vol.3, then bar time" },
		styles: ["show", "social"],
		slots: [
			{ start: "15:00", label: { ja: "オープンステージ Vol.3", en: "Open Stage Vol.3" }, kind: "show", style: "show" },
			{
				start: "19:00",
				end: "23:00",
				label: { ja: "バータイム&ソーシャルダンス", en: "Bar time and social dancing" },
				kind: "party",
				style: "social",
			},
		],
		prices: [
			{
				id: "audience",
				label: { ja: "オープンステージ観覧", en: "Open Stage audience" },
				amount: 3000,
				note: { ja: "別途ドリンク500円・要予約", en: "Plus a ¥500 drink, booking essential" },
			},
			{
				id: "performer",
				label: { ja: "オープンステージ出演", en: "Open Stage performer" },
				amount: 3500,
				note: {
					ja: "チャージと1ドリンク込み。2曲目は追加1,500円。",
					en: "Cover and one drink. A second piece is ¥1,500 more.",
				},
			},
			...tiers.barTime,
		] satisfies PriceTier[],
		booking: "required",
		note: {
			ja: "文化の日の祝日。オープンステージは要予約、19:00からのバータイムは予約不要です。",
			en: "Culture Day holiday. Book for the Open Stage; bar time from 19:00 needs no booking.",
		},
	}),
	"2026-11-06": (date) => wOsaka(date, 21),
	"2026-11-14": (date) =>
		saturday(date, "salsa", {
			ja: "11:00〜17:00はプライベートイベントのため貸切です。夜のレッスンとパーティーは通常どおり開催します。",
			en: "The studio is booked for a private event from 11:00 to 17:00. The evening class and party run as usual.",
		}),
	"2026-11-20": (date) => moxy(date, 6),
	"2026-12-04": (date) =>
		fridayStudio(date, {
			ja: "今月のW大阪は12月11日です。この日はスタジオで通常どおり開催します。",
			en: "W Osaka moves to 11 December this month, so the studio is open tonight.",
		}),
};

/* The weekly schedule as the dashboard holds it */

const priceGroups = ["barTime", "twoClasses", "oneClass", "wOsaka", "moxy"] as const;
export type PriceGroup = (typeof priceGroups)[number];

/** The names the dashboard form uses for weekdays and price groups. */
export const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
export const priceGroupNames: Record<string, PriceGroup> = {
	"bar-time": "barTime",
	"two-classes": "twoClasses",
	"one-class": "oneClass",
	"w-osaka": "wOsaka",
	moxy: "moxy",
};

/** A night that comes back every week, or on some weeks of the month. A weekday without one is closed. */
export interface RegularNight {
	/** 0 is Sunday, as in `Date.getUTCDay()`. */
	weekday: number;
	/** Weeks of the month it runs on, 1 to 5. Empty means every week. */
	weeks: number[];
	title: L10n;
	venue: Night["venue"];
	styles: Night["styles"];
	slots: Slot[];
	/** Which prices from the Prices list apply. */
	prices?: PriceGroup;
	booking: Night["booking"];
	note?: L10n;
	/** The slug of its dashboard entry. */
	slug?: string;
}

const runsOn = (night: RegularNight, date: string) =>
	night.weekday === parseDay(date).getUTCDay() && (night.weeks.length === 0 || night.weeks.includes(weekOfMonth(date)));

/** A night on one week of the month wins over one that runs every week. */
const regularFor = (regular: RegularNight[], date: string, wanted?: (night: RegularNight) => boolean) =>
	regular
		.filter((night) => runsOn(night, date) && (!wanted || wanted(night)))
		.sort((a, b) => (a.weeks.length ? 0 : 1) - (b.weeks.length ? 0 : 1))[0];

const fromRegular = (night: RegularNight, date: string, note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: night.title,
	venue: night.venue,
	styles: night.styles,
	slots: night.slots,
	prices: night.prices ? tiers[night.prices] : [],
	booking: night.booking,
	...((note ?? night.note) ? { note: note ?? night.note } : {}),
	...(night.slug ? { edit: `regular_nights:${night.slug}` } : {}),
});

/**
 * The weekly schedule written in this file, as the list the dashboard starts with: one entry for each
 * distinct night, with the weeks of the month it falls on.
 */
export function startingRegularNights(): RegularNight[] {
	const nights: (RegularNight & { key: string })[] = [];
	// Any year gives each weekday in each week of some month.
	const seen = new Set<string>();
	for (let day = 0; day < 365; day++) {
		const date = addDays("2027-01-01", day);
		const weekday = parseDay(date).getUTCDay();
		const week = weekOfMonth(date);
		if (seen.has(`${weekday}/${week}`)) continue;
		seen.add(`${weekday}/${week}`);
		const night = patternNight(date);
		if (night.status !== "open") continue;
		const prices = priceGroups.find((group) => tiers[group] === night.prices);
		const { date: _date, status: _status, prices: _prices, ...rest } = night;
		const key = JSON.stringify({ weekday, ...rest, prices });
		const same = nights.find((n) => n.key === key);
		if (same) same.weeks.push(week);
		else nights.push({ key, weekday, weeks: [week], ...rest, ...(prices ? { prices } : {}) });
	}
	return nights
		.map(({ key: _key, ...night }) => ({ ...night, weeks: night.weeks.length === 5 ? [] : [...night.weeks].sort() }))
		.sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7) || (a.weeks[0] ?? 0) - (b.weeks[0] ?? 0));
}

/** Which weekday and place each row of the price tables stands for. */
const rowNights: Record<string, { weekday: number; venue: Night["venue"] }> = {
	tuesday: { weekday: 2, venue: "studio" },
	wednesday: { weekday: 3, venue: "studio" },
	thursday: { weekday: 4, venue: "studio" },
	friday: { weekday: 5, venue: "studio" },
	saturday: { weekday: 6, venue: "studio" },
	"w-osaka": { weekday: 5, venue: "w-osaka" },
	moxy: { weekday: 5, venue: "moxy-honmachi" },
};

/**
 * The price tables' rows with their times, styles and prices taken from the weekly schedule, so a class
 * time is changed in one place. "19:00 Zouk, 20:00 Salsa On1 or Bachata, 21:00 to 23:00 Party": a class
 * that alternates by week lists both. A row the weekly schedule has no night for keeps what the code says.
 */
export function scheduleRows(rows: GroupPriceRow[], regular: RegularNight[]): GroupPriceRow[] {
	return rows.map((row) => {
		const match = rowNights[row.id];
		const nights = match ? regular.filter((night) => night.weekday === match.weekday && night.venue === match.venue) : [];
		if (!nights.length) return row;

		const starts = [...new Set(nights.flatMap((night) => night.slots.map((slot) => slot.start)))].sort();
		const parts = starts.map((start) => {
			const slots = nights.flatMap((night) => night.slots.filter((slot) => slot.start === start));
			const last = start === starts.at(-1);
			const end = slots.find((slot) => slot.end)?.end;
			const names = (lang: "ja" | "en") => [...new Set(slots.map((slot) => slot.label[lang]))];
			return {
				ja: `${last && end ? `${start}〜${end}` : start} ${names("ja").join("または")}`,
				en: `${last && end ? `${start} to ${end}` : start} ${names("en").join(" or ")}`,
				range: { ja: end ? `${start}〜${end}` : start, en: end ? `${start} to ${end}` : start },
			};
		});
		// A night that is one long session needs no more than its hours.
		const times =
			parts.length === 1 && parts[0]
				? parts[0].range
				: { ja: parts.map((part) => part.ja).join("/"), en: parts.map((part) => part.en).join(", ") };
		const groups = [...new Set(nights.map((night) => night.prices))];
		const group = groups.length === 1 ? groups[0] : undefined;
		const styles = [...new Set(nights.flatMap((night) => night.styles))];
		// Two nights that alternate by week share a row; a click on its hours opens the first of them.
		const slug = nights.find((night) => night.slug)?.slug;
		return {
			...row,
			times,
			...(styles.length ? { styles } : {}),
			...(group ? { tiers: tiers[group] } : {}),
			...(slug ? { edit: `regular_nights:${slug}` } : {}),
		};
	});
}

/* Changes entered in the dashboard */

export const changeKinds = ["closed", "private", "bar-time", "usual", "studio", "w-osaka", "moxy"] as const;

/** A one-off change to a date, entered in the dashboard under Calendar changes. */
export interface CalendarChange {
	/** ISO date, Osaka time. */
	date: string;
	kind: (typeof changeKinds)[number];
	note?: L10n;
	/** The "Vol." number of a hotel night. */
	volume?: number;
	/** The hours of a bar-time night, as "21:00", when they are not the usual ones. */
	start?: string;
	end?: string;
	/** The slug of its dashboard entry. */
	slug?: string;
}

/** A night opened at other hours: the first time starts at `start`, the last one ends at `end`. */
const withHours = (night: Night, start?: string, end?: string): Night => ({
	...night,
	slots: night.slots.map((slot, i) => ({
		...slot,
		...(i === 0 && start ? { start } : {}),
		...(i === night.slots.length - 1 && end ? { end } : {}),
	})),
});

const changed = (change: CalendarChange, usual: (date: string) => Night, regular: RegularNight[]): Night => {
	const { date, note } = change;
	// With the weekly schedule in the dashboard, a moved night takes its times and prices from there.
	const moved = (venue: Night["venue"]) => {
		const night = regular.find((n) => n.venue === venue && n.weekday === parseDay(date).getUTCDay()) ?? regular.find((n) => n.venue === venue && n.weekday === 5);
		return night ? fromRegular(night, date, note) : undefined;
	};
	const volume = (night: Night, name: L10n) =>
		change.volume ? { ...night, title: { ja: `${name.ja} Vol.${change.volume}`, en: `${name.en} Vol.${change.volume}` } } : night;
	switch (change.kind) {
		case "closed":
			return closed(date, note);
		case "private":
			return privateBooking(date, note);
		case "bar-time": {
			// Bar time instead of the usual night (the studio is hired for the evening, say): the weekly
			// schedule's bar-time night, at the hours the change gives.
			const night = regular.find((n) => n.prices === "barTime" && n.venue === "studio");
			const bar = night ? fromRegular(night, date, note) : { ...barTime(date), ...(note ? { note } : {}) };
			return withHours(bar, change.start, change.end);
		}
		case "studio": {
			// A studio night on a Friday that would usually be at a hotel.
			const night = moved("studio");
			if (night) return night;
			return parseDay(date).getUTCDay() === 5 ? fridayStudio(date, note) : { ...usual(date), ...(note ? { note } : {}) };
		}
		case "w-osaka": {
			const night = moved("w-osaka");
			return night ? volume(night, night.title) : { ...wOsaka(date, change.volume), ...(note ? { note } : {}) };
		}
		case "moxy": {
			const night = moved("moxy-honmachi");
			return night ? volume(night, night.title) : { ...moxy(date, change.volume), ...(note ? { note } : {}) };
		}
		default:
			return { ...usual(date), ...(note ? { note } : {}) };
	}
};

/* Public API */

export interface Schedule {
	getNight: (date: string) => Night;
	getNights: (from: string, days: number) => Night[];
	/** Every day of a month; `month` is 1-12. */
	getMonth: (year: number, month: number) => Night[];
}

/**
 * The calendar for a set of events and one-off changes. A date with an event shows the event, then a change
 * entered in the dashboard applies, and any other date follows the weekly schedule: the one from the
 * dashboard when it is given, or the one written in this file.
 */
export const createSchedule = (
	events: VLEvent[],
	changes: CalendarChange[] = [],
	regular: RegularNight[] = [],
): Schedule => {
	const byDate = new Map<string, VLEvent>();
	for (const event of events) if (!byDate.has(event.date)) byDate.set(event.date, event);
	const byChange = new Map(changes.map((change) => [change.date, change]));
	const usual = (date: string): Night => {
		if (overrides[date]) return overrides[date](date);
		if (!regular.length) return patternNight(date);
		const night = regularFor(regular, date);
		return night ? fromRegular(night, date) : closed(date);
	};

	const getNight = (date: string): Night => {
		const event = byDate.get(date);
		if (event) return fromEvent(event);
		const change = byChange.get(date);
		if (!change) return usual(date);
		// In edit mode a changed day opens its calendar change, not the regular night it replaces.
		return { ...changed(change, usual, regular), ...(change.slug ? { edit: `calendar_changes:${change.slug}` } : {}) };
	};
	const getNights = (from: string, days: number) => Array.from({ length: days }, (_, i) => getNight(addDays(from, i)));
	const getMonth = (year: number, month: number) => {
		const first = `${year}-${String(month).padStart(2, "0")}-01`;
		const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
		return getNights(first, length);
	};
	return { getNight, getNights, getMonth };
};
