/**
 * The names of the fields in the pages' forms in the dashboard, in Japanese and English ("水曜日の補足 / Wednesday:
 * note"), built from the words a text's key is made of. Only the name changes: a field's slug, which is its
 * database column and what edit mode points at, comes from the key and stays as it is.
 *
 * A key such as `prices.groupPrices.wednesday.note` reads as sections (Wednesday) and a kind of text (note); a
 * view text such as `views.home.eventsTitle` as a section (events) and a kind (title). The section words come
 * first, because a phone cuts the end of a long name off. Where the parts do not say what a text is, the whole
 * name is written out below (`whole`).
 */
import type { L10n } from "@/data/types";
import type { Page } from "./registry";

type Words = L10n;

/** Kinds of text, the last word of a key. `page` is the name used when the text belongs to the page itself. */
const kinds: Record<string, Words & { page?: Words }> = {
	title: { ja: "見出し", en: "heading", page: { ja: "ページタイトル", en: "Page title" } },
	headline: { ja: "見出し", en: "heading", page: { ja: "ページタイトル", en: "Page title" } },
	lead: { ja: "リード文", en: "intro", page: { ja: "ページのリード文", en: "Page intro" } },
	intro: { ja: "リード文", en: "intro", page: { ja: "ページのリード文", en: "Page intro" } },
	body: { ja: "本文", en: "text" },
	note: { ja: "補足", en: "note" },
	notes: { ja: "補足", en: "notes" },
	steps: { ja: "手順", en: "steps" },
	checklist: { ja: "確認事項", en: "checklist" },
	name: { ja: "名前", en: "name" },
	address: { ja: "住所", en: "address" },
	label: { ja: "名前", en: "name" },
	value: { ja: "ホームでの表示", en: "shown on Home" },
	day: { ja: "曜日名", en: "day name" },
	when: { ja: "日程", en: "when" },
	dress: { ja: "服装", en: "dress code" },
	size: { ja: "広さ", en: "size" },
	count: { ja: "人数", en: "capacity" },
	hours: { ja: "時間", en: "hours" },
	primary: { ja: "メインボタン", en: "main button" },
	secondary: { ja: "サブボタン", en: "second button" },
	validity: { ja: "有効期限", en: "valid for" },
	saving: { ja: "割引", en: "saving" },
	roles: { ja: "肩書き", en: "roles" },
	profile: { ja: "プロフィール", en: "profile" },
};

/** Where a link goes, for a text named `<target>Link`. */
const targets: Record<string, Words> = {
	about: { ja: "紹介ページ", en: "About" },
	events: { ja: "イベント一覧", en: "Events" },
	first: { ja: "はじめての方のページ", en: "First time" },
	form: { ja: "お問い合わせフォーム", en: "the contact form" },
	hire: { ja: "会場貸出", en: "Venue Hire" },
	lessons: { ja: "レッスン", en: "Lessons" },
	schedule: { ja: "スケジュール", en: "Schedule" },
	home: { ja: "ホーム", en: "Home" },
};

