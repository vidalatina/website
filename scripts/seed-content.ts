/**
 * Writes the dashboard's forms and their starting entries into seed/seed.json: events, calendar changes,
 * prices, questions, page texts and contact details.
 * Run with `bun scripts/seed-content.ts` after changing a form below or the content in src/data/.
 * A seed only applies to a new, empty database; change a live site in the admin under Content Types.
 *
 * Events, news and the pages' texts have one entry per language, the way EmDash is built: each text is
 * a plain field, so an editor types over it on the page, in the language of that page. The lists (prices,
 * questions, photos, the weekly schedule, calendar changes) are one entry that holds both languages as
 * two fields side by side (`name_ja`, `name_en`), all of them shared between languages
 * (`translatable: false`), so nothing is entered twice. A list inside a page (steps, bullets) is shared
 * the same way: each row holds both languages, so the two entries of a page cannot drift apart.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fieldLabel } from "../src/content/labels";
import { isLongText, pages, registry, rowsOf, slugOf } from "../src/content/registry";
import { startingEvents as events } from "../src/data/events";
import { faq } from "../src/data/faq";
import { site } from "../src/data/site";
import { changeKinds, priceGroupNames, startingRegularNights, weekdays } from "../src/data/schedule";
import type { L10n, Lang, VLEvent } from "../src/data/types";

const seedPath = new URL("../seed/seed.json", import.meta.url);

const styles = ["salsa", "bachata", "zouk", "kizomba", "social", "show"];
const slotKinds = ["doors", "lesson", "party", "show", "other"];

/** A text in both languages, as two fields next to each other. Only the Japanese can be required: empty English shows the Japanese. */
const inTwo = (slug: string, ja: string, en: string, type: "string" | "text", options: { required?: boolean; searchable?: boolean } = {}) => [
	{ slug: `${slug}_ja`, label: `${ja}(日本語) / ${en} (Japanese)`, type, translatable: false, ...options },
	{ slug: `${slug}_en`, label: `${ja}(英語) / ${en} (English)`, type, translatable: false, ...(options.searchable ? { searchable: true } : {}) },
];
/** The values of such a pair of fields. */
const two = (slug: string, text: L10n | undefined) => (text ? { [`${slug}_ja`]: text.ja, [`${slug}_en`]: text.en } : {});

const slotsField = {
	slug: "slots",
	label: "タイムテーブル / Times",
	type: "json",
	widget: "field-kit:list",
	translatable: false,
	options: {
		itemLabel: "Time",
		summary: "{{start}} {{label}}",
		helpText: "時刻は 19:30 の形で入力します。英語名が空のときは日本語名を表示します。 / Times as 19:30. An empty English name shows the Japanese one.",
		fields: [
			{ key: "start", label: "開始 / Start", type: "text", required: true, placeholder: "19:30" },
			{ key: "end", label: "終了 / End", type: "text", placeholder: "21:00" },
			{ key: "label", label: "名前(日本語) / Name (Japanese)", type: "text", required: true },
			{ key: "label_en", label: "Name (English)", type: "text" },
			{ key: "kind", label: "種類 / Kind", type: "select", options: slotKinds, defaultValue: "other" },
			{ key: "style", label: "ダンス / Dance style", type: "select", options: styles },
		],
	},
};

