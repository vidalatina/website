import { Mail, MenuIcon, Phone, XIcon } from "lucide-react";
import { useState } from "react";
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import type { Lang } from "@/data/types";
import { href } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";
import { iconLink, InstagramIcon } from "./SocialIcons";
import {
	firstTime,
	MESSAGE_URL,
	type NavItem,
	primaryNav,
	secondaryNav,
	type SiteContact,
	strings,
} from "./strings";

/** "page" on the page itself, "true" on a page inside its section (an event under /events). */
export const currentState = (path: string, currentPath: string) => {
	if (currentPath === path) return "page" as const;
	if (currentPath.startsWith(`${path}/`)) return "true" as const;
	return undefined;
};

const focusRing =
	"outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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

export function Wordmark({ lang, className }: { lang: Lang; className?: string }) {
	return (
		<a
			href={href("/", lang)}
			aria-label={strings[lang].home}
			className={cn(
				"font-display text-foreground inline-flex shrink-0 items-center gap-2.5 rounded-sm text-[1.75rem] leading-none whitespace-nowrap sm:text-[2rem]",
				focusRing,
				className,
			)}
		>
			<LogoMark className="size-10 sm:size-11" />
			Vida Latina
		</a>
	);
}

function TonightButton({ lang, className }: { lang: Lang; className?: string }) {
	const s = strings[lang];
	return (
		<a
			href={href("/schedule", lang)}
			aria-label={s.tonightLabel}
			className={cn(
				"bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[0.95rem] font-semibold transition-colors",
				focusRing,
				className,
			)}
		>
			<span aria-hidden="true" className="bg-primary-foreground/70 size-1.5 rounded-full" />
			{s.tonight}
		</a>
	);
}

export function SiteHeader({
	lang,
	currentPath,
	altHref,
	contact,
}: {
	lang: Lang;
	currentPath: string;
	altHref: string;
	/** Adds call, email and message shortcuts to the phone menu. */
	contact?: Pick<SiteContact, "phone" | "phoneHref" | "email">;
}) {
	const s = strings[lang];
	const ftCurrent = currentState(firstTime.path, currentPath);

	return (
		<>
			{/* The venue strip scrolls away; only the row below it stays on screen. */}
			<div className="bg-wine-deep text-cream/85 hidden text-sm lg:block">
				<div className="shell flex h-10 items-center justify-between gap-6">
					<p className="truncate">{s.strip}</p>
					<div className="flex items-center gap-4">
						<a
							href={href(firstTime.path, lang)}
							aria-current={ftCurrent}
							className={cn(
								"text-cream decoration-cream/45 hover:decoration-cream aria-[current]:decoration-cream inline-flex h-8 items-center rounded-sm font-medium underline decoration-1 underline-offset-[6px]",
								focusRing,
							)}
						>
							{firstTime.label[lang]}
						</a>
						<span aria-hidden="true" className="bg-cream/25 h-4 w-px" />
						<LanguageSwitch lang={lang} altHref={altHref} />
					</div>
				</div>
			</div>

			<header className="bg-background/92 supports-backdrop-filter:bg-background/80 sticky top-0 z-40 border-b border-transparent backdrop-blur-md [box-shadow:0_1px_0_var(--color-border)]">
				<div className="shell flex h-16 items-center gap-4 lg:h-[4.5rem] xl:gap-8">
					<Wordmark lang={lang} />

					<NavigationMenu
						aria-label={s.primaryNav}
						className="hidden max-w-none justify-start lg:flex"
					>
						<NavigationMenuList className="gap-0 xl:gap-2">
							{primaryNav.map((item) => (
								<DesktopLink key={item.path} item={item} lang={lang} currentPath={currentPath} primary />
							))}
							<li aria-hidden="true" className="bg-border mx-1.5 h-6 w-px xl:mx-3" />
							{secondaryNav.map((item) => (
								<DesktopLink key={item.path} item={item} lang={lang} currentPath={currentPath} />
							))}
						</NavigationMenuList>
					</NavigationMenu>

					<div className="ml-auto flex items-center gap-2">
						<TonightButton lang={lang} className="max-[359px]:px-4" />
						<MobileMenu lang={lang} currentPath={currentPath} altHref={altHref} contact={contact} />
					</div>
				</div>
			</header>
		</>
	);
}

