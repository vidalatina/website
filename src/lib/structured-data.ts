/**
 * What search engines read about the studio, an event and the questions (schema.org JSON-LD). The layout
 * puts the studio on every page; a page hands its own through the layout's `jsonLd` prop.
 */
import { site, venues } from "@/data/site";
import type { Lang, Photo, VLEvent } from "@/data/types";
import { addDays, href, t } from "@/lib/format";

/** The address of `site.address`, in the parts search engines ask for. Change both when the studio moves. */
const postal = {
	ja: { streetAddress: "立売堀4丁目3-16 ピオーニビル7F", addressLocality: "大阪市西区", addressRegion: "大阪府" },
	en: { streetAddress: "Peony Building 7F, 4-3-16 Itachibori", addressLocality: "Nishi-ku, Osaka", addressRegion: "Osaka" },
};
/** The point the embedded map centres on. */
const geo = /[?&]ll=(-?[\d.]+),(-?[\d.]+)/.exec(site.mapEmbedUrl);
/** The picture of the room a search result or a shared link shows when a page has none of its own. */
export const sharePicture = "/photos/room-stage-view.jpg";

const businessId = (origin: string) => `${origin}/#studio`;

/** The studio as a local business: where it is and how to reach it. */
export function studioData(lang: Lang, origin: string) {
	return {
		"@context": "https://schema.org",
		// A kind of local business: a place people go out to, which the studio is on every night it opens.
		"@type": "EntertainmentBusiness",
		"@id": businessId(origin),
		name: site.name,
		alternateName: site.fullName,
		description: site.description[lang],
		url: `${origin}${href("/", lang)}`,
		image: `${origin}${sharePicture}`,
		telephone: site.phoneHref.replace("tel:", ""),
		email: site.email,
		foundingDate: String(site.established),
		address: { "@type": "PostalAddress", ...postal[lang], postalCode: "550-0012", addressCountry: "JP" },
		...(geo ? { geo: { "@type": "GeoCoordinates", latitude: Number(geo[1]), longitude: Number(geo[2]) } } : {}),
		hasMap: site.mapUrl,
		// No opening hours: they differ by night, and days without times are not a value search engines read.
		// The schedule page has them.
		sameAs: [site.instagram.url, site.facebook.url, site.youtube.url],
	};
}

/** Minutes after the start of the event's day: "20:30" is 1230, and "25:00" (1 am) is 1500. */
const minutesOf = (time?: string) => {
	const match = time ? /^([01]\d|2\d):([0-5]\d)$/.exec(time) : null;
	return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
};

/**
 * When an event starts and ends, in minutes after the start of its day. It ends when its last time row
 * does; a row that ends at or before the start ("20:00 to 01:00") ends the next day.
 */
const spanOf = (slots: VLEvent["slots"]): { start?: number; end?: number } => {
	const start = minutesOf(slots[0]?.start);
	if (start === undefined || start >= 24 * 60) return {};
	const ends = slots.flatMap((slot) => {
		const end = minutesOf(slot.end);
		return end === undefined ? [] : [end <= start ? end + 24 * 60 : end];
	});
	return { start, ...(ends.length ? { end: Math.max(...ends) } : {}) };
};

/** One event, with its date, place and prices. */
export function eventData(event: VLEvent, lang: Lang, origin: string, photo?: Photo) {
	const page = `${origin}${href(`/events/${event.slug}`, lang)}`;
	const venue = venues[event.venue];
	const { start, end } = spanOf(event.slots);
	const two = (n: number) => String(n).padStart(2, "0");
	const at = (minutes?: number) =>
		minutes === undefined
			? event.date
			: `${addDays(event.date, Math.floor(minutes / 1440))}T${two(Math.floor((minutes % 1440) / 60))}:${two(minutes % 60)}:00+09:00`;
	return {
		"@context": "https://schema.org",
		"@type": "Event",
		name: t(event.title, lang),
		description: t(event.summary, lang),
		url: page,
		startDate: at(start),
		...(end !== undefined ? { endDate: at(end) } : {}),
		eventStatus: "https://schema.org/EventScheduled",
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		...(photo ? { image: new URL(photo.src, origin).href } : {}),
		location: {
			"@type": "Place",
			name: t(venue.name, lang),
			address: t(venue.address, lang),
		},
		organizer: event.organizer
			? { "@type": "Organization", name: t(event.organizer, lang) }
			: { "@id": businessId(origin) },
		...(event.prices.length
			? {
					offers: event.prices.map((tier) => ({
						"@type": "Offer",
						name: t(tier.label, lang),
						price: tier.amount,
						priceCurrency: "JPY",
						url: tier.payUrl ?? page,
						availability: tier.soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
					})),
				}
			: {}),
	};
}

/** Questions and answers, as the page shows them. */
export function questionData(items: { question: string; answer: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		})),
	};
}

/** The way down to a page from the home page, as a search result shows it above the page's title. */
export function crumbData(lang: Lang, origin: string, trail: { name: string; path: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: trail.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: `${origin}${href(crumb.path, lang)}`,
		})),
	};
}
