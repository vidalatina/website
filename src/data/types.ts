export type Lang = "ja" | "en";

/** A string in both site languages. */
/**
 * A text in both languages. In edit mode, a text read from a dashboard list (`getLists()`) also carries EmDash's
 * edit attribute for the page's language: spread `{...text.edit}` on the element showing it.
 */
export type L10n = Record<Lang, string> & { edit?: EditAttrs };

export type DanceStyle = "salsa" | "bachata" | "zouk" | "kizomba" | "social" | "show";

export type VenueId = "studio" | "w-osaka" | "moxy-honmachi";

export interface Venue {
	id: VenueId;
	name: L10n;
	address: L10n;
	access?: L10n;
	mapUrl: string;
	/** True for the Awaza studio; false for the partner hotels. */
	isHome: boolean;
}

/** One timed part of a night, in 24-hour local time ("19:30"). */
export interface Slot {
	start: string;
	end?: string;
	label: L10n;
	kind: "doors" | "lesson" | "party" | "show" | "other";
	style?: DanceStyle;
}

export interface PriceTier {
	id: string;
	label: L10n;
	/** Yen, tax included. */
	amount: number;
	note?: L10n;
	/** Online payment link. When absent, the UI offers to reserve by message instead. */
	payUrl?: string;
	soldOut?: boolean;
	/** The dashboard entry this price comes from, as "collection:slug". Set when it has one. */
	edit?: string;
}

export type Booking = "walk-in" | "recommended" | "required";

/** What happens on one calendar day. Every day has one, including closed days. */
export interface Night {
	/** ISO date, Osaka time ("2026-11-25"). */
	date: string;
	status: "open" | "closed" | "private";
	title: L10n;
	venue: VenueId;
	styles: DanceStyle[];
	slots: Slot[];
	prices: PriceTier[];
	booking: Booking;
	note?: L10n;
	/** Set when the night is a special event with its own page. */
	eventSlug?: string;
	/** The dashboard entry this night comes from, as "collection:slug". Set when it has one. */
	edit?: string;
}

export interface Photo {
	id: string;
	/** Path under /public, such as "/photos/floor-party.jpg". */
	src: string;
	width: number;
	height: number;
	alt: L10n;
	credit?: string;
	/** Shown under the photo in the viewer in place of its description, which stays on the picture (a gallery photo's caption in a post). */
	caption?: string;
}

/** A video shown among photos: its still picture on the page, the video itself in the viewer. */
export interface Clip {
	id: string;
	/** The video file's address. */
	video: string;
	/** The still picture. Without one the tile shows the play button alone. */
	poster?: string;
	width: number;
	height: number;
	caption?: string;
}

export interface VLEvent {
	slug: string;
	/** Other slugs that lead to this event, when a translation has its own. */
	aliases?: string[];
	/** Its dashboard entry in each language that has one of its own: what edit mode saves a text into. */
	entries?: Partial<Record<Lang, string>>;
	title: L10n;
	/** ISO date, Osaka time. */
	date: string;
	venue: VenueId;
	styles: DanceStyle[];
	kind: "party" | "concert" | "show" | "workshop" | "family" | "open-stage";
	summary: L10n;
	/** Paragraphs separated by blank lines. */
	body: L10n;
	slots: Slot[];
	prices: PriceTier[];
	booking: Booking;
	capacity?: number;
	organizer?: L10n;
	/** The organiser's own website, when it is not the studio. */
	organizerUrl?: string;
	/** Who plays or performs: the band, the musician, the show. */
	performer?: L10n;
	bring?: L10n;
	/** When the event was first published in the dashboard (ISO): tickets are offered from then. */
	publishedAt?: string;
	photoId?: string;
}

/** EmDash's edit attribute for one text, in edit mode only (`entry.edit.field`): spread it on the element showing the text. */
export interface EditAttrs {
	"data-emdash-ref"?: string;
}

/** A text in the page's language, read from its EmDash entry, with the entry's edit attribute (`{...entry.edit.field}`). */
export interface Shown {
	text: string;
	edit?: EditAttrs;
}

/** The edit attributes of the phone number and the email address, which are plain strings. */
export type ContactEdit = Partial<Record<"phone" | "email", EditAttrs>>;

/** The studio's accounts, from Settings › Social or the code's. */
export interface Social {
	/** With the @, such as "@vidalatinajapan". */
	instagramHandle: string;
	instagramUrl: string;
	/** Opens a direct message to the studio. */
	dmUrl: string;
	facebookUrl: string;
	youtubeUrl: string;
}

/** How to reach the studio, as the components take it (`getStudio()` in content/studio.ts). */
export interface Contact {
	/** As people read it, such as "090-8574-3272". */
	phone: string;
	/** Such as "tel:+819085743272". */
	phoneHref: string;
	email: string;
	social: Social;
	/** In edit mode, the dashboard fields of the phone number and the email address. */
	edit: ContactEdit;
}

/**
 * The schedule's words for a closed or private night and for how to book, from the shared form, in the page's
 * language, each with its edit attribute so it can be typed over in edit mode.
 */
export interface NightTexts {
	closedTonight: Shown;
	closedOnDay: Shown;
	privateTonight: Shown;
	privateOnDay: Shown;
	privateNote: Shown;
	closedNote: Shown;
	booking: Record<Booking, Shown>;
	chooseDay: Shown;
}

/** One link of the header's and footer's menu, in the page's language. */
export interface MenuLink {
	/** A page of the site ("/lessons", "/en/lessons") or a full address elsewhere. */
	href: string;
	label: string;
	/** Set in the dashboard to open the link in a new tab. */
	newTab?: boolean;
}

/** The studio as every page shows it: how to reach it, and the texts of the shared form. */
export interface Studio extends Contact {
	/** The menu of the header and the footer (the dashboard's Menus). */
	menu: MenuLink[];
	mapUrl: string;
	spacemarketUrl: string;
	address: Shown;
	access: Shown;
	hours: Shown;
	/** The line under the name in the header. */
	headerTagline: Shown;
	/** The line after the studio's name in a search result for the home page. */
	tagline: string;
	/** What a search result says of a page without a description of its own. */
	description: string;
	/** Home and Events, when no event is announced. */
	eventsEmpty: Shown;
	nights: NightTexts;
}
