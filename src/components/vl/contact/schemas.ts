import { z } from "zod";
import type { Lang } from "@/data/types";
import { strings } from "./strings";
import type { ContactValues, LessonValues, PartyValues, ReplyBy, VenueValues } from "./types";

const patterns: Record<ReplyBy, RegExp> = {
	instagram: /^@?[A-Za-z0-9._]{1,30}$/,
	email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
	phone: /^\+?[\d\s()-]{10,}$/,
};

const required = (message: string) => z.string().trim().min(1, message);

const isWhole = (value: string, min: number, max: number) => {
	if (!/^\d+$/.test(value.trim())) return false;
	const n = Number(value);
	return n >= min && n <= max;
};

/** Shared rules for name and reply; the reply field's rule depends on the chosen channel. */
function replyFields(lang: Lang) {
	const e = strings[lang].errors;
	return {
		name: required(e.name),
		replyBy: z.string().min(1, e.replyBy),
		replyTo: z.string(),
	};
}

function checkReply(v: { replyBy: string; replyTo: string }, lang: Lang, ctx: z.RefinementCtx) {
	const by = v.replyBy as ReplyBy | "";
	if (!by) return;
	if (!patterns[by].test(v.replyTo.trim())) {
		ctx.addIssue({ code: "custom", path: ["replyTo"], message: strings[lang].errors[by] });
	}
}

function checkDate(date: string, today: string, lang: Lang, ctx: z.RefinementCtx) {
	if (date && date < today) {
		ctx.addIssue({ code: "custom", path: ["date"], message: strings[lang].errors.datePast });
	}
}

export function venueSchema(lang: Lang, today: string): z.ZodType<VenueValues, VenueValues> {
	const e = strings[lang].errors;
	return z
		.object({
			eventType: z.string().min(1, e.eventType),
			date: z.string().min(1, e.date),
			startTime: z.string().min(1, e.startTime),
			length: z.string().min(1, e.length),
			guests: z.string().refine((v) => isWhole(v, 1, 80), e.guests),
			layout: z.string().min(1, e.layout),
			equipment: z.array(z.string()),
			notes: z.string(),
			...replyFields(lang),
		})
		.superRefine((v, ctx) => {
			checkDate(v.date, today, lang, ctx);
			if (v.layout === "seated" && isWhole(v.guests, 41, 80)) {
				ctx.addIssue({ code: "custom", path: ["guests"], message: e.seatedMax });
			}
			checkReply(v, lang, ctx);
		}) as unknown as z.ZodType<VenueValues, VenueValues>;
}

export function lessonSchema(lang: Lang): z.ZodType<LessonValues, LessonValues> {
	const e = strings[lang].errors;
	return z
		.object({
			style: z.string().min(1, e.style),
			groupSize: z.string().min(1, e.groupSize),
			when: required(e.when),
			experience: z.string().min(1, e.experience),
			goal: z.string(),
			...replyFields(lang),
		})
		.superRefine((v, ctx) => checkReply(v, lang, ctx)) as unknown as z.ZodType<
		LessonValues,
		LessonValues
	>;
}

export function partySchema(lang: Lang, today: string): z.ZodType<PartyValues, PartyValues> {
	const e = strings[lang].errors;
	return z
		.object({
			date: z.string().min(1, e.date),
			guests: z.string().refine((v) => isWhole(v, 10, 80), e.partyGuests),
			style: z.string().min(1, e.style),
			music: z.string().min(1, e.music),
			show: z.string(),
			...replyFields(lang),
		})
		.superRefine((v, ctx) => {
			checkDate(v.date, today, lang, ctx);
			checkReply(v, lang, ctx);
		}) as unknown as z.ZodType<PartyValues, PartyValues>;
}

export function contactSchema(lang: Lang): z.ZodType<ContactValues, ContactValues> {
	const g = strings[lang].general;
	const blankOr = (pattern: RegExp) => (v: string) => !v.trim() || pattern.test(v.trim());
	return z.object({
		name: required(g.errorName),
		email: z.string().refine(blankOr(patterns.email), g.errorEmail),
		phone: z.string().refine(blankOr(patterns.phone), g.errorPhone),
		subject: z.string(),
		message: required(g.errorMessage),
	}) as unknown as z.ZodType<ContactValues, ContactValues>;
}
