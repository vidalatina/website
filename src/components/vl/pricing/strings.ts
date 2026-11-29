import type { Lang } from "@/data/types";

export const strings = {
	ja: {
		item: "内容",
		price: "料金",
		buy: "購入する",
		perPersonHour: "1時間あたり、お一人の料金",
		people: (n: number) => `${n}名`,
		peopleOrMore: (n: number) => `${n}名以上`,
		ask: "お問い合わせください",
		packsTitle: "回数券",
		packDiscount: (pct: number) => `${pct}%オフ`,
		stylesTitle: "教えられるスタイル",
		reasonsTitle: "こんな方に",
		askDate: "日程を相談する",
		hours: (h: number) => `${h}時間`,
	},
	en: {
		item: "Item",
		price: "Price",
		buy: "Buy",
		perPersonHour: "Per person, per hour",
		people: (n: number) => (n === 1 ? "1 person" : `${n} people`),
		peopleOrMore: (n: number) => `${n} or more`,
		ask: "Ask us",
		packsTitle: "Lesson packs",
		packDiscount: (pct: number) => `${pct}% off`,
		stylesTitle: "Styles we teach",
		reasonsTitle: "Good for",
		askDate: "Ask about a date",
		hours: (h: number) => (h === 1 ? "1 hour" : `${h} hours`),
	},
} satisfies Record<Lang, unknown>;

export const s = (lang: Lang) => strings[lang];
