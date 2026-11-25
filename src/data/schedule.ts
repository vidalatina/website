import { getEvent } from "@/data/events";
import { tiers } from "@/data/prices";
import type { L10n, Night, PriceTier, Slot } from "@/data/types";
import { addDays, parseDay } from "@/lib/format";

/* Building blocks */

const styleName: Record<"salsa" | "bachata" | "zouk", L10n> = {
	salsa: { ja: "サルサ", en: "Salsa" },
	bachata: { ja: "バチャータ", en: "Bachata" },
	zouk: { ja: "ズーク", en: "Zouk" },
};

const lesson = (start: string, end: string, style: "salsa" | "bachata" | "zouk"): Slot => ({
	start,
	end,
	label: style === "salsa" ? { ja: "サルサ(On1)", en: "Salsa On1" } : styleName[style],
	kind: "lesson",
	style,
});

const party = (start: string, end: string): Slot => ({
	start,
	end,
	label: { ja: "パーティー", en: "Party" },
	kind: "party",
	style: "social",
});

const studioClosedForHotel: L10n = {
	ja: "この日、阿波座のスタジオはお休みです。",
	en: "The Awaza studio is closed tonight.",
};

const base = (date: string): Omit<Night, "title" | "status"> => ({
	date,
	venue: "studio",
	styles: [],
	slots: [],
	prices: [],
	booking: "walk-in",
});

const closed = (date: string, note?: L10n): Night => ({
	...base(date),
	status: "closed",
	title: { ja: "定休日", en: "Closed" },
	...(note ? { note } : {}),
});

const barTime = (date: string): Night => ({
	...base(date),
	status: "open",
	title: { ja: "バータイム&ラテンダンス・ソーシャル", en: "Bar time and social dancing" },
	styles: ["social"],
	slots: [
		{
			start: "19:00",
			end: "23:00",
			label: { ja: "バータイム&ソーシャルダンス", en: "Bar time and social dancing" },
			kind: "party",
			style: "social",
		},
	],
	prices: tiers.barTime,
	note: { ja: "レッスンはありません。予約不要です。", en: "No class tonight. No booking needed." },
});

const wednesday = (date: string, second: "salsa" | "bachata"): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `ズーク&${styleName[second].ja}、パーティー`,
		en: `Zouk and ${styleName[second].en.toLowerCase()}, then party`,
	},
	styles: ["zouk", second],
	slots: [lesson("19:00", "20:00", "zouk"), lesson("20:00", "21:00", second), party("21:00", "23:00")],
	prices: tiers.twoClasses,
});

const thursday = (date: string, style: "salsa" | "bachata"): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `${style === "salsa" ? "サルサ(On1)" : "バチャータ"}レッスン&パーティー`,
		en: `${style === "salsa" ? "Salsa On1" : "Bachata"} class and party`,
	},
	styles: [style],
	slots: [lesson("19:30", "20:30", style), party("20:30", "23:00")],
	prices: tiers.oneClass,
});

const fridayStudio = (date: string, note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: { ja: "バチャータ&サルサ、パーティー", en: "Bachata and salsa, then party" },
	styles: ["bachata", "salsa"],
	slots: [lesson("19:00", "20:00", "bachata"), lesson("20:00", "21:00", "salsa"), party("21:00", "24:00")],
	prices: tiers.twoClasses,
	...(note ? { note } : {}),
});

const saturday = (date: string, style: "salsa" | "bachata", note?: L10n): Night => ({
	...base(date),
	status: "open",
	title: {
		ja: `${style === "salsa" ? "サルサ(On1)" : "バチャータ"}レッスン&パーティー`,
		en: `${style === "salsa" ? "Salsa On1" : "Bachata"} class and party`,
	},
	styles: [style],
	slots: [lesson("19:30", "20:30", style), party("20:30", "24:00")],
	prices: tiers.oneClass,
	...(note ? { note } : {}),
});

const wOsaka = (date: string, vol?: number): Night => ({
	...base(date),
	status: "open",
	venue: "w-osaka",
	title: {
		ja: `W大阪 サルサ&ラテンダンスナイト${vol ? ` Vol.${vol}` : ""}`,
		en: `W Osaka Salsa & Latin Dance Night${vol ? ` Vol.${vol}` : ""}`,
	},
	styles: ["salsa"],
	slots: [
		{
			start: "19:00",
			end: "20:00",
			label: { ja: "初心者向けサルサレッスン", en: "Beginner salsa lesson" },
			kind: "lesson",
			style: "salsa",
		},
		{ start: "20:00", end: "23:00", label: { ja: "DJパーティー", en: "DJ party" }, kind: "party", style: "social" },
	],
	prices: tiers.wOsaka,
	booking: "recommended",
	note: studioClosedForHotel,
});

const moxy = (date: string, vol?: number): Night => ({
	...base(date),
	status: "open",
	venue: "moxy-honmachi",
	title: {
		ja: `モクシー ラテンダンスパーティー${vol ? ` Vol.${vol}` : ""}`,
		en: `Moxy Latin Dance Party${vol ? ` Vol.${vol}` : ""}`,
	},
	styles: ["salsa", "bachata"],
	slots: [
		{ start: "19:00", end: "19:30", label: { ja: "初心者向けサルサ", en: "Beginner salsa" }, kind: "lesson", style: "salsa" },
		{
			start: "19:30",
			end: "20:00",
			label: { ja: "初心者向けバチャータ", en: "Beginner bachata" },
			kind: "lesson",
			style: "bachata",
		},
		{ start: "20:00", end: "23:00", label: { ja: "DJ Mioのパーティー", en: "Party with DJ Mio" }, kind: "party", style: "social" },
	],
	prices: tiers.moxy,
	booking: "recommended",
	note: studioClosedForHotel,
});

