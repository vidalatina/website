import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { dayOfMonth, formatDay, t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight } from "./helpers";
import { NightDetail } from "./NightDetail";
import { card } from "@/components/vl/home/styles";
import { strings } from "./strings";

export interface DayStripProps {
	nights: Night[];
	lang: Lang;
	venues: Venue[];
	today: string;
	eventHref?: (slug: string) => string;
	value?: string;
	onValueChange?: (date: string) => void;
	className?: string;
}

function dayName(night: Night, lang: Lang, venues: Venue[], isToday: boolean) {
	const s = strings[lang];
	const parts = [formatDay(night.date, lang, true)];
	if (isToday) parts.push(s.today);
	if (night.status === "closed") parts.push(s.closed);
	else if (night.status === "private") parts.push(s.privateLabel);
	else {
		parts.push(t(night.title, lang));
		const venue = findVenue(venues, night);
		if (venue && !venue.isHome) parts.push(t(venue.name, lang));
	}
	return parts.join(lang === "ja" ? "、" : ", ");
}

export function DayStrip({
	nights,
	lang,
	venues,
	today,
	eventHref,
	value,
	onValueChange,
	className,
}: DayStripProps) {
	const s = strings[lang];
	const initial = nights.some((n) => n.date === today) ? today : nights[0]?.date;
	return (
		<Tabs
			defaultValue={value === undefined ? initial : undefined}
			value={value}
			onValueChange={(next) => {
				if (next) onValueChange?.(next);
			}}
			className={cn("flex flex-col gap-4", className)}
		>
			<TabsList
				aria-label={s.daysLabel}
				className="-mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 py-1.5 [scrollbar-width:none]"
			>
				{nights.map((night) => {
					const isToday = night.date === today;
					const hotel = isHotelNight(venues, night);
					const open = night.status === "open";
					return (
						<TabsTab
							key={night.date}
							value={night.date}
							aria-label={dayName(night, lang, venues, isToday)}
							className={cn(
								"group relative flex min-h-[5.5rem] w-[4.25rem] shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-[12px] border px-1 py-2 outline-none",
								"border-border bg-card text-foreground",
								"focus-visible:outline-ring focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2",
								!open && "text-muted-foreground bg-muted",
								"data-[selected]:bg-wine data-[selected]:text-on-wine",
								isToday ? "border-gold border-2" : "data-[selected]:border-wine",
							)}
						>
							<span className={cn("text-xs font-bold", isToday && "text-highlight group-data-[selected]:text-gold-soft")}>
								{isToday ? s.today : weekday(night.date, lang)}
							</span>
							<span className="font-display text-2xl leading-none tabular-nums">{dayOfMonth(night.date)}</span>
							<span className="flex h-2 items-center gap-1" aria-hidden="true">
								{open ? (
									night.styles.slice(0, 3).map((style) => <StyleDot key={style} style={style} className="size-1.5" />)
								) : (
									<span className="bg-muted-foreground/60 h-px w-3" />
								)}
							</span>
							{hotel ? (
								<span aria-hidden="true" className="text-[0.625rem] leading-none">
									{s.hotelShort}
								</span>
							) : null}
						</TabsTab>
					);
				})}
			</TabsList>
			{nights.map((night) => (
				<TabsPanel key={night.date} value={night.date} className={cn(card, "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring")}>
					<NightDetail night={night} lang={lang} venues={venues} eventHref={eventHref} />
				</TabsPanel>
			))}
		</Tabs>
	);
}
