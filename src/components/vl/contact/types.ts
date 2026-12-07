export type ContactSubject = "lessons" | "event" | "hire" | "private" | "other";

/** What the contact form holds while it is filled in. */
export type ContactValues = {
	name: string;
	email: string;
	phone: string;
	subject: ContactSubject;
	message: string;
};
