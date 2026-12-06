/**
 * This oracle owns the Lessons page's class-night cards as `scheduleRows(groupPrices, regular)` returns them: each
 * row's hours, week lines, hotel heading, styles, prices and edit link follow what the calendar shows on that row's
 * weekday and place, and the calendar's choice between two nights on one week. It owns src/data/schedule.ts#scheduleRows
 * with weeksOf, monthlyDay and the order that decides between two nights.
 *
 * ```ts
 * scheduleRows(groupPrices, [] as RegularNight[]) // → groupPrices, every row as the code words it
 * scheduleRows(groupPrices, regular)
 *   // → each row's hours in the night's order: 20:30–25:00, 25:00–26:00, then 01:00 after 23:00, not before 19:00
 *   // → each hour a real class time: its own start, end and name ("19:30–20:30 Salsa On1 or Bachata" only when both run 19:30–20:30)
 *   // → lines name the weeks the calendar shows each class, ascending: "Salsa (1st and 3rd weeks)"; nights at other hours: one timetable each
 *   // → an every-week class beside one at the same place on some weeks: "Salsa (other weeks)"
 *   // → a hotel heading names exactly the days the calendar shows that hotel: "1st Saturday of the month"
 * createSchedule([], [], [bachata([3, 5]), salsa([1, 3])]).getNight(thirdThursday) // → salsa: weeks first, then title
 * ```
 *
 * The obvious build of a row unions the row's nights: every start, sorted as text; the first end found at a start;
 * each night's ticked weeks, as ticked. On Thursday, Salsa on weeks [1, 3] and Bachata on [3, 5] then reads "Salsa
 * (1st and 3rd weeks)", "Bachata (3rd and 5th weeks)", yet the calendar shows one night on the 3rd Thursday: Salsa,
 * whose weeks come first, whichever the list names first. A Saturday party running to "01:00" lists 01:00 above
 * 19:30. Bachata 19:30–21:00 beside Salsa 19:30–20:30 shows one "19:30–20:30 Salsa or Bachata".
 *
 * Three parts make the rows what they are. The week map: for a weekday and each week of the month 1 to 5, the night
 * the calendar (`createSchedule([], [], regular)`) shows, if any, at whatever place: one ticked on that week before one
 * on every week, and between two of a kind the first by weeks (once each, ascending, compared week by week), then by
 * title (Japanese, then English), then by slug. A row's shown nights are the ones the map gives at the row's place, in the order of
 * the first week each shows; a hotel row's weekday is its nights' weekday. The timetable: a night's set of (start,
 * end) pairs; shown nights with the same set share one, an hour naming every class at it. The line: a shown night's
 * classes (its lessons' names, or its title) and the weeks the map gives it, left out when that is all five.
 *
 * The laws, all decisions by melkir (GitHub melkir), 2026-12-06, each its own property below. S1: for every valid
 * weekly schedule, scheduleRows returns. S2 night order: hours run 00:00–05:59 after 23:59 (events/utils.ts:4,
 * event-records.ts:51), 24:00–29:59 in place. S3 own times: each hour is a real class time with its own start, name
 * and end (schedule.test.ts:254, night-cards.ts:8). S4 weeks: listed once each, ascending; within a timetable lines
 * by first week, timetables by their earliest week (schedule.ts:324,336). S5 hotel heading: exactly the days of the
 * month the calendar shows that hotel, on whatever weekday its nights are ("1st Saturday of the month"; schedule.ts:356).
 * S6 line weeks: each week a line names is a week the calendar shows that class (schedule.ts:354, :264). S7: a row with
 * no night in the weekly schedule keeps the code's wording (:357). S8: every class time the calendar shows on the
 * row's day and place is in its hours, under its label (:353-355). S9: a night the calendar never shows is left off
 * the card. D1: nights alternating at different hours get one timetable each; at exactly the same hours they keep the
 * merged "A or B" hour. D2: the rows do not depend on the order of `regular`; two nights ticked on one week are
 * decided by weeks, then title, then slug, in the calendar too. D4: an every-week class next to a class on some weeks at the same
 * place gets its own line, "Salsa (other weeks)" / "Salsa（その他の週）"; a night at another place (a hotel) does not
 * give it one. D5: in edit mode each week line opens its own night's entry, and a timetable's hours the first of its nights with an entry, never another night's. D3 normalizes ticked weeks where the dashboard is read (sync.ts toRegularNights); here weeks come as
 * clicked. A broken law shows as a card that disagrees with the calendar a visitor sees beside it.
 *
 * The model reads the plan and the calendar only: the week map comes from createSchedule's getNight on a date of each
 * weekday and week, matched to the plan's nights by identity; the tie law states the order on its own, from the plan;
 * the wording is written from the documented examples (schedule.ts:322-350, schedule.test.ts:286-288). Histories draw
 * weekly schedules from a pool of times in both past-midnight forms, weeks from alternating halves, every week, all
 * five ticked, and free click-order lists that overlap, hotel nights on a weekday of their own, copied timetables, and a
 * reordering of the list. The driver calls scheduleRows on the code's rows as listed, reordered, and without the
 * nights the calendar never shows, and records the calendar's week map. Each check reads them at that return.
 *
 * Limits. Every night has a time, and one place's hotel nights share one weekday, outside S1: a night with no slots,
 * and a hotel row whose nights fall on several weekdays, are not settled. "02:00" and "26:00" are one instant written
 * two ways: their order on a row and whether they make the same hours are not settled, so the full-row law leaves rows
 * holding both and S2 judges only minutes. Rows are the code's groupPrices and one row that stands for no night;
 * weeks lie in 1 to 5, and weekdays in 0 to 6 by contract (so monthlyDay names no other day). Two nights with the same
 * weekday, weeks, titles and slug (only nights without a slug, as dashboard slugs are unique) still fall to the list.
 *
 * Later decisions by melkir (GitHub melkir), 2026-12-06: weekdays are 0-6 by contract, and monthlyDay keeps no
 * fallback for another number; one place's hotel nights on several weekdays stay a limit; two nights with the same
 * weekday, weeks and title are decided by slug last, so the output never depends on the list's order (the tie law).
 */
import fc from "fast-check";
import { differs, oracleProperty, pass, violation, type Observation, type Verdict } from "@tanstack/oracles";
import { groupPrices, tiers } from "@/data/prices";
import { createSchedule, type RegularNight, scheduleRows } from "@/data/schedule";
import type { L10n } from "@/data/types";

const DECISION = "Decision by melkir (GitHub melkir), 2026-12-06";

// ---------------------------------------------------------------------------------------------------------------
// What a row stands for (schedule.ts:311-320, prices.ts:89): its weekday and its place.

// A hotel row stands for its place on whatever weekday its nights fall (decision 5: "1st Saturday of the month").
const ROW_NIGHT: Record<string, { weekday?: number; venue: RegularNight["venue"] }> = {
	tuesday: { weekday: 2, venue: "studio" },
	wednesday: { weekday: 3, venue: "studio" },
	thursday: { weekday: 4, venue: "studio" },
	friday: { weekday: 5, venue: "studio" },
	saturday: { weekday: 6, venue: "studio" },
	"w-osaka": { venue: "w-osaka" },
	moxy: { venue: "moxy-honmachi" },
};
const WEEKS = [1, 2, 3, 4, 5];

