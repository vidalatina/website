import { useId } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Price, StyleDot, styleName } from "@/components/vl/common";
import type { Lang, Night, Venue } from "@/data/types";
import { t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight, shortDate, slotTime } from "./helpers";
import { strings } from "./strings";

export interface ScheduleAction {
	label: string;
	href: string;
}

export interface TonightCardProps {
	night: Night;
	lang: Lang;
	venues: Venue[];
	isToday: boolean;
	// The next open night, featured when `night` is closed or private.
	nextOpen?: Night;
	primaryAction?: ScheduleAction;
	secondaryAction?: ScheduleAction;
	className?: string;
}

function PosterDate({ date, lang, size }: { date: string; lang: Lang; size: "hero" | "small" }) {
	return (
		<time dateTime={date} className="flex items-start gap-3">
			<span
				className={cn(
					"font-display leading-[0.8] tabular-nums",
					size === "hero"
						? "text-[8rem] sm:text-[10rem] lg:text-[11.5rem] xl:text-[13rem]"
						: "text-6xl sm:text-7xl",
				)}
			>
				{shortDate(date)}
			</span>
			<span
				className={cn(
					"text-cream/80 pt-[0.4em] font-medium",
					size === "hero" ? "text-xl sm:text-3xl" : "text-base sm:text-lg",
				)}
			>
				{weekday(date, lang)}
			</span>
		</time>
	);
}

function NightFacts({ night, lang, venues }: { night: Night; lang: Lang; venues: Venue[] }) {
	const s = strings[lang];
	const venue = findVenue(venues, night);
	const hotel = isHotelNight(venues, night);
	return (
		<div className="flex flex-col gap-7">
			{hotel && venue ? (
				<p className="bg-cream text-background rounded-xl px-5 py-4 text-base font-medium text-pretty sm:text-lg">
					{s.hotelNotice(t(venue.name, lang), true)}
				</p>
			) : null}

			{night.slots.length ? (
				<ol aria-label={s.times} className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-3">
					{night.slots.map((slot) => (
						<li
							key={`${slot.start}-${slot.kind}`}
							className="col-span-2 grid grid-cols-subgrid items-baseline"
						>
							<span className="font-display text-3xl tabular-nums sm:text-4xl">{slotTime(slot)}</span>
							<span className="flex items-center gap-2 text-base sm:text-lg">
								{slot.style ? <StyleDot style={slot.style} className="size-2.5" /> : <span aria-hidden="true" className="size-2.5 shrink-0" />}
								{t(slot.label, lang)}
							</span>
						</li>
					))}
				</ol>
			) : null}

			{night.prices.length ? (
				<dl aria-label={s.prices} className="flex flex-wrap gap-x-8 gap-y-4">
					{night.prices.map((tier) => (
						<div key={tier.id} className="flex flex-col-reverse">
							<dt className="text-cream/80 text-sm">
								{t(tier.label, lang)}
								{tier.note ? <span className="block">{t(tier.note, lang)}</span> : null}
							</dt>
							<dd>
								{tier.soldOut ? (
									<span className="text-2xl">{s.soldOut}</span>
								) : (
									<Price amount={tier.amount} lang={lang} className="text-4xl sm:text-5xl" />
								)}
							</dd>
						</div>
					))}
				</dl>
			) : null}

			<div className="flex flex-col gap-1">
				<p className="text-lg font-medium">{s.booking[night.booking]}</p>
				{venue ? (
					<p className="text-cream/80">
						{t(venue.name, lang)}
						{venue.access ? <span className="block">{t(venue.access, lang)}</span> : null}
					</p>
				) : null}
				{night.note ? <p className="text-cream/80 text-pretty">{t(night.note, lang)}</p> : null}
			</div>
		</div>
	);
}

export function TonightCard({
	night,
	lang,
	venues,
	isToday,
	nextOpen,
	primaryAction,
	secondaryAction,
	className,
}: TonightCardProps) {
	const s = strings[lang];
	const titleId = useId();
	const open = night.status === "open";
	const featured = open ? night : nextOpen;
	const kicker = isToday ? s.tonight : s.nextNight;
	const closedHeading =
		night.status === "closed"
			? isToday
				? s.closedTonight
				: s.closedOnDay
			: isToday
				? s.privateTonight
				: s.privateOnDay;

	return (
		<section
			aria-labelledby={titleId}
			lang={lang}
			className={cn(
				"bg-wine text-cream relative isolate overflow-hidden rounded-[1.75rem]",
				"grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
				className,
			)}
		>
			<div className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:p-12">
				<p className={cn("font-display text-3xl sm:text-4xl", isToday ? "text-primary" : "text-cream/80")}>
					{kicker}
				</p>
				<PosterDate date={night.date} lang={lang} size="hero" />
				<div className="flex flex-col gap-3">
					<h2 id={titleId} className="font-display text-4xl leading-[1.05] text-balance sm:text-5xl">
						{open ? t(night.title, lang) : closedHeading}
					</h2>
					{open && night.styles.length ? (
						<ul className="flex flex-wrap gap-x-4 gap-y-1">
							{night.styles.map((style) => (
								<li key={style} className="flex items-center gap-2 text-sm">
									<StyleDot style={style} className="size-2.5" />
									{styleName(style, lang)}
								</li>
							))}
						</ul>
					) : null}
					{night.status === "private" ? <p className="text-cream/80 text-pretty">{s.privateNote}</p> : null}
				</div>
			</div>

			<div className="bg-wine-deep/70 flex flex-col justify-between gap-8 p-6 sm:p-10 lg:p-12">
				{open ? (
					<NightFacts night={night} lang={lang} venues={venues} />
				) : featured ? (
					<div className="flex flex-col gap-6">
						<div className="flex flex-col gap-3">
							<p className="text-cream/80 text-lg">{s.nextOpen}</p>
							<PosterDate date={featured.date} lang={lang} size="small" />
							<h3 className="font-display text-3xl leading-tight text-balance sm:text-4xl">
								{t(featured.title, lang)}
							</h3>
						</div>
						<NightFacts night={featured} lang={lang} venues={venues} />
					</div>
				) : (
					<p className="text-cream/80 text-lg">{s.closedNote}</p>
				)}

				{primaryAction || secondaryAction ? (
					<div className="flex flex-wrap gap-3">
						{primaryAction ? (
							<a
								href={primaryAction.href}
								className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-base")}
							>
								{primaryAction.label}
							</a>
						) : null}
						{secondaryAction ? (
							<a
								href={secondaryAction.href}
								className={cn(
									buttonVariants({ variant: "outline", size: "lg" }),
									"border-cream/40 h-12 bg-transparent px-6 text-base",
								)}
							>
								{secondaryAction.label}
							</a>
						) : null}
					</div>
				) : null}
			</div>
		</section>
	);
}

