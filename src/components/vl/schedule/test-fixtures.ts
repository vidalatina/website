// Test data modelled on the November 2026 calendar in docs/content-inventory.md.
import { copy } from "@/data/copy";
import type { L10n, Lang, Night, PriceTier, Slot, Venue } from "@/data/types";
import type { NightTexts } from "./strings";
import { addDays, parseDay } from "@/lib/format";

export const venues: Venue[] = [
	{
		id: "studio",
		name: { ja: "Vida Latina 阿波座スタジオ", en: "Vida Latina, Awaza studio" },
		address: {
			ja: "〒550-0012 大阪市西区立売堀4丁目3−16 ピオーニビル7F",
			en: "Peony Building 7F, 4-3-16 Itachibori, Nishi-ku, Osaka 550-0012",
		},
		access: { ja: "大阪メトロ阿波座駅2番出口から徒歩2分", en: "2 minutes from Awaza Station exit 2" },
		mapUrl: "https://maps.google.com/?q=4-3-16+Itachibori+Nishi-ku+Osaka",
		isHome: true,
	},
	{
		id: "w-osaka",
		name: { ja: "W大阪 リビングルーム", en: "W Osaka, Living Room" },
		address: { ja: "大阪市中央区南船場4-1-3", en: "4-1-3 Minami Semba, Chuo-ku, Osaka" },
		mapUrl: "https://maps.google.com/?q=W+Osaka",
		isHome: false,
	},
	{
		id: "moxy-honmachi",
		name: { ja: "モクシー大阪本町", en: "Moxy Osaka Honmachi" },
		address: { ja: "大阪市中央区瓦町2-2-9", en: "2-2-9 Kawaramachi, Chuo-ku, Osaka" },
		mapUrl: "https://maps.google.com/?q=Moxy+Osaka+Honmachi",
		isHome: false,
	},
];

const tier = (id: string, en: string, ja: string, amount: number): PriceTier => ({
	id,
	label: { en, ja },
	amount,
});

const party = (start: string, end: string): Slot => ({
	start,
	end,
	label: { en: "Party", ja: "パーティー" },
	kind: "party",
	style: "social",
});

const twoClassPrices = [
	tier("two", "Two classes and party", "2クラス＋パーティー", 3500),
	tier("one", "One class and party", "1クラス＋パーティー", 3000),
	tier("party", "Party only", "パーティーのみ", 2000),
];
const oneClassPrices = [
	tier("class", "Class and party", "クラス＋パーティー", 3000),
	tier("party", "Party only", "パーティーのみ", 2000),
];

const closed = (date: string): Night => ({
	date,
	status: "closed",
	title: { en: "Closed", ja: "休み" },
	venue: "studio",
	styles: [],
	slots: [],
	prices: [],
	booking: "walk-in",
});

const specials: Record<string, Night> = {
	"2026-11-03": {
		date: "2026-11-03",
		status: "open",
		title: { en: "Open Stage Vol. 3", ja: "オープンステージ Vol.3" },
		venue: "studio",
		styles: ["show"],
		slots: [{ start: "18:30", label: { en: "Open stage", ja: "オープンステージ" }, kind: "show", style: "show" }],
		prices: [tier("audience", "Audience", "観覧", 3000)],
		booking: "required",
		note: { en: "Plus a ¥500 drink.", ja: "別途ドリンク代¥500。" },
		eventSlug: "open-stage-vol-3",
	},
	"2026-11-06": {
		date: "2026-11-06",
		status: "open",
		title: { en: "W Osaka Salsa & Latin Dance Night", ja: "W大阪 サルサ＆ラテンダンスナイト" },
		venue: "w-osaka",
		styles: ["salsa", "social"],
		slots: [
			{ start: "19:00", label: { en: "Beginner salsa lesson", ja: "初心者サルサレッスン" }, kind: "lesson", style: "salsa" },
			{ start: "20:00", end: "23:00", label: { en: "DJ party", ja: "DJパーティー" }, kind: "party", style: "social" },
		],
		prices: [tier("general", "General", "一般", 3000), tier("sofa", "Sofa seat", "ソファ席", 4000)],
		booking: "recommended",
		note: { en: "One drink, lesson, tax and service included.", ja: "1ドリンク、レッスン、税・サービス料込み。" },
	},
	"2026-11-14": {
		date: "2026-11-14",
		status: "private",
		title: { en: "Private event", ja: "貸切" },
		venue: "studio",
		styles: [],
		slots: [],
		prices: [],
		booking: "required",
	},
	"2026-11-20": {
		date: "2026-11-20",
		status: "open",
		title: { en: "Moxy Latin Dance Party", ja: "モクシー ラテンダンスパーティー" },
		venue: "moxy-honmachi",
		styles: ["salsa", "bachata", "social"],
		slots: [
			{ start: "19:00", label: { en: "Beginner salsa with Mio", ja: "初心者サルサ（Mio）" }, kind: "lesson", style: "salsa" },
			{ start: "19:30", label: { en: "Beginner bachata with Mio", ja: "初心者バチャータ（Mio）" }, kind: "lesson", style: "bachata" },
			{ start: "20:00", end: "23:00", label: { en: "Party with DJ Mio", ja: "DJ Mioのパーティー" }, kind: "party", style: "social" },
		],
		prices: [tier("entry", "Lesson, party and one drink", "レッスン＋パーティー＋1ドリンク", 2500)],
		booking: "recommended",
	},
	"2026-11-27": {
		date: "2026-11-27",
		status: "open",
		title: { en: "Gabriel Palatchi, solo piano", ja: "ガブリエル・パラッチ ピアノソロ" },
		venue: "studio",
		styles: ["show"],
		slots: [
			{ start: "19:00", label: { en: "Doors", ja: "開場" }, kind: "doors" },
			{ start: "20:00", label: { en: "Concert", ja: "開演" }, kind: "show", style: "show" },
		],
		prices: [tier("advance", "Booked", "予約", 4000), tier("door", "At the door", "当日", 4500)],
		booking: "recommended",
		note: { en: "Plus a ¥500 drink.", ja: "別途ドリンク代¥500。" },
		eventSlug: "gabriel-palatchi-solo-piano",
	},
};