/** A date for each weekday and week of the month (days 1-7 are week 1), found by walking 2027 and 2028. */
const DATES: string[][] = Array.from({ length: 7 }, () => []);
for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2029, 0, 1); t += 86_400_000) {
	const d = new Date(t);
	const week = Math.ceil(d.getUTCDate() / 7);
	DATES[d.getUTCDay()]![week] ??= d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------------------------------------------
// The model's wording, from the documented examples: weeksOf "第1・第3・第5週", "1st, 3rd and 5th weeks"
// (schedule.ts:336, schedule.test.ts:286-287); monthlyDay "毎月第1金曜日", "1st Friday of the month", and "Every
// Friday" for every week (schedule.ts:342-349, schedule.test.ts:288); the line "Zouk + Salsa On1 (1st, 3rd and 5th
// weeks)" (schedule.ts:354, schedule.test.ts:263-270); D4's "Salsa (other weeks)" / "Salsa（その他の週）".

const ORDINAL = ["", "1st", "2nd", "3rd", "4th", "5th"];
const andList = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const weeksText = (weeks: number[] | "other"): L10n =>
	weeks === "other"
		? { ja: "その他の週", en: "other weeks" }
		: { ja: `${weeks.map((w) => `第${w}`).join("・")}週`, en: `${andList(weeks.map((w) => ORDINAL[w]!))} week${weeks.length > 1 ? "s" : ""}` };
const lineText = (names: { ja: string[]; en: string[] }, weeks: number[] | "other"): L10n => {
	const text = weeksText(weeks);
	return { ja: `${names.ja.join(" ＋ ")}（${text.ja}）`, en: `${names.en.join(" + ")} (${text.en})` };
};
const DAYS: L10n[] = [
	{ ja: "日曜日", en: "Sunday" },
	{ ja: "月曜日", en: "Monday" },
	{ ja: "火曜日", en: "Tuesday" },
	{ ja: "水曜日", en: "Wednesday" },
	{ ja: "木曜日", en: "Thursday" },
	{ ja: "金曜日", en: "Friday" },
	{ ja: "土曜日", en: "Saturday" },
];
const headingText = (weekday: number, weeks: number[]): L10n => {
	const day = DAYS[weekday]!;
	return weeks.length === 5
		? { ja: `毎週${day.ja}`, en: `Every ${day.en}` }
		: { ja: `毎月${weeks.map((w) => `第${w}`).join("・")}${day.ja}`, en: `${andList(weeks.map((w) => ORDINAL[w]!))} ${day.en}${weeks.length > 1 ? "s" : ""} of the month` };
};

/**
 * D2 (decision 3): between two nights that run on one week, one ticked on some weeks before one on every week
 * (schedule.ts:264), then by weeks (once each, ascending, compared week by week, a shorter list first when it is the
 * start of the other), then by title, Japanese then English, then by slug (decision by melkir, 2026-12-06).
 */
function comesFirst(a: RegularNight, b: RegularNight) {
	const weeks = (n: RegularNight) => unique(n.weeks).sort((x, y) => x - y);
	const [x, y] = [weeks(a), weeks(b)];
	if (Boolean(x.length) !== Boolean(y.length)) return x.length > 0;
	for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
	if (x.length !== y.length) return x.length < y.length;
	if (a.title.ja !== b.title.ja) return a.title.ja < b.title.ja;
	if (a.title.en !== b.title.en) return a.title.en < b.title.en;
	return (a.slug ?? "") < (b.slug ?? "");
}
/** The night the tie law owes on a weekday's week: of those that run then, the one that comes first. */
const owedOn = (regular: RegularNight[], weekday: number, week: number) =>
	regular
		.map((night, index) => ({ night, index }))
		.filter(({ night }) => night.weekday === weekday && (!night.weeks.length || night.weeks.includes(week)))
		.reduce<{ night: RegularNight; index: number } | undefined>((best, c) => (!best || comesFirst(c.night, best.night) ? c : best), undefined)?.index ?? -1;

const unique = <T>(items: T[]) => [...new Set(items)];
/** S2: minutes into the night. 00:00–05:59 is after 23:59; 24:00–29:59 is already past it. */
const minutes = (time: string) => (time < "06:00" ? 24 * 60 : 0) + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
/** A night's classes as its line names them: its lessons' names, or its title when it has none (schedule.ts:354), each
 * language's list deduplicated on its own. */
type Names = { ja: string[]; en: string[] };
function classNames(night: RegularNight): Names {
	const lessons = night.slots.filter((slot) => slot.kind === "lesson");
	const labels = lessons.length ? lessons.map((s) => s.label) : [night.title];
	return { ja: unique(labels.map((l) => l.ja)), en: unique(labels.map((l) => l.en)) };
}
const named = (label: L10n): Names => ({ ja: [label.ja], en: [label.en] });
/** D3: an empty list and all five weeks both mean every week. */
const everyWeek = (night: RegularNight) => night.weeks.length === 0 || WEEKS.every((w) => night.weeks.includes(w));
const pair = (slot: { start: string; end?: string }) => `${slot.start}–${slot.end ?? ""}`;
/** D1: the timetable, a night's set of (start, end) pairs. */
const timetableKey = (night: RegularNight) => unique(night.slots.map(pair)).sort().join("|");

// ---------------------------------------------------------------------------------------------------------------
// The model: the week map from the calendar, then each row.

type Hour = { start: string; end?: string; label: L10n };
/** A week line, and the dashboard entry ("collection:slug") of the night it names (D5). */
type Line = L10n & { entry?: string };
type Table = { lines: Line[]; hours: Hour[]; edit?: string };
type Row = { id: string; day: L10n; venue: string; styles: string[]; tiers: unknown; hours?: Hour[]; lines?: Line[]; timetables?: Table[]; edit?: string; [k: string]: unknown };

type Facts = {
	id: string;
	weekday: number;
	venue: RegularNight["venue"];
	/** Indices into the plan's nights of this row's weekday and place. */
	nights: number[];
	/** The week map on the row's weekday: the shown night's index for weeks 1-5 (slot 0 unused), -1 for none. */
	weekNight: number[];
	/** Shown nights of this row, in the order of the first week each shows, with their weeks. */
	shown: { index: number; weeks: number[] }[];
	/** Why the full-row law leaves this row out, if it does. */
	unsettled: string[];
	/** The whole row the laws owe, when settled. */
	row?: Row;
};
type Expected = { rows: Facts[]; calendarFollowsOrder: boolean };

function weekMap(regular: RegularNight[]) {
	const { getNight } = createSchedule([], [], regular);
	return (weekday: number) =>
		[-1, ...WEEKS.map((week) => {
			const night = getNight(DATES[weekday]![week]!);
			return night.status === "open" ? regular.findIndex((n) => n.slots === night.slots && n.title === night.title) : -1;
		})];
}

/** D1, S2, S3: one timetable's hours, each (start, end) pair once, in the night's order, naming every class at it. */
function hoursOf(nights: RegularNight[]): Hour[] {
	const slots = nights.flatMap((n) => n.slots);
	const pairs = unique(slots.map(pair));
	const at = (p: string) => slots.filter((s) => pair(s) === p);
	return pairs
		.map((p) => at(p)[0]!)
		.sort((a, b) => minutes(a.start) - minutes(b.start))
		.map(({ start, end }) => {
			const same = at(pair({ start, end }));
			return {
				start,
				...(end ? { end } : {}),
				label: { ja: unique(same.map((s) => s.label.ja)).join("または"), en: unique(same.map((s) => s.label.en)).join(" or ") },
			};
		});
}

const PRICE_GROUPS = ["barTime", "twoClasses", "oneClass", "wOsaka", "moxy"] as const;

/** The rows handed in: the code's, and one that stands for no weekday and place (S7: it keeps its wording). */
const CODE_ROWS = [...groupPrices, { ...groupPrices[0]!, id: "sunday", day: { ja: "日曜日", en: "Sunday" } }];

function rowFacts(code: (typeof groupPrices)[number], regular: RegularNight[], map: (weekday: number) => number[]): Facts {
	const place = ROW_NIGHT[code.id];
	const venue = place?.venue ?? code.venue;
	// A hotel row's weekday is its nights' (decision 5); on several weekdays (a limit) the model takes the lowest.
	const days = unique(regular.filter((n) => n.venue === venue).map((n) => n.weekday)).sort((a, b) => a - b);
	const weekday = !place ? -1 : (place.weekday ?? days[0] ?? -1);
	const nights = regular.flatMap((n, i) => (n.weekday === weekday && n.venue === venue ? [i] : []));
	const weekNight = weekday < 0 ? [-1, -1, -1, -1, -1, -1] : map(weekday);
	const shown: Facts["shown"] = [];
	for (const week of WEEKS) {
		const index = weekNight[week]!;
		if (!nights.includes(index)) continue;
		const entry = shown.find((s) => s.index === index);
		if (entry) entry.weeks.push(week);
		else shown.push({ index, weeks: [week] });
	}
	const facts: Facts = { id: code.id, weekday, venue, nights, weekNight, shown, unsettled: [] };
	// S7.
	if (!nights.length) return { ...facts, row: code as unknown as Row };
	if (place && !place.weekday && days.length > 1) facts.unsettled.push("hotel on several weekdays");
	// S9: a night the calendar never shows is left off; a row none of whose nights shows keeps the code's wording.
	if (!shown.length) return { ...facts, row: code as unknown as Row };
	const times = shown.flatMap((s) => regular[s.index]!.slots.flatMap((slot) => [slot.start, ...(slot.end ? [slot.end] : [])]));
	if (times.some((a) => times.some((b) => a !== b && minutes(a) === minutes(b)))) facts.unsettled.push("same instant two ways");
	if (facts.unsettled.length) return facts;

	const away = venue !== "studio";
	// D5: in edit mode each line opens its own night, when that night has a dashboard entry.
	const line = (s: { index: number; weeks: number[] }): Line[] => {
		const night = regular[s.index]!;
		const own = night.slug ? { entry: `regular_nights:${night.slug}` } : {};
		if (s.weeks.length === 5) return [];
		// D4: an every-week night says "other weeks" only beside another night of this row; beside a night elsewhere, nothing.
		if (everyWeek(night)) return shown.length > 1 ? [{ ...lineText(classNames(night), "other"), ...own }] : [];
		return [{ ...lineText(classNames(night), s.weeks), ...own }];
	};
	const tables: { key: string; members: typeof shown }[] = [];
	for (const s of shown) {
		const key = timetableKey(regular[s.index]!);
		const table = tables.find((t) => t.key === key);
		if (table) table.members.push(s);
		else tables.push({ key, members: [s] });
	}
	// D5: in edit mode a timetable opens its own night (the first of its nights with a slug).
	const timetables = tables.map((t) => {
		const own = t.members.map((s) => regular[s.index]!).find((n) => n.slug)?.slug;
		return { lines: t.members.flatMap(line), hours: hoursOf(t.members.map((s) => regular[s.index]!)), ...(own ? { edit: `regular_nights:${own}` } : {}) };
	});
	const lines = shown.flatMap(line);
	const shownNights = shown.map((s) => regular[s.index]!);
	const styles = unique(shownNights.flatMap((n) => n.styles));
	const groups = unique(shownNights.map((n) => n.prices));
	const slug = shownNights.find((n) => n.slug)?.slug;
	const row: Row = {
		...(code as unknown as Row),
		...(away ? { day: headingText(weekday, unique(shown.flatMap((s) => s.weeks)).sort((a, b) => a - b)) } : {}),
		...(timetables.length > 1 ? { timetables } : { hours: timetables[0]!.hours, ...(!away && lines.length ? { lines } : {}) }),
		...(styles.length ? { styles } : {}),
		...(groups.length === 1 && groups[0] ? { tiers: tiers[groups[0]] } : {}),
		...(slug ? { edit: `regular_nights:${slug}` } : {}),
	};
	return { ...facts, row: JSON.parse(JSON.stringify(row)) as Row };
}

function model(plan: Plan): Expected {
	const map = weekMap(plan.regular);
	const other = weekMap(plan.reordered);
	const calendarFollowsOrder = [0, 1, 2, 3, 4, 5, 6].some((d) => {
		const a = map(d).map((i) => plan.regular[i]);
		const b = other(d).map((i) => plan.reordered[i]);
		return a.some((n, w) => n !== b[w]);
	});
	return { rows: CODE_ROWS.map((code) => rowFacts(code, plan.regular, map)), calendarFollowsOrder };
}

// ---------------------------------------------------------------------------------------------------------------
// Histories. Times are indices into a pool of a few times, so nights share times and whole timetables; weeks come
// from the history's two halves (as clicked), every week, all five ticked, or a free list that may overlap.

type SlotH = { start: number; end: number; label: number; kind: "lesson" | "party" };
type NightH = {
	weekday: number;
	place: "studio" | "w-osaka" | "moxy-honmachi";
	/** 0 every week, 1 the first half, 2 the other half, 3 its own list, 4 all five ticked. */
	side: number;
	weeks: number[];
	slots: SlotH[];
	/** Take the slot times of an earlier night (by index), keeping this night's names. -1: its own. */
	copyOf: number;
	title: number;
	styles: (typeof STYLES)[number][];
	prices: number;
	slug: number;
};
type History = {
	times: { h: number; m: number }[];
	/** The first half of the month's weeks, in click order, perhaps with a repeat. */
	half: number[];
	/** The other half is ticked from the last week down. */
	backwards: boolean;
	nights: NightH[];
	/** Keys that reorder the list for D2. */
	order: number[];
	/** The weekday of W Osaka's nights and of Moxy's. */
	hotelDays: number[];
	/** S1 only: each hotel night keeps its own weekday, so one place's nights may fall on several. */
	hotelAnyDay: boolean;
};
/** The list as given, reordered, and without the nights the calendar never shows (S9). */
type Plan = { regular: RegularNight[]; reordered: RegularNight[]; visible: RegularNight[] };

const LABELS: L10n[] = [
	{ ja: "サルサ(On1)", en: "Salsa On1" },
	{ ja: "バチャータ", en: "Bachata" },
	{ ja: "ズーク", en: "Zouk" },
	{ ja: "パーティー", en: "Party" },
	{ ja: "サルサ(On1)", en: "Salsa" },
	{ ja: "初心者向けサルサ", en: "Beginner salsa" },
];
const TITLES: L10n[] = [
	{ ja: "サルサナイト", en: "Salsa night" },
	{ ja: "バチャータナイト", en: "Bachata night" },
	{ ja: "ホテルナイト", en: "Hotel night" },
	{ ja: "バータイム", en: "Bar time" },
	{ ja: "サルサナイト", en: "Salsa social" },
];
const STYLES = ["salsa", "bachata", "zouk", "social"] as const;
const two = (n: number) => String(n).padStart(2, "0");

const timeArb = fc.record({
	h: fc.oneof({ weight: 4, arbitrary: fc.integer({ min: 18, max: 23 }) }, fc.integer({ min: 0, max: 5 }), fc.integer({ min: 24, max: 29 }), fc.integer({ min: 6, max: 17 })),
	m: fc.constantFrom(0, 30, 15, 45, 59),
});
const slotArb = fc.record({ start: fc.nat({ max: 5 }), end: fc.integer({ min: -1, max: 5 }), label: fc.nat({ max: LABELS.length - 1 }), kind: fc.constantFrom("lesson" as const, "party" as const) });
const nightArb = (minSlots: number) =>
	fc.record({
		weekday: fc.constantFrom(2, 3, 4, 5, 6, 5, 4),
		place: fc.constantFrom("studio" as const, "studio" as const, "studio" as const, "w-osaka" as const, "moxy-honmachi" as const),
		side: fc.constantFrom(0, 1, 1, 2, 2, 3, 4),
		weeks: fc.array(fc.integer({ min: 1, max: 5 }), { maxLength: 6 }),
		slots: fc.array(slotArb, { minLength: minSlots, maxLength: 4 }),
		copyOf: fc.integer({ min: -1, max: 3 }),
		title: fc.nat({ max: TITLES.length - 1 }),
		styles: fc.subarray([...STYLES]),
		prices: fc.integer({ min: -1, max: 4 }),
		slug: fc.integer({ min: -1, max: 3 }),
	});
const historyArb = (wide: boolean) =>
	fc.record({
		times: fc.array(timeArb, { minLength: 1, maxLength: 6 }),
		half: fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 1, maxLength: 4 }),
		backwards: fc.boolean(),
		nights: fc.array(nightArb(wide ? 0 : 1), { maxLength: 7 }),
		order: fc.array(fc.nat({ max: 20 }), { maxLength: 7 }),
		hotelDays: fc.tuple(fc.oneof({ weight: 2, arbitrary: fc.constant(5) }, fc.integer({ min: 0, max: 6 })), fc.oneof({ weight: 2, arbitrary: fc.constant(5) }, fc.integer({ min: 0, max: 6 }))),
		hotelAnyDay: wide ? fc.boolean() : fc.constant(false),
	});

