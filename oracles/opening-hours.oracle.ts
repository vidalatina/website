/**
 * This oracle owns the studio's opening hours and price range that search engines read, checked on the lines
 * `openingHours(regular)` returns and the text `priceRange(regular)` returns. It owns
 * `src/lib/structured-data.ts#openingHours` and `#priceRange`, with what they call.
 *
 * ```ts
 * openingHours([saturday("20:00–23:00", "01:00–03:00")]) // → [{ dayOfWeek: ["Saturday"], opens: "20:00", closes: "03:00" }]
 * openingHours([tuesday("19:00–23:00"), wednesday("19:00–23:00")]) // → one line, dayOfWeek ["Tuesday", "Wednesday"]
 * openingHours([thursday("19:00"), hotelFriday("19:00–23:00")]) // → []: no end at the studio, no hours
 * openingHours(the same nights on other weeks, or with other nights away) // → the same lines
 * priceRange([studio("barTime"), studio("twoClasses")]) // → "¥1500-¥3500"; undefined when no studio night has prices
 * ```
 *
 * A timetable writes a night that goes past midnight either way: "25:00", or "01:00" after "20:00". Taking
 * the weekday's smallest written time as its opening reads `[20:00–23:00, 01:00–03:00]` as opening at one in
 * the morning and closing at eleven; the night opens at 20:00 and closes at 03:00.
 *
 * Three parts decide a weekday's line. The night's day: a time 24:00 or later, or earlier than its night's
 * first row's start, is the next day, and a time at that start is the same day, so each row is placed in
 * minutes after the start of the night's day; the late night, whose first start is itself 24:00 or later, is
 * the next weekday's night, a day back (Saturday `25:00–27:00` is Sunday 01:00–03:00, beside Sunday's own
 * nights). The span: the weekday opens at the earliest such start of its studio nights and closes at the
 * latest such end, written as a clock time. The line: weekdays with the same span share one.
 *
 * Decision by melkir (GitHub melkir), 2026-12-05, from the comments of `openingHours` and `priceRange` and
 * the tests in `structured-data.test.ts`: for every weekly schedule, each weekday with a studio night that has
 * a start and an end appears in exactly one line and no other weekday appears (weekday lines); two weekdays
 * share a line exactly when their opens and closes are equal (shared lines); a weekday opens and closes at
 * its span, by the night's day above (hours span); which weeks of the month a night runs on changes nothing
 * (weeks of the month), and nor do nights away from the studio, added, changed or removed (nights away); no
 * schedule of 00:00–29:59 times with known price groups throws (no throw); and the price range is
 * `¥min-¥max` over the tiers of the studio nights' price groups, undefined when they have none (price range);
 * decision by melkir (GitHub melkir), 2026-12-06: every studio night's group counts, with hours or not.
 * Decision by melkir (GitHub melkir), 2026-12-06: a night whose first start is 24:00 or later belongs to the
 * next weekday, neither dropped nor kept on its own; an end equal to its night's first start is the same day,
 * so `[20:00–20:00, 21:00–23:00]` closes at 23:00, not after 24 hours. Decision by melkir (GitHub melkir),
 * 2026-12-06: a night is read from its rows whose start is a time, the way `toSlots` drops an unreadable row
 * and keeps the rest; its first row is its first readable one, and an end that is not a time is no end. A wrong line shows a weekday's hours to
 * searchers as the wrong hours, or a closed day as open.
 *
 * The model reads the generated nights, never production: it keeps the readable rows, places each on its night's day, takes the
 * weekday's span, and for each weekday predicts closed, or open with the allowed hours. The price
 * model reads the amounts the history installs in `tiers`. The histories draw times over the whole 00:00–29:59
 * range with a bias to the edges (00:00, 23:59, 24:00, 29:59, the usual evening hours), and one time in seven not a time at all, up to eight nights,
 * and nights away added at any place; a constructed history enters each edge: an early-written row after
 * midnight, a row past 24:00, an end before and at the first start, ends at 23:59, 24:00 and 29:59, a full
 * day, an early-morning first start, a late night alone and beside the next weekday's own night, shared hours, a start-only night that opens the
 * weekday, two nights whose readings differ, prices, a free tier, a priced night without hours. The driver
 * installs the amounts, calls both functions on the schedule, on it with each night's other weeks, and on it
 * with the nights away replaced, records every return or throw, and restores `tiers`. The checks compare
 * every field of every line and the price text.
 *
 * Limits, each held open as an allowed set or a free choice rather than decided: a full day 00:00–24:00
 * closes "00:00" or "23:59"; when two studio nights share a weekday, an end is read against its night's
 * first start or the weekday's opening; line order and the order of days in a line are free. Text that is not a time comes from a fixed
 * list ("9:00", "", "30:00", "ab:cd", "24:60", "7:5", a trailing space, full-width digits), not every string;
 * weekdays outside 0–6 and price groups other than the five are not generated: editors cannot save them.
 */
