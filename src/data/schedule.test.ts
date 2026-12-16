import { describe, expect, test } from "vitest";
import { findEvent, startingEvents } from "@/data/events";
import { groupPrices, tiers } from "@/data/prices";
import { createSchedule, currentRows, monthlyDay, scheduleRows, startingRegularNights, weeklySchedule, weeksOf } from "@/data/schedule";
import type { Night } from "@/data/types";

const { getMonth, getNight, getNights } = createSchedule(startingEvents);
const getEvent = (slug: string) => findEvent(startingEvents, slug);

const lessonStyles = (night: Night) => night.slots.filter((s) => s.kind === "lesson").map((s) => s.style);
const lessonAt = (night: Night, start: string) =>
	night.slots.find((s) => s.kind === "lesson" && s.start === start)?.style;

const allDays = [...getMonth(2026, 11), ...getMonth(2026, 12)];

describe("November and December 2026", () => {
	test("every day has a night", () => {
		expect(getMonth(2026, 11)).toHaveLength(30);
		expect(getMonth(2026, 12)).toHaveLength(31);
		expect(allDays[0]?.date).toBe("2026-11-01");
		expect(allDays.at(-1)?.date).toBe("2026-12-31");
		for (const night of allDays) {
			expect(night.title.ja).not.toBe("");
			expect(night.title.en).not.toBe("");
		}
	});

	test("Sundays and Mondays are closed except the listed exceptions", () => {
		const exceptions = new Set(["2026-11-23", "2026-12-20"]);
		for (const night of allDays) {
			const day = new Date(`${night.date}T00:00:00Z`).getUTCDay();
			if ((day === 0 || day === 1) && !exceptions.has(night.date)) {
				expect(night.status, night.date).toBe("closed");
				expect(night.title).toEqual({ ja: "定休日", en: "Closed" });
				expect(night.slots).toEqual([]);
				expect(night.prices).toEqual([]);
			}
		}
		expect(getNight("2026-11-30").status).toBe("closed");
		expect(getNight("2026-11-23").status).toBe("open");
	});

	test("Wednesday second classes alternate as on the flyer", () => {
		const expected: Record<string, string> = {
			"2026-11-04": "salsa",
			"2026-11-11": "bachata",
			"2026-11-18": "salsa",
			"2026-11-25": "bachata",
			"2026-12-02": "salsa",
			"2026-12-09": "bachata",
			"2026-12-16": "salsa",
			"2026-12-23": "bachata",
			"2026-12-30": "salsa",
		};
		for (const [date, style] of Object.entries(expected)) {
			const night = getNight(date);
			expect(lessonAt(night, "19:00"), date).toBe("zouk");
			expect(lessonAt(night, "20:00"), date).toBe(style);
			expect(night.slots.at(-1)).toMatchObject({ kind: "party", start: "21:00", end: "23:00" });
			expect(night.booking).toBe("walk-in");
		}
	});

	test("Thursday classes", () => {
		const expected: Record<string, string> = {
			"2026-11-05": "salsa",
			"2026-11-12": "bachata",
			"2026-11-19": "salsa",
			"2026-11-26": "bachata",
			"2026-12-03": "salsa",
			"2026-12-10": "bachata",
			"2026-12-17": "salsa",
			"2026-12-24": "bachata",
		};
		for (const [date, style] of Object.entries(expected)) {
			const night = getNight(date);
			expect(lessonStyles(night), date).toEqual([style]);
			expect(night.slots[0]).toMatchObject({ start: "19:30", end: "20:30" });
			expect(night.prices.map((p) => p.amount)).toEqual([3000, 2000]);
		}
	});

	test("Saturday classes and events", () => {
		expect(lessonStyles(getNight("2026-11-07"))).toEqual(["bachata"]);
		expect(lessonStyles(getNight("2026-11-14"))).toEqual(["salsa"]);
		expect(lessonStyles(getNight("2026-11-28"))).toEqual(["salsa"]);
		expect(lessonStyles(getNight("2026-12-05"))).toEqual(["bachata"]);
		expect(lessonStyles(getNight("2026-12-12"))).toEqual(["salsa"]);
		expect(getNight("2026-11-28").slots.at(-1)).toMatchObject({ start: "20:30", end: "24:00" });
		expect(getNight("2026-12-26").eventSlug).toBe("gozalo-latin-flamenco-trio");
		expect(getNight("2026-12-19").eventSlug).toBeUndefined();
		expect(lessonStyles(getNight("2026-12-19"))).toEqual(["bachata"]);
	});

	test("Tuesdays are bar time", () => {
		for (const date of ["2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01", "2026-12-29"]) {
			const night = getNight(date);
			expect(night.status).toBe("open");
			expect(lessonStyles(night)).toEqual([]);
			expect(night.prices.map((p) => p.amount)).toEqual([1500]);
			expect(night.slots[0]).toMatchObject({ start: "19:00", end: "23:00" });
		}
	});

	test("Fridays", () => {
		for (const date of ["2026-11-13", "2026-12-25"]) {
			const night = getNight(date);
			expect(night.venue, date).toBe("studio");
			expect(lessonAt(night, "19:00")).toBe("bachata");
			expect(lessonAt(night, "20:00")).toBe("salsa");
			expect(night.slots.at(-1)).toMatchObject({ start: "21:00", end: "24:00" });
		}
		expect(getNight("2026-11-06")).toMatchObject({ venue: "w-osaka", booking: "recommended" });
		expect(getNight("2026-11-20")).toMatchObject({ venue: "moxy-honmachi" });
		// A hotel night moved to another Friday is a calendar change or an event from the dashboard; the code
		// keeps no dated exceptions, so the first Friday of December 2026 follows the weekly pattern here.
		expect(getNight("2026-12-04")).toMatchObject({ venue: "w-osaka" });
		expect(getNight("2026-11-27").eventSlug).toBe("gabriel-palatchi-solo-piano");
		expect(getNight("2026-12-11")).toMatchObject({ venue: "w-osaka", eventSlug: "w-osaka-latin-night-vol-22" });
		expect(getNight("2026-12-18")).toMatchObject({ venue: "moxy-honmachi", eventSlug: "moxy-latin-dance-party-vol-7" });
	});

	test("holidays and events", () => {
		const potluck = getNight("2026-11-21");
		expect(potluck.eventSlug).toBe("latin-potluck-party-2026-11");
		expect(potluck.slots.map((s) => s.start)).toEqual(["19:00", "19:30", "20:00"]);
		expect(potluck.prices.map((p) => p.amount)).toEqual([2000]);

		const holiday = getNight("2026-11-23");
		expect(lessonAt(holiday, "19:00")).toBe("salsa");
		expect(lessonAt(holiday, "20:00")).toBe("bachata");

		expect(getNight("2026-12-20").eventSlug).toBe("lingo-puppet-theatre-christmas-2026");
		const nye = getNight("2026-12-31");
		expect(nye).toMatchObject({ venue: "moxy-honmachi", eventSlug: "new-years-eve-latin-party-2026" });
		expect(nye.slots[0]).toMatchObject({ start: "20:00", end: "01:00" });
	});

	test("regular class nights are walk-in", () => {
		for (const night of allDays) {
			if (night.status === "open" && !night.eventSlug && night.venue === "studio") {
				expect(night.booking, night.date).toBe("walk-in");
			}
		}
	});

	test("every eventSlug resolves", () => {
		for (const night of allDays) {
			if (night.eventSlug) expect(getEvent(night.eventSlug), night.date).toBeDefined();
		}
	});
});