/** The plan: fresh RegularNight objects, and the same objects reordered by the history's keys. */
function resolve(h: History): Plan {
	const time = (i: number) => {
		const t = h.times[i % h.times.length]!;
		return `${two(t.h)}:${two(t.m)}`;
	};
	const halfSet = unique(h.half);
	const rest = WEEKS.filter((w) => !halfSet.includes(w));
	const weeksOf = (n: NightH) =>
		[[], h.half, h.backwards ? [...rest].reverse() : rest, n.weeks, h.backwards ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5]][n.side] ?? [];
	const regular = h.nights.map((n, i): RegularNight => {
		const source = n.copyOf >= 0 && n.copyOf < i ? h.nights[n.copyOf]!.slots : n.slots;
		const slots = n.slots.map((s, k) => {
			const times = source[k % Math.max(source.length, 1)] ?? s;
			return { start: time(times.start), ...(times.end >= 0 ? { end: time(times.end) } : {}), label: LABELS[s.label]!, kind: s.kind };
		});
		// One place's hotel nights share a weekday (a limit), except in S1's histories.
		const weekday = n.place === "studio" || h.hotelAnyDay ? n.weekday : h.hotelDays[n.place === "w-osaka" ? 0 : 1]!;
		return {
			weekday,
			weeks: [...weeksOf(n)],
			title: { ...TITLES[n.title]! },
			venue: n.place,
			styles: [...n.styles],
			slots,
			...(n.prices >= 0 ? { prices: PRICE_GROUPS[n.prices] } : {}),
			booking: "walk-in",
			...(n.slug >= 0 ? { slug: `night-${n.slug}` } : {}),
		};
	});
	const key = (i: number) => h.order[i] ?? i;
	const reordered = regular.map((n, i) => [n, i] as const).sort((a, b) => key(a[1]) - key(b[1]) || a[1] - b[1]).map(([n]) => n);
	const map = weekMap(regular);
	const shownAt = new Set([0, 1, 2, 3, 4, 5, 6].flatMap((d) => map(d)));
	return { regular, reordered, visible: regular.filter((_, i) => shownAt.has(i)) };
}

