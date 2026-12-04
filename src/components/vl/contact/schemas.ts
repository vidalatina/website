import { z } from "zod";
import type { Lang } from "@/data/types";
import { strings } from "./strings";
import type { ContactSubject, ContactValues } from "./types";

export const contactSubjects: ContactSubject[] = ["lessons", "event", "hire", "private", "other"];

/** The longest name and message the form takes; the forms plugin checks the same (scripts/push-contact-forms.ts). */
export const limits = { name: 100, message: 5000 };

/**
 * An email address or phone number as the plugin should get it: full-width digits, letters and signs, which a
 * Japanese keyboard types (０９０－１２３４, ｙｏｕ＠ｍａｉｌ．ｃｏｍ), become ASCII, and the long-vowel mark or a
 * typographic dash typed for a hyphen becomes one.
 */
export const normalize = (value: string) =>
	value
		.normalize("NFKC")
		.replace(/[ー－−‐‑–—―]/g, "-")
		.trim();

/** The plugin's own check of a phone number, plus at least ten digits. */
const isPhone = (v: string) => /^[+(\d][\d\s()-]*$/.test(v) && v.replace(/\D/g, "").length >= 10;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function contactSchema(lang: Lang): z.ZodType<ContactValues, ContactValues> {
	const f = strings[lang].form;
	const required = (message: string) => z.string().trim().min(1, message);
	return z.object({
		name: required(f.errorName),
		email: required(f.errorEmailMissing).refine((v) => !v.trim() || isEmail(normalize(v)), f.errorEmail),
		phone: z.string().refine((v) => !v.trim() || isPhone(normalize(v)), f.errorPhone),
		subject: z.enum(contactSubjects),
		message: required(f.errorMessage),
	}) as unknown as z.ZodType<ContactValues, ContactValues>;
}
