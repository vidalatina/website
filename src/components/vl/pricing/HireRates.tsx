import { Price } from "@/components/vl/common";
import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface HireRate {
	id: string;
	/** "Half day", "Full day". */
	label: L10n;
	hours: number;
	/** Yen, tax included. */
	amount: number;
	/** Shows the amount as a starting price ("from ¥24,000"). */
	from?: boolean;
	note?: L10n;
	/** The dashboard entry of this price ("collection:slug"). */
	edit?: string;
}

export interface HireRatesProps {
	lang: Lang;
	rates: HireRate[];
	/** Drinks and what is included, such as "Each guest adds one ¥500 drink". */
	note: L10n;
	className?: string;
}

/** Venue hire rates set large, side by side on desktop. */
export function HireRates({ lang, rates, note, className }: HireRatesProps) {
	const str = s(lang);
	return (
		<div className={cn("bg-wine-deep flex flex-col gap-8 rounded-lg p-6 sm:p-10", className)}>
			<dl className="grid gap-x-6 gap-y-8 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
				{rates.map((rate) => (
					<div key={rate.id} className="flex flex-col gap-2">
						<dt className="flex flex-col">
							<span className="text-lg font-medium">{t(rate.label, lang)}</span>
							<span className="text-muted-foreground text-sm">{str.hours(rate.hours)}</span>
						</dt>
						<dd className="flex flex-col items-start gap-3">
							<Price
								amount={rate.amount}
								lang={lang}
								from={rate.from}
								edit={rate.edit}
								className="text-4xl leading-none sm:text-[2.75rem]"
							/>
							{rate.note ? (
								<span className="text-muted-foreground text-sm text-pretty">{t(rate.note, lang)}</span>
							) : null}
						</dd>
					</div>
				))}
			</dl>
			<p className="text-cream/90 max-w-prose text-pretty">{t(note, lang)}</p>
		</div>
	);
}
