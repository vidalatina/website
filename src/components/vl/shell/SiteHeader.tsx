import type { Lang } from "@/data/types";
import { href } from "@/lib/format";
import { cn } from "@/lib/utils";
import { siteMenu, strings } from "./strings";

/** "page" on the page itself, "true" on a page inside its section (an event under /events). */
export const currentState = (path: string, currentPath: string) => {
	if (currentPath === path) return "page" as const;
	if (path !== "/" && currentPath.startsWith(`${path}/`)) return "true" as const;
	return undefined;
};

export const goldFocus = "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * The round "Vida Latina, est. 2002" seal, drawn in the current text colour. When a logo is set in the
 * dashboard (`data-custom-logo` on the page), that image is shown as it is instead.
 */
export function LogoMark({ className }: { className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-block shrink-0 bg-current [mask:url(/logo.svg)_center/contain_no-repeat]",
				"[html[data-custom-logo]_&]:[background:var(--vl-logo)_center/contain_no-repeat] [html[data-custom-logo]_&]:[mask:none]",
				className,
			)}
		/>
	);
}

const other = (lang: Lang): Lang => (lang === "ja" ? "en" : "ja");

/**
 * The burgundy band of the mockup: the wordmark, "EST. 2002", the language button and a row of pill links
 * with the current page in gold. On a phone the pills wrap onto several rows, as in the mockup; there the
 * band is a third of the screen, so it scrolls away with the page and only stays in place on wider screens.
 */
export function SiteHeader({ lang, currentPath, altHref }: { lang: Lang; currentPath: string; altHref: string }) {
	const s = strings[lang];
	return (
		<header className="bg-wine text-on-wine z-40 shadow-[0_4px_18px_rgba(43,5,12,0.35)] sm:sticky sm:top-0">
			<div className="mx-auto max-w-[1060px] px-5 pt-3.5 pb-3">
				<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
					<a
						href={href("/", lang)}
						aria-label={s.home}
						className={cn("font-wordmark text-on-wine block py-1 text-[30px] leading-[1.1] no-underline", goldFocus)}
					>
						VIDA LATINA
						<small className="font-sans text-gold-soft mt-[3px] block text-[11.5px] font-bold tracking-[0.3em]">
							{s.brandTagline}
						</small>
					</a>
					<div className="ms-auto flex flex-wrap items-center justify-end gap-x-3.5 gap-y-2.5 max-[560px]:gap-x-2.5 max-[560px]:gap-y-2">
						<p className="text-gold-soft text-[12.5px] font-bold tracking-[0.18em] whitespace-nowrap max-[560px]:text-[11px] max-[560px]:tracking-[0.12em]">
							{s.established}
						</p>
						<a
							href={altHref}
							lang={other(lang)}
							hrefLang={other(lang)}
							className={cn(
								"inline-flex min-h-11 flex-none items-center gap-1 rounded-full border-[1.5px] px-5 py-[9px] text-[15px] leading-[1.3] font-black no-underline shadow-[0_6px_16px_rgba(0,0,0,0.25)] max-[560px]:px-3.5 max-[560px]:py-2 max-[560px]:text-sm",
								lang === "ja"
									? "bg-gold border-gold text-on-gold hover:bg-gold-soft hover:border-gold-soft"
									: "border-on-wine bg-on-wine text-wine hover:bg-gold-soft hover:border-gold-soft",
								goldFocus,
							)}
						>
							{s.switchShort}
							<span className={cn("text-[13px] font-medium", lang === "ja" ? "text-on-gold" : "text-wine-soft")}>
								{s.switchParen}
							</span>
						</a>
					</div>
				</div>
				<nav aria-label={s.primaryNav} className="mt-3">
					<ul className="m-0 flex list-none flex-wrap gap-2 p-0">
						{siteMenu.map((item) => {
							const state = currentState(item.path, currentPath);
							return (
								<li key={item.path} className="flex-auto">
									<a
										href={href(item.path, lang)}
										aria-current={state}
										className={cn(
											"group/pill flex min-h-11 w-full flex-col items-center justify-center rounded-full border-[1.5px] border-on-wine/35 px-2.5 pt-2 pb-[7px] text-center text-[14.5px] leading-[1.25] font-bold text-on-wine no-underline transition-colors duration-150 hover:border-gold-soft motion-reduce:transition-none",
											"aria-[current]:bg-gold aria-[current]:border-gold aria-[current]:text-on-gold",
											goldFocus,
										)}
									>
										<span lang={lang}>{item.label[lang]}</span>
										{lang === "en" ? (
											<span
												lang="ja"
												className="text-on-wine-muted group-aria-[current]/pill:text-on-gold text-[10.5px] font-medium tracking-[0.02em]"
											>
												{item.label.ja}
											</span>
										) : null}
									</a>
								</li>
							);
						})}
					</ul>
				</nav>
			</div>
		</header>
	);
}
