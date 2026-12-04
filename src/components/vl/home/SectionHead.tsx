import type { EditAttrs, Lang } from "@/data/types";
import { cn } from "@/lib/utils";

/**
 * The mockup's section heading: a Mincho title in burgundy (gold in dark mode) over a short gold bar. On the
 * English pages the Japanese title follows in small type, as the mockup's English version shows it.
 */
export function SectionHead({
	title,
	titleEdit,
	id,
	className,
}: {
	title: string;
	/** In edit mode, the title's dashboard field (`editOf()`). */
	titleEdit?: EditAttrs;
	id?: string;
	/** The page's language. Not used for now: kept so every heading says which language it is in. */
	lang?: Lang;
	className?: string;
}) {
	return (
		<div className={cn("mb-5 flex flex-col items-start after:mt-3 after:block after:h-[3px] after:w-14 after:rounded-[2px] after:bg-gold", className)}>
			<h2 {...titleEdit} id={id} className="font-display text-wine dark:text-gold-soft m-0 text-[clamp(23px,5vw,30px)] leading-[1.35]">
				{title}
			</h2>
		</div>
	);
}
