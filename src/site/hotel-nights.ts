import { type RegularNight, type Schedule, weeklySchedule } from "@/data/schedule";
import type { VenueId } from "@/data/types";
import { dayOfMonth, parseDay } from "@/lib/format";

const usualWeek = { "w-osaka": 1, "moxy-honmachi": 3 };
export type Hotel = Exclude<VenueId, "studio">;

export function hotelNights(schedule: Schedule, regular: RegularNight[], today: string) {
	const ahead = schedule.getNights(today, 90);
	return (venue: Hotel) => {
		const next = ahead.find((n) => n.venue === venue && n.status === "open" && parseDay(n.date).getUTCDay() === 5);
		if (!next) return undefined;

		const week = Math.ceil(dayOfMonth(next.date) / 7);
		const fridays = weeklySchedule(regular, next.date).filter((night) => night.venue === venue && night.weekday === 5);
		const moved = fridays.length
			? !fridays.some((night) => !night.weeks.length || night.weeks.includes(week))
			: week !== usualWeek[venue];
		return { next, week, moved };
	};
}
