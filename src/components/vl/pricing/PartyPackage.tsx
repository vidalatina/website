import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import {
	NumberInput,
	NumberInputControl,
	NumberInputDecrement,
	NumberInputGroup,
	NumberInputIncrement,
} from "@ui-sdk/react/number-input";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { MinusIcon, PlusIcon } from "lucide-react";
import { useId, useState } from "react";
import { Price } from "@/components/vl/common";
import { card, goldButton } from "@/components/vl/home/styles";
import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface PartyPackageInfo {
	/** Yen per guest, one drink included. */
	perPerson: number;
	minGuests: number;
	/** Upper bound for the estimate; the room holds 80 standing. */
	maxGuests: number;
	lessonHours: number;
	partyHours: number;
	/** "Monday, Tuesday, Thursday and Saturday, by arrangement" */
	days: L10n;
	/** "Salsa, bachata, Brazilian zouk or kizomba" */
	styles: L10n;
	/** Yen per show dance by Lenny and Mio. */
	showPerDance: number;
	maxShowDances: number;
}

export interface PartyEstimate {
	guests: number;
	shows: number;
	total: number;
}

export interface PartyPackageProps {
	lang: Lang;
	pkg: PartyPackageInfo;
	requestHref: string;
	defaultGuests?: number;
	onEstimateChange?: (estimate: PartyEstimate) => void;
	className?: string;
}

export const estimateParty = (pkg: PartyPackageInfo, guests: number, shows: number): PartyEstimate => {
	const g = Math.min(pkg.maxGuests, Math.max(pkg.minGuests, Math.round(guests)));
	const sh = Math.min(pkg.maxShowDances, Math.max(0, Math.round(shows)));
	return { guests: g, shows: sh, total: g * pkg.perPerson + sh * pkg.showPerDance };
};

const stepButton =
	"text-background hover:bg-background/10 focus-visible:outline-background flex size-12 shrink-0 items-center justify-center rounded-full outline-offset-2 focus-visible:outline-2 data-disabled:opacity-35";

