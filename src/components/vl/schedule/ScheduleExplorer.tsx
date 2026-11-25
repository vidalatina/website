import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Lang, Night, Venue } from "@/data/types";
import { cn } from "@/lib/utils";
import { MonthCalendar } from "./MonthCalendar";
import { strings } from "./strings";
import { WeekSchedule } from "./WeekSchedule";

export interface ScheduleExplorerProps {
	monthNights: Night[];
	weekNights: Night[];
	year: number;
	month: number;
	lang: Lang;
	venues: Venue[];
	today: string;
	eventHref?: (slug: string) => string;
	defaultView?: "week" | "month";
	className?: string;
}

const trigger = "h-10 min-w-24 px-5 text-sm data-active:bg-cream data-active:text-background data-active:hover:text-background dark:data-active:hover:text-background dark:data-active:bg-cream dark:data-active:text-background dark:data-active:border-transparent";

export function ScheduleExplorer({
	monthNights,
	weekNights,
	year,
	month,
	lang,
	venues,
	today,
	eventHref,
	defaultView = "week",
	className,
}: ScheduleExplorerProps) {
	const s = strings[lang];
	return (
		<Tabs defaultValue={defaultView} lang={lang} className={cn("gap-6", className)}>
			<TabsList aria-label={s.viewLabel} className="h-12 p-1">
				<TabsTrigger value="week" className={trigger}>
					{s.week}
				</TabsTrigger>
				<TabsTrigger value="month" className={trigger}>
					{s.month}
				</TabsTrigger>
			</TabsList>
			<TabsContent value="week" className="text-base">
				<WeekSchedule nights={weekNights} lang={lang} venues={venues} today={today} eventHref={eventHref} />
			</TabsContent>
			<TabsContent value="month" className="text-base">
				<MonthCalendar
					nights={monthNights}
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
