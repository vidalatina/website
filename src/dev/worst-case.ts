/**
 * Worst-case data for the dev-only page /dev/break-ui (src/pages/dev/break-ui.astro): what an editor can
 * realistically type into the dashboard, next to the kind demo data the components were built against.
 * Kept as the regression set for the next change to these components.
 */
import type { BoardPost, BoardTexts } from "@/components/vl/news/NewsBoard";
import { hotelNights, palatchi, palatchiOnSale, ikigai, wNight, flyer, venues as eventVenues } from "@/components/vl/events/fixtures";
import type { HotelNightItem } from "@/components/vl/events/HotelNights";
import type { Night, PriceTier, Slot, VLEvent } from "@/data/types";

export type DataSet = "demo" | "worst" | "empty" | "one";
export const dataSets: DataSet[] = ["demo", "worst", "empty", "one"];

const longEmail = "vidalatina.reservations.awaza-osaka@hotmail.example.com";

export const contacts = {
	demo: {
		instagramHandle: "@vidalatinajapan",
		instagramUrl: "https://www.instagram.com/vidalatinajapan/",
		phone: "090-8574-3272",
		phoneHref: "tel:+819085743272",
		email: "vidalatinajapan@hotmail.com",
		dmUrl: "https://ig.me/m/vidalatinajapan",
	},
	worst: {
		instagramHandle: "@vidalatina.japan.official.awaza",
		instagramUrl: "https://www.instagram.com/vidalatina.japan.official.awaza/",
		phone: "+81 90-8574-3272（受付 13:00〜23:00）",
		phoneHref: "tel:+819085743272",
		email: longEmail,
		dmUrl: "https://ig.me/m/vidalatinajapan",
	},
};

const tier = (id: string, ja: string, en: string, amount: number, extra: Partial<PriceTier> = {}): PriceTier => ({
	id,
	label: { ja, en },
	amount,
	...extra,
});

const worstPrices: PriceTier[] = [
	tier("early", "早割（11月30日までのオンライン決済）", "Early bird (paid online by 30 November)", 12000, {
		note: { ja: "別途1ドリンク ¥500・ソファ席は先着順", en: "Plus a ¥500 drink; sofa seats first come, first served" },
		payUrl: "https://pay.example.com/vida-latina/2026-12-24-orquesta-la-moderna-tradicion/early-bird",
	}),
	tier("advance", "前売り", "Advance", 15000, { soldOut: true }),
	tier("door", "当日", "At the door", 18000),
	tier("student", "学生（学生証をご提示ください）", "Students (show your student card at the door)", 8000),
	tier("vip", "VIPテーブル（4名様・ボトル付き）", "VIP table for four, with a bottle of Havana Club", 120000),
];

const worstSlots: Slot[] = [
	{ start: "18:00", label: { ja: "開場", en: "Doors open" }, kind: "doors" },
	{ start: "18:30", end: "19:30", label: { ja: "初心者サルサ・オン1＆バチャータ・センシュアル体験レッスン（Lenny & Mio）", en: "Beginner salsa On1 and bachata sensual taster lesson with Lenny & Mio" }, kind: "lesson", style: "salsa" },
	{ start: "19:30", end: "20:15", label: { ja: "キゾンバ", en: "Kizomba" }, kind: "lesson", style: "kizomba" },
	{ start: "20:30", label: { ja: "Orquesta La Moderna Tradición 1st ステージ", en: "Orquesta La Moderna Tradición, first set" }, kind: "show", style: "show" },
	{ start: "22:00", end: "00:30", label: { ja: "DJパーティー", en: "DJ party" }, kind: "party", style: "social" },
	{ start: "00:30", end: "03:00", label: { ja: "アフターパーティー", en: "After-party" }, kind: "party", style: "social" },
];