/** Sections of a page, by the word the key uses. `null` leaves a word out (a group that says nothing more). */
const sections: Record<string, Words | null> = {
	groupPrices: null,
	lessonPacks: null,
	hireSpecs: null,
	venues: null,
	tuesday: { ja: "火曜日", en: "Tuesday" },
	wednesday: { ja: "水曜日", en: "Wednesday" },
	thursday: { ja: "木曜日", en: "Thursday" },
	friday: { ja: "金曜日", en: "Friday" },
	saturday: { ja: "土曜日", en: "Saturday" },
	"w-osaka": { ja: "W大阪", en: "W Osaka" },
	wOsaka: { ja: "W大阪", en: "W Osaka" },
	moxy: { ja: "モクシー", en: "Moxy" },
	"moxy-honmachi": { ja: "モクシー大阪本町", en: "Moxy Osaka Honmachi" },
	studio: { ja: "スタジオ", en: "Studio" },
	firstNight: { ja: "はじめての夜", en: "Your first night" },
	first: { ja: "はじめての夜", en: "Your first night" },
	events: { ja: "イベント", en: "Events" },
	gallery: { ja: "写真ギャラリー", en: "Photo gallery" },
	hotels: { ja: "ホテルイベント", en: "Hotel nights" },
	hotel: { ja: "ホテルの夜", en: "Hotel nights" },
	hotelNights: { ja: "ホテルの夜", en: "Hotel nights" },
	hire: { ja: "会場貸出", en: "Venue Hire" },
	schedule: { ja: "スケジュール", en: "Schedule" },
	lessons: { ja: "レッスン＆パーティー", en: "Lessons & Party" },
	contact: { ja: "お問い合わせ", en: "Contact" },
	calendar: { ja: "カレンダー", en: "Calendar" },
	prices: { ja: "料金", en: "Prices" },
	price: { ja: "料金", en: "Prices" },
	group: { ja: "グループレッスン", en: "Group classes" },
	private: { ja: "プライベートレッスン", en: "Private lessons" },
	"pack-5": { ja: "5回パック", en: "5-lesson pack" },
	"pack-10": { ja: "10回パック", en: "10-lesson pack" },
	noBooking: { ja: "予約不要の案内", en: "No booking needed" },
	special: { ja: "スペシャルイベント", en: "Special events" },
	featured: { ja: "注目のイベント", en: "Featured event" },
	rates: { ja: "料金", en: "Rates" },
	hireRates: { ja: "料金", en: "Rates" },
	enquire: { ja: "お問い合わせ", en: "Enquiries" },
	specs: { ja: "スペース", en: "The room" },
	equipment: { ja: "設備", en: "Equipment" },
	facilities: { ja: "設備", en: "Equipment" },
	uses: { ja: "使い方の例", en: "Uses" },
	rules: { ja: "ご利用ルール", en: "House rules" },
	mainRoom: { ja: "メインフロア", en: "Main room" },
	"main-room": { ja: "メインフロア", en: "Main room" },
	dressingRoom: { ja: "控室", en: "Dressing room" },
	"dressing-room": { ja: "控室", en: "Dressing room" },
	seated: { ja: "着席", en: "Seated" },
	standing: { ja: "立席", en: "Standing" },
	instructors: { ja: "インストラクター", en: "Instructors" },
	cta: { ja: "ページ下の案内", en: "Closing box" },
	directions: { ja: "行き方", en: "Directions" },
	open: { ja: "営業日", en: "Opening days" },
	form: { ja: "お問い合わせフォーム", en: "Contact form" },
	evening: { ja: "ある夜の流れ", en: "An evening" },
	wear: { ja: "服装", en: "What to wear" },
	languages: { ja: "言葉", en: "Languages" },
	paying: { ja: "お支払い", en: "Paying" },
	practical: { ja: "知っておくこと", en: "Good to know" },
	faq: { ja: "よくある質問", en: "FAQ" },
	"first-visit": { ja: "はじめての方", en: "first visit" },
	classes: { ja: "レッスン", en: "classes" },
	notFound: { ja: "見つからないページ", en: "Page not found" },
	news: { ja: "ブログ", en: "Blog" },
};

/** A word that names a different section on one page. */
const pageSections: Partial<Record<Page, Record<string, Words>>> = {
	home: {
		about: { ja: "ふたりの紹介", en: "About Lenny and Mio" },
		contact: { ja: "アクセス・お問い合わせ", en: "Contact & Access" },
	},
	about: { about: { ja: "ストーリー", en: "Our story" } },
	access: { address: { ja: "住所・アクセス", en: "Address and access" } },
	rental: { prices: { ja: "料金", en: "Rates" } },
};

const w = (ja: string, en: string): Words => ({ ja, en });

