import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useEffect, useRef } from "react";
import { StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { dayOfMonth, formatDay, t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight } from "./helpers";
import { NightDetail } from "./NightDetail";
import { card } from "@/components/vl/home/styles";
import { type NightTexts, strings } from "./strings";

export interface DayStripProps {
	nights: Night[];
	lang: Lang;
	texts: NightTexts;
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
	texts,
	venues,
	today,
	eventHref,
	value,
	onValueChange,
	className,
}: DayStripProps) {
	const s = strings[lang];
	const initial = nights.some((n) => n.date === today) ? today : nights[0]?.date;
	const strip = useRef<HTMLDivElement>(null);
	// On a phone the week is wider than the screen, and the day on show (today, on arrival) can be past
	// its edge: on a Sunday the strip opened on Monday to Friday. The chosen day is brought to the middle
	// of the strip, by moving the strip only, never the page.
	const centre = () => {
		const list = strip.current?.querySelector<HTMLElement>("[role=tablist]");
		const day = list?.querySelector<HTMLElement>("[data-selected]");
		if (!list || !day || !list.clientWidth) return;
		const room = list.getBoundingClientRect();
		const place = day.getBoundingClientRect();
		list.scrollLeft += place.left - room.left - (list.clientWidth - place.width) / 2;
	};
	useEffect(() => {
		const list = strip.current?.querySelector<HTMLElement>("[role=tablist]");
		if (!list) return;
		centre();
		// The strip can start out hidden, behind "Tonight": it has no width until its tab is opened.
		let width = list.clientWidth;
		const watch = new ResizeObserver(() => {
			if (!width && list.clientWidth) centre();
			width = list.clientWidth;
		});
		watch.observe(list);
		return () => watch.disconnect();
	}, []);
	return (
		<Tabs
			defaultValue={value === undefined ? initial : undefined}
			value={value}
			onValueChange={(next) => {
				if (next) onValueChange?.(next);
				// Once the newly chosen day is marked as such.
				requestAnimationFrame(centre);
			}}
			className={cn("flex flex-col gap-4", className)}
		>
			<div ref={strip} className="contents">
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
			</div>
			{nights.map((night) => (
				<TabsPanel key={night.date} value={night.date} className={cn(card, "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring")}>
					<NightDetail night={night} lang={lang} texts={texts} venues={venues} eventHref={eventHref} />
				</TabsPanel>
			))}
		</Tabs>
	);
}