export const worstEvent: VLEvent = {
	slug: "2026-12-24-orquesta-la-moderna-tradicion-christmas-special-live-from-havana",
	title: {
		ja: "クリスマス・スペシャル 生バンド「Orquesta La Moderna Tradición」来日公演＆サルサ・バチャータ・キゾンバ オールナイトパーティー",
		en: "Christmas special: Orquesta La Moderna Tradición live from Havana, with an all-night salsa, bachata and kizomba party",
	},
	date: "2026-12-24",
	venue: "w-osaka",
	styles: ["salsa", "bachata", "zouk", "kizomba", "social", "show"],
	kind: "concert",
	summary: {
		ja: "ハバナから12人編成のサルサバンドがやってきます。開場後すぐに初心者レッスン、そのあとは生演奏とDJで朝まで踊れます。お一人でも、パートナーがいなくても大丈夫です。",
		en: "A twelve-piece salsa band flies in from Havana. A beginners' lesson right after the doors open, then live music and DJs until the trains start. Come alone or bring friends; no partner needed.",
	},
	body: {
		ja: "ハバナから12人編成のサルサバンドがやってきます。\n\nhttps://www.example.com/orquesta-la-moderna-tradicion/japan-tour-2026/osaka?utm_source=vidalatina&utm_medium=website\n\nドレスコードはありませんが、踊りやすい靴でお越しください。",
		en: "A twelve-piece salsa band flies in from Havana.\n\nhttps://www.example.com/orquesta-la-moderna-tradicion/japan-tour-2026/osaka?utm_source=vidalatina&utm_medium=website\n\nThere is no dress code, but wear shoes you can turn in.",
	},
	slots: worstSlots,
	prices: worstPrices,
	booking: "required",
	capacity: 1284,
	organizer: { ja: "在大阪キューバ文化交流協会（Asociación Cultural Cubano-Japonesa de Kansai）", en: "Asociación Cultural Cubano-Japonesa de Kansai" },
	organizerUrl: "https://www.example.org/asociacion-cultural-cubano-japonesa-de-kansai/eventos/2026",
	performer: { ja: "Orquesta La Moderna Tradición", en: "Orquesta La Moderna Tradición" },
	bring: {
		ja: "踊りやすい靴、着替え、汗拭きタオル。フードの持ち込みは自由です。",
		en: "Shoes you can turn in, a change of clothes and a towel. Bring your own food if you like.",
	},
};

/** An event an editor saved half-filled: no summary, no prices, no times, a one-word title. */
export const sparseEvent: VLEvent = {
	slug: "2027-01-08-x",
	title: { ja: "X", en: "X" },
	date: "2027-01-08",
	venue: "studio",
	styles: [],
	kind: "party",
	summary: { ja: "", en: "" },
	body: { ja: "", en: "" },
	slots: [],
	prices: [],
	booking: "walk-in",
};

/** A title of one unbroken word: an English title that is a single long URL-like name. */
export const unbrokenEvent: VLEvent = {
	...palatchi,
	slug: "2027-02-14-valentines",
	title: { ja: "#VidaLatinaValentinesBachataSensualNight2027", en: "#VidaLatinaValentinesBachataSensualNight2027" },
	photoId: undefined,
};

export const events: Record<DataSet, VLEvent[]> = {
	demo: [palatchiOnSale, ikigai, wNight],
	worst: [worstEvent, sparseEvent, unbrokenEvent],
	empty: [],
	one: [{ ...ikigai, capacity: 1, prices: [ikigai.prices[0]], slots: [ikigai.slots[0]] }],
};

export const eventPhotos: Record<string, typeof flyer> = { [palatchi.slug]: flyer, [palatchiOnSale.slug]: flyer };

export const hotelItems: Record<DataSet, HotelNightItem[]> = {
	demo: hotelNights,
	worst: [
		{
			...hotelNights[0],
			title: worstEvent.title,
			when: { ja: "毎月第1金曜日（祝日の場合は第2金曜日）", en: "1st Friday of the month (2nd Friday when it falls on a public holiday)" },
			moved: { ja: "12月は第4金曜日、24日に開催します。", en: "In December it is on the 4th Friday, 24 December." },
			slots: worstSlots,
			prices: worstPrices,
			note: { ja: "ドレスコード:スマートカジュアル（ビーチサンダル・短パン不可）", en: "Dress code: smart casual (no flip-flops or shorts)" },
		},
		{ ...hotelNights[1], slots: [], prices: [], title: { ja: "M", en: "M" } },
	],
	empty: [],
	one: [hotelNights[1]],
};

const longNight: Night = {
	date: "2026-12-24",
	status: "open",
	title: worstEvent.title,
	venue: "w-osaka",
	styles: ["salsa", "bachata", "zouk", "kizomba", "social", "show"],
	slots: worstSlots,
	prices: worstPrices,
	booking: "required",
	note: {
		ja: "当日はスタジオ（阿波座）はお休みです。W大阪 3階リビングルームへは、御堂筋側の正面玄関からエレベーターでお上がりください。",
		en: "The Awaza studio is closed that night. For the Living Room on the third floor of W Osaka, take the lift from the main entrance on the Midosuji side.",
	},
	eventSlug: worstEvent.slug,
};

const demoNight: Night = {
	date: "2026-12-11",
	status: "open",
	title: wNight.title,
	venue: "w-osaka",
	styles: wNight.styles,
	slots: wNight.slots,
	prices: wNight.prices,
	booking: "recommended",
	eventSlug: wNight.slug,
};