import { differs, type Observation, oracleProperty, pass, type Verdict } from "@tanstack/oracles";
import fc from "fast-check";
import { tiers } from "@/data/prices";
import type { PriceGroup, RegularNight } from "@/data/schedule";
import type { VenueId } from "@/data/types";
import { openingHours, priceRange } from "@/lib/structured-data";

/* The histories: a weekly schedule as editors can save it */

/** A time row: two-digit "HH:MM", hours 00 to 29, as the dashboard saves it, or now and then text that is not a time; the end may be missing. */
interface Row {
	start: string;
	end: string | undefined;
}
/** A regular night, with the weeks it could run on instead (weeks of the month). */
interface Night {
	weekday: number;
	weeks: number[];
	weeksAlt: number[];
	venue: VenueId;
	rows: Row[];
	prices: PriceGroup | undefined;
}
/** A schedule, the nights away that replace its own in the variant (nights away), and each tier's amount. */
interface Schedule {
	nights: Night[];
	elsewhere: { at: number; night: Night }[];
	amounts: Record<PriceGroup, number[]>;
}

const DAY = 24 * 60;
const two = (n: number) => String(n).padStart(2, "0");
/** Minutes after the start of the day, as the dashboard writes them: 1500 is "25:00". */
const written = (minutes: number) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
/** A readable time in minutes, or undefined for text that is not one. */
const timeOf = (time: unknown) => {
	const match = typeof time === "string" ? /^([0-2]\d):([0-5]\d)$/.exec(time) : null;
	return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
};
const minutesOf = (time: unknown) => {
	const minutes = timeOf(time);
	if (minutes === undefined) throw new Error(`${String(time)} is not a time the dashboard saves`);
	return minutes;
};

// The edges every law turns on, drawn often: midnight, the minute before and after it, the end of the range,
// early-morning and usual evening times.
const marks = [0, 59, 60, 180, 359, 360, 1080, 1140, 1200, 1380, 1439, 1440, 1500, 1620, 1799];
const readableTime = fc.oneof(fc.integer({ min: 0, max: 30 * 60 - 1 }), fc.constantFrom(...marks)).map(written, minutesOf);
// Text that is not a time: one-digit hours, empty, past 29:59, letters, a minute past 59, spaces, full-width digits.
const unreadable = ["9:00", "", "30:00", "ab:cd", "24:60", "7:5", "20:00 ", "２０:００"];
const time = fc.oneof({ arbitrary: readableTime, weight: 6 }, { arbitrary: fc.constantFrom(...unreadable), weight: 1 });
const row = fc.record({ start: time, end: fc.option(time, { nil: undefined }) });
const weeks = fc.subarray([1, 2, 3, 4, 5]);
const groups = ["barTime", "twoClasses", "oneClass", "wOsaka", "moxy"] as const satisfies readonly PriceGroup[];
/** The rows of each price group: editors change amounts, never the number of rows. */
const tierRows: Record<PriceGroup, number> = { barTime: 1, twoClasses: 3, oneClass: 2, wOsaka: 2, moxy: 1 };
const awayVenues = ["w-osaka", "moxy-honmachi"] as const satisfies readonly VenueId[];
const nightAt = (venue: fc.Arbitrary<VenueId>) =>
	fc.record({
		weekday: fc.integer({ min: 0, max: 6 }),
		weeks,
		weeksAlt: weeks,
		venue,
		rows: fc.array(row, { maxLength: 4 }),
		prices: fc.option(fc.constantFrom(...groups), { nil: undefined }),
	});
const amount = fc.oneof(fc.constantFrom(0, 1500, 2000, 2500, 3000, 3500, 4000), fc.integer({ min: 0, max: 20000 }));
const amountsOf = (group: PriceGroup) => fc.array(amount, { minLength: tierRows[group], maxLength: tierRows[group] });
const schedule: fc.Arbitrary<Schedule> = fc.record({
	nights: fc.array(nightAt(fc.constantFrom<VenueId>("studio", "studio", "studio", ...awayVenues)), { maxLength: 8 }),
	elsewhere: fc.array(fc.record({ at: fc.nat(8), night: nightAt(fc.constantFrom<VenueId>(...awayVenues)) }), { maxLength: 3 }),
	amounts: fc.record({
		barTime: amountsOf("barTime"),
		twoClasses: amountsOf("twoClasses"),
		oneClass: amountsOf("oneClass"),
		wOsaka: amountsOf("wOsaka"),
		moxy: amountsOf("moxy"),
	}),
});

/* The model: what the laws predict from the nights alone */

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** A weekday's prediction. Hours are "opens/closes"; any of them is allowed. */
type Day = { kind: "closed" } | { kind: "open"; hours: string[] };
interface Expected {
	days: Day[];
	/** The price range every studio night's group gives. */
	price: string | undefined;
}

