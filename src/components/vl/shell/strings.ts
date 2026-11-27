import { editable } from "@/content/ui";
import type { L10n, Lang } from "@/data/types";

/** Instagram cannot pre-fill a message, but this opens the DM thread directly. */
export const MESSAGE_URL = "https://ig.me/m/vidalatinajapan";

export interface SiteContact {
	phone: string;
	phoneHref: string;
	email: string;
	instagramHandle: string;
	instagramUrl: string;
	facebookUrl: string;
	youtubeUrl: string;
	address: L10n;
	access: L10n;
	mapUrl: string;
	hours: L10n;
}

export interface NavItem {
	path: string;
	label: L10n;
}

/** The three ways in: a class, a night out, the room for your own event. */
export const primaryNav: NavItem[] = [
	{ path: "/lessons", label: { ja: "レッスン", en: "Take a class" } },
	{ path: "/events", label: { ja: "イベント", en: "What's on" } },
	{ path: "/venue-hire", label: { ja: "貸切・レンタル", en: "Rent the studio" } },
];

export const secondaryNav: NavItem[] = [
	{ path: "/schedule", label: { ja: "スケジュール", en: "Schedule" } },
	{ path: "/about", label: { ja: "私たちについて", en: "About" } },
	{ path: "/access", label: { ja: "アクセス", en: "Access" } },
];

/**
 * The row of buttons in the header, with the wording of Lenny's mockup. The footer repeats it, then adds the
 * schedule and the first-visit page, which have no button of their own.
 */
export const siteMenu: NavItem[] = [
	{ path: "/", label: { ja: "ホーム", en: "Home" } },
	{ path: "/lessons", label: { ja: "レッスン", en: "Lessons" } },
	{ path: "/events", label: { ja: "イベント", en: "Events" } },
	{ path: "/venue-hire", label: { ja: "会場貸出", en: "Venue Hire" } },
	{ path: "/about", label: { ja: "私たちについて", en: "About" } },
	{ path: "/news", label: { ja: "ブログ", en: "Blog" } },
	{ path: "/access", label: { ja: "アクセス・お問い合わせ", en: "Contact & Access" } },
];

/** The first link of the footer's list of pages. */
export const homeNav: NavItem = { path: "/", label: { ja: "ホーム", en: "Home" } };

export const firstTime: NavItem = {
	path: "/first-time",
	label: { ja: "はじめての方へ", en: "First time?" },
};

export const languageNames: Record<Lang, string> = { ja: "日本語", en: "English" };

export const strings = {
	ja: {
		home: "Vida Latina ホーム",
		brandTagline: "ラテンバー＆ダンススクール",
		established: "EST. 2002",
		switchShort: "Eng",
		switchParen: "(English)",
		facebookName: "Vida Latina on Facebook",
		youtubeName: "YouTube Vida Latina Live",
		breadcrumb: "現在地",
		crumbHome: "HOME",
		socialLinks: "SNSリンク",
		skip: "本文へ移動",
		primaryNav: "メインメニュー",
		tonight: "今夜",
		tonightLabel: "今夜のスケジュール",
		menu: "メニュー",
		openMenu: "メニューを開く",
		closeMenu: "メニューを閉じる",
		language: "言語",
		strip: "大阪・阿波座のラテンダンススタジオ＆バー",
		contactHeading: "お問い合わせ",
		message: "Instagramでメッセージ",
		call: "電話する",
		email: "メールする",
		visitHeading: "所在地",
		map: "地図を開く",
		hoursHeading: "営業日",
		followHeading: "フォローする",
		pagesHeading: "サイトマップ",
		footerNav: "フッターメニュー",
		bookingBar: "予約・お問い合わせ",
		copyright: "© Vida Latina Dance Co. Est. 2002",
	},
	en: {
		home: "Vida Latina home",
		brandTagline: "Latin Bar & Dance School",
		established: "EST. 2002",
		switchShort: "日本語",
		switchParen: "(Japanese)",
		facebookName: "Vida Latina on Facebook",
		youtubeName: "YouTube Vida Latina Live",
		breadcrumb: "Breadcrumb",
		crumbHome: "HOME",
		socialLinks: "Social media",
		skip: "Skip to content",
		primaryNav: "Main",
		tonight: "Tonight",
		tonightLabel: "Tonight's schedule",
		menu: "Menu",
		openMenu: "Open menu",
		closeMenu: "Close menu",
		language: "Language",
		strip: "Latin dance, a bar and live music in Awaza, Osaka",
		contactHeading: "Get in touch",
		message: "Message us on Instagram",
		call: "Call",
		email: "Email",
		visitHeading: "Find us",
		map: "Open the map",
		hoursHeading: "Open",
		followHeading: "Follow",
		pagesHeading: "Pages",
		footerNav: "Footer",
		bookingBar: "Book or ask",
		copyright: "© Vida Latina Dance Co. Est. 2002",
	},
} satisfies Record<Lang, Record<string, string>>;

editable("shell", strings);
editable("nav", { primaryNav, secondaryNav, firstTime, homeNav });
editable("menu", { siteMenu });
