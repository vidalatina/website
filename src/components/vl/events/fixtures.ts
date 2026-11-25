// Test fixtures modelled on real events in docs/content-inventory.md.
import type { Photo, Venue, VLEvent } from "@/data/types";
import type { HotelNightItem } from "./HotelNights";
import type { RecurringFormat } from "./RecurringFormats";
import type { TicketContact } from "./TicketPanel";

export const contact: TicketContact = {
	dmUrl: "https://ig.me/m/vidalatinajapan",
	email: "vidalatinajapan@hotmail.com",
	phoneHref: "tel:+819085743272",
	phone: "090-8574-3272",
};

export const studio: Venue = {
	id: "studio",
	name: { ja: "ヴィダ・ラティーナ 阿波座", en: "Vida Latina, Awaza" },
	address: {
		ja: "〒550-0012 大阪市西区立売堀4丁目3-16 ピオーニビル7F",
		en: "Peony Building 7F, 4-3-16 Itachibori, Nishi-ku, Osaka 550-0012",
	},
	access: {
		ja: "大阪メトロ阿波座駅2番出口から徒歩2分",
		en: "2 minutes on foot from exit 2 of Awaza Station (Osaka Metro)",
	},
	mapUrl: "https://maps.google.com/?q=Peony+Building+4-3-16+Itachibori+Osaka",
	isHome: true,
};

export const wOsaka: Venue = {
	id: "w-osaka",
	name: { ja: "W大阪 リビングルーム", en: "W Osaka, Living Room" },
	address: { ja: "大阪市中央区南船場4-1-3", en: "4-1-3 Minami Semba, Chuo-ku, Osaka" },
	mapUrl: "https://maps.google.com/?q=W+Osaka",
	isHome: false,
};

export const moxy: Venue = {
	id: "moxy-honmachi",
	name: { ja: "モクシー大阪本町", en: "Moxy Osaka Honmachi" },
	address: { ja: "大阪市中央区瓦町2-2-9", en: "2-2-9 Kawaramachi, Chuo-ku, Osaka" },
	mapUrl: "https://maps.google.com/?q=Moxy+Osaka+Honmachi",
	isHome: false,
};

export const venues = { studio, "w-osaka": wOsaka, "moxy-honmachi": moxy };

export const flyer: Photo = {
	id: "palatchi-flyer",
	src: "/research/instagram/images/2026-09-24_DdqOPsFmdZk_01.jpg",
	width: 1479,
	height: 1848,
	alt: {
		ja: "ガブリエル・パラッチのソロピアノライブのフライヤー。グランドピアノを弾く白黒の写真。",
		en: "Flyer for Gabriel Palatchi's solo piano live: a black and white photo of him at a grand piano.",
	},
};

export const palatchi: VLEvent = {
	slug: "2026-11-27-gabriel-palatchi",
	title: { ja: "ガブリエル・パラッチ ソロピアノライブ", en: "Gabriel Palatchi, solo piano" },
	date: "2026-11-27",
	venue: "studio",
	styles: ["show"],
	kind: "concert",
	summary: {
		ja: "ブエノスアイレス出身のピアニスト、ガブリエル・パラッチが阿波座のグランドピアノで弾きます。ラテンジャズ、タンゴ、フォルクローレを間近で。",
		en: "The Buenos Aires pianist Gabriel Palatchi plays our grand piano: Latin jazz, tango and folklore, a few metres from your seat.",
	},
	body: {
		ja: "初のソロアルバム『Piano Sin Fronteras（国境なきピアノ）』の曲を中心に演奏します。\n\nグローバル・ミュージック・アワードで金賞を受賞した、ラテンジャズの実力派です。",
		en: "He plays from Piano Sin Fronteras (Piano Without Borders), his first solo piano album and his eighth record.\n\nHe has won several Gold Medals at the Global Music Awards, and his mix of Latin jazz, tango and world music has been covered by Billboard and Rolling Stone.",
	},
	slots: [
		{ start: "19:00", label: { ja: "開場", en: "Doors open" }, kind: "doors" },
		{ start: "20:00", label: { ja: "開演", en: "Concert starts" }, kind: "show", style: "show" },
	],
	prices: [
		{
			id: "advance",
			label: { ja: "予約", en: "Booked in advance" },
			amount: 4000,
			note: { ja: "別途1ドリンク ¥500", en: "Plus a ¥500 drink" },
		},
		{
			id: "door",
			label: { ja: "当日", en: "At the door" },
			amount: 4500,
			note: { ja: "別途1ドリンク ¥500", en: "Plus a ¥500 drink" },
		},
	],
	booking: "recommended",
	photoId: "palatchi-flyer",
};

