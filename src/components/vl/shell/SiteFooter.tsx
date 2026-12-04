import type { Lang } from "@/data/types";
import { href } from "@/lib/format";
import { cn } from "@/lib/utils";
import { goldFocus } from "./SiteHeader";
import { SocialLinks } from "./SocialLinks";
import { firstTime, secondaryNav, siteMenu, strings, type SiteContact } from "./strings";

const schedule = secondaryNav.find((item) => item.path === "/schedule");

/** The mockup's footer: the wordmark, address, email and phone, the social pills and a row of page pills. */
export function SiteFooter({ lang, site }: { lang: Lang; site: SiteContact }) {
	const s = strings[lang];
	const pages = [...siteMenu, ...(schedule ? [schedule] : []), firstTime];
	const link = cn("text-gold-soft font-bold underline underline-offset-2 hover:text-on-wine", goldFocus);

	return (
		<footer className="bg-wine-deep mt-[52px] text-[#f3e3cd]">
			<div className="mx-auto max-w-[1060px] px-5 pt-9 pb-[30px] text-center">
				<p className="font-wordmark text-on-wine text-[26px] leading-normal">VIDA LATINA</p>
				<address className="my-1.5 text-[14.5px] not-italic">
					<span {...site.address.edit}>{site.address[lang]}</span>
					<span aria-hidden="true"> ・ </span>
					<a href={site.mapUrl} target="_blank" rel="noreferrer" className={link}>
						{s.map}
					</a>
				</address>
				<p {...site.hours.edit} className="my-1.5 text-[14.5px]">
					{site.hours[lang]}
				</p>
				<p className="my-1.5 text-[14.5px]">
					<a {...site.edit?.email} href={`mailto:${site.email}`} className={cn(link, "break-all")}>
						{site.email}
					</a>
					<span aria-hidden="true"> ・ </span>
					<a {...site.edit?.phone} href={site.phoneHref} className={cn(link, "whitespace-nowrap")}>
						{site.phone}
					</a>
				</p>
				<SocialLinks
					lang={lang}
					tone="footer"
					className="mt-4 mb-1"
					accounts={{
						instagramHandle: site.instagramHandle,
						instagramUrl: site.instagramUrl,
						facebookUrl: site.facebookUrl,
						youtubeUrl: site.youtubeUrl,
					}}
				/>
				<nav aria-label={s.footerNav}>
					<ul className="mx-0 mt-4 mb-1.5 flex list-none flex-wrap justify-center gap-2 p-0">
						{pages.map((item) => (
							<li key={item.path}>
								<a
									href={href(item.path, lang)}
									className={cn(
										"text-on-wine hover:border-gold-soft inline-flex min-h-10 items-center rounded-full border border-[rgba(232,207,154,0.5)] px-[18px] lift-2 text-sm font-bold no-underline",
										goldFocus,
									)}
								>
									{item.label[lang]}
								</a>
							</li>
						))}
					</ul>
				</nav>
				<p className="mt-3.5 text-[12.5px] tracking-[0.06em] text-[#cbb59b]">{s.copyright}</p>
			</div>
		</footer>
	);
}
