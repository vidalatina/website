/**
 * This oracle owns when an event starts and ends for search engines, checked on the `startDate` and `endDate`
 * of the node `eventData(event, lang, origin)` returns. It owns `src/lib/structured-data.ts#eventDates`, with
 * the time reading it calls.
 *
 * ```ts
 * eventData({ date: "2026-12-11", slots: [r("20:00", "23:00")] }) // → startDate "2026-12-11T20:00:00+09:00", endDate "2026-12-11T23:00:00+09:00"
 * eventData({ date: "2026-12-31", slots: [r("20:00", "20:00"), r("25:00")] }) // → endDate "2027-01-01": no hour, never before 01:00
 * eventData({ date: "2026-12-11", slots: [r("25:00", "27:00")] }) // → startDate and endDate "2026-12-11", no hour
 * ```
 *
 * The end an editor writes need not be the event's end. On December 31, rows `20:00–21:00` and `25:00` (a last
 * dance with no end) say the night goes on past one in the morning; taking the latest end written gives an
 * event that ends at nine, four hours before its last row starts.
 *
 * Two parts decide the dates. The night's day: an event's rows are read as the weekly nights' are, so a row
 * whose start is not a time is left out and an end that is not a time is no end, and a time 24:00 or later, or
 * earlier than the first row's start, is the next day, while one at that start is the same day. The cover: the
 * latest end covers the night when it is not before the latest start.
 *
 * Decision by melkir (GitHub melkir), 2026-12-06, after the comment of `eventData` ("an event with no time, or
 * whose first time is 24:00 or later, is given no time of day, only its date") and the rule the weekly nights
 * follow: for every event whose first row starts before 24:00, `startDate` is its date at that start, and
 * otherwise its date alone (start). Decision by melkir (GitHub melkir), 2026-12-06: for every event whose first
 * row starts before 24:00, `endDate` is its latest end when that is not before its latest start, and otherwise
 * the day of its latest start with no hour; an event without such a first row ends on its date, no hour (end).
 * An end before a row's start tells searchers the night is over while it still runs.
 *
 * The model reads the generated date and rows, never production: it keeps the readable rows, places each time
 * on the night's day, and writes the dates with its own calendar. Dates run across month, year and leap-day
 * ends; rows are zero to five, times 00:00–29:59 drawn often at the edges, one time in seven not a time, ends
 * optional. Constructed histories enter each edge: an end at the first start with a later row, an end before a
 * later row the same day, start-only rows out of order, an end at the latest start, an end that covers every
 * start, a first row at 24:00 or later, and no readable row. The driver calls `eventData` on a studio party
 * with those rows and records both dates, or what it throws.
 *
 * Limits: an event whose first row starts at 24:00 or later is dated by its day alone, so its rows' next-day
 * times are not judged; text that is not a time comes from a fixed list, not every string.
 */
import { differs, type Observation, oracleProperty, pass, type Verdict } from "@tanstack/oracles";
import fc from "fast-check";
import type { Slot, VLEvent } from "@/data/types";
import { eventData } from "@/lib/structured-data";

/* The histories: an event's date and time rows, as editors can save them */

interface Row {
	start: string;
	end: string | undefined;
}
interface Plan {
	date: string;
	rows: Row[];
}

const DAY = 24 * 60;
const two = (n: number) => String(n).padStart(2, "0");
/** Minutes after the start of the day, as the dashboard writes them: 1500 is "25:00". */
const written = (minutes: number) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
/** A readable time in minutes, or undefined for text that is not one: two-digit hours 00–29 and minutes. */
const timeOf = (time: unknown) => {
	const match = typeof time === "string" ? /^([0-2]\d):([0-5]\d)$/.exec(time) : null;
	return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
};
const minutesOf = (time: unknown) => {
	const minutes = timeOf(time);
	if (minutes === undefined) throw new Error(`${String(time)} is not a time the dashboard saves`);
	return minutes;
};

const marks = [0, 59, 60, 1080, 1140, 1200, 1260, 1380, 1410, 1439, 1440, 1500, 1620, 1799];
const readableTime = fc.oneof(fc.integer({ min: 0, max: 30 * 60 - 1 }), fc.constantFrom(...marks)).map(written, minutesOf);
const unreadable = ["9:00", "", "30:00", "ab:cd", "24:60", "20:00 ", "２０:００"];
const time = fc.oneof({ arbitrary: readableTime, weight: 6 }, { arbitrary: fc.constantFrom(...unreadable), weight: 1 });
const row = fc.record({ start: time, end: fc.option(time, { nil: undefined }) });
// Month, year and leap-day ends, and an ordinary Friday.
const dates = ["2026-12-11", "2026-12-31", "2027-01-31", "2027-02-28", "2028-02-28", "2028-02-29", "2027-04-30"];
const plan: fc.Arbitrary<Plan> = fc.record({ date: fc.constantFrom(...dates), rows: fc.array(row, { maxLength: 5 }) });

/* The model: the night's day and the cover */

