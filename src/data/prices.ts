import type { DanceStyle, L10n, PriceTier, VenueId } from "@/data/types";

/* Weekly group nights. Every price includes one drink. */

const withDrink: L10n = { ja: "1ドリンク付き", en: "Includes one drink" };

export const tiers = {
	barTime: [
		{ id: "entry", label: { ja: "入場(バータイム)", en: "Entry (bar time)" }, amount: 1500, note: withDrink },
	],
	twoClasses: [
		{
			id: "two-classes",
			label: { ja: "2レッスン+パーティー", en: "Two classes and party" },
			amount: 3500,
			note: withDrink,
		},
		{
			id: "one-class",
			label: { ja: "1レッスン+パーティー", en: "One class and party" },
			amount: 3000,
			note: withDrink,
		},
		{ id: "party", label: { ja: "パーティーのみ", en: "Party only" }, amount: 2000, note: withDrink },
	],
	oneClass: [
		{
			id: "class-party",
			label: { ja: "レッスン+パーティー", en: "Class and party" },
			amount: 3000,
			note: withDrink,
		},
		{ id: "party", label: { ja: "パーティーのみ", en: "Party only" }, amount: 2000, note: withDrink },
	],
	wOsaka: [
		{
			id: "general",
			label: { ja: "一般", en: "General" },
			amount: 3000,
			note: {
				ja: "レッスン、パーティー、1ドリンク、税・サービス料15%込み",
				en: "Lesson, party and one drink, with tax and the 15% service charge",
			},
		},
		{
			id: "sofa",
			label: { ja: "ソファ席", en: "Seat in the sofa area" },
			amount: 4000,
			note: {
				ja: "レッスン、パーティー、1ドリンク、税・サービス料15%込み",
				en: "Lesson, party and one drink, with tax and the 15% service charge",
			},
		},
	],
	moxy: [
		{
			id: "general",
			label: { ja: "レッスン+パーティー", en: "Lesson and party" },
			amount: 2500,
			note: {
				ja: "1ドリンク付き。お食事は別料金でご注文いただけます。",
				en: "Includes one drink. Food is available at extra cost.",
			},
		},
	],
} satisfies Record<string, PriceTier[]>;

export interface GroupPriceRow {
	id: string;
	/**
	 * The day, such as "Wednesday". A night away from the studio is headed by the Fridays it falls on, from
	 * the weekly schedule ("1st Friday of the month"); its `day` here is only used without one.
	 */
	day: L10n;
	title: L10n;
	venue: VenueId;
	styles: DanceStyle[];
	tiers: PriceTier[];
	/** Something the weekly schedule does not say, under the lines that give each night's weeks. */
	note?: L10n;
	/** The night hour by hour, from the weekly schedule (`scheduleRows()`). */
	hours?: { start: string; end?: string; label: L10n }[];
	/**
	 * Which classes run on which weeks, one line per night, from the weekly schedule (`scheduleRows()`), each with
	 * the dashboard entry of its night ("collection:slug") when it has one.
	 */
	lines?: (L10n & { entry?: string })[];
	/** The weekly night its hours come from, as "collection:slug". Set when the dashboard has one. */
	edit?: string;
}

export const groupPrices: GroupPriceRow[] = [
	{
		id: "tuesday",
		day: { ja: "火曜日", en: "Tuesday" },
		title: { ja: "バータイム&ラテンダンス・ソーシャル", en: "Bar time and social dancing" },
		venue: "studio",
		styles: ["social"],
		tiers: tiers.barTime,
		note: { ja: "レッスンはありません。予約不要です。", en: "No class. No booking needed." },
	},
	{
		id: "wednesday",
		day: { ja: "水曜日", en: "Wednesday" },
		title: {
			ja: "ズーク、サルサまたはバチャータ、パーティー",
			en: "Zouk, then salsa or bachata, then party",
		},
		venue: "studio",
		styles: ["zouk", "salsa", "bachata"],
		tiers: tiers.twoClasses,
	},
	{
		id: "thursday",
		day: { ja: "木曜日", en: "Thursday" },
		title: { ja: "サルサ(On1)またはバチャータ、パーティー", en: "Salsa On1 or bachata, then party" },
		venue: "studio",
		styles: ["salsa", "bachata"],
		tiers: tiers.oneClass,
	},
	{
		id: "friday",
		day: { ja: "金曜日(スタジオ)", en: "Friday at the studio" },
		title: { ja: "バチャータ、サルサ、パーティー", en: "Bachata, then salsa, then party" },
		venue: "studio",
		styles: ["bachata", "salsa"],
		tiers: tiers.twoClasses,
	},
	{
		id: "saturday",
		day: { ja: "土曜日", en: "Saturday" },
		title: { ja: "バチャータまたはサルサ、パーティー", en: "Bachata or salsa, then party" },
		venue: "studio",
		styles: ["bachata", "salsa"],
		tiers: tiers.oneClass,
		note: { ja: "特別イベントになる土曜日もあります。", en: "Some Saturdays are special events instead." },
	},
	{
		id: "w-osaka",
		day: { ja: "毎月1回の金曜日", en: "One Friday a month" },
		title: { ja: "W大阪 サルサ&ラテンダンスナイト", en: "W Osaka Salsa & Latin Dance Night" },
		venue: "w-osaka",
		styles: ["salsa"],
		tiers: tiers.wOsaka,
		note: {
			ja: "通常は第1金曜日ですが、ホテルの都合で変わる月があります。",
			en: "Usually the 1st Friday, though the hotel sometimes moves it.",
		},
	},
	{
		id: "moxy",
		day: { ja: "第3金曜日", en: "3rd Friday" },
		title: { ja: "モクシー ラテンダンスパーティー", en: "Moxy Latin Dance Party" },
		venue: "moxy-honmachi",
		styles: ["salsa", "bachata"],
		tiers: tiers.moxy,
	},
];

/* Private lessons, revised May 2024. */

export const privateLessonPrices: PriceTier[] = [
	{ id: "1", label: { ja: "1名", en: "1 person" }, amount: 15000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "2", label: { ja: "2名", en: "2 people" }, amount: 10000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "3", label: { ja: "3名", en: "3 people" }, amount: 9000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "4", label: { ja: "4名", en: "4 people" }, amount: 8000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
];

/* Venue hire. All rates include tax. */

export const hireRates = {
	tiers: [
		{
			id: "2h",
			label: { ja: "2時間", en: "2 hours" },
			amount: 24000,
			note: { ja: "ご利用は2時間からです。", en: "The minimum rental is 2 hours." },
		},
		{ id: "3h", label: { ja: "3時間", en: "3 hours" }, amount: 36000 },
		{ id: "half-day", label: { ja: "6時間", en: "6 hours" }, amount: 60000 },
		{ id: "full-day", label: { ja: "12時間", en: "12 hours" }, amount: 90000 },
	] satisfies PriceTier[],
};
