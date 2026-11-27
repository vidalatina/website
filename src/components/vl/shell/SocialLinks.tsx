import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { goldFocus } from "./SiteHeader";
import { strings } from "./strings";

// The mockup's own marks: an outlined Instagram camera, filled Facebook and YouTube logos.
const InstagramMark = () => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
		<rect x="3" y="3" width="18" height="18" rx="5" />
		<circle cx="12" cy="12" r="4" />
		<circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
	</svg>
);
const FacebookMark = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
		<path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z" />
	</svg>
);
const YouTubeMark = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
		<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 5 12 5 12 5s-6.2 0-7.8.3A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.9c1.6.3 7.8.3 7.8.3s6.2 0 7.8-.3a2.6 2.6 0 0 0 1.8-1.9A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z" />
	</svg>
);

export interface SocialAccounts {
	instagramHandle: string;
	instagramUrl: string;
	facebookUrl: string;
	youtubeUrl: string;
}

/**
 * The three social pills: on the page as paper chips ("page"), in the footer outlined in gold ("footer").
 */
export function SocialLinks({
	lang,
	accounts,
	tone = "page",
	className,
}: {
	lang: Lang;
	accounts: SocialAccounts;
	tone?: "page" | "footer";
	className?: string;
}) {
	const s = strings[lang];
	const links = [
		{ key: "instagram", url: accounts.instagramUrl, name: accounts.instagramHandle, Mark: InstagramMark, live: false },
		{ key: "facebook", url: accounts.facebookUrl, name: s.facebookName, Mark: FacebookMark, live: false },
		{ key: "youtube", url: accounts.youtubeUrl, name: s.youtubeName, Mark: YouTubeMark, live: true },
	];
	return (
		<ul
			aria-label={s.socialLinks}
			className={cn("m-0 flex list-none flex-wrap items-center gap-2 p-0", tone === "footer" && "justify-center gap-[9px]", className)}
		>
			{links.map(({ key, url, name, Mark, live }) => (
				<li key={key}>
					<a
						href={url}
						rel="noopener"
						className={cn(
							"inline-flex min-h-10 items-center gap-[7px] rounded-full lift-1.5 ps-2.5 pe-3.5 text-[13.5px] leading-[1.3] font-bold no-underline [&>svg]:size-[21px] [&>svg]:flex-none",
							tone === "page"
								? "border-border bg-card text-foreground hover:border-gold hover:text-highlight border-[1.5px] shadow-[0_4px_14px_rgba(67,11,22,0.07)] [&>svg]:text-wine dark:[&>svg]:text-gold-soft"
								: "text-on-wine hover:border-gold-soft hover:text-gold-soft border border-[rgba(232,207,154,0.55)] [&>svg]:text-gold-soft",
							goldFocus,
						)}
					>
						<Mark />
						{live ? (
							<span aria-hidden="true" className={cn("size-2 flex-none rounded-full", tone === "page" ? "bg-[#c22f2f]" : "bg-[#e5534b]")} />
						) : null}
						{name}
					</a>
				</li>
			))}
		</ul>
	);
}