/** Names written out whole, by key, where the parts would not say what the text is. */
const whole: Record<string, Words> = {
	// Home. The "hero" texts now open the Lessons & Party section.
	"copy.home.hero.headline": w("レッスン＆パーティーのキャッチコピー", "Lessons & Party: catchphrase"),
	"copy.home.hero.lead": w("レッスン＆パーティーの本文", "Lessons & Party: text"),
	"views.home.heroLine": w("店名の下の一行", "Line under the name"),
	"views.home.messageUs": w("InstagramのDMへのリンク", "Link to an Instagram message"),
	"views.home.howToGet": w("行き方へのリンク", "Link to directions"),
	"views.home.eventDetails": w("今夜のイベントへのリンク", "Link to tonight's event"),
	"views.home.allEvents": w("イベント一覧へのリンク", "Link to all events"),
	"views.home.schedulePage": w("スケジュールへのリンク", "Link to Schedule"),
	"views.home.press": w("メディア掲載", "Press mentions"),
	"views.home.firstPoints": w("はじめての夜の要点", "Your first night: key points"),
	"views.home.studioBody": w("スタジオの紹介文", "Studio: description"),
	"views.home.wOsakaBody": w("W大阪の紹介文", "W Osaka: description"),
	"views.home.moxyBody": w("モクシーの紹介文", "Moxy: description"),
	"views.home.visitTitle": w("アクセス・お問い合わせの所在地の見出し", "Contact & Access: address heading"),
	"views.home.hoursTitle": w("アクセス・お問い合わせの営業日の見出し", "Contact & Access: opening days heading"),
	"views.home.contactCardTitle": w("アクセス・お問い合わせの連絡先の見出し", "Contact & Access: contact heading"),

	// Schedule.
	"prices.groupPrices.w-osaka.day": w("W大阪の日程", "W Osaka: when"),
	"prices.groupPrices.moxy.day": w("モクシーの日程", "Moxy: when"),
	"views.schedule.hotelNote": w("ホテルの夜のカレンダーの補足", "Hotel nights: note on the calendar"),
	"views.schedule.legend": w("カレンダーの色の説明", "Calendar: colour key"),
	"views.schedule.pricesCaption": w("料金表の名前(読み上げ用)", "Prices: table name, read aloud"),

	// Lessons.
	"copy.lessons.private.largeGroup": w("プライベートレッスンの大人数の欄", "Private lessons: large group"),
	"copy.lessons.private.largeGroupPrice": w("プライベートレッスンの大人数の料金", "Private lessons: large group price"),
	"prices.hireRates.taxNote": w("料金の税込の案内(ホームにも表示)", "Rates: tax note (also on Home)"),
	"prices.hireRates.note": w("料金の補足(1行に1つ)", "Rates: notes (one per line)"),
	"prices.privateLessonReasons": w("プライベートレッスンをおすすめする方", "Private lessons: who they suit"),
	"prices.privateLessonRules": w("プライベートレッスンのきまり", "Private lessons: rules"),
	"prices.privateStyles": w("プライベートレッスンのダンス", "Private lessons: dance styles"),
	"views.lessons.taughtBy": w("グループレッスンの講師", "Group classes: teachers"),
	"views.lessons.schedule": w("スケジュールへのリンク", "Link to Schedule"),
	"views.lessons.firstTime": w("はじめての方のページへのリンク", "Link to First time"),
	"views.lessons.priceNote": w("料金表の補足", "Prices: note"),
	"views.lessons.caption": w("料金表の名前(読み上げ用)", "Prices: table name, read aloud"),
	"views.lessons.hotelNote": w("ホテルの夜の料金の補足", "Hotel night prices: note"),
	"views.lessons.hotelCaption": w("ホテルの夜の料金表の名前(読み上げ用)", "Hotel night prices: table name, read aloud"),
	"copy.lessons.private.perPersonHour": w("プライベートレッスンの料金表の見出し", "Private lessons: price table heading"),
	"copy.lessons.private.packsTitle": w("プライベートレッスンの回数券の見出し", "Private lessons: lesson packs heading"),
	"copy.lessons.private.stylesTitle": w("プライベートレッスンのダンスの見出し", "Private lessons: dance styles heading"),
	"copy.lessons.private.reasonsTitle": w("プライベートレッスンをおすすめする方の見出し", "Private lessons: who they suit, heading"),

	// Events.
	"views.events.hotelClosed": w("ホテルの夜のスタジオ休業のお知らせ", "Hotel nights: studio closed"),
	"copy.events.event.tickets": w("イベントのページ: チケットの見出し", "Event page: tickets heading"),
	"copy.events.event.booking.required": w("イベントのページ: 予約が必要なときの文", "Event page: booking required"),
	"copy.events.event.booking.recommended": w("イベントのページ: 予約をおすすめするときの文", "Event page: booking recommended"),
	"copy.events.event.booking.walk-in": w("イベントのページ: 予約が不要なときの文", "Event page: no booking needed"),
	"copy.events.event.payAtDoor": w("イベントのページ: 当日払いの案内", "Event page: paying at the door"),
	"copy.events.event.orContact": w("イベントのページ: Instagram以外の連絡先の案内", "Event page: if you are not on Instagram"),
	"copy.events.event.questions": w("イベントのページ: 質問の受付の案内(オンライン販売)", "Event page: questions (sold online)"),
	"copy.events.event.programme": w("イベントのページ: タイムテーブルの見出し", "Event page: running order heading"),
	"copy.events.event.bring": w("イベントのページ: 持ち物の見出し", "Event page: what to bring heading"),
	"copy.events.event.performer": w("イベントのページ: 出演の見出し", "Event page: performers heading"),
	"copy.events.event.organizer": w("イベントのページ: 主催の見出し", "Event page: organiser heading"),
	"copy.events.event.awayFromStudio": w("イベントのページ: スタジオ以外の会場の案内", "Event page: not at the studio"),

	// Venue Hire.
	"copy.hire.facilitiesNote": w("設備の補足", "Equipment: note"),
	"copy.hire.rules": w("ご利用ルール", "House rules"),
	"prices.hireEquipment": w("設備", "Equipment"),
	"prices.hireUses": w("使い方の例", "Uses"),
	"prices.hireSpecs.floor.value": w("メインフロアの階", "Main room: floor"),
	"views.venueHire.booking": w("画面下の予約ボタン", "Booking button at the bottom"),
	"views.venueHire.directly": w("お問い合わせの直接連絡の案内", "Enquiries: other ways to reach us"),
	"views.venueHire.labelShort": w("短時間の料金の小見出し", "Short rental: line under the hours"),
	"views.venueHire.labelHalfDay": w("半日の料金の小見出し", "Half day: line under the hours"),
	"views.venueHire.labelFullDay": w("1日の料金の小見出し", "Full day: line under the hours"),
	"views.venueHire.slideshowLabel": w("写真スライドの名前(読み上げ用)", "Slideshow: name, read aloud"),
	"views.venueHire.cashOnly": w("お支払い方法の案内", "Payment note"),
	"views.venueHire.spacemarketLink": w("スペースマーケットのボタン", "Spacemarket button"),

	// First time. Its steps are a timeline of one evening.
	"copy.firstTime.evening.steps": w("ある夜の流れの時間割", "An evening: timeline"),

	// About.
	"copy.about.history": w("ストーリーの本文", "Our story: text"),

	// Access.
	"site.address": w("スタジオの住所", "Studio address"),
	"site.access": w("駅からの道順", "From the station"),
	"views.access.closed": w("定休日の表示", "Closed-day label"),
	"views.access.fridayNote": w("金曜日の補足", "Fridays: note"),
	"copy.access.channels.instagramNote": w("お問い合わせのInstagramの補足", "Contact: Instagram note"),
	"copy.access.channels.phoneNote": w("お問い合わせの電話の補足", "Contact: phone note"),
	"copy.access.channels.emailNote": w("お問い合わせのメールの補足", "Contact: email note"),

	// Shared texts.
	"site.tagline": w("キャッチコピー(タブ・検索結果)", "Tagline (browser tab, search results)"),
	"site.description": w("サイトの説明(検索結果)", "Site description (search results)"),
	"site.hours": w("営業日の案内", "Opening days"),
	"views.notFound.home": w("見つからないページのホームへのリンク", "Page not found: link to Home"),
	"views.notFound.schedule": w("見つからないページのスケジュールへのリンク", "Page not found: link to Schedule"),
	"views.notFound.events": w("見つからないページのイベントへのリンク", "Page not found: link to Events"),
	"views.notFound.other": w("見つからないページの別の言語へのリンク", "Page not found: link to the other language"),
	"views.news.title": w("ブログのページタイトル", "Blog: page title"),
	"views.news.seoTitle": w("ブログの検索結果のタイトル", "Blog: title in search results"),
	"views.news.empty": w("ブログの記事がないときの文", "Blog: when there are no posts"),
	"views.news.back": w("ブログ一覧に戻るリンク", "Blog: back to all posts"),
	"views.news.homeTitle": w("ホームのブログ欄の見出し", "Home: blog heading"),
	"views.news.all": w("ブログの全記事の表示名", "Blog: all posts"),
	"views.news.categories": w("ブログのカテゴリーの見出し", "Blog: categories heading"),
	"views.news.showingCategory": w("ブログのカテゴリー別の見出し", "Blog: heading for one category"),
	"views.news.categoryAnnouncement": w("カテゴリー名(お知らせ)", "Category name: announcements"),
	"views.news.categoryReport": w("カテゴリー名(レポート)", "Category name: reports"),
	"views.news.otherLanguage": w("ブログの別の言語の記事の案内", "Blog: post in the other language"),
	"views.news.preview": w("ブログのプレビューの案内", "Blog: preview notice"),
	"views.news.listTitle": w("ブログの記事一覧の見出し", "Blog: list heading"),
	"views.news.readMore": w("ブログの「続きを読む」", "Blog: read more"),
	"views.news.recent": w("ブログの最近の投稿の見出し", "Blog: recent posts heading"),
	"views.news.archives": w("ブログのアーカイブの見出し", "Blog: archives heading"),
	"views.news.search": w("ブログの検索の見出し", "Blog: search heading"),
	"views.news.searchPlaceholder": w("ブログの検索欄のヒント", "Blog: search box hint"),
	"views.news.showAll": w("ブログの「すべて表示」", "Blog: show all"),
	"views.news.showingMonth": w("ブログの月別の見出し", "Blog: heading for one month"),
	"views.news.showingSearch": w("ブログの検索結果の見出し", "Blog: heading for search results"),
	"views.news.noMatch": w("ブログの該当なしの文", "Blog: no results"),
	"copy.shared.header.tagline": w("ヘッダーの店名の下の一行", "Header: line under the name"),
	"copy.shared.nights.closedTonight": w("スケジュール: 今夜が休みの見出し", "Schedule: closed tonight"),
	"copy.shared.nights.closedOnDay": w("スケジュール: 休みの日の見出し", "Schedule: closed day"),
	"copy.shared.nights.privateTonight": w("スケジュール: 今夜が貸切の見出し", "Schedule: private event tonight"),
	"copy.shared.nights.privateOnDay": w("スケジュール: 貸切の日の見出し", "Schedule: private event day"),
	"copy.shared.nights.privateNote": w("スケジュール: 貸切の日の補足", "Schedule: private event note"),
	"copy.shared.nights.closedNote": w("スケジュール: 今夜の欄の休みの補足", "Schedule: closed, in the Tonight view"),
	"copy.shared.nights.booking.walk-in": w("スケジュール: 予約不要の夜", "Schedule: no booking needed"),
	"copy.shared.nights.booking.recommended": w("スケジュール: 予約をおすすめする夜", "Schedule: booking recommended"),
	"copy.shared.nights.booking.required": w("スケジュール: 予約が必要な夜", "Schedule: booking required"),
	"copy.shared.nights.chooseDay": w("スケジュール: 月間カレンダーの日付の案内", "Schedule: month calendar, choose a day"),
	"copy.shared.events.empty": w("イベントがないときの文(ホーム・イベント)", "No events announced (Home, Events)"),
};

