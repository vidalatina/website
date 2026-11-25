import type { Night, Slot, Venue } from "@/data/types";

export const findVenue = (venues: Venue[], night: Night) => venues.find((v) => v.id === night.venue);

export const isHotelNight = (venues: Venue[], night: Night) => {
	const venue = findVenue(venues, night);
	return night.status === "open" && venue !== undefined && !venue.isHome;
};

export const slotTime = (slot: Slot) => (slot.end ? `${slot.start}–${slot.end}` : slot.start);

export const lowestPrice = (night: Night) => {
	const amounts = night.prices.filter((p) => !p.soldOut).map((p) => p.amount);
	return amounts.length ? Math.min(...amounts) : undefined;
};

// "11.25": the poster form of a date.
export const shortDate = (date: string) => `${Number(date.slice(5, 7))}.${Number(date.slice(8, 10))}`;
