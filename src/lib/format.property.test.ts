/**
 * Properties of the date and path helpers (format.ts, and osakaDay in event-records.ts).
 *
 * Bugs these guard against: a day read in the server's time zone instead of Osaka's, "tonight" shown from
 * yesterday's stored page, and a link that leaves the language the visitor is reading.
 */
import fc from "fast-check";
import { describe, test } from "vitest";
import { osakaDay } from "@/lib/event-records";
import { addDays, dayOfMonth, formatDay, href, keepUntilMidnight, parseDay, todayInOsaka } from "@/lib/format";

const DAY = 86_400_000;
/** A calendar day between 1990 and 2090, written without the helpers under test. */
const isoDay = fc.integer({ min: 7300, max: 43_800 }).map((n) => new Date(n * DAY).toISOString().slice(0, 10));
const instant = fc.integer({ min: 631_152_000_000, max: 3_786_912_000_000 }).map((ms) => new Date(ms));
const shift = fc.integer({ min: -2000, max: 2000 });
/** A site path as the pages name them. */
const path = fc.oneof(
	fc.constant("/"),
	fc.array(fc.stringMatching(/^[a-z0-9-]{1,12}$/), { minLength: 1, maxLength: 3 }).map((parts) => `/${parts.join("/")}`),
);

describe("days", () => {
	test("adding days and taking them away again comes back to the same day", () => {
		fc.assert(fc.property(isoDay, shift, (day, n) => addDays(addDays(day, n), -n) === day));
	});

	test("adding days moves the calendar by exactly that many days", () => {
		fc.assert(fc.property(isoDay, shift, (day, n) => parseDay(addDays(day, n)).getTime() - parseDay(day).getTime() === n * DAY));
	});

	test("a day is read as a calendar day: its number is the one written in it", () => {
		fc.assert(fc.property(isoDay, (day) => dayOfMonth(day) === Number(day.slice(8, 10))));
	});

	test("the Japanese date names the month and day written in it", () => {
		fc.assert(
			fc.property(isoDay, (day) => formatDay(day, "ja") === `${Number(day.slice(5, 7))}月${Number(day.slice(8, 10))}日`),
		);
	});

	test("today in Osaka and an event's day in Osaka agree for every instant", () => {
		fc.assert(fc.property(instant, (now) => todayInOsaka(now) === osakaDay(now)));
	});

	test("today in Osaka is the UTC day nine hours later", () => {
		fc.assert(fc.property(instant, (now) => todayInOsaka(now) === new Date(now.getTime() + 9 * 3_600_000).toISOString().slice(0, 10)));
	});
});

describe("keepUntilMidnight", () => {
	test("a stored page runs out at Osaka's midnight: still today a second before, tomorrow once it has run out", () => {
		fc.assert(
			fc.property(instant, (now) => {
				const { maxAge, swr } = keepUntilMidnight(now);
				const at = (seconds: number) => todayInOsaka(new Date(now.getTime() + seconds * 1000));
				return (
					swr === 0 &&
					maxAge >= 1 &&
					maxAge <= 86_400 &&
					at(maxAge - 1) === todayInOsaka(now) &&
					at(maxAge) === addDays(todayInOsaka(now), 1)
				);
			}),
		);
	});
});

describe("href", () => {
	test("the English page is the Japanese page under /en", () => {
		fc.assert(fc.property(path, (p) => href(p, "en") === (p === "/" ? "/en" : `/en${href(p, "ja")}`)));
	});

	test("the Japanese page keeps its path as it is", () => {
		fc.assert(fc.property(path, (p) => href(p, "ja") === p));
	});

	test("every link starts with a slash and never has two in a row", () => {
		fc.assert(
			fc.property(path, fc.constantFrom("ja" as const, "en" as const), (p, lang) => {
				const link = href(p, lang);
				return link.startsWith("/") && !link.includes("//") && (link === "/" || !link.endsWith("/"));
			}),
		);
	});
});
