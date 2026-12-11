import type { Lang, Studio } from "@/data/types";
import { cn } from "@/lib/utils";
import { goldFocus } from "./SiteHeader";
import { SocialLinks } from "./SocialLinks";
import { strings } from "./strings";

/** The mockup's footer: the wordmark, address, email and phone, the social pills and a row of page pills. */
export function SiteFooter({ lang, studio }: { lang: Lang; studio: Studio }) {
	const s = strings[lang];
	const link = cn("text-gold-soft font-bold underline underline-offset-2 hover:text-on-wine", goldFocus);

	return (
		<footer className="bg-wine-deep mt-[52px] text-[#f3e3cd]">
			<div className="mx-auto max-w-[1060px] ps-[max(1.25rem,env(safe-area-inset-left,0px))] pe-[max(1.25rem,env(safe-area-inset-right,0px))] pt-9 pb-[30px] text-center">
				<p className="font-wordmark text-on-wine text-[26px] leading-normal">VIDA LATINA</p>
				<address className="my-1.5 text-[14.5px] not-italic">
					<span {...studio.address.edit}>{studio.address.text}</span>
					<span aria-hidden="true"> ・ </span>
					<a href={studio.mapUrl} target="_blank" rel="noreferrer" className={link}>
						{s.map}
					</a>
				</address>
				<p {...studio.hours.edit} className="my-1.5 text-[14.5px]">
					{studio.hours.text}
				</p>
				<p className="my-1.5 text-[14.5px]">
					<a {...studio.edit.email} href={`mailto:${studio.email}`} className={cn(link, "break-all")}>
						{studio.email}
					</a>
					<span aria-hidden="true"> ・ </span>
					<a {...studio.edit.phone} href={studio.phoneHref} className={cn(link, "whitespace-nowrap")}>
						{studio.phone}
					</a>
				</p>
				<SocialLinks
					lang={lang}
					tone="footer"
					className="mt-4 mb-1"
					accounts={studio.social}
				/>
				<nav aria-label={s.footerNav}>
					<ul className="mx-0 mt-4 mb-1.5 flex list-none flex-wrap justify-center gap-2 p-0">
						{studio.menu.map((item) => (
							<li key={item.href}>
								<a
									href={item.href}
									{...(item.newTab ? { target: "_blank", rel: "noreferrer" } : {})}
									className={cn(
										"text-on-wine hover:border-gold-soft inline-flex min-h-10 items-center rounded-full border border-[rgba(232,207,154,0.5)] px-[18px] lift-2 text-sm font-bold no-underline",
										goldFocus,
									)}
								>
									{item.label}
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
