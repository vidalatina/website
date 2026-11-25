import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { paragraphs } from "./utils";

export interface RecurringFormat {
	id: string;
	title: L10n;
	body: L10n;
	/** One practical line: how often, the price, who runs it. */
	meta?: L10n;
}

export interface RecurringFormatsProps {
	items: RecurringFormat[];
	lang: Lang;
	/** Level of each format's title; h3 by default, under a page section's h2. */
	headingLevel?: "h2" | "h3";
	className?: string;
}

/** Formats that come back every month or season, each with a short description. */
export function RecurringFormats({
	items,
	lang,
	headingLevel: Heading = "h3",
	className,
}: RecurringFormatsProps) {
	return (
		<ul className={cn("bg-wine-deep flex flex-col rounded-lg px-6 sm:px-10", className)}>
			{items.map((item) => (
				<li
					key={item.id}
					className="border-cream/15 grid gap-3 border-t py-8 first:border-t-0 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-10 md:py-10"
				>
					<Heading className="font-display text-4xl leading-[1.02] text-balance">
						{t(item.title, lang)}
					</Heading>
					<div className="flex max-w-[40rem] flex-col gap-3">
						{paragraphs(t(item.body, lang)).map((p) => (
							<p key={p.slice(0, 40)} className="text-cream/90 leading-relaxed text-pretty">
								{p}
							</p>
						))}
						{item.meta ? <p className="text-cream text-sm font-medium">{t(item.meta, lang)}</p> : null}
					</div>
				</li>
			))}
		</ul>
	);
}
