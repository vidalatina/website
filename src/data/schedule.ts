import { type GroupPriceRow, tiers } from "@/data/prices";
import type { L10n, Night, Slot, VLEvent } from "@/data/types";
import { addDays, parseDay } from "@/lib/format";

/* Building blocks */

const styleName: Record<"salsa" | "bachata" | "zouk" | "kizomba", L10n> = {
	salsa: { ja: "サルサ", en: "Salsa" },
	bachata: { ja: "バチャータ", en: "Bachata" },
	zouk: { ja: "ズーク", en: "Zouk" },
	kizomba: { ja: "キゾンバ", en: "Kizomba" },
};

const lesson = (start: string, end: string, style: "salsa" | "bachata" | "zouk" | "kizomba"): Slot => ({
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

/** The note under a hotel night in the weekly schedule written here (the dashboard's nights carry their own). */
const studioClosedForHotel: L10n = { ja: "この日、阿波座のスタジオはお休みです。", en: "The Awaza studio is closed tonight." };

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

export const kizombaStart = "2027-01-01";
const thursday = (date: string, style: "salsa" | "bachata"): Night => {
	// From January 2027 Thursdays are Kizomba plus Salsa On1 or Bachata, two classes.
	if (date >= kizombaStart)
		return {
			...base(date),
			status: "open",
			title: {
				ja: `キゾンバ&${style === "salsa" ? "サルサ(On1)" : "バチャータ"}、パーティー`,
				en: `Kizomba and ${style === "salsa" ? "salsa On1" : "bachata"}, then party`,
			},
			styles: ["kizomba", style],
			slots: [lesson("19:00", "20:00", "kizomba"), lesson("20:00", "21:00", style), party("21:00", "23:00")],
			prices: tiers.twoClasses,
		};
	return {
		...base(date),
		status: "open",
		title: {
			ja: `${style === "salsa" ? "サルサ(On1)" : "バチャータ"}レッスン&パーティー`,
			en: `${style === "salsa" ? "Salsa On1" : "Bachata"} class and party`,
		},
		styles: [style],
		slots: [lesson("19:30", "20:30", style), party("20:30", "23:00")],
		prices: tiers.oneClass,
	};
};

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

/**
 * The weekly night the calendar shows on a weekday's week of the month: one on some weeks of the month before one
 * that runs every week, then the one whose dashboard entry has the smaller slug, whatever the order of the list.
 */
const nightOn = (regular: RegularNight[], weekday: number, week: number) => {
	const runs = regular.filter((night) => night.weekday === weekday && (!night.weeks.length || night.weeks.includes(week)));
	const some = runs.filter((night) => night.weeks.length);
	return (some.length ? some : runs).reduce<RegularNight | undefined>((first, night) => (first && (first.slug ?? "") <= (night.slug ?? "") ? first : night), undefined);
};

const regularFor = (regular: RegularNight[], date: string, wanted?: (night: RegularNight) => boolean) =>
	nightOn(wanted ? regular.filter(wanted) : regular, parseDay(date).getUTCDay(), weekOfMonth(date));

// The two standard studio entries already contain January's timetable in EmDash.
// Keep other nights, including custom Thursdays and the previous one-class entries, as edited.
function regularNightOn(night: RegularNight, date: string): RegularNight {
	if (date >= kizombaStart || night.weekday !== 4 || night.venue !== "studio") return night;
	const [first, second, last] = night.slots;
	if (
		night.slots.length !== 3 ||
		first?.kind !== "lesson" || first.style !== "kizomba" ||
		second?.kind !== "lesson" || (second.style !== "salsa" && second.style !== "bachata") ||
		last?.kind !== "party"
	) return night;
	const slug = second.style === "salsa" ? "thursday-135" : "thursday-24";
	if (night.slug && night.slug !== slug) return night;
	const { title, styles, slots } = thursday(date, second.style);
	return { ...night, title, styles, slots, prices: "oneClass" };
}

export function weeklySchedule(regular: RegularNight[], date: string) {
	const nights = regular.length ? regular : startingRegularNights();
	return nights.map((night) => regularNightOn(night, date));
}

function lessonStyles(night: RegularNight) {
	const styles = new Set(night.slots.flatMap((slot) => slot.kind === "lesson" && slot.style ? [slot.style] : []));
	return styles.size ? [...styles] : night.styles;
}

const fromRegular = (night: RegularNight, date: string, note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: night.title,
	venue: night.venue,
	styles: lessonStyles(night),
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
const rowNights: Record<string, { weekday?: number; venue: Night["venue"] }> = {
	tuesday: { weekday: 2, venue: "studio" },
	wednesday: { weekday: 3, venue: "studio" },
	thursday: { weekday: 4, venue: "studio" },
	friday: { weekday: 5, venue: "studio" },
	saturday: { weekday: 6, venue: "studio" },
	// A night away from the studio is on the weekday of its nights.
	"w-osaka": { venue: "w-osaka" },
	moxy: { venue: "moxy-honmachi" },
};

/** "1st", "2nd", "3rd", "4th", "5th". */
const ordinal = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
/** "1st, 3rd and 5th". */
const andList = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const dayNames: L10n[] = [
	{ ja: "日曜日", en: "Sunday" },
	{ ja: "月曜日", en: "Monday" },
	{ ja: "火曜日", en: "Tuesday" },
	{ ja: "水曜日", en: "Wednesday" },
	{ ja: "木曜日", en: "Thursday" },
	{ ja: "金曜日", en: "Friday" },
	{ ja: "土曜日", en: "Saturday" },
];

/** The weeks of the month a night runs on: "第1・第3・第5週", "1st, 3rd and 5th weeks". */
export const weeksOf = (weeks: number[]): L10n => ({
	ja: `${weeks.map((week) => `第${week}`).join("・")}週`,
	en: `${andList(weeks.map(ordinal))} week${weeks.length > 1 ? "s" : ""}`,
});

/** The day of a night away from the studio: "毎月第1金曜日", "1st Friday of the month". A weekday is 0-6 (Sunday-Saturday). */
export const monthlyDay = (weekday: number, weeks: number[]): L10n => {
	const day = dayNames[weekday]!;
	if (!weeks.length) return { ja: `毎週${day.ja}`, en: `Every ${day.en}` };
	return {
		ja: `毎月${weeks.map((week) => `第${week}`).join("・")}${day.ja}`,
		en: `${andList(weeks.map(ordinal))} ${day.en}${weeks.length > 1 ? "s" : ""} of the month`,
	};
};

/** Minutes into the night: 00:00–05:59 comes after 23:59, as a night is ordered on the events page; 24:00–29:59 already does. */
const nightMinutes = (time: string) => (time < "06:00" ? 24 * 60 : 0) + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Nights' hours: each start and end once, in the order of the night, named by every class at that time. */
const hoursOf = (nights: RegularNight[]): NonNullable<GroupPriceRow["hours"]> => {
	const slots = nights.flatMap((night) => night.slots);
	const times = [...new Map(slots.map((slot) => [`${slot.start}–${slot.end ?? ""}`, slot])).values()];
	return times
		.sort((a, b) => nightMinutes(a.start) - nightMinutes(b.start))
		.map(({ start, end }) => {
			const same = slots.filter((slot) => slot.start === start && slot.end === end);
			const names = (lang: "ja" | "en") => [...new Set(same.map((slot) => slot.label[lang]))];
			return { start, ...(end ? { end } : {}), label: { ja: names("ja").join("または"), en: names("en").join(" or ") } };
		});
};

/**
 * The price tables' rows with their hours, styles and prices taken from the weekly schedule, so a class time
 * is changed in one place, and the lines that say which weeks have which classes ("Zouk + Salsa On1 (1st, 3rd
 * and 5th weeks)"), so they follow the schedule too. A row shows the nights the calendar shows on its day and
 * place, on the weeks it shows them, the earliest first, in one list of hours: an hour names each class at it. A
 * night away from the studio is headed by the days it falls on. A row the weekly schedule has no night for keeps
 * what the code says.
 */
export function scheduleRows(rows: GroupPriceRow[], regular: RegularNight[]): GroupPriceRow[] {
	return rows.map((row) => {
		const match = rowNights[row.id];
		if (!match) return row;
		const weekday = match.weekday ?? Math.min(...regular.filter((night) => night.venue === match.venue).map((night) => night.weekday));
		// The weeks on which the calendar shows each of this row's nights, in the order of the first one. A night it
		// never shows is left off.
		const shown = new Map<RegularNight, number[]>();
		for (const week of [1, 2, 3, 4, 5]) {
			const night = nightOn(regular, weekday, week);
			if (night?.venue === match.venue) shown.set(night, [...(shown.get(night) ?? []), week]);
		}
		const nights = [...shown.keys()];
		if (!nights.length) return row;

		const away = match.venue !== "studio";
		// A studio night shown on some weeks only gets a line: its classes, then those weeks. In edit mode the line
		// opens the night it names. A night away is headed by its days instead.
		const lines = [...shown].flatMap(([night, weeks]) => {
			if (away || weeks.length === 5) return [];
			const classes = night.slots.filter((slot) => slot.kind === "lesson");
			const named = (lang: "ja" | "en") => (classes.length ? [...new Set(classes.map((slot) => slot.label[lang]))] : [night.title[lang]]);
			const words = weeksOf(weeks);
			return [{ ja: `${named("ja").join(" ＋ ")}（${words.ja}）`, en: `${named("en").join(" + ")} (${words.en})`, ...(night.slug ? { entry: `regular_nights:${night.slug}` } : {}) }];
		});
		const weeks = [...shown.values()].flat().sort((a, b) => a - b);
		const groups = [...new Set(nights.map((night) => night.prices))];
		const group = groups.length === 1 ? groups[0] : undefined;
		const styles = [...new Set(nights.flatMap((night) => night.styles))];
		// Nights that alternate by week share a row; a click on its hours opens the first of them.
		const slug = nights.find((night) => night.slug)?.slug;
		return {
			...row,
			...(away ? { day: monthlyDay(weekday, weeks.length === 5 ? [] : weeks) } : {}),
			hours: hoursOf(nights),
			...(lines.length ? { lines } : {}),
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
		if (!regular.length) return patternNight(date);
		const night = regularFor(regular, date);
		return night ? fromRegular(regularNightOn(night, date), date) : closed(date);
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