/** A night that is a special event: its details come from the event record. */
const fromEvent = (date: string, slug: string, note?: L10n): Night => {
	const event = getEvent(slug);
	if (!event) throw new Error(`Unknown event: ${slug}`);
	return {
		date,
		status: "open",
		title: event.title,
		venue: event.venue,
		styles: event.styles,
		slots: event.slots,
		prices: event.prices,
		booking: event.booking,
		eventSlug: event.slug,
		...(note ? { note } : event.venue !== "studio" ? { note: studioClosedForHotel } : {}),
	};
};

/* The recurring weekly pattern */

/** 1 for days 1-7, 2 for 8-14, and so on. */
const weekOfMonth = (date: string) => Math.ceil(parseDay(date).getUTCDate() / 7);

export const patternNight = (date: string): Night => {
	const day = parseDay(date).getUTCDay();
	const week = weekOfMonth(date);
	const odd = week % 2 === 1;
	switch (day) {
		case 2:
			return barTime(date);
		case 3:
			return wednesday(date, odd ? "salsa" : "bachata");
		case 4:
			return thursday(date, odd ? "salsa" : "bachata");
		case 5:
			if (week === 1) return wOsaka(date);
			if (week === 3) return moxy(date);
			return fridayStudio(date);
		case 6:
			return saturday(date, odd ? "bachata" : "salsa");
		default:
			return closed(date);
	}
};

/* Dated exceptions, as printed on the studio's November and December 2026 calendars */

const overrides: Record<string, (date: string) => Night> = {
	"2026-11-03": (date) => ({
		...base(date),
		status: "open",
		title: { ja: "オープンステージ Vol.3、夜はバータイム", en: "Open Stage Vol.3, then bar time" },
		styles: ["show", "social"],
		slots: [
			{ start: "15:00", label: { ja: "オープンステージ Vol.3", en: "Open Stage Vol.3" }, kind: "show", style: "show" },
			{
				start: "19:00",
				end: "23:00",
				label: { ja: "バータイム&ソーシャルダンス", en: "Bar time and social dancing" },
				kind: "party",
				style: "social",
			},
		],
		prices: [
			{
				id: "audience",
				label: { ja: "オープンステージ観覧", en: "Open Stage audience" },
				amount: 3000,
				note: { ja: "別途ドリンク500円・要予約", en: "Plus a ¥500 drink, booking essential" },
			},
			{
				id: "performer",
				label: { ja: "オープンステージ出演", en: "Open Stage performer" },
				amount: 3500,
				note: {
					ja: "チャージと1ドリンク込み。2曲目は追加1,500円。",
					en: "Cover and one drink. A second piece is ¥1,500 more.",
				},
			},
			...tiers.barTime,
		] satisfies PriceTier[],
		booking: "required",
		note: {
			ja: "文化の日の祝日。オープンステージは要予約、19:00からのバータイムは予約不要です。",
			en: "Culture Day holiday. Book for the Open Stage; bar time from 19:00 needs no booking.",
		},
	}),
	"2026-11-06": (date) => wOsaka(date, 21),
	"2026-11-14": (date) =>
		saturday(date, "salsa", {
			ja: "11:00〜17:00はプライベートイベントのため貸切です。夜のレッスンとパーティーは通常どおり開催します。",
			en: "The studio is booked for a private event from 11:00 to 17:00. The evening class and party run as usual.",
		}),
	"2026-11-20": (date) => moxy(date, 6),
	"2026-11-21": (date) => fromEvent(date, "latin-potluck-party-2026-11"),
	"2026-11-23": (date) =>
		fromEvent(date, "holiday-night-2026-11-23", {
			ja: "勤労感謝の日。祝日のため月曜日ですが営業します。",
			en: "Labour Thanksgiving Day: open on a Monday for the holiday.",
		}),
	"2026-11-27": (date) => fromEvent(date, "gabriel-palatchi-solo-piano"),
	"2026-12-04": (date) =>
		fridayStudio(date, {
			ja: "今月のW大阪は12月11日です。この日はスタジオで通常どおり開催します。",
			en: "W Osaka moves to 11 December this month, so the studio is open tonight.",
		}),
	"2026-12-11": (date) => fromEvent(date, "w-osaka-latin-night-vol-22"),
	"2026-12-18": (date) => fromEvent(date, "moxy-latin-dance-party-vol-7"),
	"2026-12-19": (date) => fromEvent(date, "jazz-book-lounge-vol-1"),
	"2026-12-20": (date) =>
		fromEvent(date, "lingo-puppet-theatre-christmas-2026", {
			ja: "昼間の子ども向け公演です。夜は営業していません。",
			en: "A daytime show for children. There is no evening programme.",
		}),
	"2026-12-26": (date) => fromEvent(date, "gozalo-latin-flamenco-trio"),
	"2026-12-31": (date) => fromEvent(date, "new-years-eve-latin-party-2026"),
};

/* Public API */

export const getNight = (date: string): Night => (overrides[date] ?? patternNight)(date);

export const getNights = (from: string, days: number): Night[] =>
	Array.from({ length: days }, (_, i) => getNight(addDays(from, i)));

/** Every day of a month; `month` is 1-12. */
export const getMonth = (year: number, month: number): Night[] => {
	const first = `${year}-${String(month).padStart(2, "0")}-01`;
	const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
	return getNights(first, length);
};
