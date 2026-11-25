import {
	Calendar,
	CalendarDay,
	CalendarGrid,
	CalendarHeading,
	CalendarWeekday,
	CalendarWeekdays,
	CalendarWeeks,
} from "@ui-sdk/react/calendar";
import { useState } from "react";
import { StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { addDays, dayOfMonth, formatDay, formatMonth, t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight } from "./helpers";
import { NightDetail } from "./NightDetail";
import { strings } from "./strings";

export interface MonthCalendarProps {
	nights: Night[];
	year: number;
	// 1 to 12.
	month: number;
	lang: Lang;
	venues: Venue[];
	today: string;
	// The selected date. Pass it with `onSelect` to control the selection.
	selected?: string;
	onSelect?: (date: string, night: Night | undefined) => void;
	eventHref?: (slug: string) => string;
	className?: string;
}

const hatch =
	"bg-[repeating-linear-gradient(135deg,transparent_0_7px,color-mix(in_oklch,var(--background)_9%,transparent)_7px_8px)]";

function cellLabel(night: Night, lang: Lang, venues: Venue[]) {
	const s = strings[lang];
	if (night.status === "closed") return s.closed;
	if (night.status === "private") return s.privateLabel;
	const venue = findVenue(venues, night);
	return venue && !venue.isHome ? t(venue.name, lang) : t(night.title, lang);
}

export function MonthCalendar({
	nights,
	year,
	month,
	lang,
	venues,
	today,
	selected,
	onSelect,
	eventHref,
	className,
}: MonthCalendarProps) {
	const s = strings[lang];
	const ym = `${year}-${String(month).padStart(2, "0")}`;
	const first = `${ym}-01`;
	const last = addDays(
		`${month === 12 ? year + 1 : year}-${String((month % 12) + 1).padStart(2, "0")}-01`,
		-1,
	);
	const byDate = new Map(nights.map((n) => [n.date, n]));
	const inMonth = today >= first && today <= last;
	const [internal, setInternal] = useState<string | null>(inMonth ? today : null);
	const value = selected ?? internal;
	const selectedNight = value ? byDate.get(value) : undefined;

	return (
		<div
			lang={lang}
			className={cn("grid overflow-hidden rounded-[1.5rem] lg:grid-cols-[minmax(0,1fr)_22rem]", className)}
		>
			<Calendar
				value={value}
				onValueChange={(next) => {
					if (typeof next !== "string") return;
					setInternal(next);
					onSelect?.(next, byDate.get(next));
				}}
				month={ym}
				min={first}
				max={last}
				today={today}
				locale={lang === "ja" ? "ja-JP" : "en-GB"}
				weekStartsOn={1}
				showOutsideDays={false}
				weekdayFormat="short"
				className="bg-cream text-background p-2 sm:p-6"
			>
				<CalendarHeading className="font-display text-wine px-2 pt-2 pb-3 text-4xl sm:px-0 sm:pt-0 sm:text-5xl">
					{() => formatMonth(year, month, lang)}
				</CalendarHeading>
				<CalendarGrid className="w-full table-fixed border-separate border-spacing-0.5 sm:border-spacing-1">
					<CalendarWeekdays>
						{(index) => (
							<CalendarWeekday
								index={index}
								className="text-background/75 pb-1 text-center text-xs font-medium sm:text-left sm:ps-2"
							/>
						)}
					</CalendarWeekdays>
					<CalendarWeeks>
						{(cell) => {
							if (cell.hidden) return <td key={cell.date} />;
							const night = byDate.get(cell.date);
							const open = night?.status === "open";
							const hotel = night ? isHotelNight(venues, night) : false;
							return (
								<CalendarDay
									value={cell.date}
									className={cn(
										"group h-16 cursor-pointer rounded-lg p-1 align-top outline-none sm:h-24 sm:p-2",
										"focus-visible:ring-wine focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-cream",
										"data-[selected]:bg-wine data-[selected]:text-cream",
										open ? "bg-background/[0.06] hover:bg-background/12" : night?.status === "private" ? "bg-wine/10" : hatch,
										hotel && "data-[selected]:bg-wine bg-wine/15",
									)}
								>
									{(day) => (
										<span className="flex h-full flex-col items-center gap-1 sm:items-start">
											<span className="flex w-full items-center justify-center gap-1 sm:justify-between">
												<span
													className={cn(
														"font-display grid size-7 place-items-center rounded-full text-xl leading-none tabular-nums sm:text-2xl",
														!open && "text-background/60 group-data-[selected]:text-cream/80",
														day.today && "bg-background text-primary ring-primary ring-2",
													)}
												>
													{dayOfMonth(day.date)}
												</span>
												{hotel ? (
													<span
														aria-hidden="true"
														className="bg-wine text-cream hidden rounded-full px-1.5 py-0.5 text-[0.625rem] leading-none sm:inline"
													>
														{s.hotelShort}
													</span>
												) : null}
											</span>
											{night ? (
												<span
													className={cn(
														"hidden text-[0.7rem] leading-tight sm:line-clamp-2",
														open ? "text-background/85" : "text-background/70",
														"group-data-[selected]:text-cream",
														night.status === "private" && "text-wine font-medium",
													)}
												>
													{cellLabel(night, lang, venues)}
												</span>
											) : null}
											{open ? (
												<span className="mt-auto flex gap-1" aria-hidden="true">
													{night.styles.map((style) => (
														<StyleDot key={style} style={style} className="ring-background/40 size-1.5 ring-1 sm:size-2" />
													))}
												</span>
											) : night?.status === "private" ? (
												<span aria-hidden="true" className="text-background/70 mt-auto text-[0.625rem] sm:hidden group-data-[selected]:text-cream">
													{s.privateLabel}
												</span>
											) : null}
										</span>
									)}
								</CalendarDay>
							);
						}}
					</CalendarWeeks>
				</CalendarGrid>
			</Calendar>

			{/* From lg up the calendar sets the height and a long night scrolls inside the panel. */}
			<section
				aria-label={value ? formatDay(value, lang, true) : s.monthLabel}
				className="bg-wine-deep lg:relative"
			>
				<div
					key={value}
					tabIndex={0}
					className="focus-visible:ring-ring/60 p-6 outline-none focus-visible:ring-[3px] focus-visible:ring-inset sm:p-8 lg:absolute lg:inset-0 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-color:color-mix(in_oklab,var(--cream)_35%,transparent)_transparent] lg:[scrollbar-width:thin]"
				>
					{selectedNight ? (
						<NightDetail night={selectedNight} lang={lang} venues={venues} eventHref={eventHref} />
					) : (
						<p className="text-muted-foreground">{s.chooseDay}</p>
					)}
				</div>
			</section>
		</div>
	);
}