/** The kinds a view text's name can end in, longest first: "eventsTitle" is the section "events" and the kind "title". */
const viewKinds = ["Secondary", "Primary", "Caption", "Count", "Dress", "Title", "Lead", "Body", "Link", "Note", "Size", "When", "Hours"];

/** A key as its words: sections, then the kind of text. */
function partsOf(key: string): string[] {
	const [root, ...rest] = key.split(".");
	if (root === "copy") return rest.slice(1);
	if (root === "views") {
		const [view, name] = rest as [string, string];
		const kind = viewKinds.find((suffix) => name.endsWith(suffix) && name.length > suffix.length);
		const words = kind ? [name.slice(0, -kind.length), kind.toLowerCase()] : [name];
		// The 404 page and the blog keep their texts in the shared form: say which they belong to.
		return view === "notFound" || view === "news" ? [view, ...words] : words;
	}
	if (root === "faq") return [root, ...rest];
	return rest.length ? rest : [root];
}

/** The two halves of a field's name, such as { ja: "水曜日の補足", en: "Wednesday: note" }. */
export function labelOf(key: string, page: Page): Words {
	if (whole[key]) return whole[key];
	// A page's whole title in a search result and the browser's tab (see view-texts.ts).
	if (isSearchTitle(key)) return w("検索結果のタイトル", "Title in search results");
	const parts = partsOf(key);
	const last = parts.at(-1) ?? key;
	const named = (word: string) => (pageSections[page]?.[word] ?? sections[word]) as Words | null | undefined;
	const sectionsOf = (words: string[]) => words.map(named).filter((words): words is Words => !!words);
	const missing = (words: string[]) => words.filter((word) => named(word) === undefined);

	if (last === "link" && parts.length >= 2) {
		const target = targets[parts.at(-2) ?? ""];
		const before = sectionsOf(parts.slice(0, -2));
		if (target && !missing(parts.slice(0, -2)).length) {
			const ja = `${target.ja}へのリンク`;
			const en = `Link to ${target.en}`;
			return before.length ? { ja: `${join(before, "ja")}の${ja}`, en: `${join(before, "en")}: ${en.toLowerCase()}` } : { ja, en };
		}
	}
	const kind = kinds[last];
	const around = kind ? parts.slice(0, -1) : parts;
	if (missing(around).length) return fallback(parts);
	const found = sectionsOf(around);
	if (!kind) return found.length ? { ja: join(found, "ja"), en: join(found, "en") } : fallback(parts);
	if (!found.length) return kind.page ?? { ja: kind.ja, en: capital(kind.en) };
	return { ja: `${join(found, "ja")}の${kind.ja}`, en: `${join(found, "en")}: ${kind.en}` };
}

