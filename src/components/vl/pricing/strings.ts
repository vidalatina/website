import type { Lang } from "@/data/types";

const strings = {
	ja: {
		item: "内容",
		price: "料金",
		buy: "購入する",
		people: (n: number) => `${n}名`,
		peopleOrMore: (n: number) => `${n}名以上`,
		ask: "お問い合わせください",
		packDiscount: (pct: number) => `${pct}%オフ`,
		askDate: "日程を相談する",
		hours: (h: number) => `${h}時間`,
	},
	en: {
		item: "Item",
		price: "Price",
		buy: "Buy",
		people: (n: number) => (n === 1 ? "1 person" : `${n} people`),
		peopleOrMore: (n: number) => `${n} or more`,
		ask: "Ask us",
		packDiscount: (pct: number) => `${pct}% off`,
		askDate: "Ask about a date",
		hours: (h: number) => (h === 1 ? "1 hour" : `${h} hours`),
	},
} satisfies Record<Lang, unknown>;

export const s = (lang: Lang) => strings[lang];
