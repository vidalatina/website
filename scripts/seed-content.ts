/**
 * Writes the dashboard's forms and their starting entries into seed/seed.json: events, calendar changes,
 * prices, questions, page texts and contact details.
 * Run with `bun scripts/seed-content.ts` after changing a form below or the content in src/data/.
 * A seed only applies to a new, empty database; change a live site in the admin under Content Types.
 *
 * Every form but the contact details has one entry per language, the way EmDash is built: the Japanese
 * entry and its English translation. Each text is a plain field of its own entry, so an editor types over
 * it on the page, in the language of that page; a value both languages share (an amount, a date, a photo,
 * the order of a question) is `translatable: false`, and EmDash copies it to the other language on publish.
 * A list inside an entry (a page's steps, a night's times) is shared the same way: each row holds both
 * languages (`text_ja`, `text_en`), so the two entries cannot drift apart. The contact details are one
 * entry each, the same in both languages.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fieldLabel } from "../src/content/labels";
import { isLongText, pages, registry, rowsOf, slugOf } from "../src/content/registry";
import { startingEvents as events } from "../src/data/events";
import { faq } from "../src/data/faq";
import { site } from "../src/data/site";
import { sizeOf, startingCalendars } from "../src/data/photos";
import { changeKinds, priceGroupNames, startingRegularNights, weekdays } from "../src/data/schedule";
import type { Lang, VLEvent } from "../src/data/types";

const seedPath = new URL("../seed/seed.json", import.meta.url);

const styles = ["salsa", "bachata", "zouk", "kizomba", "social", "show"];
const slotKinds = ["doors", "lesson", "party", "show", "other"];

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
	description: "イベント。日本語で作成し、右の「Translations」から英語版を追加します。日時・会場・フライヤー・料金など日英共通の項目は、公開すると他方の言語にもコピーされます。スラッグ（URL）は日本語版と英語版で同じ英語にしてください（例：christmas-party-2026）。 / Special events. Write in Japanese, then add English from the Translations panel. The date, venue, flyer, prices and the other values both languages share are copied to the other language when you publish. Give both the same slug, in English words joined by hyphens (christmas-party-2026): the language button links an event to the other language by its slug.",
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
		{ slug: "performer", label: "出演者 / Performer", type: "string" },
		{ slug: "organizer", label: "主催者(外部主催のとき) / Organiser, if not Vida Latina", type: "string" },
		{ slug: "organizer_url", label: "主催者のウェブサイト / Organiser's website", type: "url", translatable: false },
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
	...(event.organizerUrl ? { organizer_url: event.organizerUrl } : {}),
});

const translated = (event: VLEvent, lang: Lang) => ({
	title: event.title[lang],
	summary: event.summary[lang],
	body: event.body[lang],
	...(event.performer ? { performer: event.performer[lang] } : {}),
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

// The key the code picks the entry by. Editors never need it, so the dashboard does not show it (page-forms-admin.ts).
const idField = { slug: "key", label: "ID(変更しないでください) / ID (do not change)", type: "string", required: true, indexed: true, translatable: false, widget: "page-forms:hidden" };
const pageField = { slug: "page", label: "ページ / Page", type: "select", translatable: false, indexed: true, validation: { options: [...pages] } };
const placeField = { slug: "place", label: "表示される場所 / Where it shows", type: "string", translatable: false, searchable: true };

const changesCollection = {
	slug: "calendar_changes",
	label: "Calendar changes",
	labelSingular: "Calendar change",
	description:
		"いつもと違う日を登録します。closed = お休み、private = 貸切、bar-time = いつもの夜のかわりにバータイム(時刻がいつもと違うときは開始・終了に入力)、usual = いつもどおり(お知らせだけ表示)、studio = ホテルの金曜日をスタジオで開催、w-osaka / moxy = その日をホテルで開催。英語は右の Translations から EN を開き、それぞれ公開します。日英共通の項目は、公開すると英語にも写ります。 / One-off changes to a date. closed = closed, private = private booking, bar-time = bar time instead of the usual night (fill in Start and End when its hours are not the usual ones), usual = the usual night with a note, studio = a studio night on a hotel Friday, w-osaka / moxy = a hotel night on that date. For English, open EN under Translations on the right, and publish each. Values both languages share are copied to the other language on publish. A change with no English shows its Japanese note on the English pages.",
	icon: "calendar-x",
	supports: ["drafts", "revisions"],
	titleField: "note",
	dateField: "date",
	admin: { listColumns: ["date", "change"] },
	sortOrder: 2,
	fields: [
		{ slug: "note", label: "カレンダーに表示するお知らせ / Note shown on the calendar", type: "text", required: true },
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
		{ slug: "start", label: "バータイムの開始(例:21:00) / Bar time starts (e.g. 21:00)", type: "string", translatable: false },
		{ slug: "end", label: "バータイムの終了(例:24:00) / Bar time ends (e.g. 24:00)", type: "string", translatable: false },
	],
};

const calendarsCollection = {
	slug: "month_calendars",
	label: "Monthly calendars",
	labelSingular: "Monthly calendar",
	description:
		"トップページのスケジュールの下に表示する、印刷用の月間カレンダーです。「年月」が今月以降のカレンダーが、月の順に表示されます。月が終わると自動で表示されなくなるので、消す必要はありません。新しい月は、できしだい「Add New」で追加してください。年月と画像は日英共通です。英語の見出しと説明は、右の Translations から EN を開いて書きます(英語がないときは日本語を表示します)。 / The printed monthly calendars shown under the schedule on the home page. Every published calendar whose Month and year is this month or later shows, in month order; once its month is over it stops showing by itself, so there is no need to delete it. Add a new month with Add New as soon as it is ready. The month and year and the picture are shared by both languages; for the English heading and description, open EN under Translations on the right (without one, the English page shows the Japanese).",
	icon: "calendar-blank",
	supports: ["drafts", "revisions"],
	titleField: "title",
	dateField: "month",
	admin: { listColumns: ["month"] },
	sortOrder: 3,
	fields: [
		{ slug: "title", label: "見出し(例:2027年1月) / Heading (e.g. January 2027)", type: "string", required: true, searchable: true },
		{ slug: "month", label: "年月(その月の何日でも可) / Month and year (pick any day of it)", type: "datetime", required: true, indexed: true, translatable: false },
		{ slug: "image", label: "カレンダーの画像 / Calendar picture", type: "image", required: true, translatable: false },
		{
			slug: "alt",
			label: "画像の説明(読み上げ用) / Description, read aloud to people who cannot see the picture",
			type: "text",
			searchable: true,
			options: { rows: 3 },
		},
	],
};

const regularCollection = {
	slug: "regular_nights",
	label: "Weekly schedule",
	labelSingular: "Regular night",
	description:
		"毎週のレッスンとパーティーです。曜日と第何週かで決まります。登録のない曜日は定休日になります。料金は Prices の一覧から選びます。英語は右の Translations から EN を開き、それぞれ公開します。日英共通の項目は、公開すると英語にも写ります。 / The classes and parties that come back every week, by weekday and week of the month. A weekday with no entry is closed. Prices are picked from the Prices list. For English, open EN under Translations on the right, and publish each. Values both languages share are copied to the other language on publish. A night with no English shows its Japanese on the English pages.",
	icon: "calendar-dots",
	supports: ["drafts", "revisions"],
	titleField: "title",
	admin: { listColumns: ["weekday", "weeks", "venue"] },
	sortOrder: 1,
	fields: [
		{ slug: "title", label: "名前 / Name", type: "string", required: true, searchable: true },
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
		{ slug: "note", label: "お知らせ / Note", type: "text" },
	],
};

const pricesCollection = {
	slug: "prices",
	label: "Prices",
	labelSingular: "Price",
	description:
		"サイトに表示する料金です。文章の中に書かれた金額は Pages と FAQ で直してください。英語は右の Translations から EN を開き、それぞれ公開します。日英共通の項目は、公開すると英語にも写ります。金額は日英共通です。 / The prices shown on the site. Amounts written inside sentences are changed under Pages and FAQ. For English, open EN under Translations on the right, and publish each. Values both languages share are copied to the other language on publish. The amount is one of them. Do not add or remove entries: the pages pick each price by its slug.",
	icon: "currency-jpy",
	supports: ["drafts", "revisions", "search"],
	titleField: "name",
	admin: { listColumns: ["amount", "place"] },
	sortOrder: 4,
	fields: [
		{ slug: "name", label: "名前 / Name", type: "string", required: true, searchable: true },
		{ slug: "amount", label: "金額(税込) / Amount (¥)", type: "integer", required: true, translatable: false, validation: { min: 0 } },
		{ slug: "note", label: "補足 / Note", type: "string" },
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
		"よくある質問。「レッスンと料金」のページのいちばん下に出ます。classes-packs の答えの下には、レッスンのフォームの回数券(名前・割引・有効期限)が自動で並ぶので、答えにはくり返さないでください。セクションで見出しが決まります: first-visit = はじめての方、classes = レッスン。質問ごとに日本語の入力欄があり、英語は右の Translations から EN を開きます。セクションと並び順は日英共通で、公開すると英語にも写ります。 / Questions and answers, shown at the foot of the Lessons & Prices page. Under the answer of classes-packs the site lists the private lesson packs from the Lessons form (name, discount, validity), so that answer must not repeat them. The section decides the heading one sits under: first-visit or classes. Each question is a Japanese entry with its English translation: for English, open EN under Translations on the right, and publish each. The section and order are shared: publishing one language copies them to the other. A question without English shows its Japanese on the English page.",
	icon: "question",
	supports: ["drafts", "revisions", "search"],
	titleField: "question",
	admin: { listColumns: ["section", "order"] },
	sortOrder: 5,
	fields: [
		// One entry per language: the texts are the entry's own, the rest is shared by both languages.
		{ slug: "question", label: "質問 / Question", type: "string", required: true, searchable: true },
		{ slug: "answer", label: "答え / Answer", type: "text", required: true, searchable: true },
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
	// In the sidebar, whose item opens the entry itself, not EmDash's list (src/plugins/page-forms-admin.ts).
	// Named, so push-content shows the forms on a site where they were hidden. A page form holds one entry
	// per language: no "+ New" on the dashboard.
	hidden: false,
	admin: { quickCreate: false },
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
		"ブログ記事やお知らせです。見出し、写真、リンクを自由に入れられます。日本語で作成し、右の「Translations」から英語版を追加します。日時・会場・フライヤー・料金など日英共通の項目は、公開すると他方の言語にもコピーされます。スラッグ（URL）は日本語版と英語版で同じ英語にしてください（例：christmas-party-2026）。公開すると /news に並びます。 / Blog posts and announcements, with headings, photos and links as you like. Write in Japanese, then add English from the Translations panel: the two are separate entries. Give both the same slug, in English words joined by hyphens (christmas-party-2026): the language button links a post to the other language by its slug. A published post appears under /news.",
	icon: "newspaper",
	urlPattern: "/news/{slug}",
	supports: ["drafts", "revisions", "preview", "scheduling", "search", "seo"],
	titleField: "title",
	sortOrder: 7,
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
		"サイトで使っている写真です。「Photo」には、いまサイトに出ている写真が入っています。「Replace」で別の画像に入れかえ、「Remove」でもとの写真に戻します。写真の説明は、英語は右の Translations から EN を開いて書きます。写真は日英共通です。 / The photos the site uses. Photo holds the picture the site shows now: Replace it with another image, or Remove it to go back to the original. The photo is shared by both languages; for the English description (alt text), open EN under Translations on the right. Do not add or remove entries: the pages pick each photo by its slug.",
	icon: "image",
	supports: ["drafts", "revisions", "search"],
	titleField: "name",
	sortOrder: 6,
	fields: [
		{ slug: "name", label: "名前 / Name", type: "string", required: true, translatable: false, searchable: true },
		{ slug: "image", label: "写真(「Remove」でもとの写真に戻ります) / Photo (Remove goes back to the original)", type: "image", translatable: false },
		{ slug: "alt", label: "写真の説明(読み上げ用) / Description, read aloud to people who cannot see the photo", type: "text", searchable: true },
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
	// Beside the page forms: what the pages show, apart from the lists.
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

/** An entry in Japanese, then its English translation, as `translationOf` requires. */
const inBothLanguages = (prefix: string, key: string, data: (lang: Lang) => Record<string, unknown>) => {
	const id = `${prefix}-${slugOf(key)}`;
	return [
		{ id, slug: slugOf(key), locale: "ja", status: "published", data: data("ja") },
		{ id: `${id}-en`, slug: slugOf(key), locale: "en", translationOf: id, status: "published", data: data("en") },
	];
};