const atStudio = (s: Schedule) => s.nights.filter((night) => night.venue === "studio" && night.rows.length > 0);
const firstOf = (night: Night) => minutesOf(night.rows[0]?.start);
/** The late night: its first start is 24:00 or later, so it is the next weekday's night ("25:00" on Saturday is Sunday 1 am). */
const lateOf = (night: Night) => firstOf(night) >= DAY;
const weekdayOf = (night: Night) => (lateOf(night) ? (night.weekday + 1) % 7 : night.weekday);
/** The night's day (hours span): 24:00 or later is written as the next day already; earlier than `from` is the next day; at `from` is the same day. */
const placed = (from: number, minutes: number) => (minutes < DAY && minutes < from ? minutes + DAY : minutes);
/** A time of the night in minutes after the start of its weekday: placed on the night's day, then a day back for the late night. */
const onWeekday = (night: Night, from: number, minutes: number) => placed(from, minutes) - (lateOf(night) ? DAY : 0);
const clock = (minutes: number) => `${two(Math.floor(minutes / 60) % 24)}:${two(minutes % 60)}`;
/** The latest end of a weekday's nights, each end read against `from(night)`, a time on the night's own day. */
const closesBy = (nights: Night[], from: (night: Night) => number) =>
	Math.max(...nights.flatMap((night) => night.rows.flatMap((r) => (r.end === undefined ? [] : [onWeekday(night, from(night), minutesOf(r.end))]))));
/** The two readings of an end when studio nights share a weekday: its night's first start, or the weekday's opening (on the night's own day). */
const readings = (nights: Night[], opens: number) =>
	nights.length > 1 ? [closesBy(nights, firstOf), closesBy(nights, (night) => opens + (lateOf(night) ? DAY : 0))] : [closesBy(nights, firstOf)];

/** A weekday's span (weekday lines, hours span), from the studio nights that are its own (late nights of the day before included). */
function dayOf(nights: Night[]): Day {
	if (!nights.some((night) => night.rows.some((r) => r.end !== undefined))) return { kind: "closed" };
	const opens = Math.min(...nights.flatMap((night) => night.rows.map((r) => onWeekday(night, firstOf(night), minutesOf(r.start)))));
	// A full day: closes "00:00" (24:00 on the clock) or "23:59", as Google asks.
	const hours = readings(nights, opens).flatMap((end) => (opens === 0 && end === DAY ? ["00:00/00:00", "00:00/23:59"] : [`${clock(opens)}/${clock(end)}`]));
	return { kind: "open", hours: [...new Set(hours)] };
}

/**
 * The schedule as the dashboard reads it (readable rows): a row whose start is not a time is left out, as
 * `toSlots` leaves it out, and an end that is not a time is no end. The first row is the first readable one.
 */
const readable = (s: Schedule): Schedule => ({
	...s,
	nights: s.nights.map((night) => ({
		...night,
		rows: night.rows.flatMap((r) => (timeOf(r.start) === undefined ? [] : [{ start: r.start, end: timeOf(r.end) === undefined ? undefined : r.end }])),
	})),
});

function model(raw: Schedule): Expected {
	const s = readable(raw);
	const studio = atStudio(s);
	const days = dayNames.map((_, weekday) => dayOf(studio.filter((night) => weekdayOf(night) === weekday)));
	// Price range: every studio night's group, whether or not its weekday has hours.
	return { days, price: priceOf(s, s.nights.filter((night) => night.venue === "studio")) };
}

/** "¥min-¥max" over the tiers of the nights' price groups, undefined when they have none. */
function priceOf(s: Schedule, nights: Night[]) {
	const amounts = nights.flatMap((night) => (night.prices ? s.amounts[night.prices] : []));
	return amounts.length ? `¥${Math.min(...amounts)}-¥${Math.max(...amounts)}` : undefined;
}

/* Reach: the edges, as predicates over the schedule */

const studioRows = (s: Schedule) =>
	atStudio(s)
		.filter((night) => firstOf(night) < DAY)
		.flatMap((night) => night.rows.map((r, index) => ({ night, index, first: firstOf(night), start: minutesOf(r.start), end: r.end === undefined ? undefined : minutesOf(r.end) })));
