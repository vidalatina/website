import type { Lang } from "@/data/types";
import { href } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";
import { FacebookIcon, iconLink, InstagramIcon, YouTubeIcon } from "./SocialIcons";
import { firstTime, primaryNav, secondaryNav, type SiteContact, strings } from "./strings";

const link =
	"rounded-sm underline-offset-4 decoration-cream/40 hover:underline hover:decoration-cream outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wine-deep";

const focus =
	"outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wine-deep";

function Heading({ children }: { children: string }) {
	return <h2 className="text-cream/70 mb-4 text-sm font-medium">{children}</h2>;
}

export function SiteFooter({ lang, altHref, site }: { lang: Lang; altHref: string; site: SiteContact }) {
	const s = strings[lang];
	const social = [
		{ name: "Instagram", url: site.instagramUrl, Icon: InstagramIcon },
		{ name: "Facebook", url: site.facebookUrl, Icon: FacebookIcon },
		{ name: "YouTube", url: site.youtubeUrl, Icon: YouTubeIcon },
	];
	const pages = [{ path: "/", label: { ja: "ホーム", en: "Home" } }, ...primaryNav, ...secondaryNav, firstTime];

	return (
		<footer className="bg-wine-deep text-cream overflow-hidden">
			<div className="shell grid gap-12 pt-16 pb-10 md:grid-cols-2 md:pt-20 lg:grid-cols-12 lg:gap-10">
				<section className="lg:col-span-5">
					<Heading>{s.visitHeading}</Heading>
					<address className="font-display text-[1.625rem] leading-snug text-balance not-italic sm:text-3xl">
						{site.address[lang]}
					</address>
					<p className="text-cream/85 mt-3 max-w-md text-pretty">{site.access[lang]}</p>
					<p className="mt-4">
						<a href={site.mapUrl} rel="noopener" className={cn(link, "font-medium underline")}>
							{s.map}
						</a>
					</p>
					<div className="mt-8">
						<Heading>{s.hoursHeading}</Heading>
						<p className="text-cream/85 max-w-md text-pretty">{site.hours[lang]}</p>
					</div>
				</section>

				<section className="lg:col-span-4">
					<Heading>{s.contactHeading}</Heading>
					<a
						href={site.phoneHref}
						className={cn(link, "font-display inline-block text-4xl leading-none tabular-nums sm:text-[2.75rem]")}
					>
						{site.phone}
					</a>
					<ul className="mt-5 grid gap-1">
						<li>
							<a
								href={`mailto:${site.email}`}
								className={cn(link, "inline-flex min-h-11 items-center break-all")}
							>
								{site.email}
							</a>
						</li>
					</ul>
					<div className="mt-6">
						<Heading>{s.followHeading}</Heading>
						<ul className="flex flex-wrap gap-3">
							{social.map(({ name, url, Icon }) => (
								<li key={name}>
									<a href={url} rel="noopener" aria-label={name} title={name} className={cn(iconLink, focus)}>
										<Icon />
									</a>
								</li>
							))}
						</ul>
					</div>
				</section>

				<nav aria-label={s.footerNav} className="md:col-span-2 lg:col-span-3">
					<Heading>{s.pagesHeading}</Heading>
					<ul className="grid grid-cols-2 gap-x-6 lg:grid-cols-1">
						{pages.map((item) => (
							<li key={item.path}>
								<a
									href={href(item.path, lang)}
									className={cn(link, "text-cream/90 inline-flex min-h-11 items-center lg:min-h-9")}
								>
									{item.label[lang]}
								</a>
							</li>
						))}
					</ul>
				</nav>
			</div>

			<div className="shell text-cream/70 flex flex-col-reverse gap-4 pb-6 text-sm sm:flex-row sm:items-center sm:justify-between">
				<p>{s.copyright}</p>
				<LanguageSwitch lang={lang} altHref={altHref} className="-ml-2.5 sm:ml-0" />
			</div>

			<p
				aria-hidden="true"
				className="font-display text-wine pointer-events-none -mb-[0.2em] text-center text-[19.5vw] leading-[0.9] whitespace-nowrap select-none"
			>
				Vida Latina
			</p>
		</footer>
	);
}
