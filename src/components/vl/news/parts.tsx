import type { Lang } from "@/data/types";
import { formatDay } from "@/lib/format";

/** "2026年11月23日" or "23 November 2026". */
export const postDate = (date: string, lang: Lang) =>
	lang === "ja" ? `${date.slice(0, 4)}年${formatDay(date, lang)}` : `${formatDay(date, lang)} ${date.slice(0, 4)}`;

/** The small calendar before a post's date. */
export function CalendarMark() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			aria-hidden="true"
			className="text-highlight size-4 flex-none"
		>
			<rect x="3" y="5" width="18" height="16" rx="2" />
			<path d="M3 10h18M8 3v4M16 3v4" />
		</svg>
	);
}