const closedNight: Night = {
	date: "2026-12-28",
	status: "closed",
	title: { ja: "休み", en: "Closed" },
	venue: "studio",
	styles: [],
	slots: [],
	prices: [],
	booking: "walk-in",
};

export const nights: Record<DataSet, Night[]> = {
	demo: [demoNight],
	worst: [longNight, { ...demoNight, date: "2026-12-26", slots: [], prices: [], title: { ja: "", en: "" }, styles: [] }],
	empty: [closedNight],
	one: [{ ...demoNight, slots: [demoNight.slots[0]], prices: [demoNight.prices[0]] }],
};

export const venueList = Object.values(eventVenues);

export const newsTexts = (lang: "ja" | "en"): BoardTexts =>
	lang === "ja"
		? {
				listTitle: "ブログ記事",
				empty: "まだ記事はありません。",
				readMore: "続きを読む",
				recent: "最近の投稿",
				archives: "アーカイブ",
				search: "検索",
				searchPlaceholder: "キーワードを入力",
				showAll: "すべて表示",
				showingMonth: "{filter}の記事",
				showingSearch: "「{filter}」の検索結果",
				noMatch: "該当する記事はありません。",
				categories: "カテゴリー",
				showingCategory: "「{filter}」の記事",
				categoryNames: { announcement: "お知らせ", report: "レポート", workshop: "ワークショップ・特別レッスン・ゲスト講師のお知らせ" },
			}
		: {
				listTitle: "Blog Posts",
				empty: "Nothing has been posted yet.",
				readMore: "Read more",
				recent: "Recent Posts",
				archives: "Archives",
				search: "Search",
				searchPlaceholder: "Enter a keyword",
				showAll: "Show all",
				showingMonth: "Posts from {filter}",
				showingSearch: "Results for “{filter}”",
				noMatch: "No posts match.",
				categories: "Categories",
				showingCategory: "Posts in “{filter}”",
				categoryNames: { announcement: "Announcements", report: "Report", workshop: "Workshops, special lessons and visiting teachers" },
			};

const cover = { src: "/photos/party-night-floor.jpg", width: 1600, height: 1067, alt: "" };
const tallCover = { src: "/flyers/w-osaka-vol-22.jpg", width: 1080, height: 1920, alt: "" };

const demoPosts: BoardPost[] = [
	{ slug: "w", href: "#", title: "W Osaka night", summary: "Salsa on 11 December.", date: "2026-11-23", lang: "en", category: "announcement", cover },
	{ slug: "party", href: "#", title: "Thank you for the party", summary: "Our anniversary.", date: "2026-10-23", lang: "en", category: "report", cover },
	{ slug: "welcome", href: "#", title: "Welcome, beginners", summary: "No partner needed.", date: "2026-09-22", lang: "en" },
];

const worstPosts: BoardPost[] = [
	{
		slug: "long",
		href: "#",
		title: "年末年始の営業について（12月28日〜1月4日はお休み、1月5日の新年会パーティーから通常営業）",
		summary:
			"いつもVida Latinaをご利用いただきありがとうございます。年末年始は12月28日（月）から1月4日（月）までお休みをいただきます。新年は1月5日（火）の新年会パーティーから通常どおり営業します。レッスンのご予約はInstagramのメッセージ、またはメール vidalatina.reservations.awaza-osaka@hotmail.example.com までお願いします。",
		date: "2026-12-01",
		lang: "ja",
		category: "workshop",
		cover: tallCover,
	},
	{
		slug: "unbroken",
		href: "#",
		title: "#VidaLatinaValentinesBachataSensualNight2027",
		summary: "https://www.example.com/orquesta-la-moderna-tradicion/japan-tour-2026/osaka?utm_source=vidalatina",
		date: "2026-11-30",
		lang: "en",
		category: "report",
	},
	{ slug: "j", href: "#", title: "J", summary: "", lang: "en" },
	...Array.from({ length: 30 }, (_, i): BoardPost => {
		const month = 12 - (i % 12);
		const year = 2026 - Math.floor(i / 12);
		return {
			slug: `p${i}`,
			href: "#",
			title: `Post ${i + 1}`,
			summary: "A short note.",
			date: `${year}-${String(month).padStart(2, "0")}-0${(i % 9) + 1}`,
			lang: "en",
			category: i % 3 ? "announcement" : "report",
		};
	}),
];

export const posts: Record<DataSet, BoardPost[]> = {
	demo: demoPosts,
	worst: worstPosts,
	empty: [],
	one: [demoPosts[0]],
};

export { longEmail };