export const palatchiOnSale: VLEvent = {
	...palatchi,
	prices: palatchi.prices.map((tier) =>
		tier.id === "advance" ? { ...tier, payUrl: "https://pay.example.com/palatchi" } : tier,
	),
};

export const ikigai: VLEvent = {
	slug: "2026-04-12-ikigai",
	title: { ja: "IKIGAI ラテンダンスショー", en: "IKIGAI, a Latin dance show" },
	date: "2026-04-12",
	venue: "studio",
	styles: ["show", "salsa"],
	kind: "show",
	summary: {
		ja: "VIDA LATINA Dancersによる、客席20名様までのシアター形式のショーです。2回のステージのあとはパーティーです。",
		en: "A seated theatre show by the Vida Latina Dancers for 20 guests: two short stages, then a party.",
	},
	body: {
		ja: "振付、衣装、空間デザインはLenny & Mio。ダンサーはLenny & Mio、Dean & Na-ko、MCはDeanです。",
		en: "Choreography, costumes and staging by Lenny and Mio. Danced by Lenny and Mio with Dean and Na-ko; Dean hosts.",
	},
	slots: [
		{ start: "17:00", label: { ja: "開場", en: "Doors open" }, kind: "doors" },
		{ start: "18:00", label: { ja: "1st ステージ", en: "First stage" }, kind: "show" },
		{ start: "18:45", label: { ja: "2nd ステージ", en: "Second stage" }, kind: "show" },
		{ start: "19:30", label: { ja: "パーティー", en: "Party" }, kind: "party" },
	],
	prices: [
		{
			id: "show",
			label: { ja: "ショー", en: "Show" },
			amount: 3500,
			note: { ja: "別途1ドリンク ¥500", en: "Plus a ¥500 drink" },
		},
	],
	booking: "required",
	capacity: 20,
	bring: {
		ja: "フードの持ち込みは自由です。ドリンクはバーでご注文ください。",
		en: "Bring your own food if you like. Drinks are from the bar.",
	},
};

export const wNight: VLEvent = {
	slug: "2026-12-11-w-osaka",
	title: {
		ja: "W大阪 サルサ＆ラテンダンスナイト Vol.22",
		en: "W Osaka Salsa & Latin Dance Night Vol. 22",
	},
	date: "2026-12-11",
	venue: "w-osaka",
	styles: ["salsa"],
	kind: "party",
	summary: {
		ja: "W大阪のリビングルームで、初心者向けサルサレッスンとDJパーティー。",
		en: "A beginners' salsa lesson, then a DJ party in the Living Room at W Osaka.",
	},
	body: {
		ja: "レッスン、パーティー、1ドリンク、税金とサービス料15%込みの料金です。",
		en: "The price includes the lesson, the party, one drink, tax and the 15% service charge.",
	},
	slots: [
		{ start: "19:00", end: "20:00", label: { ja: "初心者サルサレッスン", en: "Beginner salsa lesson" }, kind: "lesson", style: "salsa" },
		{ start: "20:00", end: "23:00", label: { ja: "DJパーティー", en: "DJ party" }, kind: "party" },
	],
	prices: [
		{ id: "general", label: { ja: "一般", en: "General" }, amount: 3000, payUrl: "https://pay.example.com/w-general" },
		{ id: "seated", label: { ja: "ソファ席", en: "Seated, sofa area" }, amount: 4000, soldOut: true },
	],
	booking: "recommended",
};

export const jazzLounge: VLEvent = {
	slug: "2026-12-19-jazz-book-lounge",
	title: { ja: "Jazz Book Lounge Vol.1", en: "Jazz Book Lounge Vol. 1" },
	date: "2026-12-19",
	venue: "studio",
	styles: ["social"],
	kind: "party",
	summary: {
		ja: "ジャズDJの音楽を聴きながら、好きな本を読む夜。そのあとは深夜まで交流タイムです。",
		en: "A reading lounge with a jazz DJ, then social time until midnight.",
	},
	body: { ja: "", en: "" },
	slots: [
		{ start: "18:00", end: "22:00", label: { ja: "リーディングラウンジ", en: "Reading lounge" }, kind: "other" },
		{ start: "22:00", end: "24:00", label: { ja: "交流タイム", en: "Social time" }, kind: "party" },
	],
	prices: [
		{ id: "advance", label: { ja: "予約", en: "Booked" }, amount: 2000 },
		{ id: "door", label: { ja: "当日", en: "At the door" }, amount: 2500 },
	],
	booking: "recommended",
};

