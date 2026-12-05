import { useId } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import { Price, StyleDot, styleName } from "@/components/vl/common";
import type { EditAttrs, Lang, Night, Venue } from "@/data/types";
import { t, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { findVenue, isHotelNight, shortDate, slotTime } from "./helpers";
import { type NightTexts, strings } from "./strings";

export interface ScheduleAction {
	label: string;
	href: string;
	/** In edit mode, the label's dashboard field (`editOf()`). */
	edit?: EditAttrs;
}

export interface TonightCardProps {
	night: Night;
	lang: Lang;
	texts: NightTexts;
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
		<time dateTime={date} className="flex items-start gap-2 sm:gap-3">
			<span
				className={cn(
					"font-display leading-[0.8] tabular-nums",
					size === "hero" ? "text-[4.5rem] sm:text-[7.5rem] lg:text-[8.5rem]" : "text-6xl sm:text-7xl",
				)}
			>
				{shortDate(date)}
			</span>
			<span
				className={cn(
					"text-cream/80 pt-[0.4em] font-medium",
					size === "hero" ? "text-lg sm:text-3xl" : "text-base sm:text-lg",
				)}
			>
				{weekday(date, lang)}
			</span>
		</time>
	);
}

function NightFacts({ night, lang, texts, venues }: { night: Night; lang: Lang; texts: NightTexts; venues: Venue[] }) {
	const s = strings[lang];
	const venue = findVenue(venues, night);
	const hotel = isHotelNight(venues, night);
	// A note every tier shares (one drink) is said once under the prices.
	const notes = night.prices.map((tier) => (tier.note ? t(tier.note, lang) : ""));
	const sharedNote = notes.length > 1 && notes[0] !== "" && notes.every((n) => n === notes[0]) ? notes[0] : undefined;
	return (
		<div className="flex flex-col gap-5 sm:gap-7">
			{hotel && venue ? (
				<p className="bg-cream text-background rounded-xl px-5 py-4 text-base font-medium text-pretty sm:text-lg">
					{s.hotelNotice(t(venue.name, lang), true)}
				</p>
			) : null}

			{night.slots.length ? (
				<ol aria-label={s.times} data-vl-edit={night.edit ? `${night.edit}:slots` : undefined} className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-3 sm:gap-x-5">
					{night.slots.map((slot) => (
						<li key={`${slot.start}-${slot.kind}`} className="col-span-2 grid grid-cols-subgrid items-center">
							<span className="font-display text-2xl leading-none tabular-nums sm:text-4xl">{slotTime(slot)}</span>
							<span className="flex items-center gap-2 text-base sm:text-lg">
								{slot.style ? (
									<StyleDot style={slot.style} className="size-2.5" />
								) : (
									<span aria-hidden="true" className="size-2.5 shrink-0" />
								)}
								{t(slot.label, lang)}
							</span>
						</li>
					))}
				</ol>
			) : null}

			{night.prices.length ? (
				<div className="flex flex-col gap-2 sm:gap-3">
					<dl
						aria-label={s.prices}
						className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1.5 sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-4"
					>
						{night.prices.map((tier) => (
							// Phones: one row per price, the figure first. From sm up: the figure over its label.
							<div
								key={tier.id}
								className="col-span-2 grid grid-cols-subgrid items-baseline sm:flex sm:flex-col-reverse sm:items-stretch sm:gap-2"
							>
								<dt className="text-cream/80 text-sm leading-snug">
									<span {...tier.label.edit}>{t(tier.label, lang)}</span>
									{tier.note && !sharedNote ? (
										<span {...tier.note.edit} className="block">
											{t(tier.note, lang)}
										</span>
									) : null}
								</dt>
								<dd className="order-first sm:order-none">
									{tier.soldOut ? (
										<span className="text-lg sm:text-2xl">{s.soldOut}</span>
									) : (
										<Price amount={tier.amount} lang={lang} edit={tier.edit} className="text-2xl sm:block sm:text-5xl sm:leading-[1.2]" />
									)}
								</dd>
							</div>
						))}
					</dl>
					{/* Said once, typed over as the first price's note (the others keep their own). */}
					{sharedNote ? (
						<p {...night.prices[0]?.note?.edit} className="text-cream/80 text-sm">
							{sharedNote}
						</p>
					) : null}
				</div>
			) : null}

			<div className="flex flex-col gap-1">
				<p {...texts.booking[night.booking].edit} className="font-medium sm:text-lg">
					{t(texts.booking[night.booking], lang)}
				</p>
				{venue ? (
					<p className="text-cream/80 text-sm sm:text-base">
						<span {...venue.name.edit}>{t(venue.name, lang)}</span>
						{/* The studio's own directions are a tap away on the button below; an away venue keeps them. */}
						{venue.access && !venue.isHome ? <span {...venue.access.edit} className="block">{t(venue.access, lang)}</span> : null}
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
	texts,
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
				? texts.closedTonight
				: texts.closedOnDay
			: isToday
				? texts.privateTonight
				: texts.privateOnDay;

	return (
		<section
			aria-labelledby={titleId}
			lang={lang}
			className={cn(
				"bg-wine text-cream relative isolate overflow-hidden rounded-[1.75rem]",
				"grid grid-cols-[minmax(0,1fr)] [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
				className,
			)}
		>
			<div className="flex flex-col justify-between gap-3 p-5 sm:gap-8 sm:p-10 lg:p-12">
				{/* The kicker sits above the date: beside it, the two do not fit across a phone. */}
				<div className="flex flex-col gap-2 sm:contents">
					<p className={cn("font-display text-2xl sm:text-4xl", isToday ? "text-highlight" : "text-cream/80")}>
						{kicker}
					</p>
					<PosterDate date={night.date} lang={lang} size="hero" />
				</div>
				<div className="flex flex-col gap-3">
					<h2 id={titleId} className="font-display text-3xl leading-[1.05] text-balance sm:text-5xl">
						{open ? <span data-vl-edit={night.edit ? `${night.edit}:title` : undefined}>{t(night.title, lang)}</span> : <span {...closedHeading.edit}>{t(closedHeading, lang)}</span>}
					</h2>
					{open && night.styles.length ? (
						<ul className="hidden flex-wrap gap-x-4 gap-y-1 sm:flex">
							{night.styles.map((style) => (
								<li key={style} className="flex items-center gap-2 text-sm">
									<StyleDot style={style} className="size-2.5" />
									{styleName(style, lang)}
								</li>
							))}
						</ul>
					) : null}
					{night.status === "private" ? (
						<p {...texts.privateNote.edit} className="text-cream/80 text-pretty">
							{t(texts.privateNote, lang)}
						</p>
					) : null}
				</div>
			</div>

			<div className="bg-wine-deep/70 flex flex-col justify-between gap-6 p-5 sm:gap-8 sm:p-10 lg:p-12">
				{open ? (
					<NightFacts night={night} lang={lang} texts={texts} venues={venues} />
				) : featured ? (
					<div className="flex flex-col gap-6">
						<div className="flex flex-col gap-3">
							<p className="text-cream/80 text-lg">{s.nextOpen}</p>
							<PosterDate date={featured.date} lang={lang} size="small" />
							<h3 className="font-display text-3xl leading-tight text-balance sm:text-4xl">
								{t(featured.title, lang)}
							</h3>
						</div>
						<NightFacts night={featured} lang={lang} texts={texts} venues={venues} />
					</div>
				) : (
					<p {...texts.closedNote.edit} className="text-cream/80 text-lg">
						{t(texts.closedNote, lang)}
					</p>
				)}

				{primaryAction?.label || secondaryAction?.label ? (
					<div className="flex flex-wrap gap-3">
						{primaryAction?.label ? (
							<a {...primaryAction.edit} href={primaryAction.href} className={cn(buttonVariants({ size: "lg" }), "h-auto min-h-12 px-6 py-2.5 text-center text-base whitespace-normal")}>
								{primaryAction.label}
							</a>
						) : null}
						{secondaryAction?.label ? (
							<a
								{...secondaryAction.edit}
								href={secondaryAction.href}
								className={cn(
									buttonVariants({ variant: "outline", size: "lg" }),
									"border-cream/40 h-auto min-h-12 bg-transparent px-6 py-2.5 text-center text-base whitespace-normal",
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