const eventsCollection = {
	slug: "events",
	label: "Events",
	labelSingular: "Event",
	description: "イベント。日本語で作成し、右の「Translations」から英語版を追加します。スラッグ（URL）は日本語版と英語版で同じ英語にしてください（例：christmas-party-2026）。 / Special events. Write in Japanese, then add English from the Translations panel. Japanese and English are separate entries: when a date, time or price changes, change both and publish each. Give both the same slug, in English words joined by hyphens (christmas-party-2026): the language button links an event to the other language by its slug.",
	icon: "calendar",
	urlPattern: "/events/{slug}",
	supports: ["drafts", "revisions", "preview", "scheduling", "search"],
	titleField: "title",
	dateField: "date",
	// The list has its own Date column, which shows this form's date field: listing the date again only took room.
	admin: { listColumns: ["venue", "kind"] },
	sortOrder: 0,
	fields: [
		{ slug: "title", label: "タイトル / Title", type: "string", required: true, searchable: true },
		{
			slug: "date",
			label: "開催日と開始時刻 / Date and start time",
			type: "datetime",
			required: true,
			indexed: true,
			translatable: false,
		},
		{
			slug: "venue",
			label: "会場 / Venue",
			type: "select",
			required: true,
			defaultValue: "studio",
			translatable: false,
			validation: { options: ["studio", "w-osaka", "moxy-honmachi"] },
		},
		{
			slug: "kind",
			label: "種類 / Type of event",
			type: "select",
			required: true,
			defaultValue: "party",
			translatable: false,
			validation: { options: ["party", "concert", "show", "workshop", "family", "open-stage"] },
		},
		{
			slug: "styles",
			label: "ダンス / Dance styles",
			type: "multiSelect",
			translatable: false,
			validation: { options: styles },
		},
		{
			slug: "booking",
			label: "予約 / Booking (walk-in = 予約不要)",
			type: "select",
			required: true,
			defaultValue: "recommended",
			translatable: false,
			validation: { options: ["walk-in", "recommended", "required"] },
		},
		{ slug: "flyer", label: "フライヤー画像 / Flyer", type: "image", translatable: false },
		{ slug: "summary", label: "一行紹介 / One-line summary", type: "text", required: true, searchable: true },
		{ slug: "body", label: "紹介文 / Description", type: "text", searchable: true },
		slotsField,
		{
			slug: "prices",
			label: "料金 / Prices",
			type: "json",
			widget: "field-kit:list",
			translatable: false,
			options: {
				itemLabel: "Price",
				summary: "{{label}} ¥{{amount}}",
				helpText: "金額は税込の円です。チケット販売ページがあればリンクを貼ります。 / Amounts in yen, tax included. Paste a ticket link if tickets are sold online.",
				fields: [
					{ key: "label", label: "名前(日本語) / Name (Japanese)", type: "text", required: true, placeholder: "前売り" },
					{ key: "label_en", label: "Name (English)", type: "text", placeholder: "Advance" },
					{ key: "amount", label: "金額 / Amount", type: "number", required: true, min: 0, prefix: "¥" },
					{ key: "note", label: "補足(日本語) / Note (Japanese)", type: "text", placeholder: "1ドリンク付き" },
					{ key: "note_en", label: "Note (English)", type: "text", placeholder: "Includes one drink" },
					{ key: "pay_url", label: "チケット販売リンク / Ticket link", type: "url" },
					{ key: "sold_out", label: "売り切れ / Sold out", type: "boolean" },
				],
			},
		},
		{ slug: "capacity", label: "定員 / Capacity", type: "integer", translatable: false, validation: { min: 1 } },
		{ slug: "organizer", label: "主催者(外部主催のとき) / Organiser, if not Vida Latina", type: "string" },
		{ slug: "bring", label: "持ち物 / What to bring", type: "string" },
	],
};

const shared = (event: VLEvent) => ({
	// Noon in Japan, so the calendar day survives any timezone conversion.
	date: `${event.date}T12:00:00+09:00`,
	venue: event.venue,
	kind: event.kind,
	styles: event.styles,
	booking: event.booking,
	slots: event.slots.map((slot) => ({
		start: slot.start,
		...(slot.end ? { end: slot.end } : {}),
		label: slot.label.ja,
		label_en: slot.label.en,
		kind: slot.kind,
		...(slot.style ? { style: slot.style } : {}),
	})),
	prices: event.prices.map((tier) => ({
		label: tier.label.ja,
		label_en: tier.label.en,
		amount: tier.amount,
		...(tier.note ? { note: tier.note.ja, note_en: tier.note.en } : {}),
		...(tier.payUrl ? { pay_url: tier.payUrl } : {}),
		...(tier.soldOut ? { sold_out: true } : {}),
	})),
	...(event.capacity ? { capacity: event.capacity } : {}),
});

const translated = (event: VLEvent, lang: Lang) => ({
	title: event.title[lang],
	summary: event.summary[lang],
	body: event.body[lang],
	...(event.organizer ? { organizer: event.organizer[lang] } : {}),
	...(event.bring ? { bring: event.bring[lang] } : {}),
});

