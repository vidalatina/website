import { describe, expect, test } from "vitest";
import {
	composeLessonMessage,
	composePartyMessage,
	composeTopicMessage,
	composeVenueMessage,
	mailtoHref,
	normalizeHandle,
} from "./compose";
import type { VenueValues } from "./types";

const venue: VenueValues = {
	eventType: "recital",
	date: "2026-12-20",
	startTime: "14:00",
	length: "6h",
	guests: "35",
	layout: "seated",
	equipment: ["lighting", "piano"],
	name: "Hanako Yamada",
	replyBy: "email",
	replyTo: "hanako@example.com",
	notes: "",
};

describe("composeVenueMessage", () => {
	test("writes a complete English enquiry", () => {
		const m = composeVenueMessage(venue, "en");
		expect(m.subject).toBe("Venue rental enquiry, 20 December");
		expect(m.body).toBe(
			[
				"Hello Vida Latina,",
				"I would like to ask about renting the studio.",
				[
					"Type of event: Recital",
					"Date: Sun 20 December",
					"Start and length: 14:00, half day, 6 hours",
					"Guests: 35, seated",
					"Equipment: Stage lighting, grand piano",
				].join("\n"),
				"Could you let me know if the room is free, and what it would cost?",
				"Please reply by email: hanako@example.com",
				"Thank you,\nHanako Yamada",
			].join("\n\n"),
		);
	});

	test("writes a polite Japanese enquiry with notes and no equipment", () => {
		const m = composeVenueMessage(
			{ ...venue, equipment: [], notes: "リハーサルは午前中に", replyBy: "instagram", replyTo: "hanako" },
			"ja",
		);
		expect(m.subject).toBe("会場貸切のお問い合わせ（12月20日）");
		expect(m.body).toContain("イベントの種類：発表会");
		expect(m.body).toContain("希望日：12月20日(日)");
		expect(m.body).toContain("開始時間とご利用時間：14:00から、半日（6時間）");
		expect(m.body).toContain("人数：35名（着席）");
		expect(m.body).toContain("使いたい設備：特になし");
		expect(m.body).toContain("その他：リハーサルは午前中に");
		expect(m.body).toContain("ご返信はInstagramのDM（@hanako）でお願いいたします。");
		expect(m.body.endsWith("Hanako Yamada")).toBe(true);
	});
});

test("composeLessonMessage names the style and leaves out an empty goal", () => {
	const m = composeLessonMessage(
		{
			style: "zouk",
			groupSize: "2",
			when: "Tuesday after 18:00",
			experience: "new",
			goal: "",
			name: "Sam",
			replyBy: "phone",
			replyTo: "090-1111-2222",
		},
		"en",
		[{ id: "zouk", name: "Brazilian zouk" }],
	);
	expect(m.subject).toBe("Private lesson request, Brazilian zouk");
	expect(m.body).toContain("Style: Brazilian zouk\nHow many people: 2 people\nDays and times: Tuesday after 18:00\nDance experience: New to dancing");
	expect(m.body).not.toContain("What it is for");
	expect(m.body).toContain("Please reply by phone: 090-1111-2222");
});

test("composePartyMessage includes the show choice", () => {
	const values = {
		date: "2026-12-05",
		guests: "12",
		style: "bachata",
		music: "playlist",
		show: "1",
		name: "Aki",
		replyBy: "email",
		replyTo: "aki@example.com",
	} as const;
	const en = composePartyMessage(values, "en");
	expect(en.body).toContain("Date: Sat 5 December\nGuests: 12 people\nLesson style: Bachata\nMusic: Your own playlist\nDance show: One dance");
	const ja = composePartyMessage(values, "ja");
	expect(ja.body).toContain("ダンスショー：1曲お願いします");
	expect(ja.body).toContain("人数：12名");
});

test("composeTopicMessage leaves blanks for the event booking", () => {
	const m = composeTopicMessage({ kind: "event", title: "Gabriel Palatchi, solo piano", date: "2026-11-27" }, "en");
	expect(m.body).toBe(
		"Hello Vida Latina,\n\nI would like to book for Gabriel Palatchi, solo piano on Fri 27 November.\n\nNumber of people: \nName: ",
	);
	expect(composeTopicMessage({ kind: "general" }, "ja").body).toBe("Vida Latina ご担当者様\n\n");
});

test("mailtoHref encodes the subject and body", () => {
	expect(mailtoHref("a@b.jp", { subject: "Venue & hire?", body: "Line 1\nLine 2" })).toBe(
		"mailto:a@b.jp?subject=Venue%20%26%20hire%3F&body=Line%201%0D%0ALine%202",
	);
});

test("normalizeHandle adds a single @", () => {
	expect(normalizeHandle("@@mio ")).toBe("@mio");
	expect(normalizeHandle("mio")).toBe("@mio");
});