const sameWeekday = (s: Schedule) => dayNames.map((_, weekday) => atStudio(s).filter((night) => weekdayOf(night) === weekday));
const reach: Record<string, (s: Schedule, e: Expected, raw: Schedule) => boolean> = {
	"unreadable first start": (_, __, raw) =>
		raw.nights.some((night) => night.venue === "studio" && timeOf(night.rows[0]?.start) === undefined && night.rows.some((r) => timeOf(r.start) !== undefined && timeOf(r.end) !== undefined)),
	"unreadable end": (_, __, raw) => raw.nights.some((night) => night.venue === "studio" && night.rows.some((r) => timeOf(r.start) !== undefined && r.end !== undefined && timeOf(r.end) === undefined)),
	"row after midnight written early": (s) => studioRows(s).some((r) => r.index > 0 && r.start < r.first),
	"row written past 24:00": (s) => studioRows(s).some((r) => r.index > 0 && r.start >= DAY),
	"end before the first start": (s) => studioRows(s).some((r) => r.end !== undefined && r.end < r.first),
	"end at the first start": (s) => studioRows(s).some((r) => r.end === r.first),
	"end 24:00 or later": (s) => studioRows(s).some((r) => r.end !== undefined && r.end >= DAY),
	"end at 29:59": (s) => studioRows(s).some((r) => r.end === 30 * 60 - 1),
	"end at 23:59": (s) => studioRows(s).some((r) => r.end === DAY - 1),
	"full day": (s) => studioRows(s).some((r) => r.first === 0 && r.end === DAY),
	"early-morning first start": (s) => studioRows(s).some((r) => r.first < 6 * 60 && r.end !== undefined),
	"first start 24:00 or later": (s) => atStudio(s).some((night) => lateOf(night) && night.rows.some((r) => r.end !== undefined)),
	"late night meets the next weekday's own night": (s) =>
		sameWeekday(s).some((nights) => nights.some(lateOf) && nights.some((night) => !lateOf(night)) && nights.some((night) => night.rows.some((r) => r.end !== undefined))),
	"two weekdays share hours": (_, e) => {
		const single = e.days.flatMap((day) => (day.kind === "open" && day.hours.length === 1 ? day.hours : []));
		return new Set(single).size < single.length;
	},
	"start-only night opens the weekday": (s) =>
		sameWeekday(s).some((nights) => {
			const firsts = nights.map(firstOf);
			return (
				firsts.every((first) => first < DAY) &&
				nights.some((night, i) => night.rows.every((r) => r.end === undefined) && firsts.every((first, j) => j === i || first > firsts[i]!)) &&
				nights.some((night) => night.rows.some((r) => r.end !== undefined))
			);
		}),
	"weekday with starts and no end": (s, e) => sameWeekday(s).some((nights, weekday) => nights.length > 0 && e.days[weekday]?.kind === "closed"),
	"night away from the studio": (s) => s.nights.some((night) => night.venue !== "studio" && night.rows.some((r) => r.end !== undefined)),
	"readings of an end differ": (s, e) =>
		sameWeekday(s).some((nights, weekday) => {
			if (nights.length < 2 || e.days[weekday]?.kind !== "open") return false;
			const opens = Math.min(...nights.map((night) => onWeekday(night, firstOf(night), firstOf(night))));
			const [own, shared] = readings(nights, opens);
			return own !== shared;
		}),
	"empty schedule": (s) => s.nights.length === 0,
	"night with no rows": (s) => s.nights.some((night) => night.venue === "studio" && night.rows.length === 0),
	"priced studio night with hours": (s) => atStudio(s).some((night) => night.prices !== undefined && night.rows.some((r) => r.end !== undefined)),
	"no priced studio night": (s) => !s.nights.some((night) => night.venue === "studio" && night.prices !== undefined),
	"free tier": (s) => s.nights.some((night) => night.venue === "studio" && night.prices !== undefined && s.amounts[night.prices].includes(0)),
	"priced night without hours": (s, e) => {
		const withHours = s.nights.filter((night) => night.venue === "studio" && night.rows.length > 0 && e.days[weekdayOf(night)]?.kind !== "closed");
		return priceOf(s, withHours) !== e.price;
	},
	"other weeks": (s) => atStudio(s).some((night) => night.weeks.join() !== night.weeksAlt.join()),
	"nights away added": (s) => s.elsewhere.length > 0,
};
type State = keyof typeof reach;

/* Constructed histories: each edge, built into a generated schedule */

