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
	/** The day or rule, such as "Wednesday" or "3rd Friday". */
	day: L10n;
	title: L10n;
	times: L10n;
	venue: VenueId;
	styles: DanceStyle[];
	tiers: PriceTier[];
	note?: L10n;
}

export const groupPrices: GroupPriceRow[] = [
	{
		id: "tuesday",
		day: { ja: "火曜日", en: "Tuesday" },
		title: { ja: "バータイム&ラテンダンス・ソーシャル", en: "Bar time and social dancing" },
		times: { ja: "19:00〜23:00", en: "19:00 to 23:00" },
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
		times: {
			ja: "19:00 ズーク/20:00 サルサまたはバチャータ/21:00〜23:00 パーティー",
			en: "19:00 zouk, 20:00 salsa or bachata, 21:00 to 23:00 party",
		},
		venue: "studio",
		styles: ["zouk", "salsa", "bachata"],
		tiers: tiers.twoClasses,
		note: {
			ja: "20:00のレッスンはサルサとバチャータが週替わりです。",
			en: "The 20:00 class alternates between salsa and bachata each week.",
		},
	},
	{
		id: "thursday",
		day: { ja: "木曜日", en: "Thursday" },
		title: { ja: "サルサ(On1)またはバチャータ、パーティー", en: "Salsa On1 or bachata, then party" },
		times: { ja: "19:30 レッスン/20:30〜23:00 パーティー", en: "19:30 class, 20:30 to 23:00 party" },
		venue: "studio",
		styles: ["salsa", "bachata"],
		tiers: tiers.oneClass,
		note: {
			ja: "第1・3・5木曜はサルサ、第2・4木曜はバチャータです。",
			en: "Salsa on the 1st, 3rd and 5th Thursdays, bachata on the 2nd and 4th.",
		},
	},
	{
		id: "friday",
		day: { ja: "金曜日(スタジオ)", en: "Friday at the studio" },
		title: { ja: "バチャータ、サルサ、パーティー", en: "Bachata, then salsa, then party" },
		times: {
			ja: "19:00 バチャータ/20:00 サルサ/21:00〜24:00 パーティー",
			en: "19:00 bachata, 20:00 salsa, 21:00 to 24:00 party",
		},
		venue: "studio",
		styles: ["bachata", "salsa"],
		tiers: tiers.twoClasses,
		note: {
			ja: "月に2回の金曜日はホテルでのパーティーとなり、スタジオはお休みです。",
			en: "On two Fridays a month the night moves to a hotel and the studio is closed.",
		},
	},
	{
		id: "saturday",
		day: { ja: "土曜日", en: "Saturday" },
		title: { ja: "バチャータまたはサルサ、パーティー", en: "Bachata or salsa, then party" },
		times: { ja: "19:30 レッスン/20:30〜24:00 パーティー", en: "19:30 class, 20:30 to 24:00 party" },
		venue: "studio",
		styles: ["bachata", "salsa"],
		tiers: tiers.oneClass,
		note: {
			ja: "バチャータとサルサが週替わりです。特別イベントになる土曜日もあります。",
			en: "Bachata and salsa alternate each week. Some Saturdays are special events instead.",
		},
	},
	{
		id: "w-osaka",
		day: { ja: "毎月1回の金曜日", en: "One Friday a month" },
		title: { ja: "W大阪 サルサ&ラテンダンスナイト", en: "W Osaka Salsa & Latin Dance Night" },
		times: {
			ja: "19:00 初心者向けサルサレッスン/20:00〜23:00 DJパーティー",
			en: "19:00 beginner salsa lesson, 20:00 to 23:00 DJ party",
		},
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
		times: {
			ja: "19:00 ミオによる初心者向けサルサとバチャータ(各30分)/20:00〜23:00 DJ Mioのパーティー",
			en: "19:00 beginner salsa and bachata with Mio (30 minutes each), 20:00 to 23:00 party with DJ Mio",
		},
		venue: "moxy-honmachi",
		styles: ["salsa", "bachata"],
		tiers: tiers.moxy,
	},
];

/* Private lessons, revised May 2024. */