/** The calendar day `days` after an ISO date. */
const dayAfter = (date: string, days: number) => {
	const [y, m, d] = date.split("-").map(Number) as [number, number, number];
	const next = new Date(Date.UTC(y, m - 1, d + days));
	return `${next.getUTCFullYear()}-${two(next.getUTCMonth() + 1)}-${two(next.getUTCDate())}`;
};
/** A moment of the night, as minutes after the start of its date, written in Osaka time. */
const momentOf = (date: string, minutes: number) => `${dayAfter(date, Math.floor(minutes / DAY))}T${written(minutes % DAY)}:00+09:00`;

interface Expected {
	startDate: string;
	endDate: string;
	/** The night's times, kept for reach: undefined when the event has no time of day. */
	night?: { first: number; starts: number[]; ends: number[] };
}

function model(p: Plan): Expected {
	// The night's day: readable rows only; before the first start (and under 24:00) is the next day.
	const rows = p.rows.flatMap((r) => {
		const start = timeOf(r.start);
		return start === undefined ? [] : [{ start, end: timeOf(r.end) }];
	});
	const first = rows[0]?.start;
	if (first === undefined || first >= DAY) return { startDate: p.date, endDate: p.date };
	const place = (minutes: number) => (minutes < first && minutes < DAY ? minutes + DAY : minutes);
	const starts = rows.map((r) => place(r.start));
	const ends = rows.flatMap((r) => (r.end === undefined ? [] : [place(r.end)]));
	// The cover: the latest end when it is not before the latest start; otherwise the latest start's day.
	const latestStart = Math.max(...starts);
	const latestEnd = ends.length ? Math.max(...ends) : undefined;
	const endDate = latestEnd !== undefined && latestEnd >= latestStart ? momentOf(p.date, latestEnd) : dayAfter(p.date, Math.floor(latestStart / DAY));
	return { startDate: momentOf(p.date, first), endDate, night: { first, starts, ends } };
}

/* Reach: the edges, as predicates over the plan and the model's night */

const reach = {
	"end at the first start, a later row": (_: Plan, e: Expected) => !!e.night && e.night.ends.includes(e.night.first) && Math.max(...e.night.starts) > e.night.first,
	"latest end before the latest start": (_: Plan, e: Expected) => !!e.night && e.night.ends.length > 0 && Math.max(...e.night.ends) < Math.max(...e.night.starts),
	"no end": (_: Plan, e: Expected) => !!e.night && e.night.ends.length === 0,
	"latest start not last": (_: Plan, e: Expected) => !!e.night && e.night.starts.length > 1 && Math.max(...e.night.starts) !== e.night.starts.at(-1),
	"end at the latest start": (_: Plan, e: Expected) => !!e.night && e.night.ends.length > 0 && Math.max(...e.night.ends) === Math.max(...e.night.starts),
	"end covers every start": (_: Plan, e: Expected) => !!e.night && e.night.ends.length > 0 && Math.max(...e.night.ends) > Math.max(...e.night.starts),
	"row after midnight": (_: Plan, e: Expected) => !!e.night && [...e.night.starts, ...e.night.ends].some((t) => t >= DAY),
	"first row at 24:00 or later": (p: Plan) => (timeOf(p.rows.find((r) => timeOf(r.start) !== undefined)?.start) ?? 0) >= DAY,
	"no readable row": (p: Plan) => !p.rows.some((r) => timeOf(r.start) !== undefined),
	"unreadable row": (p: Plan) => p.rows.some((r) => timeOf(r.start) === undefined || (r.end !== undefined && timeOf(r.end) === undefined)),
	"year end": (p: Plan, e: Expected) => p.date === "2026-12-31" && !!e.night && e.endDate.startsWith("2027"),
};
type State = keyof typeof reach;

const r = (start: string, end?: string): Row => ({ start, end });
const on = (date: string, ...rows: Row[]) => (): Plan => ({ date, rows });
const constructed: { name: string; enters: State[]; build: () => Plan }[] = [
	{ name: "Dec 31 20:00–20:00 then 25:00", enters: ["end at the first start, a later row", "latest end before the latest start", "row after midnight", "year end"], build: on("2026-12-31", r("20:00", "20:00"), r("25:00")) },
	{ name: "20:00–21:00 then 25:00", enters: ["latest end before the latest start", "row after midnight"], build: on("2026-12-11", r("20:00", "21:00"), r("25:00")) },
	{ name: "20:00–23:00 then 23:30", enters: ["latest end before the latest start"], build: on("2027-02-28", r("20:00", "23:00"), r("23:30")) },
	{ name: "start-only rows 20:00, 25:00, 22:00", enters: ["no end", "latest start not last", "row after midnight"], build: on("2028-02-28", r("20:00"), r("25:00"), r("22:00")) },
	{ name: "20:00–23:00 then 23:00", enters: ["end at the latest start"], build: on("2026-12-11", r("20:00", "23:00"), r("23:00")) },
	{ name: "20:00–03:00 then 22:00", enters: ["end covers every start", "row after midnight"], build: on("2026-12-31", r("20:00", "03:00"), r("22:00")) },
	{ name: "a party from 25:00", enters: ["first row at 24:00 or later"], build: on("2026-12-11", r("25:00", "27:00")) },
	{ name: "no time", enters: ["no readable row"], build: on("2026-12-11", r("9:00", "23:00")) },
	{ name: "an unreadable row first", enters: ["unreadable row"], build: on("2027-01-31", r("ab:cd", "23:00"), r("20:00", "20:00 ")) },
];