/** The states a plan enters, read from the plan and the model's week map. */
function statesOf(plan: Plan, expected: Expected): string[] {
	const states = new Set<string>();
	const { regular } = plan;
	const times = regular.flatMap((n) => n.slots.flatMap((s) => [s.start, ...(s.end ? [s.end] : [])]));
	if (times.some((t) => t < "06:00")) states.add("past midnight, early form");
	if (times.some((t) => t >= "24:00")) states.add("past midnight, late form");
	for (const facts of expected.rows) {
		const nights = facts.nights.map((i) => regular[i]!);
		if (!nights.length) states.add("row with no night");
		const slots = nights.flatMap((n, k) => n.slots.map((s) => ({ ...s, k })));
		if (slots.some((a) => slots.some((b) => a.k !== b.k && a.start === b.start && a.end !== b.end))) states.add("same start, different ends");
		for (const n of nights) {
			if (n.weeks.some((w, i) => i > 0 && w < n.weeks[i - 1]!)) states.add("weeks out of order");
			if (unique(n.weeks).length < n.weeks.length) states.add("duplicate weeks");
			if (unique(n.weeks).length === 5) states.add("all five ticked");
		}
		const some = regular.filter((n) => n.weekday === facts.weekday && n.weeks.length);
		if (some.some((a) => some.some((b) => a !== b && a.weeks.some((w) => b.weeks.includes(w))))) states.add("overlapping weeks");
		if (facts.venue !== "studio") {
			if (nights.length > 1) states.add("two hotel nights");
			for (const i of facts.nights) {
				const ticked = regular[i]!.weeks.length ? regular[i]!.weeks : WEEKS;
				if (ticked.some((w) => facts.weekNight[w] !== i)) states.add("hotel shadowed");
			}
		}
		for (const s of facts.shown) if (everyWeek(regular[s.index]!) && s.weeks.length < 5 && facts.shown.length > 1) states.add("every week beside some weeks");
		// An every-week night in a timetable with a night on later weeks, beside another timetable.
		if (facts.row?.timetables)
			for (const s of facts.shown)
				if (everyWeek(regular[s.index]!) && facts.shown.some((t) => t !== s && timetableKey(regular[t.index]!) === timetableKey(regular[s.index]!))) states.add("every week shares hours");
		for (const reason of facts.unsettled) states.add(reason);
		if (facts.row?.timetables) states.add("alternating, different hours");
		else if (facts.row && facts.shown.length > 1) states.add("alternating, same hours");
		if (facts.shown.length > 1 && facts.shown.some((s, i) => i > 0 && facts.nights.indexOf(s.index) < facts.nights.indexOf(facts.shown[i - 1]!.index)))
			states.add("listed out of week order");
	}
	for (const facts of expected.rows) {
		if (facts.venue !== "studio" && facts.nights.length && facts.weekday !== 5) states.add("hotel on another weekday");
		if (facts.nights.some((i) => !facts.shown.some((s) => s.index === i))) states.add("night never shown");
		const beside = facts.shown.filter((s) => everyWeek(regular[s.index]!) && s.weeks.length < 5);
		if (beside.length && facts.shown.length === 1) states.add("every week beside another place");
	}
	for (let d = 0; d < 7; d++)
		for (const week of WEEKS) {
			const runs = regular.filter((n) => n.weekday === d && n.weeks.includes(week));
			const pool = runs.length ? runs : regular.filter((n) => n.weekday === d && !n.weeks.length);
			if (pool.length < 2) continue;
			const key = (n: RegularNight) => unique(n.weeks).sort((a, b) => a - b).join();
			states.add(unique(pool.map(key)).length > 1 ? "tie by weeks" : "tie by title");
			const same = (a: RegularNight, b: RegularNight) => key(a) === key(b) && a.title.ja === b.title.ja && a.title.en === b.title.en;
			if (pool.some((a) => pool.some((b) => a !== b && same(a, b) && a.slug !== b.slug))) states.add("tie by slug");
		}
	if (plan.reordered.some((n, i) => n !== regular[i])) states.add("list reordered");
	if (expected.calendarFollowsOrder) states.add("order decides the calendar");
	return [...states];
}

/** Every state statesOf reports; a property measures each one it does not require. */
const ALL_STATES = [
	"all five ticked",
	"alternating, different hours",
	"alternating, same hours",
	"duplicate weeks",
	"every week beside another place",
	"every week beside some weeks",
	"every week shares hours",
	"hotel on another weekday",
	"hotel on several weekdays",
	"hotel shadowed",
	"list reordered",
	"listed out of week order",
	"night never shown",
	"order decides the calendar",
	"overlapping weeks",
	"past midnight, early form",
	"past midnight, late form",
	"row with no night",
	"same instant two ways",
	"same start, different ends",
	"tie by slug",
	"tie by title",
	"tie by weeks",
	"two hotel nights",
	"weeks out of order",
];
const others = (required: string[]) => ALL_STATES.filter((state) => !required.includes(state));

// Constructed histories: fixed shapes the arbitrary generates. Times pool: 0 19:30, 1 20:30, 2 23:00, 3 21:00,
// 4 01:00, 5 25:00.
const POOL = [
	{ h: 19, m: 30 },
	{ h: 20, m: 30 },
	{ h: 23, m: 0 },
	{ h: 21, m: 0 },
	{ h: 1, m: 0 },
	{ h: 25, m: 0 },
];
const S = (start: number, end: number, label: number, kind: "lesson" | "party" = "lesson"): SlotH => ({ start, end, label, kind });
const N = (weekday: number, side: number, slots: SlotH[], more: Partial<NightH> = {}): NightH => ({
	weekday,
	place: "studio",
	side,
	weeks: [],
	slots,
	copyOf: -1,
	title: 0,
	styles: [],
	prices: -1,
	slug: -1,
	...more,
});
const at = (b: History, nights: NightH[], more: Partial<History> = {}): History => ({ ...b, times: POOL, half: [1, 3, 5], backwards: false, nights, order: [], hotelDays: [5, 5], hotelAnyDay: false, ...more });
const SALSA = 0;
const BACHATA = 1;
const PARTY = 3;

const C = {
	early: (b: History) => at(b, [N(6, 0, [S(0, 1, SALSA), S(1, 4, PARTY, "party"), S(4, -1, PARTY, "party")])]),
	late: (b: History) => at(b, [N(6, 0, [S(0, 1, SALSA), S(1, 5, PARTY, "party"), S(5, -1, PARTY, "party")])]),
	differentEnds: (b: History) =>
		at(b, [N(4, 1, [S(0, 1, SALSA), S(1, 2, PARTY, "party")], { title: 0, styles: ["salsa"], slug: 0 }), N(4, 2, [S(0, 3, BACHATA), S(3, 2, PARTY, "party")], { title: 1, styles: ["bachata"], slug: 1 })]),
	sameHours: (b: History) =>
		at(b, [N(4, 1, [S(0, 1, SALSA), S(1, 2, PARTY, "party")], { prices: 2, styles: ["salsa"], slug: 0 }), N(4, 2, [S(0, 1, BACHATA), S(1, 2, PARTY, "party")], { prices: 2, styles: ["bachata"], slug: 1 })]),
	clickOrder: (b: History) =>
		at(b, [N(3, 2, [S(0, 1, BACHATA), S(1, 2, PARTY, "party")], { slug: 1 }), N(3, 1, [S(0, 1, SALSA), S(1, 2, PARTY, "party")], { slug: 0 })], { half: [5, 1, 3], backwards: true }),
	duplicates: (b: History) => at(b, [N(4, 3, [S(0, 1, SALSA)], { weeks: [3, 1, 1] }), N(4, 3, [S(0, 1, BACHATA)], { weeks: [4, 2, 4] })]),
	allFive: (b: History) => at(b, [N(3, 4, [S(0, 1, SALSA), S(1, 2, PARTY, "party")])], { backwards: true }),
	overlap: (b: History) => at(b, [N(4, 3, [S(0, 1, SALSA)], { weeks: [1, 3] }), N(4, 3, [S(0, 1, BACHATA)], { weeks: [3, 5] })]),
	hotelShadowed: (b: History) =>
		at(b, [
			N(5, 3, [S(0, 3, SALSA)], { weeks: [1] }),
			N(5, 3, [S(0, 1, 5), S(1, 2, PARTY, "party")], { place: "w-osaka", weeks: [3, 1, 5, 2], title: 2 }),
			N(5, 3, [S(0, 2, PARTY, "party")], { place: "moxy-honmachi", weeks: [3], title: 2 }),
			N(5, 3, [S(0, 2, PARTY, "party")], { place: "moxy-honmachi", weeks: [4], title: 2 }),
		]),
	everyWeekBeside: (b: History) => at(b, [N(4, 0, [S(0, 1, SALSA)], { slug: 0 }), N(4, 3, [S(0, 1, BACHATA)], { weeks: [2] })]),
	// Saturday: Salsa every week and Bachata on the 3rd at 19:30–20:30, Bachata on the 2nd at 21:00–23:00. The first
	// timetable's earliest week is the 1st, Salsa's "other weeks", not the 3rd its only listed week names.
	everyWeekShares: (b: History) => at(b, [N(6, 3, [S(3, 2, BACHATA)], { weeks: [2] }), N(6, 3, [S(0, 1, BACHATA)], { weeks: [3] }), N(6, 0, [S(0, 1, SALSA)])]),
	everyWeekOtherHours: (b: History) => at(b, [N(4, 3, [S(3, 2, BACHATA)], { weeks: [4, 2] }), N(4, 0, [S(0, 1, SALSA), S(1, 2, PARTY, "party")])]),
	// Bachata on [3, 5] listed before Salsa on [1, 3]: the 3rd Thursday is Salsa's, by weeks.
	tieByWeeks: (b: History) => at(b, [N(4, 3, [S(0, 1, BACHATA)], { weeks: [5, 3], title: 1 }), N(4, 3, [S(0, 1, SALSA)], { weeks: [3, 1], title: 0 })]),
	// Two nights on [2, 4]: サルサナイト comes before バチャータナイト, so Bachata night (with zouk) is never shown.
	tieByTitle: (b: History) =>
		at(b, [N(4, 3, [S(0, 1, BACHATA)], { weeks: [4, 2], title: 1, styles: ["zouk"], slug: 1 }), N(4, 3, [S(0, 1, SALSA)], { weeks: [2, 4], title: 0, styles: ["salsa"], slug: 0 })]),
	// One Japanese title, two English ones: "Salsa night" comes before "Salsa social", whichever is listed first.
	// Two Thursday nights on [2, 4] titled サルサナイト / Salsa night: night-0 (Salsa) comes before night-1 (Bachata), listed first.
	tieBySlug: (b: History) =>
		at(b, [N(4, 3, [S(0, 1, BACHATA)], { weeks: [4, 2], title: 0, styles: ["bachata"], slug: 1 }), N(4, 3, [S(0, 1, SALSA)], { weeks: [2, 4], title: 0, styles: ["salsa"], slug: 0 })]),
	tieByEnglish: (b: History) => at(b, [N(4, 3, [S(0, 1, BACHATA)], { weeks: [2, 4], title: 4 }), N(4, 3, [S(0, 1, SALSA)], { weeks: [4, 2], title: 0 })]),
	// W Osaka on the 1st Saturday, the studio every Saturday: "1st Saturday of the month", and no "other weeks" line.
	hotelSaturday: (b: History) =>
		at(b, [N(6, 0, [S(0, 1, SALSA), S(1, 2, PARTY, "party")]), N(6, 3, [S(0, 2, PARTY, "party")], { place: "w-osaka", weeks: [1], title: 2 })], { hotelDays: [6, 5] }),
	onlyTuesday: (b: History) => at(b, [N(2, 0, [S(0, 2, PARTY, "party")], { title: 3 })]),
	empty: (b: History) => at(b, []),
	reordered: (b: History) =>
		at(b, [N(4, 1, [S(0, 1, SALSA), S(1, 2, PARTY, "party")], { styles: ["salsa", "social"] }), N(4, 2, [S(0, 1, BACHATA), S(1, 2, PARTY, "party")], { styles: ["bachata", "social"] })], { order: [1, 0] }),
};