// Each Japanese entry comes before its English translation, as `translationOf` requires.
const content = events.flatMap((event) => [
	{
		id: `event-${event.slug}`,
		slug: event.slug,
		locale: "ja",
		status: "published",
		data: { ...translated(event, "ja"), ...shared(event) },
	},
	{
		id: `event-${event.slug}-en`,
		slug: event.slug,
		locale: "en",
		translationOf: `event-${event.slug}`,
		status: "published",
		data: { ...translated(event, "en"), ...shared(event) },
	},
]);

const idField = { slug: "key", label: "ID(変更しないでください) / ID (do not change)", type: "string", required: true, indexed: true, translatable: false };
const pageField = { slug: "page", label: "ページ / Page", type: "select", translatable: false, indexed: true, validation: { options: [...pages] } };
const placeField = { slug: "place", label: "表示される場所 / Where it shows", type: "string", translatable: false, searchable: true };

const changesCollection = {
	slug: "calendar_changes",
	label: "Calendar changes",
	labelSingular: "Calendar change",
	description:
		"いつもと違う日を登録します。closed = お休み、private = 貸切、usual = いつもどおり(お知らせだけ表示)、studio = ホテルの金曜日をスタジオで開催、w-osaka / moxy = その日をホテルで開催。 / One-off changes to a date. closed = closed, private = private booking, usual = the usual night with a note, studio = a studio night on a hotel Friday, w-osaka / moxy = a hotel night on that date. The note has a Japanese and an English field: fill both.",
	icon: "calendar-x",
	supports: ["drafts", "revisions"],
	titleField: "note_ja",
	dateField: "date",
	admin: { listColumns: ["date", "change"] },
	sortOrder: 2,
	fields: [
		...inTwo("note", "カレンダーに表示するお知らせ", "Note shown on the calendar", "text", { required: true }),
		{ slug: "date", label: "日付(時刻は何でも可) / Date (any time)", type: "datetime", required: true, indexed: true, translatable: false },
		{
			slug: "change",
			label: "変更内容 / What changes",
			type: "select",
			required: true,
			defaultValue: "closed",
			translatable: false,
			validation: { options: [...changeKinds] },
		},
		{ slug: "volume", label: "ホテル開催の Vol. 番号 / Hotel night Vol. number", type: "integer", translatable: false, validation: { min: 1 } },
	],
};

