import { z } from "zod";
import type { Lang } from "@/data/types";
import { strings } from "./strings";
import type { ContactValues, ReplyBy } from "./types";

const patterns: Record<ReplyBy, RegExp> = {
	instagram: /^@?[A-Za-z0-9._]{1,30}$/,
	email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
	phone: /^\+?[\d\s()-]{10,}$/,
};

const required = (message: string) => z.string().trim().min(1, message);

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
