import type { ContactEdit } from "@/data/types";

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
	/** In edit mode, the dashboard fields of the phone number and the email address (`contactEdit()`). */
	edit?: ContactEdit;
};

export type ReplyBy = "instagram" | "email" | "phone";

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
