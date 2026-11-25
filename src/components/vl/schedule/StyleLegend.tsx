import { StyleTag } from "@/components/vl/common";
import type { DanceStyle, Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface StyleLegendProps {
	lang: Lang;
	styles: DanceStyle[];
	className?: string;
}

export function StyleLegend({ lang, styles, className }: StyleLegendProps) {
	return (
		<ul
			lang={lang}
			aria-label={strings[lang].legend}
			className={cn("text-muted-foreground flex flex-wrap gap-x-5 gap-y-2", className)}
		>
			{styles.map((style) => (
				<li key={style}>
					<StyleTag style={style} lang={lang} />
				</li>
			))}
		</ul>
	);
}
