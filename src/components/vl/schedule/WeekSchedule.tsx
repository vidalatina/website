import { Price, StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DayStrip } from "./DayStrip";
import { findVenue, isHotelNight, lowestPrice, shortDate, slotTime } from "./helpers";
import { strings } from "./strings";

export interface WeekScheduleProps {
	nights: Night[];
	lang: Lang;
	venues: Venue[];
	today: string;
	eventHref?: (slug: string) => string;
	className?: string;
}

function DayColumn({
	night,
	lang,
	venues,
	isToday,
	eventHref,
}: {
	night: Night;
	lang: Lang;
	venues: Venue[];
	isToday: boolean;
	eventHref?: (slug: string) => string;
}) {
	const s = strings[lang];
	const open = night.status === "open";
	const venue = findVenue(venues, night);
	const hotel = isHotelNight(venues, night);
	const from = open ? lowestPrice(night) : undefined;
	const title = open ? t(night.title, lang) : night.status === "closed" ? s.closed : s.privateLabel;
	const link = open && night.eventSlug && eventHref ? eventHref(night.eventSlug) : undefined;

	return (
		<li
			aria-current={isToday ? "date" : undefined}
			className={cn(
				"relative flex min-h-[18rem] flex-col gap-4 rounded-2xl p-4",
				hotel && "bg-cream/[0.07]",
				isToday && "bg-wine ring-primary ring-2 ring-inset",
				link && "focus-within:ring-ring hover:bg-wine/60 focus-within:ring-2",
			)}
		>
			<div className="flex items-baseline justify-between gap-2">
				<time dateTime={night.date} className="flex items-baseline gap-1.5">
					<span className={cn("font-display text-4xl leading-none tabular-nums", !open && "text-muted-foreground")}>
						{shortDate(night.date)}
					</span>
					<span className="text-muted-foreground text-sm font-medium">{weekday(night.date, lang)}</span>
				</time>
				{isToday ? <span className="text-highlight text-sm font-medium">{s.today}</span> : null}
			</div>

			<h3 className={cn("text-base leading-snug font-medium text-balance", !open && "text-muted-foreground font-normal")}>
				{link ? (
					<a href={link} className="outline-none after:absolute after:inset-0 after:rounded-2xl hover:underline">
						{title}
					</a>
				) : (
					title
				)}
			</h3>

			{open ? (
				<>
					<ul data-vl-edit={night.edit ? `${night.edit}:slots` : undefined} className="flex flex-col gap-2">
						{night.slots.map((slot) => (
							<li key={`${slot.start}-${slot.kind}`} className="grid grid-cols-[0.5rem_1fr] gap-x-2 text-sm">
								{slot.style ? <StyleDot style={slot.style} className="mt-1.5" /> : <span aria-hidden="true" />}
								<span className="flex flex-col">
									<span className="font-medium tabular-nums">{slotTime(slot)}</span>
									<span className="text-muted-foreground text-xs leading-snug">{t(slot.label, lang)}</span>
								</span>
							</li>
						))}
					</ul>
					<div className="mt-auto flex flex-col gap-1">
						{hotel && venue ? (
							<p className="flex flex-col items-start gap-1 text-sm leading-snug">
								<span className="bg-cream text-background rounded-full px-2 py-0.5 text-xs font-medium">
									{s.hotelShort}
								</span>
								{t(venue.name, lang)}
								<span className="text-muted-foreground text-xs">{s.studioClosed}</span>
							</p>
						) : null}
						{from !== undefined ? <Price amount={from} lang={lang} from className="text-xl" /> : null}
					</div>
				</>
			) : null}
		</li>
	);
}

export function WeekSchedule({ nights, lang, venues, today, eventHref, className }: WeekScheduleProps) {
	const s = strings[lang];
	return (
		<div lang={lang} className={className}>
			<ol aria-label={s.weekLabel} className="bg-wine-deep hidden grid-cols-7 gap-1 rounded-[1.75rem] p-2 lg:grid">
				{nights.map((night) => (
					<DayColumn
						key={night.date}
						night={night}
						lang={lang}
						venues={venues}
						isToday={night.date === today}
						eventHref={eventHref}
					/>
				))}
			</ol>
			<DayStrip
				className="lg:hidden"
				nights={nights}
				lang={lang}
				venues={venues}
				today={today}
				eventHref={eventHref}
			/>
		</div>
	);
}
