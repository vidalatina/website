/**
 * Properties of the calendar (createSchedule in schedule.ts) over random events, calendar changes and weekly
 * schedules from the dashboard.
 *
 * Rules it keeps: an event wins, then a calendar change, then the weekly schedule; a changed day opens its
 * calendar change in edit mode; a night on one week of the month wins over one that runs every week; the
 * weekly schedule the dashboard starts with draws the same calendar as the pattern in code.
 */
import fc from "fast-check";
import { describe, expect, test } from "vitest";
import { type CalendarChange, changeKinds, createSchedule, type RegularNight, startingRegularNights } from "@/data/schedule";
import type { Night, VLEvent } from "@/data/types";

const DAY = 86_400_000;
const dayFrom = (start: string, span: number) =>
	fc.nat({ max: span }).map((n) => new Date(Date.parse(`${start}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10));
/** Late 2026 to early 2027, where the starting events are, and 2027 to 2030, where there are none. */
const anyDay = fc.oneof(dayFrom("2026-10-01", 180), dayFrom("2027-01-01", 1400));
const plainDay = dayFrom("2027-01-01", 1400);
const slug = fc.stringMatching(/^[a-z]{1,6}$/);
const l10n = fc.record({ ja: fc.string({ minLength: 1, maxLength: 5 }), en: fc.string({ minLength: 1, maxLength: 5 }) });
const venue = fc.constantFrom("studio" as const, "w-osaka" as const, "moxy-honmachi" as const);

const event = fc.record({ slug, date: anyDay, title: l10n, venue }).map(
	({ slug, date, title, venue }): VLEvent => ({
		slug,
		date,
		title,
		venue,
		styles: ["social"],
		kind: "party",
		summary: title,
		body: title,
		slots: [{ start: "20:00", end: "23:00", label: title, kind: "party" }],
		prices: [],
		booking: "walk-in",
	}),
);
const change = fc.record(
	{ date: anyDay, kind: fc.constantFrom(...changeKinds), note: l10n, volume: fc.integer({ min: 1, max: 30 }), slug },
	{ requiredKeys: ["date", "kind"] },
) as fc.Arbitrary<CalendarChange>;
const regularNight = fc
	.record({
		weekday: fc.integer({ min: 0, max: 6 }),
		weeks: fc.uniqueArray(fc.integer({ min: 1, max: 5 }), { maxLength: 4 }),
		title: l10n,
		venue,
		slug,
		prices: fc.constantFrom("barTime" as const, "twoClasses" as const, "oneClass" as const, "wOsaka" as const, "moxy" as const),
	})
	.map(
		(night): RegularNight => ({
			...night,
			styles: ["social"],
			slots: [{ start: "21:00", end: "23:00", label: night.title, kind: "party" }],
			booking: "walk-in",
		}),
	);

const events = fc.uniqueArray(event, { selector: (e) => e.slug, maxLength: 6 });
const changes = fc.uniqueArray(change, { selector: (c) => c.date, maxLength: 8 });
const regular = fc.uniqueArray(regularNight, { selector: (n) => n.slug, maxLength: 8 });

const weekOfMonth = (date: string) => Math.ceil(Number(date.slice(8, 10)) / 7);
const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

describe("createSchedule", () => {
	test("each night is the night of the day asked for, and a list of nights is those days in order", () => {
		fc.assert(
			fc.property(events, changes, regular, anyDay, fc.nat({ max: 40 }), (e, c, r, from, days) => {
				const { getNight, getNights } = createSchedule(e, c, r);
				const nights = getNights(from, days);
				return nights.length === days && nights.every((night, i) => night.date === getNights(from, i + 1)[i]?.date && night.date === getNight(night.date).date);
			}),
		);
	});

	test("a month has every one of its days, from the 1st", () => {
		fc.assert(
			fc.property(events, fc.integer({ min: 2026, max: 2030 }), fc.integer({ min: 1, max: 12 }), (e, year, month) => {
				const nights = createSchedule(e).getMonth(year, month);
				const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
				return nights.length === length && nights.every((night, i) => night.date === `${year}-${String(month).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
			}),
		);
	});

	test("an event wins over a calendar change and the weekly schedule, and the first event of a day is the one shown", () => {
		fc.assert(
			fc.property(events, changes, regular, (e, c, r) => {
				const { getNight } = createSchedule(e, c, r);
				return e.every((ev) => getNight(ev.date).eventSlug === e.find((other) => other.date === ev.date)?.slug);
			}),
		);
	});

	test("a calendar change wins over the weekly schedule, and a changed day opens its change in edit mode", () => {
		fc.assert(
			fc.property(changes, regular, (c, r) => {
				const { getNight } = createSchedule([], c, r);
				return c.every((ch) => {
					const night = getNight(ch.date);
					if (night.eventSlug) return false;
					if (ch.kind === "closed" && night.status !== "closed") return false;
					if (ch.kind === "private" && night.status !== "private") return false;
					return ch.slug ? night.edit === `calendar_changes:${ch.slug}` : !night.edit?.startsWith("calendar_changes:");
				});
			}),
		);
	});

	test("a closed or private night has no times and no prices", () => {
		fc.assert(
			fc.property(events, changes, regular, anyDay, (e, c, r, day) => {
				const night = createSchedule(e, c, r).getNight(day);
				return night.status === "open" || (night.slots.length === 0 && night.prices.length === 0);
			}),
		);
	});

	test("every night has a title in both languages", () => {
		fc.assert(
			fc.property(events, changes, regular, anyDay, (e, c, r, day) => {
				const { title } = createSchedule(e, c, r).getNight(day);
				return !!title.ja && !!title.en;
			}),
		);
	});
});

describe("the weekly schedule from the dashboard", () => {
	test("a day follows the night that runs on it, one on its week of the month first, and is closed without one", () => {
		// Between two of a kind, whatever the order of the list: the first by weeks (ascending, week by week), then by title,
		// then by slug.
		const key = (n: RegularNight) => [n.weeks.length ? 0 : 1, ...[...n.weeks].sort((a, b) => a - b), 0, n.title.ja, n.title.en, n.slug ?? ""];
		const before = (a: RegularNight, b: RegularNight) => {
			const [x, y] = [key(a), key(b)];
			const i = x.findIndex((v, k) => v !== y[k]);
			return i < 0 ? 0 : (x[i] ?? "") < (y[i] ?? "") ? -1 : 1;
		};
		fc.assert(
			fc.property(regular.filter((r) => r.length > 0), plainDay, (r, day) => {
				const night = createSchedule([], [], r).getNight(day);
				const runs = r.filter((n) => n.weekday === weekdayOf(day) && (n.weeks.length === 0 || n.weeks.includes(weekOfMonth(day))));
				if (!runs.length) return night.status === "closed";
				const expected = [...runs].sort(before)[0];
				return night.status === "open" && night.edit === `regular_nights:${expected?.slug}`;
			}),
		);
	});

	test("the list the dashboard starts with draws the same calendar as the pattern in code", () => {
		const fromCode = createSchedule([]);
		const fromList = createSchedule([], [], startingRegularNights());
		const shown = ({ status, title, venue, styles, slots, prices, booking, note }: Night) =>
			JSON.stringify({ status, title, venue, styles, slots, prices, booking, note });
		fc.assert(fc.property(anyDay, (day) => {
			expect(shown(fromList.getNight(day)), day).toBe(shown(fromCode.getNight(day)));
		}));
	});
});