function DesktopLink({
	item,
	lang,
	currentPath,
	primary = false,
}: {
	item: NavItem;
	lang: Lang;
	currentPath: string;
	primary?: boolean;
}) {
	const state = currentState(item.path, currentPath);
	return (
		<NavigationMenuItem>
			<NavigationMenuLink
				href={href(item.path, lang)}
				active={state === "page"}
				aria-current={state}
				className={cn(
					"relative h-11 rounded-full px-2.5 whitespace-nowrap xl:px-3 hover:bg-transparent focus:bg-transparent data-[active=true]:bg-transparent data-[active=true]:hover:bg-transparent data-[active=true]:focus:bg-transparent",
					"after:bg-foreground after:absolute after:inset-x-2.5 xl:after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:transition-transform hover:after:scale-x-100 aria-[current]:after:scale-x-100 motion-reduce:after:transition-none",
					primary
						? cn("font-display text-foreground leading-none", lang === "ja" ? "text-lg" : "text-[1.375rem]")
						: "text-muted-foreground hover:text-foreground aria-[current]:text-foreground text-sm",
				)}
			>
				{item.label[lang]}
			</NavigationMenuLink>
		</NavigationMenuItem>
	);
}

function MobileMenu({
	lang,
	currentPath,
	altHref,
	contact,
}: {
	lang: Lang;
	currentPath: string;
	altHref: string;
	contact?: Pick<SiteContact, "phone" | "phoneHref" | "email">;
}) {
	const s = strings[lang];
	const [open, setOpen] = useState(false);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger
				aria-label={s.openMenu}
				className={cn(
					"text-foreground hover:bg-foreground/10 inline-flex size-11 items-center justify-center rounded-full lg:hidden",
					focusRing,
				)}
			>
				<MenuIcon aria-hidden="true" className="size-6" />
			</SheetTrigger>
			<SheetContent
				side="right"
				showCloseButton={false}
				className="bg-wine-deep text-cream w-full gap-0 overflow-y-auto border-l-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
			>
				<div className="flex h-16 shrink-0 items-center justify-between px-5">
					<SheetTitle className="font-display text-cream text-[1.75rem] leading-none font-normal">
						Vida Latina
					</SheetTitle>
					<SheetDescription className="sr-only">{s.menu}</SheetDescription>
					<SheetClose
						aria-label={s.closeMenu}
						className={cn(
							"hover:bg-cream/10 inline-flex size-11 items-center justify-center rounded-full",
							focusRing,
							"focus-visible:ring-offset-wine-deep",
						)}
					>
						<XIcon aria-hidden="true" className="size-6" />
					</SheetClose>
				</div>

				<nav aria-label={s.primaryNav} className="px-5 pt-4 pb-6">
					<ul>
						{primaryNav.map((item) => {
							const state = currentState(item.path, currentPath);
							return (
								<li key={item.path}>
									<a
										href={href(item.path, lang)}
										aria-current={state}
										onClick={() => setOpen(false)}
										className={cn(
											"font-display decoration-cream/60 flex min-h-14 items-center rounded-md text-[2.25rem] leading-tight underline-offset-8 aria-[current]:underline aria-[current]:decoration-1",
											lang === "ja" && "text-[1.75rem]",
											focusRing,
											"focus-visible:ring-offset-wine-deep",
										)}
									>
										{item.label[lang]}
									</a>
								</li>
							);
						})}
					</ul>
					<ul className="mt-5 grid grid-cols-2 gap-x-4">
						{[firstTime, ...secondaryNav].map((item) => {
							const state = currentState(item.path, currentPath);
							return (
								<li key={item.path}>
									<a
										href={href(item.path, lang)}
										aria-current={state}
										onClick={() => setOpen(false)}
										className={cn(
											"text-cream/80 aria-[current]:text-cream flex min-h-12 items-center rounded-md text-lg aria-[current]:font-medium aria-[current]:underline aria-[current]:decoration-cream/60 aria-[current]:underline-offset-[6px]",
											item === firstTime && "text-cream font-medium",
											focusRing,
											"focus-visible:ring-offset-wine-deep",
										)}
									>
										{item.label[lang]}
									</a>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="bg-wine mt-auto px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
					<div className="flex items-center justify-between gap-4">
						<ul aria-label={s.contactHeading} className="flex gap-2">
							<li>
								<a
									href={MESSAGE_URL}
									aria-label={s.message}
									title={s.message}
									className={cn(iconLink, focusRing, "focus-visible:ring-offset-wine")}
								>
									<InstagramIcon />
								</a>
							</li>
							{contact ? (
								<>
									<li>
										<a
											href={contact.phoneHref}
											aria-label={s.call}
											title={s.call}
											className={cn(iconLink, focusRing, "focus-visible:ring-offset-wine")}
										>
											<Phone aria-hidden="true" strokeWidth={1.75} />
										</a>
									</li>
									<li>
										<a
											href={`mailto:${contact.email}`}
											aria-label={s.email}
											title={s.email}
											className={cn(iconLink, focusRing, "focus-visible:ring-offset-wine")}
										>
											<Mail aria-hidden="true" strokeWidth={1.75} />
										</a>
									</li>
								</>
							) : null}
						</ul>
						<LanguageSwitch lang={lang} altHref={altHref} size="lg" className="-mr-1" />
					</div>
				</div>
			</SheetContent>
		</Sheet>
	);
}
