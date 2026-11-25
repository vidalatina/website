// Test fixtures from docs/content-inventory.md (sections 2.1, 2.2, 2.3, 2.5, 2.7).
import type { L10n, PriceTier } from "@/data/types";
import type { GroupPriceGroup } from "./GroupPrices";
import type { HireRate } from "./HireRates";
import type { PartyPackageInfo } from "./PartyPackage";
import type { LessonPack, PrivateLessonPrice } from "./PrivateLessons";

export const wOsakaTiers: PriceTier[] = [
	{
		id: "general",
		label: { ja: "一般", en: "General" },
		amount: 3000,
		note: { ja: "1ドリンク、レッスン、パーティー込み", en: "One drink, the lesson and the party" },
		payUrl: "https://pay.example.com/w-general",
	},
	{
		id: "seated",
		label: { ja: "ソファ席", en: "Seated in the sofa area" },
		amount: 4000,
		note: { ja: "席に限りがあります", en: "Limited seats" },
	},
];

export const doorTiers: PriceTier[] = [
	{ id: "advance", label: { ja: "予約", en: "Booked" }, amount: 4000, note: { ja: "別途1ドリンク ¥500", en: "Plus a ¥500 drink" } },
	{ id: "door", label: { ja: "当日", en: "At the door" }, amount: 4500, note: { ja: "別途1ドリンク ¥500", en: "Plus a ¥500 drink" } },
];

export const groupNote: L10n = {
	ja: "どの料金にも1ドリンクが含まれます。",
	en: "Every price includes one drink.",
};

export const groupRows: GroupPriceGroup[] = [
	{
		id: "tue",
		title: { ja: "火曜日 バータイム", en: "Tuesday, bar time" },
		times: { ja: "19:00〜23:00 レッスンなし、予約不要", en: "19:00 to 23:00. No class, no booking." },
		tiers: [{ id: "tue-bar", label: { ja: "バータイム", en: "Bar and social dancing" }, amount: 1500 }],
	},
	{
		id: "wed-fri",
		title: { ja: "水曜日・金曜日", en: "Wednesday and Friday" },
		times: {
			ja: "レッスン2本（19:00・20:00）のあと、パーティー",
			en: "Two classes, at 19:00 and 20:00, then the party",
		},
		tiers: [
			{ id: "wf-two", label: { ja: "レッスン2本＋パーティー", en: "Two classes and the party" }, amount: 3500 },
			{ id: "wf-one", label: { ja: "レッスン1本＋パーティー", en: "One class and the party" }, amount: 3000 },
			{ id: "wf-party", label: { ja: "パーティーのみ", en: "Party only" }, amount: 2000 },
		],
	},
	{
		id: "thu-sat",
		title: { ja: "木曜日・土曜日", en: "Thursday and Saturday" },
		times: { ja: "19:30 レッスン、20:30 パーティー", en: "Class at 19:30, party from 20:30" },
		tiers: [
			{ id: "ts-class", label: { ja: "レッスン＋パーティー", en: "Class and party" }, amount: 3000 },
			{ id: "ts-party", label: { ja: "パーティーのみ", en: "Party only" }, amount: 2000 },
		],
	},
];

export const privatePrices: PrivateLessonPrice[] = [
	{ people: 1, amount: 15000 },
	{ people: 2, amount: 11000 },
	{ people: 3, amount: 9000 },
	{ people: 4, amount: 8000 },
	{ people: 5, orMore: true },
];

export const packs: LessonPack[] = [
	{
		id: "pack-5",
		label: { ja: "5回券", en: "5 lessons" },
		lessons: 5,
		discountPercent: 5,
		validity: { ja: "有効期限6か月", en: "Valid for 6 months" },
	},
	{
		id: "pack-10",
		label: { ja: "10回券", en: "10 lessons" },
		lessons: 10,
		discountPercent: 10,
		validity: { ja: "有効期限12か月", en: "Valid for 12 months" },
		payUrl: "https://pay.example.com/pack-10",
	},
];

export const privateStyles: L10n[] = [
	{ ja: "サルサ（On1）", en: "Salsa On1" },
	{ ja: "バチャータ", en: "Bachata" },
	{ ja: "ブラジリアン・ズーク", en: "Brazilian zouk" },
	{ ja: "キゾンバ", en: "Kizomba" },
	{ ja: "ブラジリアン・サンバ", en: "Brazilian samba" },
	{ ja: "レディーススタイリング", en: "Ladies styling" },
	{ ja: "ラテンフィットネス", en: "Latin fitness" },
];

export const privateReasons: L10n[] = [
	{ ja: "自分のペースや都合のよい時間で習いたい", en: "Learning at your own pace, at a time that suits you" },
	{ ja: "早く上達したい、グループレッスンの復習をしたい", en: "Faster progress, or going over a group class again" },
	{ ja: "スタイリングやリードを細かく見てほしい", en: "Detailed work on styling or leading" },
	{ ja: "結婚式のダンスや競技会の準備", en: "A wedding dance, or getting ready for a competition" },
	{ ja: "インストラクターを目指している", en: "Training to teach professionally" },
];

export const privateNote: L10n = {
	ja: "LennyとMioの2人で教えます。どちらか1人をご希望の場合も料金は同じです。",
	en: "Lenny and Mio teach together. The price is the same if you ask for only one of them.",
};

export const hireRates: HireRate[] = [
	{ id: "half", label: { ja: "半日", en: "Half day" }, hours: 6, amount: 60000 },
	{ id: "full", label: { ja: "1日", en: "Full day" }, hours: 12, amount: 90000 },
];

export const hireNote: L10n = {
	ja: "税込み。照明、音響、グランドピアノ、ドラムセット、バーカウンターも使えます。ご来場の方お一人につき1ドリンク（¥500）が別途かかります。受付スタッフもご相談ください。",
	en: "Tax included, with the lighting, sound, grand piano, drum kit and bar. Each guest adds one ¥500 drink; further drinks are paid at the bar. Reception staff on request.",
};

export const party: PartyPackageInfo = {
	perPerson: 3000,
	minGuests: 10,
	maxGuests: 80,
	lessonHours: 1,
	partyHours: 2,
	days: { ja: "月・火・木・土曜日（ご相談ください）", en: "Monday, Tuesday, Thursday and Saturday, by arrangement" },
	styles: {
		ja: "サルサ、バチャータ、ブラジリアン・ズーク、キゾンバから",
		en: "Salsa, bachata, Brazilian zouk or kizomba",
	},
	showPerDance: 5000,
	maxShowDances: 2,
};