describe("outside November and December 2026", () => {
	test("falls back to the weekly pattern", () => {
		// January 2027: Fri 1 (week 1) W Osaka, Fri 15 (week 3) Moxy, Fri 8 studio.
		expect(getNight("2027-01-01").venue).toBe("w-osaka");
		expect(getNight("2027-01-08").venue).toBe("studio");
		expect(getNight("2027-01-15").venue).toBe("moxy-honmachi");
		// Wed 6 (week 1) salsa, Wed 13 (week 2) bachata.
		expect(lessonAt(getNight("2027-01-06"), "20:00")).toBe("salsa");
		expect(lessonAt(getNight("2027-01-13"), "20:00")).toBe("bachata");
		// Thu 7 salsa, Thu 14 bachata. Sat 2 bachata, Sat 9 salsa.
		expect(lessonStyles(getNight("2027-01-07"))).toEqual(["kizomba", "salsa"]);
		expect(lessonStyles(getNight("2027-01-14"))).toEqual(["kizomba", "bachata"]);
		expect(lessonStyles(getNight("2027-01-02"))).toEqual(["bachata"]);
		expect(lessonStyles(getNight("2027-01-09"))).toEqual(["salsa"]);
		expect(getNight("2027-01-03").status).toBe("closed");
		expect(getNight("2027-01-04").status).toBe("closed");
	});

	test("changes entered in the dashboard apply to their date", () => {
		const note = { ja: "お知らせ", en: "A note" };
		const { getNight: night } = createSchedule(startingEvents, [
			{ date: "2027-01-06", kind: "closed", note },
			{ date: "2027-01-07", kind: "private" },
			{ date: "2027-01-08", kind: "w-osaka", volume: 23 },
			{ date: "2027-01-01", kind: "studio", note },
			{ date: "2027-01-09", kind: "usual", note },
			// An event on the same date wins.
			{ date: "2026-12-26", kind: "closed" },
		]);
		expect(night("2027-01-06")).toMatchObject({ status: "closed", note });
		expect(night("2027-01-07")).toMatchObject({ status: "private", slots: [] });
		expect(night("2027-01-08")).toMatchObject({ venue: "w-osaka", status: "open" });
		expect(night("2027-01-08").title.en).toContain("Vol.23");
		// The first Friday is usually at W Osaka.
		expect(night("2027-01-01")).toMatchObject({ venue: "studio", status: "open", note });
		expect(lessonStyles(night("2027-01-09"))).toEqual(["salsa"]);
		expect(night("2027-01-09").note).toEqual(note);
		expect(night("2026-12-26").eventSlug).toBe("gozalo-latin-flamenco-trio");
		// Dates without a change are untouched.
		expect(night("2027-01-13")).toEqual(getNight("2027-01-13"));
	});

	test("the weekly schedule as dashboard entries gives the same calendar as the code", () => {
		const regular = startingRegularNights();
		expect(weeklySchedule(regular, "2027-01-01").map((n) => [n.weekday, n.weeks.join("")])).toEqual([
			[2, ""],
			[3, "135"],
			[3, "24"],
			[4, "135"],
			[4, "24"],
			[5, "1"],
			[5, "245"],
			[5, "3"],
			[6, "135"],
			[6, "24"],
		]);
		const fromDashboard = createSchedule(startingEvents, [], regular);
		// The whole of 2027: no event in it.
		for (const night of getNights("2027-01-01", 365)) {
			expect(fromDashboard.getNight(night.date), night.date).toEqual(night);
		}
	});

	test("a weekday without a regular night is closed, and one week of the month wins over every week", () => {
		const [tuesday] = startingRegularNights();
		if (!tuesday) throw new Error("no regular night");
		const special = { ...tuesday, weeks: [2], title: { ja: "特別な火曜日", en: "Special Tuesday" } };
		const { getNight: night } = createSchedule([], [], [tuesday, special]);
		expect(night("2027-01-05").title.en).toBe(tuesday.title.en);
		expect(night("2027-01-12").title.en).toBe("Special Tuesday");
		expect(night("2027-01-06").status).toBe("closed");
	});

	test("a bar-time change opens the date for bar time, at the hours it gives", () => {
		const note = { ja: "貸切のため、バータイムのみ", en: "Bar time only tonight" };
		const changes = [
			{ date: "2026-12-12", kind: "bar-time" as const, note, start: "21:00", end: "24:00" },
			{ date: "2027-01-09", kind: "bar-time" as const },
		];
		for (const regular of [[], startingRegularNights()]) {
			const { getNight: night } = createSchedule([], changes, regular);
			const tuesday = night("2026-12-08");
			expect(night("2026-12-12")).toMatchObject({ status: "open", title: tuesday.title, prices: tuesday.prices, note });
			expect(night("2026-12-12").slots).toEqual([{ ...tuesday.slots[0], start: "21:00", end: "24:00" }]);
			// Without hours, it keeps Tuesday's, and Tuesday's note.
			expect(night("2027-01-09")).toMatchObject({ status: "open", slots: tuesday.slots, note: tuesday.note });
		}
	});

	test("a hotel night moved by a calendar change takes its times from the weekly schedule", () => {
		const regular = startingRegularNights();
		const { getNight: night } = createSchedule([], [{ date: "2027-01-08", kind: "w-osaka", volume: 23 }], regular);
		expect(night("2027-01-08")).toMatchObject({ venue: "w-osaka", status: "open" });
		expect(night("2027-01-08").title.en).toContain("Vol.23");
		expect(night("2027-01-08").slots).toEqual(night("2027-01-01").slots);
	});

	test("the class nights take their hours, weeks and days from the weekly schedule", () => {
		const regular = weeklySchedule(startingRegularNights(), "2027-01-01");
		const rows = Object.fromEntries(scheduleRows(groupPrices, regular).map((row) => [row.id, row]));
		// Each hour has its own end, so the rows line up.
		expect(rows.tuesday?.hours).toEqual([{ start: "19:00", end: "23:00", label: expect.any(Object) }]);
		expect(rows.thursday?.hours?.map(({ start, end }) => [start, end])).toEqual([
			["19:00", "20:00"],
			["20:00", "21:00"],
			["21:00", "23:00"],
		]);
		// Which weeks have which class, named from the nights' weeks.
		expect(rows.thursday?.lines).toEqual([
			{ ja: "キゾンバ ＋ サルサ(On1)（第1・第3・第5週）", en: "Kizomba + Salsa On1 (1st, 3rd and 5th weeks)" },
			{ ja: "キゾンバ ＋ バチャータ（第2・第4週）", en: "Kizomba + Bachata (2nd and 4th weeks)" },
		]);
		expect(rows.wednesday?.lines?.map((line) => line.en)).toEqual([
			"Zouk + Salsa On1 (1st, 3rd and 5th weeks)",
			"Zouk + Bachata (2nd and 4th weeks)",
		]);
		expect(rows.wednesday?.styles).toEqual(expect.arrayContaining(["zouk", "salsa", "bachata"]));
		// A hotel night's day is its week of the month.
		expect(rows["w-osaka"]?.day).toEqual({ ja: "毎月第1金曜日", en: "1st Friday of the month" });
		expect(rows.moxy?.day.en).toBe("3rd Friday of the month");
		expect(rows.moxy?.hours?.[1]?.label.en).toBe("Beginner bachata");
		expect(rows.friday?.tiers).toBe(groupPrices.find((row) => row.id === "friday")?.tiers);

		// A changed class time shows in the table.
		const later = regular.map((night) =>
			night.weekday === 4 ? { ...night, slots: night.slots.map((slot) => (slot.kind === "lesson" ? { ...slot, start: "19:45" } : slot)) } : night,
		);
		expect(scheduleRows(groupPrices, later).find((row) => row.id === "thursday")?.hours?.[0]?.start).toBe("19:45");
		// With no weekly schedule in the dashboard, the rows are the ones in the code.
		expect(scheduleRows(groupPrices, [])).toEqual(groupPrices);
	});

	test("weeks and monthly days are worded in both languages", () => {
		expect(weeksOf([2, 4])).toEqual({ ja: "第2・第4週", en: "2nd and 4th weeks" });
		expect(weeksOf([1])).toEqual({ ja: "第1週", en: "1st week" });
		expect(monthlyDay(5, [3])).toEqual({ ja: "毎月第3金曜日", en: "3rd Friday of the month" });
	});

	test("getNights and getMonth return consecutive days", () => {
		const week = getNights("2026-11-25", 7);
		expect(week.map((n) => n.date)).toEqual([
			"2026-11-25",
			"2026-11-26",
			"2026-11-27",
			"2026-11-28",
			"2026-11-29",
			"2026-11-30",
			"2026-12-01",
		]);
		expect(getMonth(2028, 2)).toHaveLength(29);
	});
});

