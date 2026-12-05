import { TabsIndicator } from "@ui-sdk/react/tabs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Lang, Night, Venue } from "@/data/types";
import { cn } from "@/lib/utils";
import { MonthCalendar } from "./MonthCalendar";
import { type NightTexts, strings } from "./strings";
import { TonightCard, type TonightCardProps } from "./TonightCard";
import { WeekSchedule } from "./WeekSchedule";

export interface ScheduleExplorerProps {
	monthNights: Night[];
	weekNights: Night[];
	year: number;
	month: number;
	lang: Lang;
	/** The words for closed and private nights and for booking (`copy.shared.nights`, through `shown()`). */
	texts: NightTexts;
	venues: Venue[];
	today: string;
	eventHref?: (slug: string) => string;
	/** Adds a "Tonight" view in front of the week and month, as on the home page. */
	tonight?: Omit<TonightCardProps, "lang" | "texts" | "venues" | "className">;
	defaultView?: "tonight" | "week" | "month";
	className?: string;
}

// ui-sdk keeps the outgoing panel mounted for a frame; without this the two stack and the page jumps.
const panel = "text-base data-ending-style:hidden";
// The cream pill is one element that slides between tabs; the tabs themselves stay clear so nothing cross-fades.
// A tab that is not chosen is `text-muted-foreground`: the stock 60% ink is too pale to read on the strip.
// Until the script measures the tabs, the pill has no place: the chosen tab wears the cream itself (`!`, over
// the clear background above in both modes).
const trigger =
	"z-10 h-10 lift-0 min-w-20 px-4 text-sm text-muted-foreground transition-colors duration-200 sm:min-w-24 sm:px-5 data-[selected]:bg-transparent data-[selected]:text-background data-[selected]:hover:text-background dark:data-[selected]:border-transparent dark:data-[selected]:bg-transparent dark:data-[selected]:text-background dark:data-[selected]:hover:text-background group-has-[[data-slot=tabs-indicator]:not([data-visible])]/tabs-list:data-[selected]:bg-cream! motion-reduce:transition-none";
const pill =
	"bg-cream absolute top-(--active-tab-top) left-0 translate-x-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-xl transition-[translate,width] duration-250 ease-out not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none";

export function ScheduleExplorer({
	monthNights,
	weekNights,
	year,
	month,
	lang,
	texts,
	venues,
	today,
	eventHref,
	tonight,
	defaultView = tonight ? "tonight" : "week",
	className,
}: ScheduleExplorerProps) {
	const s = strings[lang];
	return (
		<Tabs defaultValue={defaultView} lang={lang} className={cn("gap-6", className)}>
			<TabsList aria-label={s.viewLabel} className="relative max-w-full p-1 group-data-horizontal/tabs:h-12">
				<TabsIndicator className={pill} />
				{tonight ? (
					<TabsTrigger value="tonight" className={trigger}>
						{s.tonight}
					</TabsTrigger>
				) : null}
				<TabsTrigger value="week" className={trigger}>
					{tonight ? s.thisWeek : s.week}
				</TabsTrigger>
				<TabsTrigger value="month" className={trigger}>
					{tonight ? s.thisMonth : s.month}
				</TabsTrigger>
			</TabsList>
			{tonight ? (
				<TabsContent value="tonight" className={panel}>
					<TonightCard {...tonight} lang={lang} texts={texts} venues={venues} />
				</TabsContent>
			) : null}
			<TabsContent value="week" className={panel}>
				<WeekSchedule nights={weekNights} lang={lang} texts={texts} venues={venues} today={today} eventHref={eventHref} />
			</TabsContent>
			<TabsContent value="month" className={panel}>
				<MonthCalendar
					nights={monthNights}
					texts={texts}
					year={year}
					month={month}
					lang={lang}
					venues={venues}
					today={today}
					eventHref={eventHref}
				/>
			</TabsContent>
		</Tabs>
	);
}