export const gozalo: VLEvent = {
	slug: "2026-12-26-gozalo",
	title: { ja: "Gozalo ラテン＆フラメンコ・トリオ", en: "Gozalo, Latin and flamenco trio" },
	date: "2026-12-26",
	venue: "studio",
	styles: ["show"],
	kind: "concert",
	summary: { ja: "ラテンとフラメンコのトリオのライブ。", en: "A Latin and flamenco trio, live." },
	body: { ja: "", en: "" },
	slots: [
		{ start: "18:30", label: { ja: "開場", en: "Doors open" }, kind: "doors" },
		{ start: "19:00", label: { ja: "開演", en: "Start" }, kind: "show" },
	],
	prices: [{ id: "cover", label: { ja: "チャージ", en: "Cover" }, amount: 3000 }],
	booking: "recommended",
};

export const hotelNights: HotelNightItem[] = [
	{
		id: "w-osaka",
		title: { ja: "W大阪 サルサ＆ラテンダンスナイト", en: "W Osaka Salsa & Latin Dance Night" },
		venue: wOsaka,
		when: { ja: "毎月第1金曜日", en: "1st Friday of the month" },
		slots: wNight.slots,
		prices: [
			{
				id: "general",
				label: { ja: "一般", en: "General" },
				amount: 3000,
				note: {
					ja: "1ドリンク、レッスン、パーティー、税・サービス料15%込み。",
					en: "One drink, lesson and party included, with tax and the 15% service charge.",
				},
			},
			{ id: "seated", label: { ja: "ソファ席", en: "Seated, sofa area" }, amount: 4000 },
		],
		nextDate: "2026-12-11",
		note: {
			ja: "12月は第2金曜日の11日に開催します。",
			en: "In December it moves to the 2nd Friday, the 11th.",
		},
		href: "/en/events/2026-12-11-w-osaka",
	},
	{
		id: "moxy",
		title: { ja: "モクシー ラテンダンスパーティー", en: "Moxy Latin Dance Party" },
		venue: moxy,
		when: { ja: "毎月第3金曜日", en: "3rd Friday of the month" },
		slots: [
			{
				start: "19:00",
				end: "20:00",
				label: { ja: "初心者サルサ＆バチャータ（Mio）", en: "Beginner salsa and bachata with Mio" },
				kind: "lesson",
			},
			{ start: "20:00", end: "23:00", label: { ja: "パーティー（DJ Mio）", en: "Party with DJ Mio" }, kind: "party" },
		],
		prices: [
			{
				id: "entry",
				label: { ja: "レッスン＋1ドリンク", en: "With lesson and a drink" },
				amount: 2500,
				note: { ja: "フードは別料金です。", en: "Food is extra." },
			},
		],
		nextDate: "2026-12-18",
	},
];

export const formats: RecurringFormat[] = [
	{
		id: "open-stage",
		title: { ja: "オープンステージ", en: "Open Stage" },
		body: {
			ja: "ダンサー、歌い手、演奏家なら、レベルを問わずどなたでも出演できるショーです。1組およそ4分。",
			en: "An open-mic show for dancers, singers and musicians of any level. About four minutes each.",
		},
		meta: {
			ja: "出演 ¥3,500（1ドリンク込み）、観覧 ¥3,000＋1ドリンク ¥500、要予約",
			en: "Performers ¥3,500 with a drink. Audience ¥3,000 plus a ¥500 drink, booking essential.",
		},
	},
	{
		id: "potluck",
		title: { ja: "ラテン・ポットラック・パーティー", en: "Latin Potluck Party" },
		body: {
			ja: "食べ物と飲み物を持ち寄るパーティーです。ミニバチャータレッスンのあと、深夜まで踊ります。",
			en: "Bring food and drink to share. A short bachata class, then dancing until midnight.",
		},
		meta: { ja: "ほぼ毎月土曜日、¥2,000（1ドリンク込み）", en: "Most months, on a Saturday. ¥2,000 with a drink." },
	},
	{
		id: "ikigai",
		title: { ja: "IKIGAI", en: "IKIGAI" },
		body: {
			ja: "VIDA LATINA Dancersによるシアター形式のショー。2回の短いステージのあと、パーティーになります。",
			en: "A seated theatre show by the Vida Latina Dancers: two short stages, then a party.",
		},
		meta: { ja: "20名様まで、要予約", en: "20 guests, booking essential" },
	},
];
