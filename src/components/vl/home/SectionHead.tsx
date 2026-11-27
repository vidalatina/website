import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";

/**
 * The mockup's section heading: a Mincho title in burgundy (gold in dark mode) over a short gold bar. On the
 * English pages the Japanese title follows in small type, as the mockup's English version shows it.
 */
export function SectionHead({
	title,
	japanese,
	id,
	lang,
	className,
}: {
	title: string;
	/** The Japanese title, shown under the English one on English pages. */
	japanese?: string;
	id?: string;
	lang: Lang;
	className?: string;
}) {
	return (
		<div className={cn("mb-5 flex flex-col items-start after:mt-3 after:block after:h-[3px] after:w-14 after:rounded-[2px] after:bg-gold", className)}>
			<h2 id={id} className="font-display text-wine dark:text-gold-soft m-0 text-[clamp(23px,5vw,30px)] leading-[1.35]">
				{title}
			</h2>
			{lang === "en" && japanese ? (
				<p lang="ja" className="text-muted-foreground mt-0.5 text-[14.5px] font-bold">
					{japanese}
				</p>
			) : null}
		</div>
	);
}