const r = (start: string, end?: string): Row => ({ start, end });
const night = (weekday: number, rows: Row[], extra: Partial<Night> = {}): Night => ({
	weekday,
	weeks: [],
	weeksAlt: [],
	venue: "studio",
	rows,
	prices: undefined,
	...extra,
});
/** The generated schedule with these nights in place of its nights on their weekdays and the day before (a late night spills over). */
const withNights = (base: Schedule, ...nights: Night[]): Schedule => {
	const taken = new Set(nights.flatMap((n) => [n.weekday, (n.weekday + 6) % 7]));
	const kept = base.nights.filter((n) => !taken.has(n.weekday) && !taken.has((n.weekday + 1) % 7));
	return { ...base, nights: [...kept.slice(0, 8 - nights.length), ...nights] };
};
const unpriced = (base: Schedule): Schedule => ({ ...base, nights: base.nights.map((n) => (n.venue === "studio" ? { ...n, prices: undefined } : n)) });
const constructed: { name: string; enters: State[]; build: (base: Schedule) => Schedule }[] = [
	{ name: "Saturday 20:00–23:00 then 01:00–03:00", enters: ["row after midnight written early"], build: (b) => withNights(b, night(6, [r("20:00", "23:00"), r("01:00", "03:00")])) },
	{ name: "Saturday 20:00–23:00 then 25:00–27:00", enters: ["row written past 24:00"], build: (b) => withNights(b, night(6, [r("20:00", "23:00"), r("25:00", "27:00")])) },
	{ name: "Monday 20:00–05:00", enters: ["end before the first start"], build: (b) => withNights(b, night(1, [r("20:00", "05:00")])) },
	{ name: "Monday 20:00–20:00 then 21:00–23:00", enters: ["end at the first start"], build: (b) => withNights(b, night(1, [r("20:00", "20:00"), r("21:00", "23:00")])) },
	{ name: "Friday 19:00–24:00", enters: ["end 24:00 or later"], build: (b) => withNights(b, night(5, [r("19:00", "24:00")])) },
	{ name: "Monday 20:00–29:59", enters: ["end at 29:59"], build: (b) => withNights(b, night(1, [r("20:00", "29:59")])) },
	{ name: "Tuesday 19:00–23:59", enters: ["end at 23:59"], build: (b) => withNights(b, night(2, [r("19:00", "23:59")])) },
	{ name: "Sunday 00:00–24:00", enters: ["full day"], build: (b) => withNights(b, night(0, [r("00:00", "24:00")])) },
	{ name: "Wednesday 02:00–05:00", enters: ["early-morning first start"], build: (b) => withNights(b, night(3, [r("02:00", "05:00")])) },
	{ name: "Saturday 25:00–27:00", enters: ["first start 24:00 or later"], build: (b) => withNights(b, night(6, [r("25:00", "27:00")])) },
	{
		name: "Saturday 25:00–27:00 and Sunday 20:00–23:00",
		enters: ["late night meets the next weekday's own night"],
		build: (b) => withNights(b, night(6, [r("25:00", "27:00")]), night(0, [r("20:00", "23:00")])),
	},
	{
		name: "Monday and Saturday 19:00–23:00",
		enters: ["two weekdays share hours"],
		build: (b) => withNights(b, night(1, [r("19:00", "23:00")]), night(6, [r("19:00", "23:00")])),
	},
	{
		name: "Thursday 18:00 and 19:00–23:00",
		enters: ["start-only night opens the weekday"],
		build: (b) => withNights(b, night(4, [r("18:00")]), night(4, [r("19:00", "23:00")])),
	},
	{ name: "Tuesday 19:00 without an end", enters: ["weekday with starts and no end"], build: (b) => withNights(b, night(2, [r("19:00")])) },
	{ name: "Friday at W Osaka", enters: ["night away from the studio"], build: (b) => withNights(b, night(5, [r("19:00", "23:00")], { venue: "w-osaka" })) },
	{
		name: "Sunday 18:00–23:00 and 20:00–19:30",
		enters: ["readings of an end differ"],
		build: (b) => withNights(b, night(0, [r("18:00", "23:00")]), night(0, [r("20:00", "19:30")])),
	},
	{ name: "no nights", enters: ["empty schedule"], build: (b) => ({ ...b, nights: [] }) },
	{ name: "Wednesday without rows", enters: ["night with no rows"], build: (b) => withNights(b, night(3, [])) },
	{
		name: "Tuesday priced two classes",
		enters: ["priced studio night with hours"],
		build: (b) => withNights(b, night(2, [r("19:00", "23:00")], { prices: "twoClasses" })),
	},
	{ name: "no studio prices", enters: ["no priced studio night"], build: unpriced },
	{
		name: "Tuesday bar time at ¥0",
		enters: ["free tier"],
		build: (b) => ({ ...withNights(b, night(2, [r("19:00", "23:00")], { prices: "barTime" })), amounts: { ...b.amounts, barTime: [0] } }),
	},
	{
		name: "Wednesday priced without an end",
		enters: ["priced night without hours"],
		build: (b) => ({
			...withNights(unpriced(b), night(2, [r("19:00", "23:00")], { prices: "barTime" }), night(3, [r("19:00")], { prices: "twoClasses" })),
			amounts: { ...b.amounts, barTime: [1500], twoClasses: [3500, 3000, 2000] },
		}),
	},
	{
		name: "Friday on weeks 1 and 3, else week 2",
		enters: ["other weeks"],
		build: (b) => withNights(b, night(5, [r("19:00", "23:00")], { weeks: [1, 3], weeksAlt: [2] })),
	},
	{
		name: "Tuesday 9:00–23:00 then 19:00–23:00",
		enters: ["unreadable first start"],
		build: (b) => withNights(b, night(2, [r("9:00", "23:00"), r("19:00", "23:00")])),
	},
	{
		name: "Tuesday 19:00–ab:cd then 20:00–22:00",
		enters: ["unreadable end"],
		build: (b) => withNights(b, night(2, [r("19:00", "ab:cd"), r("20:00", "22:00")])),
	},
	{
		name: "a Thursday at Moxy added",
		enters: ["nights away added"],
		build: (b) => ({ ...b, elsewhere: [{ at: 0, night: night(4, [r("20:00", "23:00")], { venue: "moxy-honmachi" }) }] }),
	},
];

/* The driver: the real functions, on the schedule and its two variants */

const label = { ja: "パーティー", en: "Party" };
const regular = (nights: Night[]): RegularNight[] =>
	nights.map((n) => ({
		weekday: n.weekday,
		weeks: n.weeks,
		title: label,
		venue: n.venue,
		styles: [],
		slots: n.rows.map((row) => ({ start: row.start, ...(row.end === undefined ? {} : { end: row.end }), label, kind: "party" as const })),
		booking: "walk-in" as const,
		...(n.prices ? { prices: n.prices } : {}),
	}));
