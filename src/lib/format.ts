import { stripMarks } from "@/content/marks";
import type { L10n, Lang } from "@/data/types";

export const t = (text: L10n, lang: Lang) => text[lang];

export const formatYen = (amount: number) => `¥${amount.toLocaleString("en-US")}`;

const locale = (lang: Lang) => (lang === "ja" ? "ja-JP" : "en-GB");

/** Parse an ISO date as a calendar day, independent of the viewer's time zone. */
export const parseDay = (date: string) => new Date(`${date}T00:00:00Z`);

export const addDays = (date: string, days: number) => {
	const d = parseDay(date);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
};

export const weekday = (date: string, lang: Lang, width: "short" | "long" = "short") =>
	new Intl.DateTimeFormat(locale(lang), { weekday: width, timeZone: "UTC" }).format(parseDay(date));

export const dayOfMonth = (date: string) => parseDay(date).getUTCDate();

/** "25 November" or "11月25日". Pass withWeekday for "Wed 25 November" or "11月25日(水)". */
export const formatDay = (date: string, lang: Lang, withWeekday = false) => {
	const d = parseDay(date);
	if (lang === "ja") {
		const base = `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
		return withWeekday ? `${base}(${weekday(date, lang)})` : base;
	}
	const base = new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "long",
		timeZone: "UTC",
	}).format(d);
	return withWeekday ? `${weekday(date, lang)} ${base}` : base;
};

export const formatMonth = (year: number, month: number, lang: Lang) =>
	lang === "ja"
		? `${year}年${month}月`
		: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
				new Date(Date.UTC(year, month - 1, 1)),
			);

/** The calendar day in Osaka for an instant (a stored date, or now), whatever time zone the server or browser is in. */
export const osakaDay = (value: Date | string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date(value));

/** Today's date in Osaka. */
export const todayInOsaka = (now: Date = new Date()) => osakaDay(now);

/** A stored value as text: trimmed, and empty when it is not text at all. */
export const textOf = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/**
 * For a page that shows today's date: how long Cloudflare may keep it. Until midnight in Osaka, and no
 * old copy after that, so "tonight" is never yesterday's.
 */
export const keepUntilMidnight = (now: Date = new Date()) => {
	const osaka = new Date(now.getTime() + 9 * 3_600_000);
	const left = 86_400 - (osaka.getUTCHours() * 3600 + osaka.getUTCMinutes() * 60 + osaka.getUTCSeconds());
	return { maxAge: left, swr: 0 };
};

/**
 * A text's words, to compare two texts or to count the same one. In edit mode a text ends with an
 * invisible mark that says which entry it comes from (content/marks.ts), so two notes that read the same
 * are not the same string. Show the text itself, compare `plain()` of it.
 */
export const plain = stripMarks;

/**
 * A page's description as a search result prints it: the whole sentences that fit in the room a result has
 * (about 155 letters, 120 in Japanese), so it ends on a full stop instead of being cut mid-sentence. A first
 * sentence longer than that is cut at a word, with "…".
 */
export function snippet(text: string, lang: Lang): string {
	const max = lang === "ja" ? 120 : 155;
	const clean = plain(text).replace(/\s+/g, " ").trim();
	if (clean.length <= max) return clean;
	const sentences = clean.match(lang === "ja" ? /[^。！？]+[。！？]*/g : /.+?(?:[.!?]+(?=\s|$)|$)/g) ?? [clean];
	let kept = "";
	for (const sentence of sentences) {
		if ((kept + sentence).length > max) break;
		kept += sentence;
	}
	if (kept.trim()) return kept.trim();
	const cut = clean.slice(0, max - 1);
	return `${(lang === "ja" ? cut : cut.replace(/\s+\S*$/, "")).replace(/[\s,、;:]+$/, "")}…`;
}

/** Site paths: Japanese at the root, English under /en. */
export const href = (path: string, lang: Lang) => {
	const clean = path === "/" ? "" : path;
	return lang === "en" ? `/en${clean}` || "/en" : clean || "/";
};
