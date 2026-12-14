import { expect, test } from "vitest";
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