/** The private party package, with a live estimate from the number of guests and show dances. */
export function PartyPackage({
	lang,
	pkg,
	requestHref,
	defaultGuests,
	onEstimateChange,
	className,
}: PartyPackageProps) {
	const str = s(lang).party;
	const id = useId();
	const [guests, setGuests] = useState<number | null>(defaultGuests ?? pkg.minGuests);
	const [shows, setShows] = useState(0);
	const estimate = estimateParty(pkg, guests ?? pkg.minGuests, shows);
	const showOptions = Array.from({ length: pkg.maxShowDances + 1 }, (_, n) => n);

	const update = (nextGuests: number | null, nextShows: number) => {
		onEstimateChange?.(estimateParty(pkg, nextGuests ?? pkg.minGuests, nextShows));
	};

	return (
		<div className={cn("grid items-start gap-[18px] min-[820px]:grid-cols-2", className)}>
			<div className={cn(card, "flex flex-col gap-5")}>
				<p className="m-0 text-pretty">
					{str.lead(pkg.lessonHours, pkg.partyHours)}
				</p>
				<dl className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-4">
					<dt className="text-muted-foreground pt-1 mt-3 text-sm first:mt-0 sm:mt-0">{s(lang).price}</dt>
					<dd className="flex flex-col gap-0.5">
						<span className="flex flex-wrap items-baseline gap-x-2">
							<Price amount={pkg.perPerson} lang={lang} className="text-highlight font-sans text-[30px] leading-[1.3] font-black" />
							<span>{str.perPerson}</span>
						</span>
						<span className="text-muted-foreground">{str.minimum(pkg.minGuests)}</span>
					</dd>
					<dt className="text-muted-foreground pt-0.5 mt-3 text-sm first:mt-0 sm:mt-0">{str.days}</dt>
					<dd>{t(pkg.days, lang)}</dd>
					<dt className="text-muted-foreground pt-0.5 mt-3 text-sm first:mt-0 sm:mt-0">{str.stylesLabel}</dt>
					<dd>{t(pkg.styles, lang)}</dd>
					<dt className="text-muted-foreground pt-0.5 mt-3 text-sm first:mt-0 sm:mt-0">{str.shows}</dt>
					<dd className="text-pretty">{str.show(pkg.showPerDance)}</dd>
				</dl>
			</div>

			<section
				aria-labelledby={`${id}-title`}
				className="bg-cream text-background flex flex-col gap-5 rounded-[14px] p-[22px] shadow-(--shadow-card) sm:p-[26px]"
			>
				<h3 id={`${id}-title`} className="font-display m-0 text-xl leading-[1.45]">
					{str.estimateTitle}
				</h3>

				<Field className="flex flex-col gap-2">
					<FieldLabel className="font-medium">{str.guests}</FieldLabel>
					<NumberInput
						value={guests}
						min={pkg.minGuests}
						max={pkg.maxGuests}
						step={1}
						largeStep={10}
						locale={lang === "ja" ? "ja-JP" : "en-GB"}
						onValueChange={(next) => {
							setGuests(next);
							update(next, shows);
						}}
					>
						<NumberInputGroup className="border-background/25 flex w-fit items-center gap-1 rounded-full border p-1">
							<NumberInputDecrement aria-label={str.decrease} className={stepButton}>
								<MinusIcon aria-hidden="true" className="size-5" />
							</NumberInputDecrement>
							<NumberInputControl className="focus-visible:outline-background w-20 rounded-md bg-transparent text-center text-2xl leading-[1.3] font-black tabular-nums outline-offset-2 focus-visible:outline-2" />
							<NumberInputIncrement aria-label={str.increase} className={stepButton}>
								<PlusIcon aria-hidden="true" className="size-5" />
							</NumberInputIncrement>
						</NumberInputGroup>
					</NumberInput>
					<FieldDescription className="text-background/75 text-sm">
						{str.guestsHint(pkg.minGuests, pkg.maxGuests)}
					</FieldDescription>
				</Field>

				<Field className="flex flex-col gap-2">
					<FieldLabel className="font-medium">{str.shows}</FieldLabel>
					<SegmentedControl
						value={String(shows)}
						onValueChange={(next) => {
							const n = Number(next ?? 0);
							setShows(n);
							update(guests, n);
						}}
						className="bg-background/10 relative isolate inline-flex w-fit rounded-full p-1"
					>
						<SegmentedControlIndicator className="bg-gold absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-full transition-[left,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
						{showOptions.map((n) => (
							<SegmentedControlItem
								key={n}
								value={String(n)}
								className="text-background data-checked:text-on-gold focus-visible:outline-background min-h-11 rounded-full px-4 text-sm font-medium outline-offset-2 transition-colors focus-visible:outline-2 sm:px-5"
							>
								{str.showOption(n)}
							</SegmentedControlItem>
						))}
					</SegmentedControl>
				</Field>

				<div className="border-background/15 flex flex-col gap-1 border-t pt-5">
					<span id={`${id}-total`} className="text-sm font-medium">
						{str.total}
					</span>
					<output
						aria-labelledby={`${id}-total`}
						aria-live="polite"
						className="text-[clamp(30px,6vw,38px)] leading-[1.2] tabular-nums"
					>
						<Price amount={estimate.total} lang={lang} className="font-sans font-black tracking-[0.02em]" />
					</output>
					<p className="text-background/75 text-sm tabular-nums">
						{str.breakdown(estimate.guests, pkg.perPerson, estimate.shows, pkg.showPerDance)}
					</p>
				</div>

				<p className="text-background/75 text-sm text-pretty">{str.estimateNote}</p>

				<a
					href={requestHref}
					className={cn(goldButton, "w-full sm:w-fit")}
				>
					{str.ask}
				</a>
			</section>
		</div>
	);
}

