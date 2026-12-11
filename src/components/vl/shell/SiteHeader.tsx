import type { Lang, MenuLink, Shown } from "@/data/types";
import { href } from "@/lib/format";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

/**
 * "page" on the page itself, "true" on a page inside its section (an event under /events). Both are addresses
 * with their language ("/en/events"); the home page is not a section every page is inside.
 */
const currentState = (link: string, current: string, home: string) => {
	const to = link.length > 1 ? link.replace(/\/$/, "") : link;
	if (current === to) return "page" as const;
	if (to !== home && current.startsWith(`${to}/`)) return "true" as const;
	return undefined;
};

export const goldFocus = "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * The round "Vida Latina, est. 2002" seal, drawn in the current text colour. When a logo is set in the
 * dashboard (`data-custom-logo` on the page), that image is shown instead, cut to a circle: a seal uploaded on a
 * square background would otherwise show the square's corners outside the round frame.
 */
export function LogoMark({ className }: { className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-block shrink-0 bg-current [mask:url(/logo.svg)_center/contain_no-repeat]",
				"[html[data-custom-logo]_&]:[background:var(--vl-logo)_center/contain_no-repeat] [html[data-custom-logo]_&]:[mask:none] [html[data-custom-logo]_&]:rounded-full",
				className,
			)}
		/>
	);
}

const other = (lang: Lang): Lang => (lang === "ja" ? "en" : "ja");

const iconProps = {
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": true,
	className: "size-5",
} as const;

/**
 * Switches between the light and the dark look. The header is plain HTML, not run in the browser: the layout's
 * head script (lib/theme.js) handles the press. Which icon and name show comes from CSS (`dark:`), so they
 * are right before any script runs: a moon to go dark on the light page, a sun to go light on the dark one.
 */
function ThemeToggle({ lang }: { lang: Lang }) {
	const s = strings[lang];
	return (
		<button
			type="button"
			data-vl-theme-toggle=""
			className={cn(
				"text-on-wine border-on-wine/35 hover:border-gold-soft hover:text-gold-soft grid size-11 flex-none cursor-pointer place-items-center rounded-full border-[1.5px] transition-[color,border-color,scale] duration-150 ease-out motion-safe:active:scale-[0.94] motion-reduce:transition-none",
				goldFocus,
			)}
		>
			<span className="grid place-items-center dark:hidden">
				<svg {...iconProps}>
					<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
				</svg>
				<span className="sr-only">{s.toDark}</span>
			</span>
			<span className="hidden place-items-center dark:grid">
				<svg {...iconProps}>
					<circle cx="12" cy="12" r="4" />
					<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
				</svg>
				<span className="sr-only">{s.toLight}</span>
			</span>
		</button>
	);
}

/**
 * The burgundy band of the mockup: the wordmark, "EST. 2002", the language button and a row of pill links
 * with the current page in gold. On a phone the pills wrap onto several rows, as in the mockup; there the
 * band is a third of the screen, so it scrolls away with the page and only stays in place on wider screens.
 */
export function SiteHeader({
	lang,
	tagline,
	menu,
	currentPath,
	altHref,
}: {
	lang: Lang;
	/** The row of pills, in the page's language (`getStudio().menu`). */
	menu: MenuLink[];
	/** The line under the name, from the shared form. */
	tagline: Shown;
	currentPath: string;
	altHref: string;
}) {
	const s = strings[lang];
	const home = href("/", lang);
	const current = href(currentPath, lang);
	return (
		<header className="bg-wine text-on-wine z-40 shadow-[0_4px_18px_rgba(43,5,12,0.35)] sm:sticky sm:top-0">
			<div className="mx-auto max-w-[1060px] ps-[max(1.25rem,env(safe-area-inset-left,0px))] pe-[max(1.25rem,env(safe-area-inset-right,0px))] pt-3.5 pb-3">
				<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
					<a
						href={href("/", lang)}
						// Starts with the words on screen, so someone who speaks to their device can say what they see.
						aria-label={`VIDA LATINA ${tagline.text}, ${s.home}`}
						className={cn("font-wordmark text-on-wine block py-1 text-[30px] leading-[1.1] no-underline", goldFocus)}
					>
						VIDA LATINA
						<small {...tagline.edit} className="font-sans text-gold-soft mt-[3px] block text-[11.5px] font-bold tracking-[0.3em]">
							{tagline.text}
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
								"inline-flex min-h-11 flex-none items-center gap-1 rounded-full border-[1.5px] transition-[color,background-color,border-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] px-5 lift-[9px] text-[15px] leading-[1.3] font-black no-underline shadow-[0_6px_16px_rgba(0,0,0,0.25)] max-[560px]:px-3.5 max-[560px]:lift-2 max-[560px]:text-sm",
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
						<ThemeToggle lang={lang} />
					</div>
				</div>
				<nav aria-label={s.primaryNav} className="mt-3">
					<ul className="m-0 flex list-none flex-wrap gap-2 p-0">
						{menu.map((item) => {
							const state = currentState(item.href, current, home);
							return (
								<li key={item.href} className="flex-auto">
									<a
										href={item.href}
										{...(item.newTab ? { target: "_blank", rel: "noreferrer" } : {})}
										aria-current={state}
										className={cn(
											"group/pill flex min-h-11 w-full flex-col items-center justify-center rounded-full border-[1.5px] border-on-wine/35 px-2.5 lift-[7px] text-center text-[14.5px] leading-[1.25] font-bold text-on-wine no-underline transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-gold-soft motion-safe:active:scale-[0.97] motion-reduce:transition-none",
											"aria-[current]:bg-gold aria-[current]:border-gold aria-[current]:text-on-gold",
											goldFocus,
										)}
									>
										<span lang={lang}>{item.label}</span>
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