// ---------------------------------------------------------------------------------------------------------------
// The driver: scheduleRows on the code's rows, for the list as given and as reordered.

const errorOf = (error: unknown) => ({ error: error instanceof Error ? `${error.name}: ${error.message}` : String(error) });
function driver(plan: Plan, observe: (checkpoint: string, value: unknown) => void) {
	for (const [checkpoint, list] of [["rows", plan.regular], ["rows reordered", plan.reordered], ["rows shown only", plan.visible]] as const) {
		try {
			observe(checkpoint, JSON.parse(JSON.stringify(scheduleRows(CODE_ROWS, list))));
		} catch (error) {
			observe(checkpoint, errorOf(error));
		}
	}
	// The calendar's week map, as the plan's indices: weekday by weekday, weeks 1-5 (slot 0 unused).
	try {
		const { getNight } = createSchedule([], [], plan.regular);
		observe(
			"calendar",
			DATES.map((dates) =>
				[-1, ...WEEKS.map((week) => {
					const night = getNight(dates[week]!);
					return night.status === "open" ? plan.regular.findIndex((n) => n.slots === night.slots && n.title === night.title) : -1;
				})],
			),
		);
	} catch (error) {
		observe("calendar", errorOf(error));
	}
}
const rowsOf = (trace: ReadonlyArray<Observation>, checkpoint = "rows") => trace.find((o) => o.checkpoint === checkpoint)?.value as Row[] | { error: string } | undefined;

const isText = (value: unknown) => typeof value === "object" && value !== null && typeof (value as L10n).ja === "string" && typeof (value as L10n).en === "string";
const isHours = (value: unknown) => Array.isArray(value) && value.every((h) => typeof h?.start === "string" && isText(h.label));
/** A row the card can read: its id and day, and hours, lines and timetables of the right shape where present. */
const wellFormed = (row: unknown) => {
	const r = row as Row | null;
	return (
		typeof r === "object" && r !== null && typeof r.id === "string" && isText(r.day) &&
		(r.hours === undefined || isHours(r.hours)) &&
		(r.lines === undefined || (Array.isArray(r.lines) && r.lines.every(isText))) &&
		(r.timetables === undefined || (Array.isArray(r.timetables) && r.timetables.every((t) => Array.isArray(t?.lines) && t.lines.every(isText) && isHours(t.hours))))
	);
};

/** Reads the rows; a throw, a missing row or one the card cannot read is a violation of the law at hand. */
function withRows(trace: ReadonlyArray<Observation>, law: string, judge: (rows: Row[]) => Verdict): Verdict {
	const rows = rowsOf(trace);
	if (!Array.isArray(rows) || rows.length !== CODE_ROWS.length) return violation("rows", `scheduleRows threw or lost rows: ${JSON.stringify(rows)?.slice(0, 200)}`, law);
	const bad = rows.find((row) => !wellFormed(row));
	if (bad !== undefined) return violation("rows", `a row is not a price row: ${JSON.stringify(bad)?.slice(0, 200)}`, law);
	return judge(rows);
}
const first = (verdicts: (Verdict | undefined)[]) => verdicts.find((v) => v && v.kind !== "pass") ?? pass;
const tablesOf = (row: Row): Table[] => row.timetables ?? (row.hours ? [{ lines: row.lines ?? [], hours: row.hours }] : row.lines ? [{ lines: row.lines, hours: [] }] : []);
const allHours = (row: Row) => tablesOf(row).flatMap((t) => t.hours);
const allLines = (row: Row) => tablesOf(row).flatMap((t) => t.lines);
const namesOf = (label: L10n) => ({ ja: label.ja.split("または"), en: label.en.split(" or ") });
/** A line read back: its names and listed weeks per language, or "other" for D4's line. */
function parseLine(line: L10n) {
	const en = /^(.*) \((.*)\)$/.exec(line.en);
	const ja = /^(.*)（(.*)）$/.exec(line.ja);
	const weeks = (text: string, re: RegExp) => (/other|その他/.test(text) ? ("other" as const) : [...text.matchAll(re)].map((m) => Number(m[1])));
	return {
		ok: Boolean(en && ja),
		names: { en: en?.[1]?.split(" + ") ?? [], ja: ja?.[1]?.split(" ＋ ") ?? [] },
		weeks: { en: weeks(en?.[2] ?? "", /(\d)(?:st|nd|rd|th)/g), ja: weeks(ja?.[2] ?? "", /第(\d)/g) },
	};
}
/** Hours compared as a sequence, where hours at the same minutes may come in either order (the instant written two ways). */
const tiesSorted = (hours: Hour[]) => {
	const out: Hour[] = [];
	for (const hour of hours) {
		let i = out.length;
		while (i > 0 && minutes(out[i - 1]!.start) === minutes(hour.start) && pair(out[i - 1]!) > pair(hour)) i--;
		out.splice(i, 0, hour);
	}
	return out;
};
const canonical = (row: Row): Row => ({
	...row,
	...(row.hours ? { hours: tiesSorted(row.hours) } : {}),
	...(row.timetables ? { timetables: row.timetables.map((t) => ({ ...t, hours: tiesSorted(t.hours) })) } : {}),
});
const rowAt = (rows: Row[], id: string) => rows.find((r) => r.id === id)!;
const changedRows = (expected: Expected) => expected.rows.filter((f) => f.nights.length);

/** Calibration helper: change the rows observed for the plan as listed. */
const corruptRows = (change: (rows: Row[]) => Row[]) => (trace: ReadonlyArray<Observation>) =>
	trace.map((o) => (o.checkpoint === "rows" && Array.isArray(o.value) ? { ...o, value: change(structuredClone(o.value as Row[])) } : o));
const onRow = (id: string, change: (row: Row) => Row) => corruptRows((rows) => rows.map((r) => (r.id === id ? change(r) : r)));

const narrow = historyArb(false);
const RUNS = 100;
const SEEDS = [20261206];

// ---------------------------------------------------------------------------------------------------------------
// S1 returns.

