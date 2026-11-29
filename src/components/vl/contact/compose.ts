import type { Lang } from "@/data/types";
import { strings } from "./strings";
import type { ComposedMessage, ContactValues } from "./types";

const greeting = { ja: "Vida Latina ご担当者様", en: "Hello Vida Latina," };
const sep = (lang: Lang) => (lang === "ja" ? "：" : ": ");

const lines = (rows: [string, string | undefined][], lang: Lang) =>
	rows
		.filter((row): row is [string, string] => Boolean(row[1]?.trim()))
		.map(([label, value]) => `${label}${sep(lang)}${value.trim()}`)
		.join("\n");

const letter = (parts: string[]) => parts.filter(Boolean).join("\n\n");

/** The access page's contact form: the subject, the message, and how to reply if the person gave an email or phone. */
export function composeContactMessage(v: ContactValues, lang: Lang): ComposedMessage {
	const s = strings[lang].general;
	const subject = s.subjects[v.subject];
	const details = lines(
		[
			[s.email, v.email],
			[s.phone, v.phone],
		],
		lang,
	);
	if (lang === "ja") {
		return {
			subject: `お問い合わせ（${subject}）`,
			body: letter([greeting.ja, `${subject}のお問い合わせです。`, v.message.trim(), details, v.name.trim()]),
		};
	}
	return {
		subject: `${subject}: a question for Vida Latina`,
		body: letter([greeting.en, v.message.trim(), details, `Thank you,\n${v.name.trim()}`]),
	};
}

/** A mailto: link with the subject and body filled in. */
export const mailtoHref = (email: string, message: ComposedMessage) =>
	`mailto:${email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(
		message.body.replace(/\r?\n/g, "\r\n"),
	)}`;