const join = (words: Words[], lang: "ja" | "en") => words.map((word) => word[lang]).join(lang === "ja" ? "・" : ", ");
const capital = (text: string) => text.replace(/^./, (c) => c.toUpperCase());

/** A key whose words are not in the dictionary keeps its English words, so a new text still gets a name. */
function fallback(parts: string[]): Words {
	const en = parts
		.map((part) => part.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]/g, " ").toLowerCase())
		.join(": ")
		.replace(/^./, (c) => c.toUpperCase());
	return { ja: en, en };
}

/** Whether a text is the page's own title or intro (one word, such as `copy.lessons.intro`), rather than a section's. */
export function pageRole(key: string): "title" | "lead" | undefined {
	const parts = partsOf(key);
	if (parts.length !== 1) return undefined;
	if (parts[0] === "title" || parts[0] === "headline") return "title";
	if (parts[0] === "lead" || parts[0] === "intro") return "lead";
	return undefined;
}

/** Whether a text is a page's title for search engines, such as `views.lessons.seoTitle`. */
export const isSearchTitle = (key: string) => /^views\.[^.]+\.seoTitle$/.test(key);

/** Whether a key's name came from the dictionary rather than from its English words (for the tests). */
export const isNamed = (key: string, page: Page) => {
	const label = labelOf(key, page);
	return label.ja !== label.en;
};

/** The field's name as the dashboard shows it: "水曜日の補足 / Wednesday: note". */
export const fieldLabel = (label: Words) => `${label.ja} / ${label.en}`;

/** The name of a column of a list, by its key. */
export const columnLabels: Record<string, Words> = {
	text: w("項目", "Item"),
	title: w("見出し", "Heading"),
	body: w("本文", "Text"),
	time: w("時刻", "Time"),
};
