import { buttonVariants } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";

export interface CtaLink {
	label: string;
	href: string;
}

export interface CallToActionProps {
	lang: Lang;
	title: string;
	body: string;
	primary: CtaLink;
	secondary?: CtaLink;
	id?: string;
}

const external = (url: string) => /^https?:\/\//.test(url);

export function CallToAction({ lang, title, body, primary, secondary, id }: CallToActionProps) {
	return (
		<section id={id} lang={lang} className="bg-wine relative overflow-hidden py-20 sm:py-28">
			<div className="shell grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
				<h2
					className={cn(
						"font-display text-balance",
						// Japanese glyphs are a full em wide, so the same size holds far fewer characters per line.
						lang === "ja"
							? "text-[clamp(2.25rem,4.6vw,4rem)] leading-[1.15]"
							: "text-[clamp(2.75rem,7vw,6rem)] leading-[1]",
					)}
				>
					{title}
				</h2>
				<div>
					<p className="text-foreground/90 max-w-[32rem] text-lg text-pretty">{body}</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<a
							href={primary.href}
							{...(external(primary.href) ? { target: "_blank", rel: "noreferrer" } : {})}
							className={cn(buttonVariants(), "h-12 px-6 text-base")}
						>
							{primary.label}
						</a>
						{secondary ? (
							<a
								href={secondary.href}
								{...(external(secondary.href) ? { target: "_blank", rel: "noreferrer" } : {})}
								className={cn(
									buttonVariants({ variant: "outline" }),
									"border-cream/40 hover:bg-cream hover:text-background h-12 bg-transparent px-6 text-base",
								)}
							>
								{secondary.label}
							</a>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
