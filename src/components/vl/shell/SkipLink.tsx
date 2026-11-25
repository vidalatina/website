import type { Lang } from "@/data/types";
import { strings } from "./strings";

export function SkipLink({ lang, target = "main" }: { lang: Lang; target?: string }) {
	return (
		<a
			href={`#${target}`}
			className="bg-primary text-primary-foreground focus-visible:ring-cream fixed top-3 left-3 z-50 -translate-y-[200%] rounded-full px-5 py-3 font-semibold outline-none focus:translate-y-0 focus-visible:ring-2 motion-safe:transition-transform"
		>
			{strings[lang].skip}
		</a>
	);
}