/* The driver: a studio party with the plan's rows */

const label = { ja: "パーティー", en: "Party" };
const eventOf = (p: Plan): VLEvent => ({
	slug: "night",
	title: { ja: "夜", en: "Night" },
	date: p.date,
	venue: "studio",
	styles: [],
	kind: "party",
	summary: { ja: "夜です。", en: "A night." },
	body: { ja: "", en: "" },
	slots: p.rows.map((row): Slot => ({ start: row.start, ...(row.end === undefined ? {} : { end: row.end }), label, kind: "party" })),
	prices: [],
	booking: "walk-in",
});

function driver(p: Plan, observe: (checkpoint: string, value: unknown) => void) {
	try {
		const node = eventData(eventOf(p), "en", "https://example.com");
		observe("dates", { startDate: node.startDate, endDate: node.endDate });
	} catch (error) {
		observe("dates", { error: String(error) });
	}
}

/* The checks: each law compares its field with the model */

const datesOf = (trace: ReadonlyArray<Observation>) => trace.find((o) => o.checkpoint === "dates")?.value as { startDate?: unknown; endDate?: unknown; error?: string } | undefined;
const replaceDates = (trace: ReadonlyArray<Observation>, change: (dates: Record<string, unknown>) => Record<string, unknown>) =>
	trace.map((o) => (o.checkpoint === "dates" ? { ...o, value: change(o.value as Record<string, unknown>) } : o));

const laws = {
	start: {
		statement:
			"For every event, startDate is its date at its first readable row's start when that start is before 24:00, and its date alone otherwise (no readable row, or a first start at 24:00 or later).",
		field: "startDate" as const,
		states: ["first row at 24:00 or later", "no readable row", "unreadable row", "row after midnight"] as State[],
		calibration: { name: "a timed night given its date alone", history: "20:00–21:00 then 25:00", corrupt: (trace: ReadonlyArray<Observation>) => replaceDates(trace, (d) => ({ ...d, startDate: "2026-12-11" })) },
	},
	end: {
		statement:
			"For every event whose first readable row starts before 24:00, endDate is its latest end when that end is not before its latest start, and otherwise the day of its latest start with no hour, where a time before the first start (and under 24:00) is the next day and one at it the same day; an event without such a row ends on its date, no hour.",
		field: "endDate" as const,
		states: [
			"end at the first start, a later row",
			"latest end before the latest start",
			"no end",
			"latest start not last",
			"end at the latest start",
			"end covers every start",
			"row after midnight",
			"first row at 24:00 or later",
			"no readable row",
			"unreadable row",
			"year end",
		] as State[],
		calibration: {
			name: "the night ends at its first start",
			history: "Dec 31 20:00–20:00 then 25:00",
			corrupt: (trace: ReadonlyArray<Observation>) => replaceDates(trace, (d) => ({ ...d, endDate: "2026-12-31T20:00:00+09:00" })),
		},
	},
};
const authority =
	"Decision by melkir (GitHub melkir), 2026-12-06: eventData's comment (no time, or a first time 24:00 or later, gives the date alone), events read times as the weekly nights do (structured-data.ts timesOf), and an event's end is never before any row's start (CodeRabbit review of PR #85).";
const limits = "An event whose first row starts at 24:00 or later is dated by its day alone, its next-day times not judged. Text that is not a time comes from a fixed list, not every string.";

for (const [key, law] of Object.entries(laws)) {
	oracleProperty({
		id: `event-dates.${key}`,
		law: { statement: law.statement, authority, limits },
		owns: ["src/lib/structured-data.ts#eventDates"],
		histories: {
			arbitrary: plan,
			states: law.states,
			measured: (Object.keys(reach) as State[]).filter((state) => !law.states.includes(state)),
			runs: 200,
			fixedSeeds: [1],
			constructed: constructed.filter((c) => c.enters.some((state) => law.states.includes(state))).map((c) => ({ name: c.name, enters: c.enters.filter((s) => law.states.includes(s)), build: (): Plan => c.build() })),
		},
		model,
		reached: (p, _, e) => (Object.keys(reach) as State[]).filter((state) => reach[state](p, e)),
		driver,
		check: (_, trace, e): Verdict => {
			const seen = datesOf(trace);
			return differs("dates", key, seen?.error ?? seen?.[law.field], e[law.field], `${law.field} is not the one the event's rows give`) ?? pass;
		},
		calibrations: [{ name: law.calibration.name, law: key, history: { constructed: law.calibration.history }, corrupt: law.calibration.corrupt }],
	});
}
