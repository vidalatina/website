import { MailIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";
import type { ContactInfo } from "./types";

export type { ContactInfo } from "./types";

export interface ContactChannelsProps {
	lang: Lang;
	contact: ContactInfo;
	/** A single row of three buttons, for footers and the ends of pages. */
	compact?: boolean;
	className?: string;
}

/** The three ways to reach the studio, Instagram first. */
export function ContactChannels({ lang, contact, compact = false, className }: ContactChannelsProps) {
	const s = strings[lang].channels;
	const newTab = lang === "ja" ? `（${s.opensInstagram}）` : ` (${s.opensInstagram})`;

	if (compact) {
		const btn = "h-11 gap-2 px-5 text-[0.95rem]";
		return (
			<ul className={cn("flex flex-wrap gap-2", className)}>
				<li>
					<a
						href={contact.dmUrl}
						target="_blank"
						rel="noopener noreferrer"
						className={cn(buttonVariants({ size: "lg" }), btn)}
					>
						<MessageCircleIcon aria-hidden="true" />
						{s.instagram}
						<span className="sr-only">{newTab}</span>
					</a>
				</li>
				<li>
					<a href={contact.phoneHref} className={cn(buttonVariants({ variant: "outline", size: "lg" }), btn)}>
						<PhoneIcon aria-hidden="true" />
						<span className="tabular-nums">{contact.phone}</span>
					</a>
				</li>
				<li>
					<a
						href={`mailto:${contact.email}`}
						className={cn(buttonVariants({ variant: "outline", size: "lg" }), btn)}
					>
						<MailIcon aria-hidden="true" />
						{s.email}
					</a>
				</li>
			</ul>
		);
	}

	return (
		<ul className={cn("grid gap-3 md:grid-cols-2", className)}>
			<li className="md:row-span-2">
				<Channel
					href={contact.dmUrl}
					external
					icon={<MessageCircleIcon aria-hidden="true" className="size-6" />}
					title={s.instagram}
					value={`@${contact.instagramHandle}`}
					note={s.instagramNote}
					srSuffix={newTab}
					action={s.openChat}
					primary
				/>
			</li>
			<li>
				<Channel
					href={contact.phoneHref}
					icon={<PhoneIcon aria-hidden="true" className="size-5" />}
					title={s.phone}
					value={contact.phone}
					note={s.phoneNote}
				/>
			</li>
			<li>
				<Channel
					href={`mailto:${contact.email}`}
					icon={<MailIcon aria-hidden="true" className="size-5" />}
					title={s.email}
					value={contact.email}
					note={s.emailNote}
				/>
			</li>
		</ul>
	);
}

function Channel({
	href,
	icon,
	title,
	value,
	note,
	external,
	srSuffix,
	action,
	primary,
}: {
	href: string;
	icon: ReactNode;
	title: string;
	value: string;
	note: string;
	external?: boolean;
	srSuffix?: string;
	action?: string;
	primary?: boolean;
}) {
	return (
		<a
			href={href}
			{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
			className={cn(
				"group flex h-full flex-col gap-4 rounded-2xl p-6 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:p-7",
				primary
					? "bg-wine hover:bg-[color-mix(in_oklch,var(--wine),var(--cream)_8%)] justify-between md:p-9"
					: "bg-wine-deep hover:bg-[color-mix(in_oklch,var(--wine-deep),var(--cream)_6%)]",
			)}
		>
			<span
				className={cn(
					"flex items-center gap-3",
					primary ? "text-primary" : "text-muted-foreground",
				)}
			>
				{icon}
				<span className={cn("text-foreground font-medium", primary ? "text-lg" : "text-base")}>
					{title}
					{srSuffix ? <span className="sr-only">{srSuffix}</span> : null}
				</span>
			</span>
			<span className="flex flex-col gap-1.5">
				<span
					className={cn(
						"font-display leading-none break-all tabular-nums",
						primary ? "text-4xl sm:text-5xl lg:text-6xl" : "text-2xl sm:text-3xl",
					)}
				>
					{value}
				</span>
				<span className={cn("text-sm text-pretty", primary ? "text-foreground/80" : "text-muted-foreground")}>
					{note}
				</span>
				{action ? (
					<span
						aria-hidden="true"
						className="bg-primary text-primary-foreground mt-5 inline-flex h-11 w-fit items-center rounded-full px-5 text-[0.95rem] font-medium transition-colors group-hover:bg-primary/85"
					>
						{action}
					</span>
				) : null}
			</span>
		</a>
	);
}
