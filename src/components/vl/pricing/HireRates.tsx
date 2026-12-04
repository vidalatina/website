import { Price } from "@/components/vl/common";
import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface HireRate {
	id: string;
	/** The hours, as the price is named in the dashboard: "12 hours". */
	name: L10n;
	/** "Half day", "Full day". */
	label: L10n;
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
	/** The same note sentence by sentence. Each one is a row in the dashboard, so each is shown as its own piece. */
	notes?: L10n[];
	className?: string;
}

/** Venue hire rates as the mockup's burgundy cards: the hours, the price, then a short note. */
export function HireRates({ lang, rates, note, notes, className }: HireRatesProps) {
	return (
		<div className={cn("flex flex-col gap-3.5", className)}>
			<dl className="m-0 grid gap-[18px] min-[560px]:grid-cols-2 min-[900px]:grid-cols-4">
				{rates.map((rate) => (
					<div
						key={rate.id}
						className="bg-wine text-on-wine flex flex-col items-center rounded-lg px-[22px] py-[26px] text-center shadow-(--shadow-card)"
					>
						<dt className="flex flex-col items-center">
							{/* The price's own name, whole and alone, so an editor types over it in place. */}
							<span {...rate.name.edit} className="font-display text-[19px] leading-[1.45] font-bold">
								{t(rate.name, lang)}
							</span>
							<span {...rate.label.edit} className="text-gold-soft text-[14.5px] leading-[1.55] font-bold">
								{t(rate.label, lang)}
							</span>
						</dt>
						<dd className="m-0 mt-2 flex flex-col items-center">
							<Price
								amount={rate.amount}
								lang={lang}
								from={rate.from}
								edit={rate.edit}
								className="font-sans text-[clamp(30px,6vw,38px)] leading-[1.2] font-black tracking-[0.02em]"
							/>
							{rate.note ? (
								<span {...rate.note.edit} className="mt-1 text-sm text-pretty text-[#ecd9bd]">
									{t(rate.note, lang)}
								</span>
							) : null}
						</dd>
					</div>
				))}
			</dl>
			<p className="m-0 text-pretty">
				{notes?.length
					? notes.map((line, i) => (
							<span key={line.en}>
								{i > 0 && lang === "en" ? " " : ""}
								<span {...line.edit}>{t(line, lang)}</span>
							</span>
						))
					: <span {...note.edit}>{t(note, lang)}</span>}
			</p>
		</div>
	);
}