/** The same schedule with each night on its other weeks (weeks of the month). */
const onOtherWeeks = (s: Schedule) => s.nights.map((n) => ({ ...n, weeks: n.weeksAlt }));
/** The same studio nights with the nights away replaced by others, each put in at its place (nights away). */
const withOtherAway = (s: Schedule) =>
	s.elsewhere.reduce((list, { at, night: away }) => list.toSpliced(at % (list.length + 1), 0, away), s.nights.filter((n) => n.venue === "studio"));
const attempt = (call: () => unknown) => {
	try {
		return { value: call() };
	} catch (error) {
		return { error: String(error) };
	}
};
const runs = { "": (s: Schedule) => s.nights, " on other weeks": onOtherWeeks, " with other nights away": withOtherAway };

function driver(s: Schedule, observe: (checkpoint: string, value: unknown) => void) {
	const saved = groups.map((group) => tiers[group].map((tier) => tier.amount));
	try {
		for (const group of groups) {
			const rows: { amount: number }[] = tiers[group];
			if (rows.length !== s.amounts[group].length) throw new Error(`prices.ts has ${rows.length} ${group} rows; the oracle draws ${s.amounts[group].length}`);
			rows.forEach((tier, i) => {
				tier.amount = s.amounts[group][i]!;
			});
		}
		for (const [suffix, nightsOf] of Object.entries(runs)) {
			const list = regular(nightsOf(s));
			observe(`hours${suffix}`, attempt(() => openingHours(list)));
			observe(`price${suffix}`, attempt(() => priceRange(list)));
		}
	} finally {
		groups.forEach((group, g) => {
			const rows: { amount: number }[] = tiers[group];
			rows.forEach((tier, i) => {
				tier.amount = saved[g]![i]!;
			});
		});
	}
}

/* The checks */

type Attempt = { value?: unknown; error?: string };
interface Line {
	"@type"?: unknown;
	dayOfWeek?: unknown;
	opens?: unknown;
	closes?: unknown;
}
const seen = (trace: ReadonlyArray<Observation>, checkpoint: string) => trace.find((o) => o.checkpoint === checkpoint)?.value as Attempt | undefined;
/** The lines openingHours returned; anything that is not a list of objects is a list of empty lines, which no law allows. */
const linesOf = (trace: ReadonlyArray<Observation>): Line[] => {
	const lines = seen(trace, "hours")?.value;
	return (Array.isArray(lines) ? lines : [lines]).map((line) => (line !== null && typeof line === "object" ? (line as Line) : {}));
};
const daysOf = (line: Line): unknown[] => (Array.isArray(line.dayOfWeek) ? line.dayOfWeek : []);
const threw = (trace: ReadonlyArray<Observation>, checkpoint: string, law: string) => {
	const run = seen(trace, checkpoint);
	return run?.error === undefined && run !== undefined ? undefined : differs(checkpoint, law, run, { value: "a return" }, `${checkpoint} did not return`);
};

const laws = {
	lines: "weekday lines",
	shared: "shared lines",
	span: "hours span",
	weeks: "weeks of the month",
	away: "nights away",
	noThrow: "no throw",
	price: "price range",
} as const;

/** Weekday lines: each open weekday in exactly one line, a closed one in none; each line an OpeningHoursSpecification of weekday names, opens and closes. */
function checkLines(_: Schedule, trace: ReadonlyArray<Observation>, e: Expected): Verdict {
	const lines = linesOf(trace);
	const count = dayNames.map((name) => lines.flatMap(daysOf).filter((day) => day === name).length);
	const owed = e.days.map((day) => (day.kind === "open" ? 1 : 0));
	const shape = (line: Line) => ({
		keys: Object.keys(line).sort(),
		type: line["@type"],
		days: daysOf(line).filter((day) => !dayNames.includes(day as string)),
		empty: daysOf(line).length === 0,
	});
	const owedShape = { keys: ["@type", "closes", "dayOfWeek", "opens"], type: "OpeningHoursSpecification", days: [], empty: false };
	return (
		threw(trace, "hours", laws.lines) ??
		differs("hours", laws.lines, count, owed, "a weekday appears in the wrong number of lines") ??
		differs("hours", laws.lines, lines.map(shape), lines.map(() => owedShape), "a line is not an OpeningHoursSpecification of weekday names") ??
		pass
	);
}

/** Shared lines: no two lines have the same opens and closes (the days of a line share them by construction). */
function checkShared(_: Schedule, trace: ReadonlyArray<Observation>): Verdict {
	const spans = linesOf(trace).map((line) => `${String(line.opens)}/${String(line.closes)}`);
	return threw(trace, "hours", laws.shared) ?? differs("hours", laws.shared, spans, [...new Set(spans)], "two lines have the same hours") ?? pass;
}

