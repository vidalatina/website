/**
 * What search engines read about the studio, a page, an event and a post (schema.org JSON-LD).
 * The layout writes one graph per page (`pageGraph`): the site, the studio, the page and its breadcrumb, each
 * with an `@id` the others point at, so the publisher of a post, the organiser of an event and the place of a
 * night at the studio are all the one studio. A page hands its own nodes through the layout's `jsonLd` prop.
 */
import type { EventLeaf, OfferLeaf, Organization, PerformingGroupLeaf, PersonLeaf } from "schema-dts";
import { type PriceGroup, type RegularNight, startingRegularNights } from "@/data/schedule";
import { site, venues } from "@/data/site";
import type { Lang, Photo, Slot, Studio, VLEvent } from "@/data/types";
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
const websiteId = (origin: string) => `${origin}/#website`;
/** The studio's seal, as a square picture search engines can show beside its name. */
const logo = "/apple-touch-icon.png";

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * The hours of a usual week at the studio, from the weekly schedule: each weekday from its first time to its
 * last, each night's times read the way `timesOf` reads an event's ("01:00" after "20:00" is the next day).
 * A night that starts at 24:00 or later is the next weekday's: Saturday "25:00–27:00" is Sunday 01:00–03:00.
 * Days with the same hours share a line. A night that runs on some weeks only (a Friday the party is at
 * a hotel) still counts as that weekday's hours: search engines take one week, and the calendar has the rest.
 */
export function openingHours(regular: RegularNight[]) {
	const hours = new Map<string, string[]>();
	const clock = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
	const nights = regular
		.filter((night) => night.venue === "studio")
		.map((night) => {
			const { starts, ends } = timesOf(night.slots);
			const back = Math.min(...starts) >= 24 * 60 ? 24 * 60 : 0;
			return { weekday: (night.weekday + back / (24 * 60)) % 7, starts: starts.map((minutes) => minutes - back), ends: ends.map((minutes) => minutes - back) };
		});
	dayNames.forEach((name, weekday) => {
		const own = nights.filter((night) => night.weekday === weekday);
		const ends = own.flatMap((night) => night.ends);
		if (!ends.length) return;
		const key = `${clock(Math.min(...own.flatMap((night) => night.starts)))}/${clock(Math.max(...ends))}`;
		hours.set(key, [...(hours.get(key) ?? []), name]);
	});
	return [...hours].map(([key, days]) => {
		const [opens, closes] = key.split("/");
		return { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes };
	});
}

/** The price list by price group: the dashboard's (`getLists().priced(tiers)`). */
export type Prices = Record<PriceGroup, { amount: number }[]>;

/** What a usual night at the studio costs in `prices`, from the cheapest way in to the dearest: "¥1500-¥3500". */
export function priceRange(regular: RegularNight[], prices: Prices) {
	const amounts = regular
		.filter((night) => night.venue === "studio")
		.flatMap((night) => (night.prices ? prices[night.prices].map((tier) => tier.amount) : []));
	return amounts.length ? `¥${Math.min(...amounts)}-¥${Math.max(...amounts)}` : undefined;
}

/**
 * The studio as a local business: where it is, how to reach it and when it is open. `regular` is the weekly
 * schedule from the dashboard; while that list is empty, the one in the code. `prices` is the dashboard's price list.
 */
export function studioData(lang: Lang, origin: string, prices: Prices, regular: RegularNight[] = [], studio?: Studio) {
	const nights = regular.length ? regular : startingRegularNights();
	const hours = openingHours(nights);
	const range = priceRange(nights, prices);
	return {
		// A kind of local business: a place people go out to, which the studio is on every night it opens.
		"@type": "EntertainmentBusiness",
		"@id": businessId(origin),
		name: site.name,
		alternateName: site.fullName,
		description: studio?.description ?? site.description[lang],
		url: `${origin}${href("/", lang)}`,
		image: `${origin}${sharePicture}`,
		logo: `${origin}${logo}`,
		telephone: (studio?.phoneHref ?? site.phoneHref).replace("tel:", ""),
		email: studio?.email ?? site.email,
		foundingDate: String(site.established),
		address: { "@type": "PostalAddress", ...postal[lang], postalCode: "550-0012", addressCountry: "JP" },
		...(geo ? { geo: { "@type": "GeoCoordinates", latitude: Number(geo[1]), longitude: Number(geo[2]) } } : {}),
		hasMap: studio?.mapUrl ?? site.mapUrl,
		...(hours.length ? { openingHoursSpecification: hours } : {}),
		...(range ? { priceRange: range } : {}),
		sameAs: studio ? [studio.social.instagramUrl, studio.social.facebookUrl, studio.social.youtubeUrl] : [site.instagram.url, site.facebook.url, site.youtube.url],
	};
}

