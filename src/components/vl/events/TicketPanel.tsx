import { useId } from "react";
import { Price } from "@/components/vl/common";
import { card, goldButton } from "@/components/vl/home/styles";
import { inlineLink as link } from "./PosterCard";
import type { Booking, ContactEdit, L10n, Lang, VLEvent } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface TicketContact {
	/** Instagram DM thread, such as https://ig.me/m/vidalatinajapan. */
	dmUrl: string;
	email: string;
	/** tel: link, such as "tel:+819085743272". */
	phoneHref: string;
	/** The number as people read it, such as "090-8574-3272". */
	phone: string;
	/** In edit mode, the dashboard fields of the phone number and the email address (`contactEdit()`). */
	edit?: ContactEdit;
}

/** The panel's texts, from the Events page's form (`copy.events.event`, through `shown()`). */
export interface TicketTexts {
	tickets: L10n;
	booking: Record<Booking, L10n>;
	payAtDoor: L10n;
	orContact: L10n;
	questions: L10n;
}

export interface TicketPanelProps {
	event: VLEvent;
	lang: Lang;
	texts: TicketTexts;
	contact: TicketContact;
	className?: string;
}

const action = cn(goldButton, "w-full");

/**
 * Prices and how to get in, as one of the mockup's cards. A tier with a payment link sells online; with no
 * link anywhere, the panel asks people to reserve by message and pay at the door.
 */
export function TicketPanel({ event, lang, texts, contact, className }: TicketPanelProps) {
	const id = useId();
	const str = s(lang);
	const sellsOnline = event.prices.some((tier) => tier.payUrl);

	return (
		<section aria-labelledby={`${id}-title`} className={cn(card, "flex flex-col gap-4", className)}>
			<div>
				<h2 id={`${id}-title`} className="font-display text-wine dark:text-gold-soft m-0 mb-1 text-[21px] leading-[1.45]">
					<span {...texts.tickets.edit}>{t(texts.tickets, lang)}</span>
				</h2>
				<p {...texts.booking[event.booking].edit} className="m-0">
					{t(texts.booking[event.booking], lang)}
				</p>
				{event.capacity ? <p className="m-0 mt-1 font-bold">{str.seats(event.capacity)}</p> : null}
			</div>

			{event.prices.length ? (
				<ul data-vl-edit={`events:${event.slug}:prices`} className="m-0 list-none p-0">
					{event.prices.map((tier) => (
						<li key={tier.id} className="border-border flex flex-col gap-2 border-t border-dashed py-2.5 first:border-t-0">
							<div className="flex items-baseline justify-between gap-4">
								<div className="flex min-w-0 flex-col">
									<span className={cn("font-bold", tier.soldOut && "text-muted-foreground")}>{t(tier.label, lang)}</span>
									{tier.note ? <span className="text-muted-foreground text-[13.5px] font-bold">{t(tier.note, lang)}</span> : null}
								</div>
								<Price
									amount={tier.amount}
									lang={lang}
									className={cn(
										"text-highlight shrink-0 font-sans text-[17px] font-black",
										tier.soldOut && "text-muted-foreground line-through decoration-1",
									)}
								/>
							</div>
							{tier.soldOut ? (
								<button
									type="button"
									disabled
									className="border-border text-muted-foreground min-h-12 w-full rounded-full border-[1.5px] bg-transparent px-[26px] py-3 font-black"
								>
									{str.soldOut}
									<span className="sr-only"> ({t(tier.label, lang)})</span>
								</button>
							) : tier.payUrl ? (
								<a href={tier.payUrl} className={action}>
									{str.buy}
									<span className="sr-only"> ({t(tier.label, lang)})</span>
								</a>
							) : null}
						</li>
					))}
				</ul>
			) : null}

			{sellsOnline ? (
				<p className="text-muted-foreground m-0 text-[14.5px]">
					<span {...texts.questions.edit}>{t(texts.questions, lang)}</span>
					{lang === "ja" ? "" : " "}
					<a href={contact.dmUrl} className={link}>
						Instagram
					</a>
					{lang === "ja" ? "、" : ", "}
					<a href={`mailto:${contact.email}`} className={link}>
						{str.email}
					</a>
					{lang === "ja" ? "、" : ", "}
					<a {...contact.edit?.phone} href={contact.phoneHref} className={link}>
						{contact.phone}
					</a>
				</p>
			) : (
				<div className="flex flex-col gap-3">
					<a href={contact.dmUrl} className={action}>
						{str.reserveDm}
					</a>
					<p {...texts.payAtDoor.edit} className="m-0 text-[14.5px] font-bold">
						{t(texts.payAtDoor, lang)}
					</p>
					<div className="bg-muted border-border flex flex-col rounded-[10px] border px-4 py-3 text-[14.5px]">
						<p {...texts.orContact.edit} className="text-muted-foreground m-0">
							{t(texts.orContact, lang)}
						</p>
						<a {...contact.edit?.email} href={`mailto:${contact.email}`} className={cn(link, "inline-flex min-h-11 w-fit items-center [overflow-wrap:anywhere]")}>
							{contact.email}
						</a>
						<a {...contact.edit?.phone} href={contact.phoneHref} className={cn(link, "inline-flex min-h-11 w-fit items-center text-[17px] tabular-nums")}>
							{contact.phone}
						</a>
					</div>
				</div>
			)}
		</section>
	);
}
