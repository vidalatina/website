import { MailIcon, PhoneIcon } from "lucide-react";
import type { ReactNode } from "react";
import { button, ghostButton, goldButton } from "@/components/vl/home/styles";
import { iconLink, InstagramIcon } from "@/components/vl/shell/SocialIcons";
import type { EditAttrs, L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { strings } from "./strings";
import type { ContactInfo } from "./types";

export type { ContactInfo } from "./types";

export interface ContactChannelsProps {
	lang: Lang;
	contact: ContactInfo;
	/** A single row of three round icon links, for the ends of pages. */
	compact?: boolean;
	/** "list": the mockup's contact rows with a note under each. "buttons": its row of three buttons. */
	variant?: "list" | "buttons";
	/** The note under each row of the list, from the Access page's form (`copy.access.channels`, through `shown()`). */
	notes?: ContactNotes;
	className?: string;
}

export interface ContactNotes {
	instagramNote: L10n;
	phoneNote: L10n;
	emailNote: L10n;
}

/** The three ways to reach the studio, Instagram first. */
export function ContactChannels({ lang, contact, compact = false, variant = "list", notes, className }: ContactChannelsProps) {
	const s = strings[lang].channels;
	const newTab = lang === "ja" ? `（${s.opensInstagram}）` : ` (${s.opensInstagram})`;

	if (compact) {
		const link = cn(iconLink, "focus-visible:ring-ring outline-none focus-visible:ring-[3px]");
		return (
			<ul className={cn("flex flex-wrap gap-3", className)}>
				<li>
					<a
						href={contact.dmUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`${s.instagram}${newTab}`}
						title={s.instagram}
						className={link}
					>
						<InstagramIcon />
					</a>
				</li>
				<li>
					<a href={contact.phoneHref} aria-label={`${s.phone} ${contact.phone}`} title={contact.phone} className={link}>
						<PhoneIcon aria-hidden="true" strokeWidth={1.75} />
					</a>
				</li>
				<li>
					<a
						href={`mailto:${contact.email}`}
						aria-label={`${s.email} ${contact.email}`}
						title={contact.email}
						className={link}
					>
						<MailIcon aria-hidden="true" strokeWidth={1.75} />
					</a>
				</li>
			</ul>
		);
	}

	if (variant === "buttons") {
		return (
			<ul className={cn("m-0 flex list-none flex-wrap gap-3 p-0", className)}>
				<li>
					<a href={contact.dmUrl} target="_blank" rel="noopener noreferrer" className={button}>
						Instagram DM @{contact.instagramHandle}
						<span className="sr-only">{newTab}</span>
					</a>
				</li>
				<li>
					<a href={contact.phoneHref} className={goldButton}>
						{s.phone} {contact.phone}
					</a>
				</li>
				<li className="max-w-full">
					<a href={`mailto:${contact.email}`} className={cn(ghostButton, "max-w-full [overflow-wrap:anywhere]")}>
						<span className="sr-only">{s.email} </span>
						{contact.email}
					</a>
				</li>
			</ul>
		);
	}

	return (
		<ul className={cn("m-0 list-none p-0", className)}>
			<Channel
				href={contact.dmUrl}
				external
				icon={<InstagramIcon />}
				title={s.instagram}
				value={`@${contact.instagramHandle}`}
				note={notes?.instagramNote}
				srSuffix={newTab}
				lang={lang}
			/>
			<Channel
				href={contact.phoneHref}
				icon={<PhoneIcon aria-hidden="true" strokeWidth={2} />}
				title={s.phone}
				value={contact.phone}
				valueEdit={contact.edit?.phone}
				note={notes?.phoneNote}
				lang={lang}
			/>
			<Channel
				href={`mailto:${contact.email}`}
				icon={<MailIcon aria-hidden="true" strokeWidth={2} />}
				title={s.email}
				value={contact.email}
				valueEdit={contact.edit?.email}
				note={notes?.emailNote}
				lang={lang}
			/>
		</ul>
	);
}

/** One row of the mockup's contact list: an icon, the link, and a short note under it. */
function Channel({
	href,
	icon,
	title,
	value,
	valueEdit,
	note,
	external,
	srSuffix,
	lang,
}: {
	href: string;
	icon: ReactNode;
	title: string;
	value: string;
	/** In edit mode, the value's dashboard field. */
	valueEdit?: EditAttrs;
	note?: L10n;
	external?: boolean;
	srSuffix?: string;
	lang: Lang;
}) {
	return (
		<li className="flex gap-2.5 border-t border-dashed py-[9px] text-[15px] first:border-t-0 [&>svg]:mt-0.5 [&>svg]:size-[23px] [&>svg]:flex-none [&>svg]:text-wine dark:[&>svg]:text-gold-soft">
			{icon}
			<span className="flex min-w-0 flex-col">
				<a
					href={href}
					{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
					className="text-highlight font-bold underline underline-offset-2 outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
				>
					<span>{title}</span>
					{srSuffix ? <span className="sr-only">{srSuffix}</span> : null}
					{" "}
					<span {...valueEdit} className="[overflow-wrap:anywhere] tabular-nums">{value}</span>
				</a>
				{note ? (
					<span {...note.edit} className="text-muted-foreground text-[14.5px] text-pretty">
						{t(note, lang)}
					</span>
				) : null}
			</span>
		</li>
	);
}