/** Hours span: every open weekday that appears has one of its allowed hours. */
function checkSpan(_: Schedule, trace: ReadonlyArray<Observation>, e: Expected): Verdict {
	const shown = linesOf(trace).flatMap((line) => daysOf(line).map((day) => ({ day, hours: `${String(line.opens)}/${String(line.closes)}` })));
	const owed = shown.map(({ day, hours }) => {
		const expected = e.days[dayNames.indexOf(day as string)];
		return { day, hours: expected?.kind !== "open" || expected.hours.includes(hours) ? hours : expected.hours.join(" or ") };
	});
	return threw(trace, "hours", laws.span) ?? differs("hours", laws.span, shown, owed, "a weekday's hours are not its span") ?? pass;
}

/** A relation between runs: the variant's lines and price are the schedule's own. */
const sameAs = (suffix: string, law: string) => (_: Schedule, trace: ReadonlyArray<Observation>) =>
	differs(`hours${suffix}`, law, seen(trace, `hours${suffix}`), seen(trace, "hours")) ??
	differs(`price${suffix}`, law, seen(trace, `price${suffix}`), seen(trace, "price")) ??
	pass;

/** No throw: every call returned. */
function checkNoThrow(_: Schedule, trace: ReadonlyArray<Observation>): Verdict {
	for (const suffix of Object.keys(runs))
		for (const kind of ["hours", "price"]) {
			const verdict = threw(trace, `${kind}${suffix}`, laws.noThrow);
			if (verdict) return verdict;
		}
	return pass;
}

/** Price range: the text is one the allowed readings give. */
function checkPrice(_: Schedule, trace: ReadonlyArray<Observation>, e: Expected): Verdict {
	const run = seen(trace, "price");
	return differs("price", laws.price, run, { value: e.price }, "the price range is not the studio nights' range") ?? pass;
}

/* Calibrations: one wrong answer per law, on the history it corrupts */

const replace = (trace: ReadonlyArray<Observation>, checkpoint: string, change: (value: Attempt) => unknown) =>
	trace.map((o) => (o.checkpoint === checkpoint ? { ...o, value: change(o.value as Attempt) } : o));
const mapLines = (change: (lines: Line[]) => Line[]) => (value: Attempt) => ({ value: change((value.value as Line[]) ?? []) });

/* The properties: one law each, over one grammar, model and driver */

const lawText: Record<keyof typeof laws, string> = {
	lines: "For every weekly schedule, each weekday with a studio night that has at least one start and one end appears in exactly one line, and no other weekday appears; a night whose first start is 24:00 or later is the next weekday's night; a night is read from its rows whose start is a time.",
	shared: "For every weekly schedule, two weekdays share a line if and only if their opens and closes are equal.",
	span: "For every weekly schedule, a weekday opens at its earliest studio start and closes at its latest studio end, where a time that is 24:00 or later, or earlier than its night's first row's start (\"01:00\" after \"20:00\"), is the next day, a time at that start is the same day, and a night whose first start is 24:00 or later counts on the next weekday (Saturday 25:00–27:00 is Sunday 01:00–03:00); a row whose start is not a time is left out, its first row is its first readable one, and an end that is not a time is no end.",
	weeks: "For every weekly schedule, changing which weeks of the month a night runs on changes neither the lines nor the price range.",
	away: "For every weekly schedule, adding, changing or removing nights away from the studio changes neither the lines nor the price range.",
	noThrow: "For every weekly schedule whose times are 00:00–29:59, two-digit, or text that is not a time, and whose price groups are known, openingHours and priceRange return.",
	price: "For every weekly schedule, priceRange is \"¥min-¥max\" over the amounts of the tiers of every studio night's price group, whether or not its weekday has hours, and undefined when there are none.",
};
const authority =
	"Decision by melkir (GitHub melkir), 2026-12-05: the comments of openingHours and priceRange in src/lib/structured-data.ts, spanOf's next-day rule, and src/lib/structured-data.test.ts (opening hours). Decision by melkir (GitHub melkir), 2026-12-06: a night whose first start is 24:00 or later belongs to the next weekday, and an end equal to its night's first start is the same day. Decision by melkir (GitHub melkir), 2026-12-06: a night is read from its rows whose start is a time, as toSlots drops an unreadable row and keeps the rest. Decision by melkir (GitHub melkir), 2026-12-06: the price range counts every studio night's price group, with hours or not (structured-data.test.ts, the price range).";
const sharedLimits =
	"Undecided, held as allowed sets: a full day 00:00–24:00 closes 00:00 or 23:59; with two studio nights on a weekday an end is read against its night's first start or the weekday's opening; line order, day order in a line, and the order of the input list are free. Text that is not a time is drawn from a fixed list (one-digit hours, empty, 30:00, letters, 24:60, 7:5, a trailing space, full-width digits), not from every string. Not generated: weekdays outside 0–6, unknown price groups, added or removed tier rows.";

