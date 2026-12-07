// Test fixtures from docs/content-inventory.md (sections 2.1, 2.2, 2.3, 2.5, 2.7).
import { texts } from "@/test/texts";
import type { L10n, Lang, Shown } from "@/data/types";
import type { GroupPriceGroup } from "./GroupPrices";
import type { HireRate } from "./HireRates";
import type { PrivateLessonPrice } from "./PrivateLessons";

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

const packs = [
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

export const hireRates = (lang: Lang): HireRate[] => [
	{ id: "half", name: { text: { ja: "6時間", en: "6 hours" }[lang] }, label: { text: { ja: "半日", en: "Half day" }[lang] }, amount: 60000 },
	{ id: "full", name: { text: { ja: "12時間", en: "12 hours" }[lang] }, label: { text: { ja: "1日", en: "Full day" }[lang] }, amount: 90000 },
];

export const hireNotes = (lang: Lang): Shown[] =>
	[
		{ ja: "料金はすべて税込です。", en: "All rates include tax." },
		{
			ja: "ご来場の方お一人につき1ドリンク（¥500）が別途かかります。\n受付スタッフもご相談ください。",
			en: "Each guest adds one ¥500 drink; further drinks are paid at the bar.\nReception staff on request.",
		},
	].map((note) => ({ text: note[lang] }));

/** The private lesson cards' props in one language. */
export function privateLessons(lang: Lang) {
	const one = (text: L10n): Shown => ({ text: text[lang] });
	const t = texts.privateLesson;
	return {
		texts: {
			perPersonHour: one(t.perPersonHour),
			packsTitle: one(t.packsTitle),
			stylesTitle: one(t.stylesTitle),
			reasonsTitle: one(t.reasonsTitle),
			askDate: one(t.askDate),
		},
		prices: privatePrices,
		packs: packs.map((pack) => ({ ...pack, label: one(pack.label), validity: one(pack.validity) })),
		styles: privateStyles.map(one),
		reasons: privateReasons.map(one),
		note: one(privateNote),
		requestHref: "https://ig.me/m/vidalatinajapan",
	};
}
