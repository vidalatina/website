import { useId } from "react";
import { Price } from "@/components/vl/common";
import type { L10n, Lang, PriceTier } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface GroupPriceGroup {
	id: string;
	/** Which nights, such as "Wednesday and Friday". */
	title: L10n;
	/** The shape of the night, such as "19:00 zouk, 20:00 salsa or bachata, then the party". */
	times?: L10n;
	tiers: PriceTier[];
}

export interface GroupPricesProps {
	lang: Lang;
	rows: GroupPriceGroup[];
	/** Shown above the table: "Every price includes one drink." */
	note: L10n;
	/** Visible caption naming the table. */
	caption?: L10n;
	className?: string;
}

/** Class-night prices on a cream sheet, like their printed calendar, grouped by night. */
export function GroupPrices({ lang, rows, note, caption, className }: GroupPricesProps) {
	const str = s(lang);
	const noteId = useId();
	// The heading beside the table already says the note most tiers repeat (one drink),
	// so only notes that add something, like a hotel's service charge, stay on their row.
	const counts = new Map<string, number>();
	for (const group of rows)
		for (const tier of group.tiers)
			if (tier.note) counts.set(t(tier.note, lang), (counts.get(t(tier.note, lang)) ?? 0) + 1);
	const [commonNote, uses] = [...counts].sort((x, y) => y[1] - x[1])[0] ?? [];
	const repeated = uses !== undefined && uses > 1 ? commonNote : undefined;
	return (
		<div
			className={cn(
				"bg-cream text-background grid gap-6 rounded-lg px-5 py-7 sm:px-10 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16",
				className,
			)}
		>
			<p id={noteId} className="font-display text-3xl leading-tight text-balance sm:text-4xl lg:sticky lg:top-40 lg:self-start">
				{t(note, lang)}
			</p>
			<table className="w-full border-collapse text-left" aria-describedby={noteId}>
				{caption ? <caption className="sr-only">{t(caption, lang)}</caption> : null}
				<thead className="sr-only">
					<tr>
						<th scope="col">{str.item}</th>
						<th scope="col">{str.price}</th>
					</tr>
				</thead>
				{rows.map((group) => (
					<tbody key={group.id} className="group/rows">
						<tr>
							<th
								scope="rowgroup"
								colSpan={2}
								className="pt-8 pb-2 font-normal group-first-of-type/rows:pt-0"
							>
								<span className="block text-lg font-bold">{t(group.title, lang)}</span>
								{group.times ? (
									<span className="text-background/75 mt-0.5 block text-sm text-pretty">
										{t(group.times, lang)}
									</span>
								) : null}
							</th>
						</tr>
						{group.tiers.map((tier) => (
							<tr key={tier.id} className="border-background/15 border-t align-baseline">
								<th scope="row" className="py-3 pr-4 font-normal">
									{t(tier.label, lang)}
									{tier.note && t(tier.note, lang) !== repeated ? (
										<span className="text-background/75 block text-sm">{t(tier.note, lang)}</span>
									) : null}
								</th>
								<td className="py-3 text-right whitespace-nowrap">
									<Price amount={tier.amount} lang={lang} edit={tier.edit} className="text-3xl leading-none" />
								</td>
							</tr>
						))}
					</tbody>
				))}
			</table>
		</div>
	);
}
