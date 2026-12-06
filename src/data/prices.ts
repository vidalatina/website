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

/** A line of a night card: a night's classes and weeks, and the dashboard entry ("collection:slug") a click opens in edit mode. */
export type WeekLine = L10n & { entry?: string };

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
	/** Which classes run on which weeks, one line per night, from the weekly schedule (`scheduleRows()`). */
	lines?: WeekLine[];
	/**
	 * Nights that alternate by week at different hours, in place of `hours` and `lines`: one timetable for each set
	 * of hours, its nights' lines above them (`scheduleRows()`).
	 */
	timetables?: { lines: WeekLine[]; hours: { start: string; end?: string; label: L10n }[]; edit?: string }[];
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

/* One text, so it is typed over on the page as a whole. */
export const privateLessonRules: L10n = {
	ja: "レッスンは1時間。レニーとミオのふたりで教えます。どちらか1人をご希望の場合も料金は同じです。キャンセルはご予約の48時間前までにお願いします。それ以降はデポジットをお返しできません。",
	en: "Each lesson is one hour, taught by Lenny and Mio together. The price is the same if you ask for only one of them. Cancel at least 48 hours before your lesson; after that the deposit is not refunded.",
};

export interface LessonPack {
	id: string;
	lessons: number;
	label: L10n;
	/** How long the pack can be used, as the page words it. */
	validity: L10n;
	/** What it saves, as the page words it. */
	saving: L10n;
}

export const lessonPacks: LessonPack[] = [
	{
		id: "pack-5",
		lessons: 5,
		label: { ja: "5回パック", en: "5 lessons" },
		validity: { ja: "有効期限6か月", en: "Valid for 6 months" },
		saving: { ja: "10%オフ", en: "10% off" },
	},
	{
		id: "pack-10",
		lessons: 10,
		label: { ja: "10回パック", en: "10 lessons" },
		validity: { ja: "有効期限12か月", en: "Valid for 12 months" },
		saving: { ja: "15%オフ", en: "15% off" },
	},
];

export const privateStyles: L10n[] = [
	{ ja: "サルサ(On1)", en: "Salsa On1" },
	{ ja: "バチャータ", en: "Bachata" },
	{ ja: "ブラジリアン・ズーク", en: "Brazilian zouk" },
	{ ja: "キゾンバ", en: "Kizomba" },
	{ ja: "ブラジリアン・サンバ", en: "Brazilian samba" },
	{ ja: "レディーススタイリング", en: "Ladies styling" },
	{ ja: "ラテンフィットネス", en: "Latin fitness" },
];

export const privateLessonReasons: L10n[] = [
	{ ja: "早く上達したい", en: "You want to progress faster" },
	{ ja: "グループレッスンの内容を復習したい", en: "You want to go over what you learned in group classes" },
	{ ja: "自分のペースや都合のいい時間で習いたい", en: "You want your own pace, at times that suit you" },
	{ ja: "スタイリングやリードを細かく見てほしい", en: "You want detailed work on styling or leading" },
	{ ja: "結婚式でダンスを披露したい", en: "You are preparing a wedding dance" },
	{ ja: "競技会に向けて準備したい", en: "You are preparing for a competition" },
	{ ja: "プロのインストラクターを目指している", en: "You want to teach professionally" },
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
	drinkPerGuest: 500,
	/* Also shown on its own on the home page. */
	taxNote: { ja: "料金はすべて税込です。", en: "All rates include tax." },
	/* One text, drawn with the line breaks the studio types: one note per line. */
	note: {
		ja: "別途　1ドリンク ¥500 x 人数分\n(2杯目からの追加ドリンクはキャッシュオンでバーで直接購入をお願い致します。)\n時間帯は柔軟に調整できます。\nご希望があれば受付スタッフもご用意します。",
		en: "Plus 1 drink @ 500yen per person (Additional drinks can be purchased at the bar)\nTime slots are flexible.\nReception staff are included on request.",
	} satisfies L10n,
};

export interface HireSpec {
	id: string;
	label: L10n;
	/** A short figure, such as "80 m²" or "40". */
	value: L10n;
	/** Under the figure on the Venue Hire page, such as what the seats are for. */
	note?: L10n;
}

/**
 * The room's sizes and capacity, the one place they are kept: the home page's hire card shows the label and
 * figure of the first four, the Venue Hire page each figure with its note (the floor is the main room's).
 */
export const hireSpecs: HireSpec[] = [
	{ id: "main-room", label: { ja: "メインフロア", en: "Main room" }, value: { ja: "80㎡", en: "80 m²" } },
	{
		id: "dressing-room",
		label: { ja: "控室", en: "Dressing room" },
		value: { ja: "10㎡", en: "10 m²" },
		note: { ja: "ドレッサー付き", en: "With dressing tables" },
	},
	{
		id: "seated",
		label: { ja: "着席", en: "Seated" },
		value: { ja: "40名", en: "40" },
		note: { ja: "コンサート、発表会", en: "Concerts and recitals" },
	},
	{
		id: "standing",
		label: { ja: "立席", en: "Standing" },
		value: { ja: "80名", en: "80" },
		note: { ja: "ダンスパーティー", en: "Dance parties" },
	},
	{ id: "floor", label: { ja: "階数", en: "Floor" }, value: { ja: "7階", en: "7th floor" } },
];

export const hireEquipment: L10n[] = [
	{ ja: "赤いカーテンのステージ", en: "Stage with a red curtain" },
	{ ja: "舞台照明（社内スタッフが運営）", en: "Stage lighting (Operated by in-house staff)" },
	{ ja: "音響設備（社内スタッフが運営）", en: "Sound system (Operated by in-house staff)" },
	{ ja: "グランドピアノ", en: "Grand piano" },
	{ ja: "ドラムセット", en: "Drum kit" },
	{ ja: "バーカウンター", en: "Bar counter" },
	{ ja: "ダンサーのためのスプリングフロア", en: "Sprung dance floor built for dancers" },
	{ ja: "全面鏡張りの壁", en: "Full mirror wall" },
	{ ja: "エアリアルシルクのリギング", en: "Rigging for aerial silks" },
];

export const hireUses: L10n[] = [
	{ ja: "ダンス・音楽教室の発表会", en: "Recitals for dance and music schools" },
	{ ja: "コンサート", en: "Concerts" },
	{ ja: "演劇", en: "Theatre" },
	{ ja: "動画・写真の撮影", en: "Video and photo shoots" },
	{ ja: "誕生日会・忘年会", en: "Birthday and year-end parties" },
	{ ja: "セミナー", en: "Seminars" },
	{ ja: "エアリアルショー", en: "Aerial shows" },
];
