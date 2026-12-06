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
import { card } from "@/components/vl/home/styles";
import { type NightTexts, strings } from "./strings";

export interface MonthCalendarProps {
	nights: Night[];
	texts: NightTexts;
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
	"bg-[repeating-linear-gradient(135deg,transparent_0_7px,color-mix(in_oklch,var(--foreground)_9%,transparent)_7px_8px)]";

function cellLabel(night: Night, lang: Lang, venues: Venue[]) {
	const s = strings[lang];
	if (night.status === "closed") return s.closed;
	if (night.status === "private") return s.privateLabel;
	const venue = findVenue(venues, night);
	return venue && !venue.isHome ? t(venue.name, lang) : t(night.title, lang);
}

/** In edit mode, the dashboard field of what `cellLabel()` shows. */
function cellEdit(night: Night, venues: Venue[]) {
	if (night.status !== "open") return undefined;
	const venue = findVenue(venues, night);
	return venue && !venue.isHome ? venue.name.edit : night.title.edit;
}

export function MonthCalendar({
	nights,
	texts,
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
			className={cn(card, "grid overflow-hidden p-0 lg:grid-cols-[minmax(0,1fr)_20rem]", className)}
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
				className="p-2 sm:p-[22px]"
			>
				<CalendarHeading className="font-display text-wine dark:text-gold-soft m-0 px-2 pt-2 pb-3 text-[clamp(23px,5vw,30px)] leading-[1.35] sm:px-0 sm:pt-0">
					{() => formatMonth(year, month, lang)}
				</CalendarHeading>
				<CalendarGrid className="w-full table-fixed border-separate border-spacing-0.5 sm:border-spacing-1">
					<CalendarWeekdays>
						{(index) => (
							<CalendarWeekday
								index={index}
								className="text-muted-foreground pb-1 text-center text-xs font-bold sm:text-start sm:ps-2"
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
										"focus-visible:outline-ring focus-visible:outline-[3px] focus-visible:outline-offset-1 focus-visible:outline-solid",
										open ? "bg-muted hover:bg-border/60" : night?.status === "private" ? "bg-wine/10 dark:bg-gold/15" : hatch,
										hotel && "bg-gold/20",
										"data-[selected]:bg-wine data-[selected]:text-on-wine",
									)}
								>
									{(day) => (
										<span className="flex h-full flex-col items-center gap-1 sm:items-start">
											<span className="flex w-full items-center justify-center gap-1 sm:justify-between">
												<span
													className={cn(
														"font-display grid size-7 shrink-0 place-items-center rounded-full whitespace-nowrap sm:size-8 text-xl leading-none tabular-nums sm:text-2xl",
														!open && "text-muted-foreground group-data-[selected]:text-on-wine",
														day.today && "bg-gold text-on-gold",
													)}
												>
													{dayOfMonth(day.date)}
												</span>
												{hotel ? (
													<span
														aria-hidden="true"
														className="bg-wine text-on-wine hidden rounded-full whitespace-nowrap px-1.5 py-0.5 text-[0.625rem] leading-none sm:inline group-data-[selected]:bg-gold group-data-[selected]:text-on-gold"
													>
														{s.hotelShort}
													</span>
												) : null}
											</span>
											{night ? (
												<span
													{...cellEdit(night, venues)}
													className={cn(
														"hidden w-full text-[0.7rem] leading-tight [word-break:break-all] sm:line-clamp-2",
														open ? "text-foreground" : "text-muted-foreground",
														night.status === "private" && "text-highlight font-bold",
														"group-data-[selected]:text-on-wine",
													)}
												>
													{cellLabel(night, lang, venues)}
												</span>
											) : null}
											{open ? (
												<span className="mt-auto flex gap-1" aria-hidden="true">
													{night.styles.map((style) => (
														<StyleDot key={style} style={style} className="ring-card/70 size-1.5 ring-1 sm:size-2" />
													))}
												</span>
											) : night?.status === "private" ? (
												<span aria-hidden="true" className="text-muted-foreground mt-auto text-[0.625rem] sm:hidden group-data-[selected]:text-on-wine">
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
				className="bg-muted border-border border-t lg:relative lg:border-t-0 lg:border-s"
			>
				<div
					key={value}
					tabIndex={0}
					className="focus-visible:outline-ring p-5 outline-none focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-solid sm:p-[22px] lg:absolute lg:inset-0 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-color:color-mix(in_oklab,var(--foreground)_30%,transparent)_transparent] lg:[scrollbar-width:thin]"
				>
					{selectedNight ? (
						<NightDetail night={selectedNight} lang={lang} texts={texts} venues={venues} eventHref={eventHref} />
					) : (
						<p {...texts.chooseDay.edit} className="text-muted-foreground">
							{t(texts.chooseDay, lang)}
						</p>
					)}
				</div>
			</section>
		</div>
	);
}
