import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { languageNames, strings } from "./strings";

const langs: Lang[] = ["ja", "en"];

/** Both languages side by side: the current one as plain text, the other as a link to this page in it. */
export function LanguageSwitch({
	lang,
	altHref,
	className,
	size = "sm",
}: {
	lang: Lang;
	altHref: string;
	className?: string;
	size?: "sm" | "lg";
}) {
	return (
		<div
			role="group"
			aria-label={strings[lang].language}
			className={cn(
				"flex items-center",
				size === "sm" ? "gap-0.5 text-sm" : "gap-2 text-base",
				className,
			)}
		>
			{langs.map((l) =>
				l === lang ? (
					<span
						key={l}
						lang={l}
						aria-current="true"
						className={cn(
							"text-foreground inline-flex items-center rounded-full font-medium",
							size === "sm" ? "h-8 px-2.5" : "bg-foreground/10 h-11 px-4",
						)}
					>
						{languageNames[l]}
					</span>
				) : (
					<a
						key={l}
						href={altHref}
						lang={l}
						hrefLang={l}
						className={cn(
							"text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center rounded-full underline-offset-4 outline-none hover:underline focus-visible:ring-2",
							size === "sm" ? "h-8 px-2.5" : "h-11 px-4",
						)}
					>
						{languageNames[l]}
					</a>
				),
			)}
		</div>
	);
}