const regularCollection = {
	slug: "regular_nights",
	label: "Weekly schedule",
	labelSingular: "Regular night",
	description:
		"毎週のレッスンとパーティーです。曜日と第何週かで決まります。登録のない曜日は定休日になります。料金は Prices の一覧から選びます。 / The classes and parties that come back every week, by weekday and week of the month. A weekday with no entry is closed. Prices are picked from the Prices list. Each name has a Japanese and an English field: fill both.",
	icon: "calendar-dots",
	supports: ["drafts", "revisions"],
	titleField: "title_ja",
	admin: { listColumns: ["weekday", "weeks", "venue"] },
	sortOrder: 1,
	fields: [
		...inTwo("title", "名前", "Name", "string", { required: true, searchable: true }),
		{
			slug: "weekday",
			label: "曜日 / Weekday",
			type: "select",
			required: true,
			translatable: false,
			indexed: true,
			validation: { options: ["tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "monday"] },
		},
		{
			slug: "weeks",
			label: "第何週(空欄=毎週) / Weeks (blank = all)",
			type: "multiSelect",
			translatable: false,
			validation: { options: ["1", "2", "3", "4", "5"] },
		},
		{
			slug: "venue",
			label: "会場 / Venue",
			type: "select",
			required: true,
			defaultValue: "studio",
			translatable: false,
			validation: { options: ["studio", "w-osaka", "moxy-honmachi"] },
		},
		{ slug: "styles", label: "ダンス / Dance styles", type: "multiSelect", translatable: false, validation: { options: styles } },
		slotsField,
		{
			slug: "price_group",
			label: "料金 / Prices (from the Prices list)",
			type: "select",
			required: true,
			defaultValue: "one-class",
			translatable: false,
			validation: { options: [...Object.keys(priceGroupNames), "none"] },
		},
		{
			slug: "booking",
			label: "予約 / Booking (walk-in = 予約不要)",
			type: "select",
			required: true,
			defaultValue: "walk-in",
			translatable: false,
			validation: { options: ["walk-in", "recommended", "required"] },
		},
		...inTwo("note", "お知らせ", "Note", "text"),
	],
};

const pricesCollection = {
	slug: "prices",
	label: "Prices",
	labelSingular: "Price",
	description:
		"サイトに表示する料金です。文章の中に書かれた金額は Pages と FAQ で直してください。 / The prices shown on the site. Amounts written inside sentences are changed under Pages and FAQ. One entry per price, with a Japanese and an English field for each text: fill both. Do not add or remove entries: the pages pick each price by its slug.",
	icon: "currency-jpy",
	supports: ["drafts", "revisions", "search"],
	titleField: "name_ja",
	admin: { listColumns: ["amount", "place"] },
	sortOrder: 3,
	fields: [
		...inTwo("name", "名前", "Name", "string", { required: true, searchable: true }),
		{ slug: "amount", label: "金額(税込) / Amount (¥)", type: "integer", required: true, translatable: false, validation: { min: 0 } },
		...inTwo("note", "補足", "Note", "string"),
		pageField,
		placeField,
		idField,
	],
};

const sections = faq.map((group) => group.id);
const faqCollection = {
	slug: "faq",
	label: "FAQ",
	labelSingular: "Question",
	description:
		"よくある質問。「はじめての方へ」のページに出ます。セクションで見出しが決まります: first-visit = はじめての方、classes = レッスン。 / Questions and answers, shown on the First time page. The section decides the heading one sits under: first-visit or classes. One entry per question, with a Japanese and an English field for the question and the answer: fill both.",
	icon: "question",
	supports: ["drafts", "revisions", "search"],
	titleField: "question_ja",
	admin: { listColumns: ["section", "order"] },
	sortOrder: 4,
	fields: [
		...inTwo("question", "質問", "Question", "string", { required: true, searchable: true }),
		...inTwo("answer", "答え", "Answer", "text", { required: true, searchable: true }),
		{ slug: "section", label: "セクション / Section", type: "select", required: true, translatable: false, indexed: true, validation: { options: sections } },
		{ slug: "order", label: "並び順 / Order (small first)", type: "integer", translatable: false, indexed: true },
	],
};

/** One form per page: its texts and lists as fields, in the order the code holds them. */
const pageCollections = registry.forms.map((form, index) => ({
	slug: form.collection,
	label: form.label,
	labelSingular: form.label,
	description:
		form.page === "site"
			? "いくつかのページで使う文章です。英語は右の Translations から EN を開きます。 / Texts used on several pages. For English, open EN under Translations on the right. Japanese and English are separate entries: change both and publish each. Do not add or remove entries."
			: "このページの文章です。サイトのページ上で文章をクリックして書きかえることもできます。英語は右の Translations から EN を開きます。 / The texts of this page. You can also click a text on the site's page and type over it. For English, open EN under Translations on the right. Japanese and English are separate entries: change both and publish each. A list (steps, bullets) is shared by both entries and holds both languages in each row. Do not add or remove entries.",
	icon: "file-text",
	group: "Pages",
	// Out of the sidebar, the command palette and the dashboard's quick actions: a page form holds one entry
	// per language, and its list screen's "Add New" invites a second one. The "Page texts" item
	// (src/plugins/pages-menu.ts) opens the entries instead.
	hidden: true,
	// The dashboard links an entry to this address. The home page lives at "/" (its slug would
	// give "/home"), and the shared texts have no page of their own, so they get no link.
	// push-content leaves addresses alone: change a live site's with PUT /schema/collections/<slug>.
	...(form.page === "site" ? {} : { urlPattern: form.page === "home" ? "/" : "/{slug}" }),
	supports: ["drafts", "revisions", "search"],
	// Each entry is titled by the page's own title, in its language ("Schedule", "スケジュール").
	titleField: form.titleField,
	sortOrder: 10 + index,
	fields: form.fields.map((leaf) =>
		"columns" in leaf
			? {
					slug: leaf.field,
					label: `${leaf.label.ja}(日英共通) / ${leaf.label.en} (both languages)`,
					type: "json",
					widget: "field-kit:list",
					// One list for both entries of the page: each row holds the two languages.
					translatable: false,
					options: {
						itemLabel: "row",
						summary: `{{${leaf.columns.find((column) => !column.shared)?.key ?? "text"}_ja}}`,
						fields: leaf.columns.flatMap((column) => {
							const input = { type: column.long ? "textarea" : "text", ...(column.long ? { rows: 3 } : {}) };
							return column.shared
								? [{ key: column.key, label: fieldLabel(column.label), type: "text" }]
								: [
										{ key: `${column.key}_ja`, label: `${column.label.ja}(日本語) / ${column.label.en} (Japanese)`, ...input },
										{ key: `${column.key}_en`, label: `${column.label.ja}(英語) / ${column.label.en} (English)`, ...input },
									];
						}),
					},
				}
			: {
					slug: leaf.field,
					label: fieldLabel(leaf.label),
					// The page's title and intro cannot be saved empty; any other text can, and the page leaves it out.
					// `required` only takes on a new site: EmDash will not change it on a field that exists. At least
					// one character does the same on every site, and push-content keeps it in step.
					...(leaf.required ? { required: true, validation: { minLength: 1 } } : {}),
					searchable: true,
					// A box as tall as the starting wording needs (EmDash's own default is ten lines).
					...(isLongText(leaf) ? { type: "text", options: { rows: rowsOf(leaf.initial) } } : { type: "string" }),
				},
	),
}));

const pageEntries = Object.fromEntries(
	registry.forms.map((form) => [
		form.collection,
		(["ja", "en"] as const).map((lang) => ({
			id: `${form.collection}${lang === "en" ? "-en" : ""}`,
			slug: form.slug,
			locale: lang,
			...(lang === "en" ? { translationOf: form.collection } : {}),
			status: "published",
			data: Object.fromEntries(form.fields.map((leaf) => [leaf.field, "columns" in leaf ? leaf.initial : leaf.initial[lang]])),
		})),
	]),
);

const newsCollection = {
	slug: "news",
	label: "Blog",
	labelSingular: "Post",
	description:
		"ブログ記事やお知らせです。見出し、写真、リンクを自由に入れられます。日本語で作成し、右の「Translations」から英語版を追加します。スラッグ（URL）は日本語版と英語版で同じ英語にしてください（例：christmas-party-2026）。公開すると /news に並びます。 / Blog posts and announcements, with headings, photos and links as you like. Write in Japanese, then add English from the Translations panel: the two are separate entries. Give both the same slug, in English words joined by hyphens (christmas-party-2026): the language button links a post to the other language by its slug. A published post appears under /news.",
	icon: "newspaper",
	urlPattern: "/news/{slug}",
	supports: ["drafts", "revisions", "preview", "scheduling", "search", "seo"],
	titleField: "title",
	sortOrder: 6,
	fields: [
		{ slug: "title", label: "タイトル / Title", type: "string", required: true, searchable: true },
		{ slug: "cover", label: "写真 / Cover photo", type: "image", translatable: false },
		{
			slug: "category",
			label: "カテゴリー / Category (announcement = お知らせ, report = レポート)",
			type: "select",
			translatable: false,
			indexed: true,
			validation: { options: ["announcement", "report"] },
		},
		{ slug: "date", label: "日付(空欄=公開した日) / Date (blank = the day it is published)", type: "datetime", translatable: false },
		{ slug: "summary", label: "一行紹介 / One-line summary", type: "text", searchable: true },
		{ slug: "body", label: "本文 / Text", type: "portableText", searchable: true },
	],
};

const photosCollection = {
	slug: "photos",
	label: "Photos",
	labelSingular: "Photo",
	description:
		"サイトで使っている写真です。「Photo」に画像を入れると、その写真に入れかわります。空欄にすると、もとの写真に戻ります。 / The photos the site uses. Put an image under Photo to replace one; clear it to go back to the original. The description of a photo (alt text) has a Japanese and an English field. Do not add or remove entries: the pages pick each photo by its slug.",
	icon: "image",
	supports: ["drafts", "revisions", "search"],
	titleField: "name",
	sortOrder: 5,
	fields: [
		{ slug: "name", label: "名前 / Name", type: "string", required: true, translatable: false, searchable: true },
		{ slug: "image", label: "写真(空欄=もとの写真) / Photo (blank = the original)", type: "image", translatable: false },
		...inTwo("alt", "写真の説明(読み上げ用)", "Description, read aloud to people who cannot see the photo", "text", { searchable: true }),
		idField,
	],
};

const detailsCollection = {
	slug: "details",
	label: "Contact details",
	labelSingular: "Detail",
	description:
		"電話番号、メール、地図のリンクなど。日本語と英語で共通です。SNSのアカウントは Settings › Social で設定します。 / Phone, email and the map link, the same in both languages. Social accounts are under Settings › Social. Do not add or remove entries: the site picks each detail by its slug.",
	icon: "address-book",
	// With the "Page texts" item (src/plugins/pages-menu.ts), which only shows in Content inside a folder
	// that holds a visible collection.
	group: "Pages",
	supports: ["revisions"],
	titleField: "name",
	admin: { listColumns: ["value"] },
	sortOrder: 25,
	fields: [
		{ slug: "name", label: "項目 / Detail", type: "string", required: true, translatable: false },
		{ slug: "value", label: "内容 / Value", type: "string", required: true, translatable: false },
		idField,
	],
};

/** An entry that holds both languages itself. */
const entry = (prefix: string, key: string, data: Record<string, unknown>) => ({
	id: `${prefix}-${slugOf(key)}`,
	slug: slugOf(key),
	locale: "ja",
	status: "published",
	data,
});

/** An entry in Japanese, then its English translation, as `translationOf` requires. */
const inBothLanguages = (prefix: string, key: string, data: (lang: Lang) => Record<string, unknown>) => {
	const id = `${prefix}-${slugOf(key)}`;
	return [
		{ id, slug: slugOf(key), locale: "ja", status: "published", data: data("ja") },
		{ id: `${id}-en`, slug: slugOf(key), locale: "en", translationOf: id, status: "published", data: data("en") },
	];
};

const prices = registry.prices.map((leaf) =>
	entry("price", leaf.key, {
		...two("name", leaf.initial.label),
		amount: leaf.initial.amount,
		...two("note", leaf.initial.note),
		page: leaf.page,
		place: leaf.place,
		key: leaf.key,
	}),
);

const details = registry.details.map((leaf) => ({
	id: `detail-${slugOf(leaf.key)}`,
	slug: slugOf(leaf.key),
	locale: "ja",
	status: "published",
	data: { name: `${leaf.label.ja} / ${leaf.label.en}`, value: leaf.initial, key: leaf.key },
}));

/** One paragraph of a post's text. */
const paragraph = (key: string, text: string) => ({
	_type: "block",
	_key: key,
	style: "normal",
	markDefs: [],
	children: [{ _type: "span", _key: `${key}s`, text, marks: [] }],
});

// The three posts of Lenny and Mio's mockup, so the blog does not start empty. Their wording, not ours.
const posts = [
	{
		key: "w-osaka-salsa-latin-dance-night-2026-12",
		category: "announcement",
		date: "2026-11-23T03:00:00.000Z",
		cover: { src: "/flyers/w-osaka-vol-22.jpg", width: 1080, height: 1920 },
		title: { ja: "W Osaka SALSA & LATIN DANCE NIGHT のお知らせ", en: "W Osaka Salsa & Latin Dance Night: announcement" },
		summary: {
			ja: "12月11日(金)、W Osaka でサルサ＆ラテンダンスナイトを開催します。",
			en: "On Friday December 11, join us at W Osaka for the Salsa & Latin Dance Night.",
		},
		body: {
			ja: ["12月11日(金)、W Osaka でサルサ＆ラテンダンスナイトを開催します。19:00から初心者向けサルサレッスン、20:00〜23:00はDJパーティーです。"],
			en: ["On Friday December 11, join us at W Osaka for the Salsa & Latin Dance Night. Beginner salsa lesson from 19:00, then the DJ party from 20:00 to 23:00."],
		},
	},
	{
		key: "24th-anniversary-party-thank-you",
		category: "report",
		date: "2026-10-23T03:00:00.000Z",
		cover: { src: "/photos/anniversary-party.jpg", width: 1279, height: 1600 },
		title: { ja: "24周年パーティー、ありがとうございました", en: "Thank you: our 24th Anniversary Party" },
		summary: {
			ja: "10月23日の24周年パーティーにお越しくださった皆さま、ありがとうございました。",
			en: "Thank you to everyone who joined our 24th Anniversary Party on October 23.",
		},
		body: {
			ja: [
				"10月23日の24周年パーティーにお越しくださった皆さま、ありがとうございました。たくさんの方と一緒にお祝いできたこと、心より感謝しています。",
				"これからも VIDA LATINA をよろしくお願いいたします。",
			],
			en: [
				"Thank you to everyone who joined our 24th Anniversary Party on October 23. We are truly grateful to have celebrated together with so many of you.",
				"We look forward to welcoming you at VIDA LATINA.",
			],
		},
	},
	{
		key: "welcome-first-time-visitors-and-beginners",
		category: "announcement",
		date: "2026-09-22T03:00:00.000Z",
		cover: { src: "/photos/lesson-floor-painting.jpg", width: 2000, height: 1120 },
		title: { ja: "初めての方、初心者の方へようこそ", en: "Welcome, first-time visitors and beginners" },
		summary: {
			ja: "パートナー不要、経験不要です。お一人でのご来店も大歓迎。",
			en: "No partner needed, no experience needed. Coming on your own is very welcome.",
		},
		body: {
			ja: ["パートナー不要、経験不要です。お一人でのご来店も大歓迎。まずはパーティーの見学からでも大丈夫です。"],
			en: ["No partner needed, no experience needed. Coming on your own is very welcome, and you can start by just watching a party night."],
		},
	},
].flatMap((post) =>
	inBothLanguages("post", post.key, (lang) => ({
		title: post.title[lang],
		cover: { ...post.cover, alt: post.title[lang] },
		category: post.category,
		date: post.date,
		summary: post.summary[lang],
		body: post.body[lang].map((text, index) => paragraph(`p${index + 1}`, text)),
	})),
);

const questions = faq.flatMap((group) =>
	group.items.map((item, index) =>
		entry("faq", `${group.id}.${item.id}`, {
			...two("question", item.question),
			...two("answer", item.answer),
			section: group.id,
			order: (index + 1) * 10,
		}),
	),
);

const groupName = (group: string) => Object.entries(priceGroupNames).find(([, name]) => name === group)?.[0] ?? "none";
const regular = startingRegularNights().map((night) =>
	entry("regular", `${weekdays[night.weekday]}.${night.weeks.join("") || "every"}`, {
		...two("title", night.title),
		weekday: weekdays[night.weekday],
		weeks: night.weeks.map(String),
		venue: night.venue,
		styles: night.styles,
		slots: night.slots.map((slot) => ({
			start: slot.start,
			...(slot.end ? { end: slot.end } : {}),
			label: slot.label.ja,
			label_en: slot.label.en,
			kind: slot.kind,
			...(slot.style ? { style: slot.style } : {}),
		})),
		price_group: night.prices ? groupName(night.prices) : "none",
		booking: night.booking,
		...two("note", night.note),
	}),
);

const photoEntries = registry.photos.map((leaf) => entry("photo", leaf.key, { name: leaf.name, ...two("alt", leaf.initial.alt), key: leaf.key }));

const ours = [
	eventsCollection,
	regularCollection,
	changesCollection,
	pricesCollection,
	faqCollection,
	newsCollection,
	photosCollection,
	...pageCollections,
	detailsCollection,
];
const seed = JSON.parse(readFileSync(seedPath, "utf8"));
seed.defaultLocale = "ja";
seed.settings = {
	...seed.settings,
	title: "Vida Latina",
	tagline: undefined,
	timezone: "Asia/Tokyo",
	// The pages read the social accounts from Settings › Social.
	social: { instagram: site.instagram.url, facebook: site.facebook.url, youtube: site.youtube.url },
};
// Only this site's forms: the template this project started from brought a "pages" list, block types
// and menus, none of which the site reads.
seed.collections = ours;
delete seed.blockTypes;
delete seed.menus;
seed.meta = { name: "Vida Latina", description: "Vida Latina, a Latin dance studio and bar in Awaza, Osaka." };
delete seed.content.pages;
delete seed.content.texts;
delete seed.content.labels;
seed.content = { ...seed.content, events: content, regular_nights: regular, prices, faq: questions, news: posts, photos: photoEntries, ...pageEntries, details };
writeFileSync(seedPath, `${JSON.stringify(seed, null, "\t")}\n`);
console.log(
	`Wrote ${ours.length} forms: ${events.length} events, ${regular.length} regular nights, ${prices.length} prices, ${questions.length} questions, ${registry.forms.length} page forms with ${registry.texts.length} texts and ${registry.lists.length} lists, ${photoEntries.length} photos and ${details.length} contact details.`,
);
