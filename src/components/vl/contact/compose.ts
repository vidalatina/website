import type { Lang } from "@/data/types";
import { formatDay } from "@/lib/format";
import { strings } from "./strings";
import type {
	ComposedMessage,
	ContactValues,
	LessonValues,
	MessageTopic,
	PartyValues,
	ReplyBy,
	VenueValues,
} from "./types";

const greeting = { ja: "Vida Latina ご担当者様", en: "Hello Vida Latina," };
const sep = (lang: Lang) => (lang === "ja" ? "：" : ": ");
const list = (items: string[], lang: Lang) => items.join(lang === "ja" ? "、" : ", ");

const lines = (rows: [string, string | undefined][], lang: Lang) =>
	rows
		.filter((row): row is [string, string] => Boolean(row[1]?.trim()))
		.map(([label, value]) => `${label}${sep(lang)}${value.trim()}`)
		.join("\n");

/** "@name" for Instagram, whatever the person typed. */
export const normalizeHandle = (handle: string) => `@${handle.trim().replace(/^@+/, "")}`;

const replyLine = (by: ReplyBy | "", to: string, lang: Lang) => {
	if (!by) return "";
	const value = by === "instagram" ? normalizeHandle(to) : to.trim();
	if (lang === "ja") {
		const how = { instagram: "InstagramのDM", email: "メール", phone: "お電話" }[by];
		return `ご返信は${how}（${value}）でお願いいたします。`;
	}
	const how = { instagram: "Instagram message", email: "email", phone: "phone" }[by];
	return `Please reply by ${how}: ${value}`;
};

const letter = (parts: string[]) => parts.filter(Boolean).join("\n\n");

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function composeVenueMessage(v: VenueValues, lang: Lang): ComposedMessage {
	const s = strings[lang].venue;
	const guests = Number(v.guests);
	const length = v.length ? s.lengths[v.length] : "";
	const equipment = v.equipment.length
		? list(
				v.equipment.map((e) => s.equipments[e]),
				lang,
			)
		: lang === "ja"
			? "特になし"
			: "None";
	if (lang === "ja") {
		const layout = v.layout ? s.layouts[v.layout] : "";
		const body = letter([
			greeting.ja,
			"会場の貸切についてお問い合わせします。",
			lines(
				[
					["イベントの種類", v.eventType ? s.eventTypes[v.eventType] : ""],
					["希望日", v.date ? formatDay(v.date, lang, true) : ""],
					["開始時間とご利用時間", [v.startTime && `${v.startTime}から`, length].filter(Boolean).join("、")],
					["人数", `${guests}名${layout ? `（${layout}）` : ""}`],
					["使いたい設備", equipment],
					["その他", v.notes],
				],
				lang,
			),
			"空き状況と料金を教えていただけますでしょうか。",
			replyLine(v.replyBy, v.replyTo, lang),
			`${v.name.trim()}`,
		]);
		return { subject: `会場貸切のお問い合わせ（${v.date ? formatDay(v.date, lang) : ""}）`, body };
	}
	const layout = v.layout ? s.layouts[v.layout].toLowerCase() : "";
	const equipmentList = v.equipment.length
		? list(
				v.equipment.map((e, i) => (i === 0 ? s.equipments[e] : s.equipments[e].toLowerCase())),
				lang,
			)
		: equipment;
	const body = letter([
		greeting.en,
		"I would like to ask about renting the studio.",
		lines(
			[
				["Type of event", v.eventType ? s.eventTypes[v.eventType] : ""],
				["Date", v.date ? formatDay(v.date, lang, true) : ""],
				[
					"Start and length",
					[v.startTime, length && (v.startTime ? length.toLowerCase() : length)].filter(Boolean).join(", "),
				],
				["Guests", `${guests}${layout ? `, ${layout}` : ""}`],
				["Equipment", equipmentList],
				["Notes", v.notes],
			],
			lang,
		),
		"Could you let me know if the room is free, and what it would cost?",
		replyLine(v.replyBy, v.replyTo, lang),
		`Thank you,\n${v.name.trim()}`,
	]);
	return { subject: `Venue rental enquiry${v.date ? `, ${formatDay(v.date, lang)}` : ""}`, body };
}

export function composeLessonMessage(
	v: LessonValues,
	lang: Lang,
	styles: { id: string; name: string }[],
): ComposedMessage {
	const s = strings[lang].lesson;
	const style = styles.find((x) => x.id === v.style)?.name ?? v.style;
	const ja = lang === "ja";
	const rows: [string, string | undefined][] = [
		[s.style, style],
		[s.groupSize, v.groupSize ? s.groupSizes[v.groupSize] : ""],
		[ja ? "希望の曜日・時間帯" : "Days and times", v.when],
		[s.experience, v.experience ? s.experiences[v.experience] : ""],
		[s.goal, v.goal ? s.goals[v.goal] : ""],
	];
	if (ja) {
		return {
			subject: `プライベートレッスンのご相談（${style}）`,
			body: letter([
				greeting.ja,
				"プライベートレッスンを受けたいと考えています。",
				lines(rows, lang),
				"ご都合のよい日時を教えていただけますでしょうか。",
				replyLine(v.replyBy, v.replyTo, lang),
				v.name.trim(),
			]),
		};
	}
	return {
		subject: `Private lesson request, ${style}`,
		body: letter([
			greeting.en,
			"I would like to book a private lesson.",
			lines(rows, lang),
			"Could you let me know which times are free?",
			replyLine(v.replyBy, v.replyTo, lang),
			`Thank you,\n${v.name.trim()}`,
		]),
	};
}