/** Minutes after the start of the event's day: "20:30" is 1230, and "25:00" (1 am) is 1500. */
function minutesOf(time?: string) {
	const match = time ? /^([01]\d|2\d):([0-5]\d)$/.exec(time) : null;
	return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
}

/**
 * When the rows of an event or a night start and end, in minutes after the start of its day. A row whose
 * start is not a time is left out, as the dashboard leaves it out (`toSlots`), and an end that is not a time
 * is no end. A time before the first row's start ("01:00" after "20:00") is the next day, one at it is the
 * same day, and one written 24:00 or later ("25:00") is the next day already.
 */
const timesOf = (slots: VLEvent["slots"]) => {
	const rows = slots.flatMap((slot) => {
		const start = minutesOf(slot.start);
		return start === undefined ? [] : [{ start, end: minutesOf(slot.end) }];
	});
	const placed = (minutes: number) => (minutes < rows[0]!.start && minutes < 24 * 60 ? minutes + 24 * 60 : minutes);
	return { starts: rows.map((row) => placed(row.start)), ends: rows.flatMap((row) => (row.end === undefined ? [] : [placed(row.end)])) };
};

/**
 * The keys of `T` that are in `K`, worked out so the mapped types below do not copy their `?`: a field must
 * be written, even when its value is `undefined` (`-?` would not do: it also takes `undefined` out of the value).
 */
type Keys<T, K extends keyof T> = { [P in keyof T]-?: P extends K ? P : never }[keyof T];
/** Fields that must have a value. */
type Given<T, K extends keyof T> = Omit<T, K> & { [P in Keys<T, K>]: Exclude<T[P], undefined> };
/** Fields the code must decide on: a value, or `undefined` when it has none to give (JSON leaves those out). */
type Decided<T, K extends keyof T> = Omit<T, K> & { [P in Keys<T, K>]: T[P] | undefined };

/** Who organises, by name, with the site Google asks for. */
type GoogleOrganizer = Exclude<Organization, string> & { name: string; url: string | undefined };
/** Who performs: Google takes a person or a performing group, by name, and no other kind of organisation. */
type GooglePerformer = (PersonLeaf | PerformingGroupLeaf) & { name: string };

/** An offer as Google's event results read it: `validFrom` is recommended. */
type GoogleOffer = Given<Decided<OfferLeaf, "validFrom">, "name" | "price" | "priceCurrency" | "url" | "availability">;

/**
 * An event as Google's event results read it (developers.google.com/search/docs/appearance/structured-data/event).
 * schema.org makes every field optional; this type makes the ones Google requires or recommends either given
 * or decided, so a field it adds to its list fails the type check here instead of in a Search Console email.
 * When Google asks for a new field, add it to the lists below.
 */
export type GoogleEvent = Given<
	Decided<Omit<EventLeaf, "organizer" | "performer" | "offers">, "image">,
	"@id" | "name" | "description" | "url" | "startDate" | "endDate" | "eventStatus" | "eventAttendanceMode" | "location"
> & {
	organizer: GoogleOrganizer;
	performer: GooglePerformer | undefined;
	offers: GoogleOffer[] | undefined;
};

/**
 * When an event starts and ends, from its date and its time rows, read as `timesOf` reads them. An event with no
 * time, or whose first time is 24:00 or later, is given no time of day, only its date. It never ends before one of
 * its rows starts.
 */
export function eventDates(date: string, slots: Slot[]) {
	const { starts, ends } = timesOf(slots);
	const timed = Math.min(...starts) < 24 * 60;
	const start = timed ? Math.min(...starts) : undefined;
	const latest = timed ? Math.max(...starts) : 0;
	const end = timed && ends.length ? Math.max(...ends) : undefined;
	const two = (n: number) => String(n).padStart(2, "0");
	const at = (minutes?: number) =>
		minutes === undefined ? date : `${addDays(date, Math.floor(minutes / 1440))}T${two(Math.floor((minutes % 1440) / 60))}:${two(minutes % 60)}:00+09:00`;
	return {
		startDate: at(start),
		// The latest end, unless a row starts after it (20:00–21:00, then 25:00): then, as without an end time, the day
		// its latest row starts (whatever the rows' order), with no hour. It ends that day, it is not known when.
		endDate: end !== undefined && end >= latest ? at(end) : addDays(date, Math.floor(latest / 1440)),
	};
}

/**
 * One event, with its date, place, prices and who puts it on. Google's event results ask for an end, a
 * performer, the organiser's site and when tickets went on sale (`validFrom`: the day the event was published).
 */
