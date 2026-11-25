import { MapPin } from "lucide-react";
import { DateMark, Price } from "@/components/vl/common";
import type { L10n, Lang, PriceTier, Slot, Venue } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface HotelNightItem {
	id: string;
	title: L10n;
	venue: Venue;
	/** When it repeats, such as "1st Friday of the month". */
	when: L10n;
	slots: Slot[];
	prices: PriceTier[];
	/** ISO date of the next one. */
	nextDate?: string;
	note?: L10n;
	/** Event page for the next one, when it has its own page. */
	href?: string;
}

export interface HotelNightsProps {
	items: HotelNightItem[];
	lang: Lang;
	className?: string;
}

const surfaces = [
	{
		panel: "bg-wine text-cream",
		muted: "text-cream/80",
		rule: "border-cream/20",
		focus: "focus-visible:outline-gold",
	},
	{
		panel: "bg-cream text-background",
		muted: "text-background/75",
		rule: "border-background/20",
		focus: "focus-visible:outline-background",
	},
];

/** The two monthly hotel nights, side by side: wine for one, cream for the other. */
export function HotelNights({ items, lang, className }: HotelNightsProps) {
	const str = s(lang);
	return (
		<ul className={cn("grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-5", className)}>
			{items.map((item, index) => {
				const look = surfaces[index % surfaces.length];
				const titleId = `hotel-${item.id}`;
				return (
					<li
						key={item.id}
						className={cn("flex min-w-0 flex-col gap-7 rounded-lg p-6 sm:p-8", look.panel)}
					>
						<div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
							<div className="flex min-w-0 flex-col gap-2">
								<h3 id={titleId} className="font-display text-4xl leading-[1.02] text-balance">
									{t(item.title, lang)}
								</h3>
								<p className="text-lg">{t(item.when, lang)}</p>
							</div>
							{item.nextDate ? (
								<p className="flex flex-col gap-1">
									<span className={cn("text-sm", look.muted)}>{str.nextDate}</span>
									<DateMark
										date={item.nextDate}
										lang={lang}
										size="md"
										className="[&>span:last-child]:text-current [&>span:last-child]:opacity-75"
									/>
								</p>
							) : null}
						</div>

						<div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2">
							<div className="flex flex-col gap-2">
								<h4 className={cn("text-sm", look.muted)}>{str.times}</h4>
								<ul className="flex flex-col gap-1.5">
									{item.slots.map((slot) => (
										<li key={`${slot.start}-${slot.kind}`} className="flex gap-3">
											<span className="font-display w-[5.5rem] shrink-0 text-xl leading-tight tabular-nums">
												{slot.start}
												{slot.end ? `–${slot.end}` : ""}
											</span>
											<span className="pt-0.5 text-sm">{t(slot.label, lang)}</span>
										</li>
									))}
								</ul>
							</div>
							<div className="flex flex-col gap-2">
								<h4 className={cn("text-sm", look.muted)}>{str.prices}</h4>
								<dl className="flex flex-col gap-2">
									{item.prices.map((tier) => (
										<div key={tier.id} className="flex items-baseline justify-between gap-3">
											<dt className="text-sm">{t(tier.label, lang)}</dt>
											<dd>
												<Price amount={tier.amount} lang={lang} edit={tier.edit} className="text-2xl" />
											</dd>
										</div>
									))}
								</dl>
								{item.prices.find((tier) => tier.note) ? (
									<p className={cn("text-xs text-pretty", look.muted)}>
										{item.prices
											.map((tier) => (tier.note ? t(tier.note, lang) : ""))
											.filter(Boolean)
											.join(" ")}
									</p>
								) : null}
							</div>
						</div>

						<div className={cn("mt-auto flex flex-col gap-2 border-t pt-5", look.rule)}>
							<p className="font-medium">{t(item.venue.name, lang)}</p>
							<p className={cn("text-sm", look.muted)}>{t(item.venue.address, lang)}</p>
							{item.note ? (
								<p className={cn("text-sm", look.muted)}>{t(item.note, lang)}</p>
							) : null}
							<p className={cn("text-sm", look.muted)}>{str.hotelClosed}</p>
							<div className="flex flex-wrap gap-x-6">
								<a
									href={item.venue.mapUrl}
									target="_blank"
									rel="noopener noreferrer"
									className={cn(
										"inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium underline decoration-1 underline-offset-4 outline-offset-2 focus-visible:outline-2",
										look.focus,
									)}
								>
									<MapPin aria-hidden="true" className="size-4" />
									{str.map}
									<span className="sr-only"> ({t(item.venue.name, lang)})</span>
								</a>
								{item.href ? (
									<a
										href={item.href}
										className={cn(
											"inline-flex min-h-11 items-center rounded-sm text-sm font-medium underline decoration-1 underline-offset-4 outline-offset-2 focus-visible:outline-2",
											look.focus,
										)}
									>
										{str.nextDetails}
										<span className="sr-only"> ({t(item.title, lang)})</span>
									</a>
								) : null}
							</div>
						</div>
					</li>
				);
			})}
		</ul>
	);
}
