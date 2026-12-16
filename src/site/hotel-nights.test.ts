import { expect, test } from "vitest";
import { startingEvents } from "@/data/events";
import { createSchedule, startingRegularNights } from "@/data/schedule";
import { hotelNights } from "./hotel-nights";

test("a moved hotel night without an event listing rolls back to the regular Friday", () => {
	const regular = startingRegularNights();
	const schedule = createSchedule([], [
		{ date: "2027-01-01", kind: "closed" },
		{ date: "2027-01-08", kind: "w-osaka" },
	], regular);
	const january = hotelNights(schedule, regular, "2027-01-01");
	expect(january("w-osaka")).toMatchObject({ next: { date: "2027-01-08" }, week: 2, moved: true });
	expect(january("moxy-honmachi")).toMatchObject({ next: { date: "2027-01-15" }, moved: false });
	expect(hotelNights(schedule, regular, "2027-01-09")("w-osaka")).toMatchObject({
		next: { date: "2027-02-05" }, moved: false,
	});
});

test("the New Year's Eve party at Moxy does not replace its next Friday", () => {
	const schedule = createSchedule(startingEvents);
	expect(schedule.getNight("2026-12-31").venue).toBe("moxy-honmachi");
	expect(hotelNights(schedule, [], "2026-12-19")("moxy-honmachi")?.next.date).toBe("2027-01-15");
});

test("an expired Friday does not hide a move on the next hotel's schedule", () => {
	const hotel = startingRegularNights().find((night) => night.venue === "w-osaka");
	if (!hotel) throw new Error("Missing W Osaka");
	const regular = [
		{ ...hotel, weeks: [2], validUntil: "2026-12-31" },
		{ ...hotel, weeks: [3], validFrom: "2027-01-01" },
	];
	const schedule = createSchedule([], [{ date: "2027-01-08", kind: "w-osaka" }], regular);
	expect(hotelNights(schedule, regular, "2026-12-30")("w-osaka")).toMatchObject({ week: 2, moved: true });
});
