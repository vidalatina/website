import { SocialLinks, type SocialAccounts } from "@/components/vl/shell/SocialLinks";
import { strings as shellStrings } from "@/components/vl/shell/strings";
import type { EditAttrs, Lang } from "@/data/types";
import { cn } from "@/lib/utils";

export interface Crumb {
	label: string;
	/** Absent on the current page. */
	href?: string;
}

const crumbLink =
	"inline-flex min-h-8 items-center gap-1.5 text-on-wine underline-offset-[3px] hover:underline outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * The mockup's page banner for the events and blog pages: a burgundy band with the title and lead, the
 * breadcrumb strip under it, then the row of social links.
 */
export function PageHead({
	lang,
	title,
	lead,
	titleEdit,
	leadEdit,
	crumbs,
	accounts,
	titleAs: Title = "h1",
	className,
}: {
	lang: Lang;
	title: string;
	lead?: string;
	/** In edit mode, the dashboard fields of the title and the lead (`editOf()`). */
	titleEdit?: EditAttrs;
	leadEdit?: EditAttrs;
	/** After HOME, which always leads. */
	crumbs: Crumb[];
	accounts: SocialAccounts;
	/** A single blog post keeps "Blog" in the banner and gives the post's own title the h1. */
	titleAs?: "h1" | "p";
	className?: string;
}) {
	const shell = shellStrings[lang];
	const home = lang === "ja" ? "/" : "/en";
	return (
		<div className={className}>
			<div className="bg-wine text-on-wine border-t border-[rgba(232,207,154,0.25)] pt-[34px] pb-[30px]">
				<div className="shell flex flex-col items-start">
					<Title {...titleEdit} className="font-display m-0 text-[clamp(28px,6vw,40px)] leading-[1.3] font-bold [word-break:auto-phrase]">
						{title}
					</Title>
					{lead ? <p {...leadEdit} className="mt-2.5 mb-0 max-w-[640px] text-[#f3e3cd]">{lead}</p> : null}
				</div>
			</div>
			<nav aria-label={shell.breadcrumb} className="bg-wine-soft text-on-wine">
				<ol className="shell m-0 flex list-none flex-wrap items-center gap-x-[9px] gap-y-0 p-0 py-[9px] text-[13.5px] font-bold tracking-[0.05em]">
					<li>
						<a href={home} className={crumbLink}>
							<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-[15px] flex-none">
								<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
							</svg>
							{shell.crumbHome}
						</a>
					</li>
					{crumbs.map((crumb) => (
						<li key={crumb.label} className="flex min-w-0 items-center gap-[9px]">
							<span aria-hidden="true" className="font-medium opacity-65">
								/
							</span>
							{crumb.href ? (
								<a href={crumb.href} className={crumbLink}>
									{crumb.label}
								</a>
							) : (
								<span aria-current="page" className="inline-flex min-h-8 min-w-0 items-center">
									<span className="line-clamp-1 [overflow-wrap:anywhere]">{crumb.label}</span>
								</span>
							)}
						</li>
					))}
				</ol>
			</nav>
			<div className={cn("shell pt-3.5")}>
				<SocialLinks lang={lang} accounts={accounts} />
			</div>
		</div>
	);
}
