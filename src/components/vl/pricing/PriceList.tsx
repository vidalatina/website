import { buttonVariants } from "@/components/ui/button";
import { Price } from "@/components/vl/common";
import type { Lang, PriceTier } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface PriceListProps {
	rows: PriceTier[];
	lang: Lang;
	/** Visible caption; also names the table. */
	caption?: string;
	/** "light" for wine or dark surfaces (default), "dark" for the cream sheet. */
	tone?: "light" | "dark";
	className?: string;
}

export const payLink = cn(buttonVariants({ size: "lg" }), "h-11 min-w-24 px-5 text-base");

/**
 * The plain price list: label, note, price, and a pay link only where one exists.
 * A table, so each price is read with its label.
 */
export function PriceList({ rows, lang, caption, tone = "light", className }: PriceListProps) {
	const str = s(lang);
	const payable = rows.some((row) => row.payUrl);
	const muted = tone === "dark" ? "text-background/75" : "text-muted-foreground";
	const rule = tone === "dark" ? "border-background/15" : "border-border";

	return (
		<table className={cn("w-full border-collapse text-left", className)}>
			{caption ? (
				<caption className="font-display mb-3 text-left text-3xl leading-tight">{caption}</caption>
			) : null}
			<thead className="sr-only">
				<tr>
					<th scope="col">{str.item}</th>
					<th scope="col">{str.price}</th>
					{payable ? (
						<th scope="col" className="max-sm:hidden">
							{str.action}
						</th>
					) : null}
				</tr>
			</thead>
			<tbody>
				{rows.map((row) => (
					<tr key={row.id} className={cn("border-t align-baseline last:border-b", rule)}>
						<th scope="row" className="py-4 pr-4 font-normal">
							<span className={cn("block font-medium", row.soldOut && "line-through decoration-1")}>
								{t(row.label, lang)}
							</span>
							{row.note ? (
								<span className={cn("mt-0.5 block text-sm text-pretty", muted)}>
									{t(row.note, lang)}
								</span>
							) : null}
						</th>
						<td className="py-4 text-right whitespace-nowrap">
							<Price amount={row.amount} lang={lang} className="text-3xl leading-none" />
							{row.payUrl && !row.soldOut ? (
								<a href={row.payUrl} className={cn(payLink, "mt-3 flex sm:hidden")}>
									{str.buy}
									<span className="sr-only"> ({t(row.label, lang)})</span>
								</a>
							) : null}
						</td>
						{payable ? (
							<td className="w-0 py-3 pl-6 text-right align-middle max-sm:hidden">
								{row.payUrl && !row.soldOut ? (
									<a href={row.payUrl} className={payLink}>
										{str.buy}
										<span className="sr-only"> ({t(row.label, lang)})</span>
									</a>
								) : null}
							</td>
						) : null}
					</tr>
				))}
			</tbody>
		</table>
	);
}
