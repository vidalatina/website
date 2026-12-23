import type { L10n, Lang, MenuLink } from "@/data/types";
import { href } from "@/lib/format";

export interface NavItem {
	path: string;
	label: L10n;
}

/**
 * The row of buttons in the header, with the wording of Lenny's mockup. The footer repeats it. The studio
 * changes it in the dashboard's Menus; this one is shown while a site has no menu there, or an empty one.
 */
export const siteMenu: NavItem[] = [
	{ path: "/", label: { ja: "ホーム", en: "Home" } },
	{ path: "/lessons", label: { ja: "レッスンと料金", en: "Lessons & Prices" } },
	{ path: "/events", label: { ja: "イベント", en: "Events" } },
	{ path: "/venue-hire", label: { ja: "会場貸出", en: "Venue Hire" } },
	{ path: "/corporate", label: { ja: "法人・団体様", en: "Corporate" } },
	{ path: "/about", label: { ja: "私たちについて", en: "About" } },
	{ path: "/news", label: { ja: "ブログ", en: "Blog" } },
	{ path: "/access", label: { ja: "アクセス・お問い合わせ", en: "Contact & Access" } },
];

/** The code's menu in one language, as the dashboard's would arrive. */
export const menuIn = (lang: Lang): MenuLink[] => siteMenu.map((item) => ({ href: href(item.path, lang), label: item.label[lang] }));

export const strings = {
	ja: {
		home: "ホーム",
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
		toDark: "ダークテーマに切り替える",
		toLight: "ライトテーマに切り替える",
		strip: "大阪・阿波座のラテンダンススタジオ＆バー",
		message: "Instagramでメッセージ",
		call: "電話する",
		email: "メールする",
		map: "地図を開く",
		followHeading: "フォローする",
		pagesHeading: "サイトマップ",
		footerNav: "フッターメニュー",
		bookingBar: "予約・お問い合わせ",
		copyright: "© Vida Latina Dance Co. Est. 2002",
	},
	en: {
		home: "home",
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
		toDark: "Switch to dark theme",
		toLight: "Switch to light theme",
		strip: "Latin dance, a bar and live music in Awaza, Osaka",
		message: "Message us on Instagram",
		call: "Call",
		email: "Email",
		map: "Open the map",
		followHeading: "Follow",
		pagesHeading: "Pages",
		footerNav: "Footer",
		bookingBar: "Book or ask",
		copyright: "© Vida Latina Dance Co. Est. 2002",
	},
} satisfies Record<Lang, Record<string, string>>;