oracleProperty({
	id: "schedule-rows/returns",
	law: {
		statement: "For every valid weekly schedule (times 00:00–29:59 with two-digit hours, weeks 1-5 in any order with repeats, any venue on any weekday, nights with or without slots), scheduleRows returns one row per code row.",
		authority: `${DECISION}: S1. The Lessons page calls it on whatever the dashboard holds (src/site/Lessons.astro:48); clock() accepts 00:00-29:59 (event-records.ts:51).`,
		limits: "Rows are the code's groupPrices and one row that stands for no night; weeks outside 1-5 never come from the dashboard (sync.ts toRegularNights).",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: historyArb(true),
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["past midnight, late form", "duplicate weeks", "overlapping weeks"],
		measured: others(["past midnight, late form", "duplicate weeks", "overlapping weeks"]),
		constructed: [
			{ name: "late form", enters: ["past midnight, late form"], build: C.late },
			{ name: "repeats", enters: ["duplicate weeks"], build: C.duplicates },
			{ name: "overlap", enters: ["overlapping weeks"], build: C.overlap },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace) => withRows(trace, "S1 returns", () => pass),
	calibrations: [{ name: "a throw", law: "S1 returns", history: { constructed: "late form" }, corrupt: (trace) => trace.map((o) => ({ ...o, value: { error: "TypeError: x is undefined" } })) }],
});

// ---------------------------------------------------------------------------------------------------------------
// S2 night order.

oracleProperty({
	id: "schedule-rows/night-order",
	law: {
		statement: "For every weekly schedule, each timetable's hours run in the night's order: by minutes, with 00:00–05:59 after 23:59 and 24:00–29:59 where it stands.",
		authority: `${DECISION}: S2, as events/utils.ts:4 orders a night ("00:30" comes after "23:00", until six in the morning) and event-records.ts:51 writes past midnight as 24:00-29:59.`,
		limits: "Hours at the same minutes (\"02:00\" and \"26:00\") may come in either order.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["past midnight, early form", "past midnight, late form"],
		measured: others(["past midnight, early form", "past midnight, late form"]),
		constructed: [
			{ name: "party to 01:00", enters: ["past midnight, early form"], build: C.early },
			{ name: "party to 25:00", enters: ["past midnight, late form"], build: C.late },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) =>
		withRows(trace, "S2 night order", (rows) =>
			first(
				changedRows(expected).flatMap((f) =>
					tablesOf(rowAt(rows, f.id)).map((t) => {
						const starts = t.hours.map((h) => minutes(h.start));
						const at = starts.findIndex((m, i) => i > 0 && m < starts[i - 1]!);
						return at < 0 ? pass : violation("rows", `${f.id}: ${t.hours.map((h) => h.start).join(" ")} is out of the night's order at ${t.hours[at]!.start}`, "S2 night order");
					}),
				),
			),
		),
	calibrations: [
		{ name: "sorted as text", law: "S2 night order", history: { constructed: "party to 01:00" }, corrupt: onRow("saturday", (r) => ({ ...r, hours: [...(r.hours ?? [])].sort((a, b) => a.start.localeCompare(b.start)) })) },
	],
});

// ---------------------------------------------------------------------------------------------------------------
// S3 own times.

oracleProperty({
	id: "schedule-rows/own-times",
	law: {
		statement: "For every weekly schedule, every hour on a row is a real class time of that row's nights: some slot has its start and its end (or no end), and every name the hour gives is the label of a slot with that same start and end.",
		authority: `${DECISION}: S3; schedule.test.ts:254 ("Each hour has its own end, so the rows line up"), night-cards.ts:8 ("its hours one per line with their start and end").`,
		limits: "Names are read back by splitting on \" or \" and \"または\"; the labels in the histories contain neither.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["same start, different ends", "alternating, same hours"],
		measured: others(["same start, different ends", "alternating, same hours"]),
		constructed: [
			{ name: "same start, different ends", enters: ["same start, different ends"], build: C.differentEnds },
			{ name: "same hours", enters: ["alternating, same hours"], build: C.sameHours },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace, expected) =>
		withRows(trace, "S3 own times", (rows) =>
			first(
				changedRows(expected).flatMap((f) => {
					const slots = f.nights.flatMap((i) => plan.regular[i]!.slots);
					return allHours(rowAt(rows, f.id)).map((hour) => {
						const same = slots.filter((s) => s.start === hour.start && s.end === hour.end);
						if (!same.length) return violation("rows", `${f.id}: ${pair(hour)} is no class time of its nights`, "S3 own times");
						const names = namesOf(hour.label);
						const bad = (["ja", "en"] as const).find((lang) => names[lang].some((name) => !same.some((s) => s.label[lang] === name)));
						return bad ? violation("rows", `${f.id}: ${pair(hour)} ${hour.label[bad]} names a class at another time`, "S3 own times") : pass;
					});
				}),
			),
		),
	calibrations: [
		{
			name: "the first end found",
			law: "S3 own times",
			history: { constructed: "same start, different ends" },
			corrupt: onRow("thursday", (r) => ({ ...r, timetables: r.timetables?.map((t, i) => (i === 1 ? { ...t, hours: t.hours.map((h, k) => (k === 0 ? { ...h, end: "20:30" } : h)) } : t)) })),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// S4 weeks in order.

oracleProperty({
	id: "schedule-rows/weeks-in-order",
	law: {
		statement: "For every weekly schedule with weeks in any click order, each line and each hotel heading lists its weeks once each, ascending; within each timetable the lines that list weeks come in the order of their first week, and the timetables come in the order of their earliest week.",
		authority: `${DECISION}: S4; schedule.ts:324 ("1st, 3rd and 5th") and :336 ("第1・第3・第5週", "1st, 3rd and 5th weeks"). Decision by melkir (GitHub melkir), 2026-12-06: the week order applies within each timetable, and timetables are ordered by their earliest week.`,
		limits: "A line worded \"other weeks\" lists no weeks; its place among the lines is the full-row law's, and it counts toward its timetable's earliest week by its night's first shown week.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["weeks out of order", "duplicate weeks", "listed out of week order", "two hotel nights", "every week shares hours"],
		measured: others(["weeks out of order", "duplicate weeks", "listed out of week order", "two hotel nights", "every week shares hours"]),
		constructed: [
			{ name: "clicked 5, 1, 3 and 4, 2", enters: ["weeks out of order", "listed out of week order"], build: C.clickOrder },
			{ name: "repeats", enters: ["duplicate weeks"], build: C.duplicates },
			{ name: "hotel weeks clicked 3, 1, 5, 2", enters: ["two hotel nights", "weeks out of order"], build: C.hotelShadowed },
			{ name: "every week sharing hours with the 3rd", enters: ["every week shares hours"], build: C.everyWeekShares },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace, expected) =>
		withRows(trace, "S4 weeks in order", (rows) =>
			first(
				changedRows(expected).flatMap((f) => {
					const row = rowAt(rows, f.id);
					const ascending = (weeks: number[]) => weeks.every((w, i) => i === 0 || w > weeks[i - 1]!);
					const verdicts: Verdict[] = [];
					const earliest: number[] = [];
					for (const table of tablesOf(row)) {
						const lists = table.lines.map(parseLine);
						for (const l of lists)
							for (const lang of ["ja", "en"] as const)
								if (l.weeks[lang] !== "other" && !ascending(l.weeks[lang] as number[])) verdicts.push(violation("rows", `${f.id}: line weeks ${l.weeks[lang]} are not once each, ascending`, "S4 weeks in order"));
						const firsts = lists.flatMap((l) => (l.weeks.en === "other" ? [] : [l.weeks.en[0] ?? 0]));
						if (!ascending(firsts)) verdicts.push(violation("rows", `${f.id}: lines ${table.lines.map((l) => l.en).join(" | ")} are not in the order of their first week`, "S4 weeks in order"));
						// A line "other weeks" names no week, but its night is shown: its first shown week counts toward the
						// timetable's earliest week.
						const other = lists.some((l) => l.weeks.en === "other") ? f.shown.find((s) => everyWeek(plan.regular[s.index]!))?.weeks[0] : undefined;
						const weeks = other === undefined ? firsts : [...firsts, other];
						if (weeks.length) earliest.push(Math.min(...weeks));
					}
					if (row.timetables && !ascending(earliest)) verdicts.push(violation("rows", `${f.id}: timetables are not in the order of their earliest week (${earliest})`, "S4 weeks in order"));
					if (f.venue !== "studio") {
						const heading = [...row.day.ja.matchAll(/第(\d)/g)].map((m) => Number(m[1]));
						if (!ascending(heading)) verdicts.push(violation("rows", `${f.id}: heading ${row.day.ja} lists weeks out of order`, "S4 weeks in order"));
					}
					return verdicts;
				}),
			),
		),
	calibrations: [{ name: "lines in click order", law: "S4 weeks in order", history: { constructed: "clicked 5, 1, 3 and 4, 2" }, corrupt: onRow("wednesday", (r) => ({ ...r, lines: [...(r.lines ?? [])].reverse() })) }],
});

// ---------------------------------------------------------------------------------------------------------------
// S5 hotel heading.

oracleProperty({
	id: "schedule-rows/hotel-heading",
	law: {
		statement: "For every weekly schedule with a hotel night the calendar shows, the hotel row's heading names that weekday and exactly the weeks of the month on which the calendar shows that hotel: \"Every Saturday\" for all five, otherwise \"1st Saturday of the month\" and the like.",
		authority: `${DECISION}: S5; schedule.ts:356 ("A night away from the studio is headed by the Fridays it falls on"); the calendar is createSchedule([], [], regular). Decision by melkir (GitHub melkir), 2026-12-06: a hotel row follows its night's weekday ("1st Saturday of the month"), and S5 extends to every weekday.`,
		limits: "One place's hotel nights share one weekday; a hotel never shown keeps the code's wording (S9).",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["hotel shadowed", "two hotel nights", "hotel on another weekday"],
		measured: others(["hotel shadowed", "two hotel nights", "hotel on another weekday"]),
		constructed: [
			{ name: "hotel shadowed and doubled", enters: ["hotel shadowed", "two hotel nights"], build: C.hotelShadowed },
			{ name: "W Osaka on the 1st Saturday", enters: ["hotel on another weekday"], build: C.hotelSaturday },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) =>
		withRows(trace, "S5 hotel heading", (rows) =>
			first(
				changedRows(expected)
					.filter((f) => f.venue !== "studio" && f.shown.length)
					.map((f) => differs("rows", "S5 hotel heading", rowAt(rows, f.id).day, headingText(f.weekday, f.shown.flatMap((s) => s.weeks).sort((a, b) => a - b)), `${f.id}: the heading does not name the days the calendar shows it`)),
			),
		),
	calibrations: [
		{ name: "union of ticked weeks", law: "S5 hotel heading", history: { constructed: "hotel shadowed and doubled" }, corrupt: onRow("w-osaka", (r) => ({ ...r, day: headingText(5, [1, 2, 3, 5]) })) },
		{ name: "Friday for a Saturday night", law: "S5 hotel heading", history: { constructed: "W Osaka on the 1st Saturday" }, corrupt: onRow("w-osaka", (r) => ({ ...r, day: headingText(5, [1]) })) },
	],
});

// ---------------------------------------------------------------------------------------------------------------
// S6 line weeks.

oracleProperty({
	id: "schedule-rows/line-weeks",
	law: {
		statement: "For every weekly schedule, each week a line names is a week on which the calendar shows, on that row's weekday and place, a night whose classes are the line's names.",
		authority: `${DECISION}: S6; schedule.ts:354 (lines "so they follow the schedule too") against the calendar's rule at :264 ("A night on one week of the month wins over one that runs every week").`,
		limits: "A line worded \"other weeks\" names no week here; D4 judges it.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["overlapping weeks", "hotel shadowed"],
		measured: others(["overlapping weeks", "hotel shadowed"]),
		constructed: [
			{ name: "weeks [1, 3] and [3, 5]", enters: ["overlapping weeks"], build: C.overlap },
			{ name: "studio Friday over a hotel week", enters: ["hotel shadowed"], build: C.hotelShadowed },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace, expected) =>
		withRows(trace, "S6 line weeks", (rows) =>
			first(
				changedRows(expected).flatMap((f) =>
					allLines(rowAt(rows, f.id)).flatMap((line) => {
						const read = parseLine(line);
						if (!read.ok) return [violation("rows", `${f.id}: line ${line.en} names no weeks`, "S6 line weeks")];
						return (["ja", "en"] as const).flatMap((lang) => {
							const weeks = read.weeks[lang];
							if (weeks === "other") return [];
							return weeks.map((w) => {
								const index = f.weekNight[w]!;
								const night = f.nights.includes(index) ? plan.regular[index] : undefined;
								const names = night ? classNames(night)[lang] : undefined;
								return names && names.join("\n") === read.names[lang].join("\n") ? pass : violation("rows", `${f.id}: ${line[lang]} names week ${w}, where the calendar shows ${names?.join(" + ") ?? "no night of this row"}`, "S6 line weeks");
							});
						});
					}),
				),
			),
		),
	calibrations: [{ name: "ticked weeks, not shown ones", law: "S6 line weeks", history: { constructed: "weeks [1, 3] and [3, 5]" }, corrupt: onRow("thursday", (r) => ({ ...r, lines: [lineText(named(LABELS[SALSA]!), [1, 3]), lineText(named(LABELS[BACHATA]!), [3, 5])] })) }],
});

// ---------------------------------------------------------------------------------------------------------------
// S7 code wording.

oracleProperty({
	id: "schedule-rows/code-wording",
	law: {
		statement: "For every weekly schedule, a row whose weekday and place have no night in it, or that stands for no weekday and place, is returned exactly as the code writes it; with no weekly schedule, every row is.",
		authority: `${DECISION}: S7; schedule.ts:357 ("A row the weekly schedule has no night for keeps what the code says"), schedule.test.ts:281.`,
		limits: "A row whose nights the calendar never shows is not settled (see the full-row law).",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["row with no night"],
		measured: others(["row with no night"]),
		constructed: [
			{ name: "only Tuesday", enters: ["row with no night"], build: C.onlyTuesday },
			{ name: "no weekly schedule", enters: ["row with no night"], build: C.empty },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) =>
		withRows(trace, "S7 code wording", (rows) =>
			first(expected.rows.filter((f) => !f.nights.length).map((f) => differs("rows", "S7 code wording", rowAt(rows, f.id), JSON.parse(JSON.stringify(f.row)), `${f.id} changed with no night of its own`))),
		),
	calibrations: [{ name: "hours on an empty row", law: "S7 code wording", history: { constructed: "only Tuesday" }, corrupt: onRow("thursday", (r) => ({ ...r, hours: [{ start: "19:00", label: { ja: "", en: "" } }] })) }],
});

// ---------------------------------------------------------------------------------------------------------------
// S8 calendar times shown.

oracleProperty({
	id: "schedule-rows/calendar-times",
	law: {
		statement: "For every weekly schedule, every class time the calendar shows on a row's weekday and place (any week 1-5) is an hour of that row, with its start and end, its label among the hour's names.",
		authority: `${DECISION}: S8; schedule.ts:353-355 (the rows' "hours, styles and prices taken from the weekly schedule, so a class time is changed in one place").`,
		limits: "Weeks 1-5 of the month; the calendar's events and calendar changes are left out (createSchedule([], [], regular)).",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["alternating, different hours", "every week beside some weeks"],
		measured: others(["alternating, different hours", "every week beside some weeks"]),
		constructed: [
			{ name: "different hours", enters: ["alternating, different hours"], build: C.differentEnds },
			{ name: "every week at other hours", enters: ["every week beside some weeks", "alternating, different hours"], build: C.everyWeekOtherHours },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace, expected) =>
		withRows(trace, "S8 calendar times", (rows) =>
			first(
				changedRows(expected).flatMap((f) => {
					const hours = allHours(rowAt(rows, f.id));
					return f.shown.flatMap((s) =>
						plan.regular[s.index]!.slots.map((slot) =>
							hours.some((h) => h.start === slot.start && h.end === slot.end && namesOf(h.label).en.includes(slot.label.en) && namesOf(h.label).ja.includes(slot.label.ja))
								? pass
								: violation("rows", `${f.id}: the calendar shows ${pair(slot)} ${slot.label.en} on week ${s.weeks[0]}, the row does not`, "S8 calendar times"),
						),
					);
				}),
			),
		),
	calibrations: [{ name: "an hour dropped", law: "S8 calendar times", history: { constructed: "different hours" }, corrupt: onRow("thursday", (r) => ({ ...r, timetables: r.timetables?.slice(0, 1), hours: r.hours?.slice(1) })) }],
});

// ---------------------------------------------------------------------------------------------------------------
// D1 timetables.

oracleProperty({
	id: "schedule-rows/timetables",
	law: {
		statement: "For every weekly schedule, a row's shown nights with exactly the same set of (start, end) pairs share one timetable whose hours name each class at them (\"A or B\"); nights at different hours get one timetable each, with that night's lines above its hours, in the order of their first week.",
		authority: `${DECISION}: D1 (two classes that alternate by week with different hours are shown as one timetable per set of weeks; classes with exactly the same hours keep the merged "A or B" hour).`,
		limits: "Rows holding one instant written two ways are not judged.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["alternating, same hours", "alternating, different hours"],
		measured: others(["alternating, same hours", "alternating, different hours"]),
		constructed: [
			{ name: "same hours", enters: ["alternating, same hours"], build: C.sameHours },
			{ name: "different hours", enters: ["alternating, different hours"], build: C.differentEnds },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) =>
		withRows(trace, "D1 timetables", (rows) => {
			const shape = (row: Row) => ({ split: Boolean(row.timetables), tables: tablesOf(row).map((t) => ({ lines: t.lines, pairs: t.hours.map(pair).sort() })) });
			return first(changedRows(expected).filter((f) => f.row).map((f) => differs("rows", "D1 timetables", shape(rowAt(rows, f.id)), shape(f.row!), `${f.id}: the timetables do not follow the nights' hours`)));
		}),
	calibrations: [
		{
			name: "one merged timetable",
			law: "D1 timetables",
			history: { constructed: "different hours" },
			corrupt: onRow("thursday", (r) => ({ ...r, timetables: undefined, hours: r.timetables?.flatMap((t) => t.hours), lines: r.timetables?.flatMap((t) => t.lines) })),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// D2 list order.

oracleProperty({
	id: "schedule-rows/list-order",
	law: {
		statement: "For every weekly schedule and every reordering of its list that shows the same night on each week, scheduleRows returns the same rows.",
		authority: `${DECISION}: D2 (the output does not depend on the order of the regular list; ties are ordered by weeks, then by title).`,
		limits: "A reordering that changes what the calendar shows (two nights with the same weekday, weeks, titles and slug: the first listed wins) is not judged.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["list reordered", "alternating, same hours"],
		measured: others(["list reordered", "alternating, same hours"]),
		constructed: [{ name: "two halves swapped", enters: ["list reordered", "alternating, same hours"], build: C.reordered }],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) => {
		if (expected.calendarFollowsOrder) return pass;
		const other = rowsOf(trace, "rows reordered");
		return withRows(trace, "D2 list order", (rows) => differs("rows reordered", "D2 list order", other, rows, "the rows change with the order of the list") ?? pass);
	},
	calibrations: [
		{
			name: "styles in list order",
			law: "D2 list order",
			history: { constructed: "two halves swapped" },
			corrupt: (trace) => trace.map((o) => (o.checkpoint === "rows reordered" && Array.isArray(o.value) ? { ...o, value: (o.value as Row[]).map((r) => (r.id === "thursday" ? { ...r, styles: [...r.styles].reverse() } : r)) } : o)),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// D4 other weeks.

oracleProperty({
	id: "schedule-rows/other-weeks",
	law: {
		statement: "For every weekly schedule, an every-week night (no weeks, or all five ticked) that the calendar shows on some but not all weeks, beside another night of the same row, gets one line on a row that shows lines: its classes, then \"(other weeks)\" / \"（その他の週）\". Beside only nights at another place (a hotel), it gets no line. A hotel row with one timetable shows no lines; its heading names its days (S5).",
		authority: `${DECISION}: D4 (an every-week class next to a class on some weeks gets its own line, "Salsa (other weeks)" / "Salsa（その他の週）", worded like the lines from weeksOf, naming no list of weeks). Decision by melkir (GitHub melkir), 2026-12-06: only same-place nights count as beside, so a hotel night does not give the studio's line "(other weeks)".`,
		limits: "Rows holding one instant written two ways are judged here too; the wording does not depend on hour order.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["every week beside some weeks", "every week beside another place"],
		measured: others(["every week beside some weeks", "every week beside another place"]),
		constructed: [
			{ name: "Salsa every week, Bachata on the 2nd", enters: ["every week beside some weeks"], build: C.everyWeekBeside },
			{ name: "every week at other hours", enters: ["every week beside some weeks"], build: C.everyWeekOtherHours },
			{ name: "studio every Saturday, W Osaka on the 1st", enters: ["every week beside another place"], build: C.hotelSaturday },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace, expected) =>
		withRows(trace, "D4 other weeks", (rows) =>
			first(
				changedRows(expected).flatMap((f) => {
					const lines = allLines(rowAt(rows, f.id));
					return f.shown
						.filter((s) => everyWeek(plan.regular[s.index]!) && s.weeks.length < 5)
						// A hotel row with one timetable has no lines: its heading names its days (S5).
						.filter(() => f.venue === "studio" || Boolean(rowAt(rows, f.id).timetables))
						.map((s) => {
							const want = lineText(classNames(plan.regular[s.index]!), "other");
							const count = lines.filter((l) => l.en === want.en && l.ja === want.ja).length;
							// Beside another night of this row: one such line. Beside only nights elsewhere: no line at all.
							const beside = f.shown.length > 1;
							const ok = beside ? count === 1 : lines.length === 0;
							return ok ? pass : violation("rows", `${f.id}: ${beside ? `${count} lines "${want.en}"` : "a line beside only a night at another place"} in ${lines.map((l) => l.en).join(" | ") || "no lines"}`, "D4 other weeks");
						});
				}),
			),
		),
	calibrations: [
		{ name: "no line for the every-week class", law: "D4 other weeks", history: { constructed: "Salsa every week, Bachata on the 2nd" }, corrupt: onRow("thursday", (r) => ({ ...r, lines: r.lines?.filter((l) => !l.en.includes("other")) })) },
		{ name: "a hotel gives the studio its line", law: "D4 other weeks", history: { constructed: "studio every Saturday, W Osaka on the 1st" }, corrupt: onRow("saturday", (r) => ({ ...r, lines: [lineText(named(LABELS[SALSA]!), "other")] })) },
	],
});

// ---------------------------------------------------------------------------------------------------------------
// S9 never shown.

oracleProperty({
	id: "schedule-rows/never-shown",
	law: {
		statement: "For every weekly schedule, a night the calendar never shows (on any week of its weekday) is left off the card: the rows are the rows of the same list without such nights.",
		authority: `Decision by melkir (GitHub melkir), 2026-12-06: a night the calendar never shows is left off the card. The calendar is createSchedule([], [], regular).`,
		limits: "A row none of whose nights shows keeps the code's wording, as a row with no night does (S7).",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["night never shown"],
		measured: others(["night never shown"]),
		constructed: [
			{ name: "Bachata night behind Salsa night", enters: ["night never shown"], build: C.tieByTitle },
			{ name: "hotels", enters: ["night never shown"], build: C.hotelShadowed },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace) => withRows(trace, "S9 never shown", (rows) => differs("rows", "S9 never shown", rows, rowsOf(trace, "rows shown only"), "a night the calendar never shows changes the card") ?? pass),
	calibrations: [
		{ name: "the hidden night's style", law: "S9 never shown", history: { constructed: "Bachata night behind Salsa night" }, corrupt: onRow("thursday", (r) => ({ ...r, styles: [...r.styles, "zouk"] })) },
	],
});

// ---------------------------------------------------------------------------------------------------------------
// D2 the order between two nights, in the calendar and so on the card.

oracleProperty({
	id: "schedule-rows/tie-order",
	law: {
		statement:
			"For every weekly schedule, on each weekday and week of the month the calendar shows, of the nights that run then, one ticked on that week before one on every week, and between two of a kind the first by weeks (once each, ascending, week by week, a shorter list first when it starts the other), then by title (Japanese, then English), then by the slug of its dashboard entry; whatever the order of the list.",
		authority: `${DECISION}: D2, two nights ticked on the same week are decided by a fixed order, weeks first, then title, in the calendar too; schedule.ts:264 ("A night on one week of the month wins over one that runs every week") stays. Decision by melkir (GitHub melkir), 2026-12-06: a final tie-break by slug, so the output never depends on list order.`,
		limits: "Two nights with the same weekday, weeks, titles and slug (both without one; dashboard slugs are unique) still fall to the list's order.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["tie by weeks", "tie by title", "tie by slug"],
		measured: others(["tie by weeks", "tie by title", "tie by slug"]),
		constructed: [
			{ name: "weeks [3, 5] listed before [1, 3]", enters: ["tie by weeks"], build: C.tieByWeeks },
			{ name: "same weeks, two titles", enters: ["tie by title"], build: C.tieByTitle },
			{ name: "same Japanese title", enters: ["tie by title"], build: C.tieByEnglish },
			{ name: "same weeks and title, night-1 listed first", enters: ["tie by slug"], build: C.tieBySlug },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (plan, trace) => {
		const got = trace.find((o) => o.checkpoint === "calendar")?.value;
		const owed = [0, 1, 2, 3, 4, 5, 6].map((d) => [-1, ...WEEKS.map((w) => owedOn(plan.regular, d, w))]);
		const same = (a: number, b: number) => a === b || (a >= 0 && b >= 0 && !comesFirst(plan.regular[a]!, plan.regular[b]!) && !comesFirst(plan.regular[b]!, plan.regular[a]!));
		if (!Array.isArray(got)) return violation("calendar", `the calendar threw: ${JSON.stringify(got)}`, "D2 tie order");
		for (let d = 0; d < 7; d++)
			for (const w of WEEKS) {
				const shown = (got[d] as number[])[w]!;
				const name = (i: number) => (plan.regular[i] ? `${plan.regular[i].title.en} (${plan.regular[i].slug ?? "no slug"})` : "nothing");
				if (!same(shown, owed[d]![w]!)) return violation("calendar", `weekday ${d}, week ${w}: the calendar shows ${name(shown)}, the order owes ${name(owed[d]![w]!)}`, "D2 tie order");
			}
		return pass;
	},
	calibrations: [
		{
			name: "the first listed wins",
			law: "D2 tie order",
			history: { constructed: "weeks [3, 5] listed before [1, 3]" },
			corrupt: (trace) => trace.map((o) => (o.checkpoint === "calendar" && Array.isArray(o.value) ? { ...o, value: (o.value as number[][]).map((weeks, d) => (d === 4 ? weeks.map((i, w) => (w === 3 ? 0 : i)) : weeks)) } : o)),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// The whole row.

oracleProperty({
	id: "schedule-rows/whole-row",
	law: {
		statement:
			"For every weekly schedule, each row is the code's row with, from its shown nights in the order of their first week: a hotel's heading (S5); its hours, or one timetable per set of hours (D1, S2, S3); its lines (S4, S6, D4; none on a hotel row with one timetable); the union of their styles; their price group's tiers when they share one; and the edit link of the first with a slug, each timetable the edit link of its own first night with a slug, and each line the edit link of the night it names, when that night has a slug (D5). A night never shown adds nothing (S9). A row with no night, or none shown, is the code's (S7, S9).",
		authority: `${DECISION}: S2-S9, D1, D2, D4, D5; schedule.ts:352-357 and :395 ("a click on its hours opens the first of them"); prices.ts:79-86.`,
		limits: "Rows holding one instant written two ways, or a hotel row whose nights fall on several weekdays, are not judged here. Hours at the same minutes may come in either order.",
	},
	owns: ["src/data/schedule.ts#scheduleRows", "src/data/schedule.ts#weeksOf", "src/data/schedule.ts#monthlyDay"],
	histories: {
		arbitrary: narrow,
		runs: RUNS,
		fixedSeeds: SEEDS,
		states: ["alternating, same hours", "alternating, different hours", "every week beside some weeks", "all five ticked", "hotel shadowed", "past midnight, early form", "night never shown", "hotel on another weekday", "every week beside another place"],
		measured: others(["alternating, same hours", "alternating, different hours", "every week beside some weeks", "all five ticked", "hotel shadowed", "past midnight, early form", "night never shown", "hotel on another weekday", "every week beside another place"]),
		constructed: [
			{ name: "same hours", enters: ["alternating, same hours"], build: C.sameHours },
			{ name: "different hours", enters: ["alternating, different hours"], build: C.differentEnds },
			{ name: "every week beside", enters: ["every week beside some weeks"], build: C.everyWeekBeside },
			{ name: "all five ticked", enters: ["all five ticked"], build: C.allFive },
			{ name: "hotels", enters: ["hotel shadowed"], build: C.hotelShadowed },
			{ name: "party to 01:00", enters: ["past midnight, early form"], build: C.early },
			{ name: "a night never shown", enters: ["night never shown"], build: C.tieByTitle },
			{ name: "W Osaka on a Saturday", enters: ["hotel on another weekday", "every week beside another place"], build: C.hotelSaturday },
		],
	},
	resolve,
	model,
	reached: (plan, _trace, expected) => statesOf(plan, expected),
	driver,
	check: (_plan, trace, expected) =>
		withRows(trace, "whole row", (rows) => first(expected.rows.filter((f) => f.row).map((f) => differs("rows", "whole row", canonical(rowAt(rows, f.id)), canonical(f.row!), `${f.id} differs from the row its nights owe`)))),
	calibrations: [
		{ name: "styles of a hidden night", law: "whole row", history: { constructed: "same hours" }, corrupt: onRow("thursday", (r) => ({ ...r, styles: [...r.styles, "zouk"] })) },
		{ name: "the second night's edit link", law: "whole row", history: { constructed: "different hours" }, corrupt: onRow("thursday", (r) => ({ ...r, edit: "regular_nights:night-1" })) },
		{
			name: "the second line opens the first night",
			law: "whole row",
			history: { constructed: "same hours" },
			corrupt: onRow("thursday", (r) => ({ ...r, lines: r.lines?.map((l, i, all) => (i === 1 ? { ...l, entry: all[0]?.entry } : l)) })),
		},
		{
			name: "the second timetable opens the first night",
			law: "whole row",
			history: { constructed: "different hours" },
			corrupt: onRow("thursday", (r) => ({ ...r, timetables: r.timetables?.map((t, i) => (i === 1 ? { ...t, edit: r.timetables?.[0]?.edit } : t)) })),
		},
	],
});