interface LawSetup {
	check: (s: Schedule, trace: ReadonlyArray<Observation>, e: Expected) => Verdict;
	states: State[];
	calibration: { name: string; history: string; corrupt: (trace: ReadonlyArray<Observation>) => ReadonlyArray<Observation> };
	/** Further wrong answers, beside the first. */
	more?: { name: string; history: string; corrupt: (trace: ReadonlyArray<Observation>) => ReadonlyArray<Observation> }[];
}
const setups: Record<keyof typeof laws, LawSetup> = {
	lines: {
		check: checkLines,
		states: [
			"row after midnight written early",
			"end before the first start",
			"first start 24:00 or later",
			"start-only night opens the weekday",
			"weekday with starts and no end",
			"night away from the studio",
			"empty schedule",
			"night with no rows",
			"late night meets the next weekday's own night",
			"unreadable first start",
		],
		calibration: {
			name: "Saturday left out",
			history: "Saturday 20:00–23:00 then 01:00–03:00",
			corrupt: (trace) => replace(trace, "hours", mapLines((lines) => lines.filter((line) => !daysOf(line).includes("Saturday")))),
		},
	},
	shared: {
		check: checkShared,
		states: ["two weekdays share hours"],
		calibration: {
			name: "Monday and Saturday on two lines",
			history: "Monday and Saturday 19:00–23:00",
			corrupt: (trace) => replace(trace, "hours", mapLines((lines) => lines.flatMap((line) => daysOf(line).map((day) => ({ ...line, dayOfWeek: [day] }))))),
		},
	},
	span: {
		check: checkSpan,
		states: [
			"row after midnight written early",
			"row written past 24:00",
			"end before the first start",
			"end at the first start",
			"end 24:00 or later",
			"end at 29:59",
			"end at 23:59",
			"full day",
			"early-morning first start",
			"start-only night opens the weekday",
			"readings of an end differ",
			"first start 24:00 or later",
			"late night meets the next weekday's own night",
			"unreadable first start",
			"unreadable end",
		],
		calibration: {
			name: "Saturday opens at the smallest written time",
			history: "Saturday 20:00–23:00 then 01:00–03:00",
			corrupt: (trace) =>
				replace(trace, "hours", mapLines((lines) => lines.map((line) => (daysOf(line).includes("Saturday") ? { ...line, opens: "01:00", closes: "23:00" } : line)))),
		},
	},
	weeks: {
		check: sameAs(" on other weeks", laws.weeks),
		states: ["other weeks"],
		calibration: {
			name: "Friday dropped on other weeks",
			history: "Friday on weeks 1 and 3, else week 2",
			corrupt: (trace) => replace(trace, "hours on other weeks", mapLines((lines) => lines.filter((line) => !daysOf(line).includes("Friday")))),
		},
	},
	away: {
		check: sameAs(" with other nights away", laws.away),
		states: ["night away from the studio", "nights away added"],
		calibration: {
			name: "Thursday at Moxy counted",
			history: "a Thursday at Moxy added",
			corrupt: (trace) =>
				replace(trace, "hours with other nights away", mapLines((lines) => [...lines, { "@type": "OpeningHoursSpecification", dayOfWeek: ["Thursday"], opens: "20:00", closes: "23:00" }])),
		},
	},
	noThrow: {
		check: checkNoThrow,
		states: ["row after midnight written early", "row written past 24:00", "end at 29:59", "full day", "first start 24:00 or later", "empty schedule", "unreadable first start", "unreadable end"],
		calibration: {
			name: "openingHours throws on no nights",
			history: "no nights",
			corrupt: (trace) => replace(trace, "hours", () => ({ error: "TypeError: thrown" })),
		},
	},
	price: {
		check: checkPrice,
		states: ["priced studio night with hours", "no priced studio night", "free tier", "priced night without hours"],
		calibration: {
			name: "no range for a priced Tuesday",
			history: "Tuesday priced two classes",
			corrupt: (trace) => replace(trace, "price", () => ({ value: undefined })),
		},
		more: [
			{
				name: "the priced night without an end left out",
				history: "Wednesday priced without an end",
				corrupt: (trace) => replace(trace, "price", () => ({ value: "¥1500-¥1500" })),
			},
		],
	},
};

for (const [key, setup] of Object.entries(setups) as [keyof typeof laws, LawSetup][]) {
	const states = setup.states;
	oracleProperty({
		id: `opening-hours.${key}`,
		law: { statement: lawText[key], authority, limits: sharedLimits },
		owns: ["src/lib/structured-data.ts#openingHours", "src/lib/structured-data.ts#priceRange"],
		histories: {
			arbitrary: schedule,
			states,
			measured: (Object.keys(reach) as State[]).filter((state) => !states.includes(state)),
			runs: 200,
			fixedSeeds: [1],
			constructed: constructed
				.filter((c) => c.enters.every((state) => states.includes(state)))
				.map((c) => ({ name: c.name, enters: c.enters, build: (base: Schedule): Schedule => c.build(base) })),
		},
		model: (s) => model(s),
		reached: (s, _, e) => (Object.keys(reach) as State[]).filter((state) => reach[state](readable(s), e, s)),
		driver,
		check: setup.check,
		calibrations: [setup.calibration, ...(setup.more ?? [])].map((c) => ({ name: c.name, law: laws[key], history: { constructed: c.history }, corrupt: (trace: ReadonlyArray<Observation>) => c.corrupt(trace) })),
	});
}