const prices = registry.prices.flatMap((leaf) =>
	inBothLanguages("price", leaf.key, (lang) => ({
		name: leaf.initial.label[lang],
		amount: leaf.initial.amount,
		...(leaf.initial.note ? { note: leaf.initial.note[lang] } : {}),
		page: leaf.page,
		place: leaf.place,
		key: leaf.key,
	})),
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
	group.items.flatMap((item, index) =>
		inBothLanguages("faq", `${group.id}.${item.id}`, (lang) => ({
			question: item.question[lang],
			answer: item.answer[lang],
			section: group.id,
			order: (index + 1) * 10,
		})),
	),
);

const groupName = (group: string) => Object.entries(priceGroupNames).find(([, name]) => name === group)?.[0] ?? "none";
const regular = startingRegularNights().flatMap((night) =>
	inBothLanguages("regular", `${weekdays[night.weekday]}.${night.weeks.join("") || "every"}`, (lang) => ({
		title: night.title[lang],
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
		...(night.note ? { note: night.note[lang] } : {}),
	})),
);

/** A photo's entry holds the site's own file to start with, so the form shows the picture the page shows. */
export const startingImage = (leaf: (typeof registry.photos)[number]) => ({
	src: leaf.initial.src,
	width: leaf.initial.width,
	height: leaf.initial.height,
});
const photoEntries = registry.photos.flatMap((leaf) =>
	inBothLanguages("photo", leaf.key, (lang) => ({ name: leaf.name, image: startingImage(leaf), alt: leaf.initial.alt[lang], key: leaf.key })),
);

// The printed calendar the home page starts with; editors replace it each month.
const calendars = startingCalendars.flatMap((calendar) =>
	inBothLanguages("calendar", calendar.month, (lang) => ({
		title: calendar.title[lang],
		// Noon in Japan on the 1st, so the month survives any timezone conversion.
		month: `${calendar.month}-01T12:00:00+09:00`,
		image: { src: calendar.src, ...sizeOf(calendar.src) },
		alt: calendar.alt[lang],
	})),
);

const ours = [
	eventsCollection,
	regularCollection,
	changesCollection,
	calendarsCollection,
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
seed.content = { ...seed.content, events: content, regular_nights: regular, month_calendars: calendars, prices, faq: questions, news: posts, photos: photoEntries, ...pageEntries, details };
writeFileSync(seedPath, `${JSON.stringify(seed, null, "\t")}\n`);
console.log(
	`Wrote ${ours.length} forms: ${events.length} events, ${regular.length} regular nights, ${prices.length} prices, ${questions.length} questions, ${registry.forms.length} page forms with ${registry.texts.length} texts and ${registry.lists.length} lists, ${photoEntries.length} photos, ${calendars.length / 2} monthly calendar(s) and ${details.length} contact details.`,
);
