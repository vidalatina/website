import { Price, StyleDot } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DayStrip } from "./DayStrip";
import { card } from "@/components/vl/home/styles";
import { DayBadge } from "./DayBadge";
import { findVenue, isHotelNight, lowestPrice, slotTime } from "./helpers";
import { type NightTexts, strings } from "./strings";

export interface WeekScheduleProps {
	nights: Night[];
	lang: Lang;
	texts: NightTexts;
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
				card,
				"relative flex flex-col gap-2 p-[18px]",
				!open && "bg-muted shadow-none",
				isToday && "border-gold border-2",
				link && "hover:border-gold focus-within:outline-ring focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-solid",
			)}
		>
			<div className="flex flex-wrap items-center gap-2">
				<DayBadge date={night.date} lang={lang} muted={!open} />
				{isToday ? (
					<span className="bg-gold text-on-gold rounded-full px-2.5 py-0.5 text-[13px] leading-normal font-black">{s.today}</span>
				) : null}
			</div>

			<h3
				data-vl-edit={open && night.edit ? `${night.edit}:title` : undefined}
				className={cn(
					"font-display m-0 text-[17px] leading-[1.45] text-balance",
					open ? "text-wine dark:text-gold-soft" : "text-muted-foreground",
				)}
			>
				{link ? (
					<a href={link} className="outline-none after:absolute after:inset-0 after:rounded-lg hover:underline">
						{title}
					</a>
				) : (
					title
				)}
			</h3>

			{open ? (
				<>
					<ul data-vl-edit={night.edit ? `${night.edit}:slots` : undefined} className="m-0 list-none p-0">
						{night.slots.map((slot) => (
							<li
								key={`${slot.start}-${slot.kind}`}
								className="border-border grid grid-cols-[0.5rem_1fr] gap-x-2 border-t border-dashed py-1.5 text-sm leading-snug"
							>
								{slot.style ? <StyleDot style={slot.style} className="mt-1.5" /> : <span aria-hidden="true" />}
								<span className="flex flex-col">
									<b className="text-highlight font-black tabular-nums">{slotTime(slot)}</b>
									<span className="text-muted-foreground text-[13px]">{t(slot.label, lang)}</span>
								</span>
							</li>
						))}
					</ul>
					<div className="mt-auto flex flex-col items-start gap-1">
						{hotel && venue ? (
							<p className="m-0 flex flex-col items-start gap-1 text-sm leading-snug font-bold">
								<span className="bg-wine text-on-wine rounded-full px-2.5 py-0.5 text-xs">{s.hotelShort}</span>
								{/* In edit mode it sits above the card's link, which covers the card, so a click reaches it. */}
								<span {...venue.name.edit} className={venue.name.edit ? "relative" : undefined}>
									{t(venue.name, lang)}
								</span>
								<span className="text-muted-foreground text-xs">{s.studioClosed}</span>
							</p>
						) : null}
						{from !== undefined ? (
							<Price amount={from} lang={lang} from className="text-highlight font-sans text-[17px] font-black" />
						) : null}
					</div>
				</>
			) : null}
		</li>
	);
}

export function WeekSchedule({ nights, lang, texts, venues, today, eventHref, className }: WeekScheduleProps) {
	const s = strings[lang];
	return (
		<div lang={lang} className={className}>
			<ol aria-label={s.weekLabel} className="m-0 hidden list-none grid-cols-4 gap-3.5 p-0 lg:grid">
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
				texts={texts}
				venues={venues}
				today={today}
				eventHref={eventHref}
			/>
		</div>
	);
}
