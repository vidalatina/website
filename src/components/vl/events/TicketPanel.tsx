import { useId } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Price } from "@/components/vl/common";
import type { Lang, VLEvent } from "@/data/types";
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
}

export interface TicketPanelProps {
	event: VLEvent;
	lang: Lang;
	contact: TicketContact;
	className?: string;
}

const goldAction = cn(buttonVariants({ size: "lg" }), "h-11 w-full text-base");

/**
 * Prices and how to get in. A tier with a payment link sells online; with no
 * link anywhere, the panel asks people to reserve by message and pay at the door.
 */
export function TicketPanel({ event, lang, contact, className }: TicketPanelProps) {
	const id = useId();
	const str = s(lang);
	const sellsOnline = event.prices.some((tier) => tier.payUrl);

	return (
		<section
			aria-labelledby={`${id}-title`}
			className={cn("bg-wine text-cream flex flex-col gap-6 rounded-lg p-6 sm:p-7", className)}
		>
			<div className="flex flex-col gap-2">
				<h2 id={`${id}-title`} className="font-display text-3xl leading-none">
					{str.tickets}
				</h2>
				<p className="text-cream/85 text-sm text-pretty">{str.booking[event.booking]}</p>
				{event.capacity ? (
					<p className="text-sm font-medium">{str.seats(event.capacity)}</p>
				) : null}
			</div>

			{event.prices.length ? (
				<ul className="flex flex-col gap-5">
					{event.prices.map((tier) => (
						<li key={tier.id} className="flex flex-col gap-3">
							<div className="flex items-baseline justify-between gap-4">
								<div className="flex min-w-0 flex-col gap-0.5">
									<span className={cn("font-medium", tier.soldOut && "text-cream/70")}>
										{t(tier.label, lang)}
									</span>
									{tier.note ? (
										<span className="text-cream/75 text-sm text-pretty">{t(tier.note, lang)}</span>
									) : null}
								</div>
								<Price
									amount={tier.amount}
									lang={lang}
									className={cn(
										"shrink-0 text-3xl leading-none",
										tier.soldOut && "text-cream/60 line-through decoration-1",
									)}
								/>
							</div>
							{tier.soldOut ? (
								<Button
									variant="outline"
									size="lg"
									disabled
									className="border-cream/30 text-cream/80 h-11 w-full bg-transparent text-base disabled:opacity-100"
								>
									{str.soldOut}
									<span className="sr-only"> ({t(tier.label, lang)})</span>
								</Button>
							) : tier.payUrl ? (
								<a href={tier.payUrl} className={goldAction}>
									{str.buy}
									<span className="sr-only"> ({t(tier.label, lang)})</span>
								</a>
							) : null}
						</li>
					))}
				</ul>
			) : null}

			{sellsOnline ? (
				<p className="text-cream/80 text-sm text-pretty">
					{str.questions}
					{lang === "ja" ? "" : " "}
					<a href={contact.dmUrl} className="text-cream underline underline-offset-4">
						Instagram
					</a>
					{lang === "ja" ? "、" : ", "}
					<a href={`mailto:${contact.email}`} className="text-cream underline underline-offset-4">
						{str.email}
					</a>
					{lang === "ja" ? "、" : ", "}
					<a href={contact.phoneHref} className="text-cream underline underline-offset-4">
						{contact.phone}
					</a>
				</p>
			) : (
				<div className="flex flex-col gap-4">
					<a href={contact.dmUrl} className={goldAction}>
						{str.reserveDm}
					</a>
					<p className="text-sm text-pretty">{str.payAtDoor}</p>
					<div className="bg-wine-deep/70 flex flex-col rounded-md p-4 text-sm">
						<p className="text-cream/85">{str.orContact}</p>
						<a
							href={`mailto:${contact.email}`}
							className="text-cream inline-flex min-h-11 w-fit items-center break-all underline underline-offset-4"
						>
							{contact.email}
						</a>
						<a
							href={contact.phoneHref}
							className="font-display text-cream inline-flex min-h-11 w-fit items-center text-2xl tabular-nums underline-offset-4 hover:underline"
						>
							{contact.phone}
						</a>
					</div>
				</div>
			)}
		</section>
	);
}