function regular(date: string): Night {
	const d = parseDay(date);
	const dow = d.getUTCDay();
	const week = Math.ceil(d.getUTCDate() / 7);
	switch (dow) {
		case 2:
			return {
				date,
				status: "open",
				title: { en: "Bar time", ja: "バータイム" },
				venue: "studio",
				styles: ["social"],
				slots: [{ start: "19:00", end: "23:00", label: { en: "Bar and social dancing", ja: "バー＆ソーシャルダンス" }, kind: "party", style: "social" }],
				prices: [tier("bar", "Entry with one drink", "1ドリンク付き", 1500)],
				booking: "walk-in",
			};
		case 3: {
			const salsa = week % 2 === 1;
			return {
				date,
				status: "open",
				title: salsa ? { en: "Zouk and salsa", ja: "ズーク＆サルサ" } : { en: "Zouk and bachata", ja: "ズーク＆バチャータ" },
				venue: "studio",
				styles: ["zouk", salsa ? "salsa" : "bachata", "social"],
				slots: [
					{ start: "19:00", label: { en: "Zouk class", ja: "ズーククラス" }, kind: "lesson", style: "zouk" },
					salsa
						? { start: "20:00", label: { en: "Salsa class", ja: "サルサクラス" }, kind: "lesson", style: "salsa" }
						: { start: "20:00", label: { en: "Bachata class", ja: "バチャータクラス" }, kind: "lesson", style: "bachata" },
					party("21:00", "23:00"),
				],
				prices: twoClassPrices,
				booking: "walk-in",
			};
		}
		case 4: {
			const salsa = week % 2 === 1;
			return {
				date,
				status: "open",
				title: salsa ? { en: "Salsa On1", ja: "サルサ On1" } : { en: "Bachata", ja: "バチャータ" },
				venue: "studio",
				styles: [salsa ? "salsa" : "bachata", "social"],
				slots: [
					{
						start: "19:30",
						label: salsa ? { en: "Salsa On1 class", ja: "サルサOn1クラス" } : { en: "Bachata class", ja: "バチャータクラス" },
						kind: "lesson",
						style: salsa ? "salsa" : "bachata",
					},
					party("20:30", "23:00"),
				],
				prices: oneClassPrices,
				booking: "walk-in",
			};
		}
		case 5:
			return {
				date,
				status: "open",
				title: { en: "Bachata and salsa", ja: "バチャータ＆サルサ" },
				venue: "studio",
				styles: ["bachata", "salsa", "social"],
				slots: [
					{ start: "19:00", label: { en: "Bachata class", ja: "バチャータクラス" }, kind: "lesson", style: "bachata" },
					{ start: "20:00", label: { en: "Salsa class", ja: "サルサクラス" }, kind: "lesson", style: "salsa" },
					party("21:00", "24:00"),
				],
				prices: twoClassPrices,
				booking: "walk-in",
			};
		case 6: {
			const salsa = week % 2 === 1;
			return {
				date,
				status: "open",
				title: salsa ? { en: "Salsa Saturday", ja: "サルサの土曜日" } : { en: "Bachata Saturday", ja: "バチャータの土曜日" },
				venue: "studio",
				styles: [salsa ? "salsa" : "bachata", "social"],
				slots: [
					{
						start: "19:30",
						label: salsa ? { en: "Salsa class", ja: "サルサクラス" } : { en: "Bachata class", ja: "バチャータクラス" },
						kind: "lesson",
						style: salsa ? "salsa" : "bachata",
					},
					party("20:30", "24:00"),
				],
				prices: oneClassPrices,
				booking: "walk-in",
			};
		}
		default:
			return closed(date);
	}
}

export const novemberNights: Night[] = Array.from({ length: 30 }, (_, i) => {
	const date = addDays("2026-11-01", i);
	return specials[date] ?? regular(date);
});

export const nightOn = (date: string) => novemberNights.find((n) => n.date === date)!;

// Monday 23 to Sunday 29 November 2026.
export const weekNights = novemberNights.slice(22, 29);

export const TODAY = "2026-11-25";

/** The schedule's words in one language, as the shared form starts them. */
export function nightTexts(lang: Lang): NightTexts {
	const n = copy.shared.nights;
	const one = (text: L10n) => ({ text: text[lang] });
	return {
		closedTonight: one(n.closedTonight),
		closedOnDay: one(n.closedOnDay),
		privateTonight: one(n.privateTonight),
		privateOnDay: one(n.privateOnDay),
		privateNote: one(n.privateNote),
		closedNote: one(n.closedNote),
		booking: { required: one(n.booking.required), recommended: one(n.booking.recommended), "walk-in": one(n.booking["walk-in"]) },
		chooseDay: one(n.chooseDay),
	};
}