export function eventData(event: VLEvent, lang: Lang, origin: string, photo?: Photo): GoogleEvent {
	const page = `${origin}${href(`/events/${event.slug}`, lang)}`;
	const venue = venues[event.venue];
	const { startDate, endDate } = eventDates(event.date, event.slots);
	// The studio is named in full as well as pointed at, so a reader that does not follow `@id` still finds its name and site.
	const studio: GoogleOrganizer = { "@id": businessId(origin), "@type": "EntertainmentBusiness", name: site.name, url: `${origin}${href("/", lang)}` };
	const organizer: GoogleOrganizer = event.organizer
		? { "@type": "Organization", name: t(event.organizer, lang), url: event.organizerUrl }
		: studio;
	// Who performs: the name the dashboard gives; without one, whoever puts the night on (the studio's teachers and
	// DJs, or the outside organiser). A concert or a show without a name says nothing rather than name the wrong act.
	const performer: GooglePerformer | undefined = event.performer
		? { "@type": "PerformingGroup", name: t(event.performer, lang) }
		: event.kind === "concert" || event.kind === "show"
			? undefined
			: { "@type": "PerformingGroup", name: organizer.name, ...(organizer.url ? { url: organizer.url } : {}) };
	return {
		"@type": "Event",
		"@id": `${page}#event`,
		name: t(event.title, lang),
		description: t(event.summary, lang),
		url: page,
		startDate,
		endDate,
		eventStatus: "https://schema.org/EventScheduled",
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		image: photo ? new URL(photo.src, origin).href : undefined,
		// A night at the studio is at the studio the graph already describes; a hotel is named with its address.
		location: venue.isHome
			? { "@id": businessId(origin) }
			: { "@type": "Place", name: t(venue.name, lang), address: t(venue.address, lang) },
		organizer,
		performer,
		offers: event.prices.length
			? event.prices.map((tier) => ({
					"@type": "Offer",
					name: t(tier.label, lang),
					price: tier.amount,
					priceCurrency: "JPY",
					url: tier.payUrl ?? page,
					availability: tier.soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
					validFrom: event.publishedAt,
				}))
			: undefined,
	};
}

/** A news post, written and published by the studio. */
export function postData(post: { url: string; title: string; description?: string; image?: string; published?: string; modified?: string }, lang: Lang, origin: string) {
	return {
		"@type": "BlogPosting",
		"@id": `${post.url}#article`,
		headline: post.title,
		...(post.description ? { description: post.description } : {}),
		...(post.image ? { image: post.image } : {}),
		url: post.url,
		inLanguage: lang,
		...(post.published ? { datePublished: post.published } : {}),
		...(post.modified || post.published ? { dateModified: post.modified ?? post.published } : {}),
		author: { "@id": businessId(origin) },
		publisher: { "@id": businessId(origin) },
	};
}

/** The way down to a page from the home page, as a search result shows it above the page's title. */
export function crumbData(lang: Lang, origin: string, trail: { name: string; path: string }[]) {
	return {
		"@type": "BreadcrumbList",
		itemListElement: trail.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: `${origin}${href(crumb.path, lang)}`,
		})),
	};
}

export interface GraphPage {
	lang: Lang;
	origin: string;
	/** The page's own address, as its canonical link names it. Without one (the missing page) the graph has no page. */
	url?: string;
	name: string;
	description?: string;
	image?: string;
	/** The way down to the page; empty on the home page. */
	trail?: { name: string; path: string }[];
	/** What the page is about: an event, a post. */
	nodes?: object[];
	regular?: RegularNight[];
	/** The price list, from the dashboard: the studio's price range. */
	prices: Prices;
	/** How to reach the studio, from the dashboard. */
	studio?: Studio;
}

/**
 * Everything a page tells search engines, as one graph: the site, the studio, the page, its breadcrumb and
 * what it is about. An event or a post names the page as the one written about it.
 */
export function pageGraph({ lang, origin, url, name, description, image, trail = [], nodes = [], regular, prices, studio }: GraphPage) {
	const graph: object[] = [
		{ "@type": "WebSite", "@id": websiteId(origin), name: site.name, url: `${origin}/`, inLanguage: ["ja", "en"], publisher: { "@id": businessId(origin) } },
		studioData(lang, origin, prices, regular, studio),
	];
	if (url) {
		const id = `${url}#webpage`;
		graph.push({
			"@type": "WebPage",
			"@id": id,
			url,
			name,
			...(description ? { description } : {}),
			inLanguage: lang,
			isPartOf: { "@id": websiteId(origin) },
			about: { "@id": businessId(origin) },
			...(image ? { primaryImageOfPage: { "@type": "ImageObject", url: image } } : {}),
			...(trail.length ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
		});
		if (trail.length) graph.push({ ...crumbData(lang, origin, trail), "@id": `${url}#breadcrumb` });
		for (const node of nodes) graph.push({ ...node, mainEntityOfPage: { "@id": id } });
	}
	return { "@context": "https://schema.org", "@graph": graph };
}
