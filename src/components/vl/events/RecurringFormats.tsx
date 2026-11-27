import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { card } from "@/components/vl/home/styles";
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

/** Formats that come back every month or season, as the mockup's cards. */
export function RecurringFormats({
	items,
	lang,
	headingLevel: Heading = "h3",
	className,
}: RecurringFormatsProps) {
	return (
		<ul className={cn("m-0 grid list-none gap-[18px] p-0 min-[720px]:grid-cols-2 min-[960px]:grid-cols-3", className)}>
			{items.map((item) => (
				<li key={item.id} className={cn(card, "flex flex-col")}>
					<Heading className="font-display m-0 mb-1.5 text-xl leading-[1.45]">{t(item.title, lang)}</Heading>
					{paragraphs(t(item.body, lang)).map((p) => (
						<p key={p.slice(0, 40)} className="my-1.5">
							{p}
						</p>
					))}
					{item.meta ? <p className="text-highlight mt-auto pt-2 mb-0 font-black">{t(item.meta, lang)}</p> : null}
				</li>
			))}
		</ul>
	);
}