export function composePartyMessage(v: PartyValues, lang: Lang): ComposedMessage {
	const s = strings[lang].party;
	const guests = Number(v.guests);
	const date = v.date ? formatDay(v.date, lang, true) : "";
	const show = v.show === "0" ? "" : s.shows[v.show];
	if (lang === "ja") {
		return {
			subject: `貸切ラテンパーティーのご相談（${v.date ? formatDay(v.date, lang) : ""}）`,
			body: letter([
				greeting.ja,
				"貸切のラテンパーティー（レッスン1時間とパーティー2時間）をお願いしたいと考えています。",
				lines(
					[
						["希望日", date],
						["人数", `${guests}名`],
						["レッスンのスタイル", v.style ? s.styles[v.style] : ""],
						["音楽", v.music ? { dj: "ハウスDJ", playlist: "自分たちのプレイリスト" }[v.music] : ""],
						["ダンスショー", show ? `${show}お願いします` : "なし"],
					],
					lang,
				),
				"この日に開催できるか教えていただけますでしょうか。",
				replyLine(v.replyBy, v.replyTo, lang),
				v.name.trim(),
			]),
		};
	}
	return {
		subject: `Private Latin party${v.date ? `, ${formatDay(v.date, lang)}` : ""}`,
		body: letter([
			greeting.en,
			"I would like to book a private Latin party: the one-hour lesson, then the two-hour party.",
			lines(
				[
					["Date", date],
					["Guests", plural(guests, "person", "people")],
					["Lesson style", v.style ? s.styles[v.style] : ""],
					["Music", v.music ? s.musics[v.music] : ""],
					["Dance show", show || "No show"],
				],
				lang,
			),
			"Could you let me know if this date works?",
			replyLine(v.replyBy, v.replyTo, lang),
			`Thank you,\n${v.name.trim()}`,
		]),
	};
}

/** The short ready-made message a "Message us" button starts with. Blanks are for the person to fill in. */
export function composeTopicMessage(topic: MessageTopic, lang: Lang): ComposedMessage {
	const ja = lang === "ja";
	switch (topic.kind) {
		case "event": {
			const date = formatDay(topic.date, lang, true);
			return ja
				? {
						subject: `${topic.title}（${formatDay(topic.date, lang)}）の予約`,
						body: letter([
							greeting.ja,
							`${date}の「${topic.title}」を予約したいです。`,
							"人数：\nお名前：",
						]),
					}
				: {
						subject: `Booking for ${topic.title}, ${formatDay(topic.date, lang)}`,
						body: letter([
							greeting.en,
							`I would like to book for ${topic.title} on ${date}.`,
							"Number of people: \nName: ",
						]),
					};
		}
		case "private-lesson":
			return ja
				? {
						subject: "プライベートレッスンのご相談",
						body: letter([
							greeting.ja,
							"プライベートレッスンを受けたいです。",
							"スタイル：\n人数：\nご希望の曜日・時間帯：\nお名前：",
						]),
					}
				: {
						subject: "Private lesson request",
						body: letter([
							greeting.en,
							"I would like to book a private lesson.",
							"Style: \nNumber of people: \nDays and times that suit me: \nName: ",
						]),
					};
		case "venue-hire":
			return ja
				? {
						subject: "会場貸切のお問い合わせ",
						body: letter([
							greeting.ja,
							"会場の貸切についてお問い合わせします。",
							"希望日：\n時間：\n人数：\nイベントの種類：\n使いたい設備：\nお名前：",
						]),
					}
				: {
						subject: "Venue rental enquiry",
						body: letter([
							greeting.en,
							"I would like to ask about renting the studio.",
							"Date: \nHours: \nNumber of guests: \nType of event: \nEquipment needed: \nName: ",
						]),
					};
		case "party":
			return ja
				? {
						subject: "貸切ラテンパーティーのご相談",
						body: letter([
							greeting.ja,
							"貸切のラテンパーティーをお願いしたいです。",
							"希望日：\n人数：\nダンスのスタイル：\nお名前：",
						]),
					}
				: {
						subject: "Private Latin party",
						body: letter([
							greeting.en,
							"I would like to book a private Latin party.",
							"Date: \nNumber of guests: \nDance style: \nName: ",
						]),
					};
		default:
			return ja
				? { subject: "お問い合わせ", body: `${greeting.ja}\n\n` }
				: { subject: "A question for Vida Latina", body: `${greeting.en}\n\n` };
	}
}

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
