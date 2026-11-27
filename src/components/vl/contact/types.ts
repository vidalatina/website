/** How to reach the studio. Pass the values from `src/data/site.ts`. */
export type ContactInfo = {
	/** Opens the Instagram DM thread, such as "https://ig.me/m/vidalatinajapan". */
	dmUrl: string;
	/** Without the @, such as "vidalatinajapan". */
	instagramHandle: string;
	/** As shown, such as "090-8574-3272". */
	phone: string;
	/** Such as "tel:+819085743272". */
	phoneHref: string;
	email: string;
};

/** What a "Message us" button is about. Pass the event title already in the page language. */
export type MessageTopic =
	| { kind: "general" }
	| { kind: "event"; title: string; date: string }
	| { kind: "private-lesson" }
	| { kind: "venue-hire" }
	| { kind: "party" };

export type ReplyBy = "instagram" | "email" | "phone";

export type EventType = "recital" | "concert" | "party" | "shoot" | "seminar" | "other";
export type HireLength = "2h" | "3h" | "6h" | "9h" | "unsure";
export type Equipment = "lighting" | "sound" | "piano" | "dressing-room" | "reception";

/** Hire rates in yen, tax included, keyed by length. Shown beside each choice when given. */
export type VenueRates = Partial<Record<Exclude<HireLength, "unsure">, number>>;

export type GroupSize = "1" | "2" | "3" | "4" | "5+";
/** Private lesson price per person, per hour, in yen, keyed by group size. "5+" is usually absent: ask. */
export type LessonPrices = Partial<Record<GroupSize, number>>;
export type Experience = "new" | "some" | "social" | "advanced";
export type LessonGoal = "wedding" | "competition" | "catch-up" | "fun";

export type PartyStyle = "salsa" | "bachata" | "zouk" | "kizomba";
export type PartyMusic = "dj" | "playlist";
export type ShowAddOn = "0" | "1" | "2";

export interface VenueValues {
	eventType: EventType | "";
	date: string;
	startTime: string;
	length: HireLength | "";
	guests: string;
	layout: "seated" | "standing" | "";
	equipment: Equipment[];
	name: string;
	replyBy: ReplyBy | "";
	replyTo: string;
	notes: string;
}

export interface LessonValues {
	style: string;
	groupSize: GroupSize | "";
	when: string;
	experience: Experience | "";
	goal: LessonGoal | "";
	name: string;
	replyBy: ReplyBy | "";
	replyTo: string;
}

export interface PartyValues {
	date: string;
	guests: string;
	style: PartyStyle | "";
	music: PartyMusic | "";
	show: ShowAddOn;
	name: string;
	replyBy: ReplyBy | "";
	replyTo: string;
}

export type ContactSubject = "lessons" | "event" | "hire" | "private" | "other";

export interface ContactValues {
	name: string;
	email: string;
	phone: string;
	subject: ContactSubject;
	message: string;
}

/** A composed message, ready to copy or put in an email. */
export interface ComposedMessage {
	subject: string;
	body: string;
}
