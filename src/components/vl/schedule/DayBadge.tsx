import { dateBadge } from "@/components/vl/home/styles";
import type { Lang } from "@/data/types";
import { dayOfMonth, parseDay, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The mockup's date badge, "11/27 (金)", as on the home page's event cards. */
export function DayBadge({
	date,
	lang,
	muted = false,
	className,
}: {
	date: string;
	lang: Lang;
	/** A closed day: outlined instead of burgundy. */
	muted?: boolean;
	className?: string;
}) {
	const month = parseDay(date).getUTCMonth() + 1;
	return (
		<time dateTime={date} className={cn(dateBadge, "m-0 tabular-nums", muted && "border-border text-muted-foreground border bg-transparent", className)}>
			{month}/{dayOfMonth(date)} <span className={muted ? undefined : "text-gold-soft"}>({weekday(date, lang)})</span>
		</time>
	);
}