describe("Thursday lessons across New Year", () => {
	const regular = startingRegularNights().map((night, index) => ({ ...night, slug: `night-${index}` }));

	test("Lessons and the calendar agree before and after the switch, with and without dashboard entries", () => {
		for (const source of [[], regular]) {
			const calendar = createSchedule([], [], source);
			for (const date of ["2026-12-03", "2026-12-10", "2027-01-07", "2027-01-14"]) {
				const expected = getNight(date);
				const night = calendar.getNight(date);
				expect(night.slots).toEqual(expected.slots);
				expect(night.prices).toEqual(date.startsWith("2026") ? tiers.oneClass : tiers.twoClasses);
				const row = currentRows(groupPrices, source, date).find((entry) => entry.id === "thursday");
				expect(row?.hours).toMatchObject(expected.slots.map(({ start, end }) => ({ start, end })));
				expect(row?.tiers).toEqual(expected.prices);
				expect(row?.hours?.[0]?.label.en).toBe(date.startsWith("2026") ? "Salsa On1 or Bachata" : "Kizomba");
			}
		}
	});

	test("a custom Thursday has no implicit cutoff", () => {
		const custom = weeklySchedule(regular, "2027-01-01").filter((night) => night.weekday === 4)
			.map(({ validFrom: _from, ...night }) => ({ ...night, slug: "special" }));
		expect(lessonStyles(createSchedule([], [], custom).getNight("2026-12-03"))).toEqual(["kizomba", "salsa"]);
	});

	test("both bounds include the selected day, with no fallback in a gap", () => {
		const [bar] = regular;
		if (!bar) throw new Error("Missing Tuesday");
		const limited = [{ ...bar, validFrom: "2028-02-22", validUntil: "2028-02-29" }];
		const calendar = createSchedule([], [], limited);
		for (const date of ["2028-02-15", "2028-02-22", "2028-02-29", "2028-03-07"]) {
			const active = date === "2028-02-22" || date === "2028-02-29";
			expect(calendar.getNight(date).status).toBe(active ? "open" : "closed");
			expect(currentRows(groupPrices, limited, date).some((row) => row.id === "tuesday")).toBe(active);
		}
	});

	test("a change borrows hours from the version active on its own date", () => {
		const [bar] = regular;
		if (!bar) throw new Error("Missing Tuesday");
		const versions = [
			{ ...bar, validUntil: "2028-02-29" },
			{ ...bar, validFrom: "2028-03-01", slots: bar.slots.map((slot) => ({ ...slot, start: "18:00" })) },
		];
		const calendar = createSchedule([], [{ date: "2028-03-02", kind: "bar-time" }], versions);
		expect(calendar.getNight("2028-02-29").slots[0]?.start).toBe("19:00");
		expect(calendar.getNight("2028-03-02").slots[0]?.start).toBe("18:00");
	});
});