export const privateLessonPrices: PriceTier[] = [
	{ id: "1", label: { ja: "1名", en: "1 person" }, amount: 15000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "2", label: { ja: "2名", en: "2 people" }, amount: 11000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "3", label: { ja: "3名", en: "3 people" }, amount: 9000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
	{ id: "4", label: { ja: "4名", en: "4 people" }, amount: 8000, note: { ja: "1名あたり・1時間", en: "Per person, per hour" } },
];

export const privateLessonLargeGroup: L10n = {
	ja: "5名以上の場合はお問い合わせください。",
	en: "For five or more people, ask us.",
};

export const privateLessonTerms: L10n[] = [
	{
		ja: "レッスンは1時間。レニーとミオのふたりで教えます。",
		en: "Each lesson is one hour, taught by Lenny and Mio together.",
	},
	{
		ja: "どちらか1人をご希望の場合も料金は同じです。",
		en: "The price is the same if you ask for only one of them.",
	},
	{
		ja: "キャンセルはご予約の48時間前までにお願いします。それ以降はデポジットをお返しできません。",
		en: "Cancel at least 48 hours before your lesson; after that the deposit is not refunded.",
	},
];

export interface LessonPack {
	id: string;
	lessons: number;
	/** Fraction off the per-lesson price, such as 0.05. */
	discount: number;
	validMonths: number;
	label: L10n;
	note: L10n;
}

export const lessonPacks: LessonPack[] = [
	{
		id: "pack-5",
		lessons: 5,
		discount: 0.05,
		validMonths: 6,
		label: { ja: "5回パック", en: "5 lessons" },
		note: { ja: "5%オフ・有効期限6か月", en: "5% off, valid for 6 months" },
	},
	{
		id: "pack-10",
		lessons: 10,
		discount: 0.1,
		validMonths: 12,
		label: { ja: "10回パック", en: "10 lessons" },
		note: { ja: "10%オフ・有効期限12か月", en: "10% off, valid for 12 months" },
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
	{ ja: "自分のペースや都合のいい時間で習いたい", en: "You want your own pace, at times that suit you" },
	{ ja: "早く上達したい", en: "You want to progress faster" },
	{ ja: "グループレッスンの内容を復習したい", en: "You want to go over what you learned in group classes" },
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
		{ id: "half-day", label: { ja: "半日(6時間)", en: "Half day (6 hours)" }, amount: 60000 },
		{ id: "full-day", label: { ja: "1日(9時間)", en: "Full day (9 hours)" }, amount: 90000 },
	] satisfies PriceTier[],
	drinkPerGuest: 500,
	notes: [
		{ ja: "料金はすべて税込です。", en: "All rates include tax." },
		{
			ja: "ご来場の方お一人につき1ドリンク(500円)が加算されます。追加のドリンクはバーでお支払いください。",
			en: "One ¥500 drink per guest is added. Further drinks are paid at the bar.",
		},
		{ ja: "時間帯は柔軟に調整できます。", en: "Time slots are flexible." },
		{ ja: "ご希望があれば受付スタッフもご用意します。", en: "Reception staff are included on request." },
	] satisfies L10n[],
};

export interface HireSpec {
	id: string;
	label: L10n;
	value: L10n;
}

export const hireSpecs: HireSpec[] = [
	{ id: "main-room", label: { ja: "メインフロア", en: "Main room" }, value: { ja: "80㎡", en: "80 m²" } },
	{
		id: "dressing-room",
		label: { ja: "控室", en: "Dressing room" },
		value: { ja: "10㎡(ドレッサー付き)", en: "10 m², with dressing tables" },
	},
	{ id: "seated", label: { ja: "着席", en: "Seated" }, value: { ja: "40名", en: "40 people" } },
	{ id: "standing", label: { ja: "立席", en: "Standing" }, value: { ja: "80名", en: "80 people" } },
	{ id: "floor", label: { ja: "階数", en: "Floor" }, value: { ja: "7階", en: "7th floor" } },
];

export const hireEquipment: L10n[] = [
	{ ja: "赤いカーテンのステージ", en: "Stage with a red curtain" },
	{ ja: "舞台照明", en: "Stage lighting" },
	{ ja: "音響設備", en: "Sound system" },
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

/* Private Latin party package (from Instagram, November 2025). */

export const partyPackage = {
	title: { ja: "貸切ラテンパーティー", en: "Private Latin party" } satisfies L10n,
	summary: {
		ja: "お好きなスタイルで1時間のレッスン、そのあと2時間のパーティー。お仲間だけでスタジオを使えます。",
		en: "A one-hour lesson in the style your group chooses, then a two-hour party, with the studio to yourselves.",
	} satisfies L10n,
	minPeople: 10,
	perPerson: 3000,
	lessonMinutes: 60,
	partyMinutes: 120,
	styles: ["salsa", "bachata", "zouk", "kizomba"] satisfies DanceStyle[],
	includes: [
		{ ja: "1時間のダンスレッスン(サルサ、バチャータ、ブラジリアン・ズーク、キゾンバから選択)", en: "A one-hour lesson: salsa, bachata, Brazilian zouk or kizomba" },
		{ ja: "2時間のパーティー", en: "A two-hour party" },
		{ ja: "お一人様1ドリンク", en: "One drink each" },
		{
			ja: "音楽はハウスDJ、またはみなさんのSpotifyプレイリストで",
			en: "Music by the house DJ, or your own Spotify playlist",
		},
	] satisfies L10n[],
	tiers: [
		{
			id: "per-person",
			label: { ja: "お一人様", en: "Per person" },
			amount: 3000,
			note: { ja: "1ドリンク付き・10名様から", en: "Includes one drink, minimum 10 people" },
		},
	] satisfies PriceTier[],
	days: {
		ja: "月曜・火曜・木曜・土曜(日程はご相談ください)",
		en: "Monday, Tuesday, Thursday or Saturday, by arrangement",
	} satisfies L10n,
	showAddOn: [
		{
			id: "show-1",
			label: { ja: "レニー&ミオのダンスショー(1曲)", en: "Dance show by Lenny and Mio, one dance" },
			amount: 5000,
		},
		{
			id: "show-2",
			label: { ja: "レニー&ミオのダンスショー(2曲)", en: "Dance show by Lenny and Mio, two dances" },
			amount: 10000,
		},
	] satisfies PriceTier[],
};
