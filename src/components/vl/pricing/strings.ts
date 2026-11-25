import { editable } from "@/content/ui";
import type { Lang } from "@/data/types";
import { formatYen } from "@/lib/format";

export const strings = {
	ja: {
		item: "内容",
		price: "料金",
		action: "お支払い",
		buy: "購入する",
		perPersonHour: "1時間あたり、お一人の料金",
		people: (n: number) => `${n}名`,
		peopleOrMore: (n: number) => `${n}名以上`,
		ask: "お問い合わせください",
		privateTitle: "プライベートレッスン",
		packsTitle: "回数券",
		packDiscount: (pct: number) => `${pct}%オフ`,
		stylesTitle: "教えられるスタイル",
		reasonsTitle: "こんな方に",
		askDate: "日程を相談する",
		hireTitle: "レンタル料金",
		hours: (h: number) => `${h}時間`,
		from: "〜",
		party: {
			title: "プライベート・ラテンパーティー",
			lead: (lesson: number, party: number) =>
				`お好きなスタイルで${lesson}時間のレッスン、そのあと${party}時間のパーティー。音楽はDJにおまかせいただくか、皆さんのSpotifyプレイリストでもどうぞ。`,
			perPerson: "お一人あたり、1ドリンク込み",
			minimum: (n: number) => `${n}名様から`,
			days: "開催できる曜日",
			stylesLabel: "スタイル",
			show: (amount: number) => `レニーとミオのダンスショーを追加できます。1曲${formatYen(amount)}`,
			estimateTitle: "料金の目安",
			guests: "人数",
			guestsHint: (min: number, max: number) => `${min}〜${max}名`,
			decrease: "1名減らす",
			increase: "1名増やす",
			shows: "ダンスショー",
			showOption: (n: number) => (n === 0 ? "なし" : `${n}曲`),
			total: "合計の目安",
			breakdown: (guests: number, per: number, shows: number, showPer: number) =>
				`${guests}名 × ${formatYen(per)}` +
				(shows ? `＋ショー${shows}曲 × ${formatYen(showPer)}` : ""),
			estimateNote: "目安です。日程と内容が決まったら、正式な金額をお知らせします。",
			ask: "日程を相談する",
		},
	},
	en: {
		item: "Item",
		price: "Price",
		action: "Payment",
		buy: "Buy",
		perPersonHour: "Per person, per hour",
		people: (n: number) => (n === 1 ? "1 person" : `${n} people`),
		peopleOrMore: (n: number) => `${n} or more`,
		ask: "Ask us",
		privateTitle: "Private lessons",
		packsTitle: "Lesson packs",
		packDiscount: (pct: number) => `${pct}% off`,
		stylesTitle: "Styles we teach",
		reasonsTitle: "Good for",
		askDate: "Ask about a date",
		hireTitle: "Rental rates",
		hours: (h: number) => (h === 1 ? "1 hour" : `${h} hours`),
		from: "from",
		party: {
			title: "Private Latin party",
			lead: (lesson: number, party: number) =>
				`A ${lesson}-hour lesson in the style your group picks, then a ${party}-hour party. Our DJ plays, or bring your own Spotify playlist.`,
			perPerson: "per person, with a drink",
			minimum: (n: number) => `For ${n} people or more`,
			days: "Days",
			stylesLabel: "Styles",
			show: (amount: number) => `Add a dance show by Lenny and Mio: ${formatYen(amount)} per dance.`,
			estimateTitle: "Estimate your party",
			guests: "Guests",
			guestsHint: (min: number, max: number) => `${min} to ${max} people`,
			decrease: "One guest fewer",
			increase: "One more guest",
			shows: "Dance show",
			showOption: (n: number) => (n === 0 ? "None" : n === 1 ? "1 dance" : `${n} dances`),
			total: "Estimated total",
			breakdown: (guests: number, per: number, shows: number, showPer: number) =>
				`${guests} × ${formatYen(per)}` +
				(shows ? `, plus ${shows === 1 ? "1 dance" : `${shows} dances`} × ${formatYen(showPer)}` : ""),
			estimateNote: "An estimate. We confirm the exact price once the date and plan are set.",
			ask: "Ask about a date",
		},
	},
} satisfies Record<Lang, unknown>;

export const s = (lang: Lang) => strings[lang];

editable("pricing", strings);
