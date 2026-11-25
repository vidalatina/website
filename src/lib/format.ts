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

/** Today's date in Osaka, whatever time zone the server or browser is in. */
export const todayInOsaka = (now: Date = new Date()) =>
	new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(now);

/** Site paths: Japanese at the root, English under /en. */
export const href = (path: string, lang: Lang) => {
	const clean = path === "/" ? "" : path;
	return lang === "en" ? `/en${clean}` || "/en" : clean || "/";
};
