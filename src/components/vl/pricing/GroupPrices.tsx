import { useId } from "react";
import { Price } from "@/components/vl/common";
import { Poster } from "@/components/vl/events/PosterCard";
import { card } from "@/components/vl/home/styles";
import type { EditAttrs, L10n, Lang, Photo, PriceTier } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { s } from "./strings";

export interface GroupPriceSlot {
	/** "19:00–20:00" */
	time: string;
	label: L10n;
}

export interface GroupPriceGroup {
	id: string;
	/** Which nights, such as "Wednesday and Friday". */
	title: L10n;
	/** The shape of the night, such as "19:00 zouk, 20:00 salsa or bachata, then the party". */
	times?: L10n;
	/** The night hour by hour. Shown as a list instead of `times` when given. */
	slots?: GroupPriceSlot[];
	/** The name of the night, under the day: "W Osaka Salsa & Latin Dance Night". */
	name?: L10n;
	/** Where it is, when not at the studio. */
	venue?: L10n;
	/** Which classes run on which weeks, one line per night: "Zouk + Salsa On1 (1st, 3rd and 5th weeks)". */
	lines?: WeekLine[];
	/** Nights that alternate by week at different hours, in place of `lines` and `slots`: each its lines, then its hours. */
	timetables?: { lines: WeekLine[]; slots: GroupPriceSlot[]; edit?: string }[];
	/** A line about the night the weekly schedule does not give. A line break in it shows as one. */
	note?: L10n;
	/** The night's flyer, under its name and note, above its hours. */
	poster?: Photo;
	tiers: PriceTier[];
	/** The weekly night the hours come from, as "collection:slug": in edit mode a click on them opens it. */
	edit?: string;
}

export interface GroupPricesProps {
	lang: Lang;
	rows: GroupPriceGroup[];
	/** Shown above the cards: "Every price includes one drink." */
	note: L10n;
	/** In edit mode, the note's dashboard field. */
	noteEdit?: EditAttrs;
	/** Visible caption naming the prices. */
	caption?: L10n;
	className?: string;
}

/** A night's classes and weeks, and the dashboard entry of that night ("collection:slug"), set when it has one. */
export type WeekLine = L10n & { entry?: string };

/** Made from the weekly schedule: in edit mode a click on a line opens the night it names, at its weeks. */
function WeekLines({ lines, lang }: { lines: WeekLine[]; lang: Lang }) {
	return (
		<div className="mt-2">
			{lines.map((line) => (
				<p key={line.en} data-vl-edit={line.entry ? `${line.entry}:weeks` : undefined} className="m-0 text-[15px] leading-[1.6] font-bold">
					{t(line, lang)}
				</p>
			))}
		</div>
	);
}

/** The night hour by hour; in edit mode a click opens the night's entry, at its times. */
function Hours({ slots, lang, edit }: { slots: GroupPriceSlot[]; lang: Lang; edit?: string }) {
	return (
		<ul data-vl-edit={edit ? `${edit}:slots` : undefined} className="m-0 mt-2.5 list-none p-0">
			{slots.map((slot) => (
				<li key={slot.time} className="border-border flex gap-3 border-t border-dashed py-[7px]">
					<b className="text-highlight font-black whitespace-nowrap tabular-nums">{slot.time}</b>
					<span>{t(slot.label, lang)}</span>
				</li>
			))}
		</ul>
	);
}

/**
 * Class-night prices as the mockup's schedule cards: one card per night with its day, its hours and its
 * prices, two to a row from 720px.
 */
export function GroupPrices({ lang, rows, note, noteEdit, caption, className }: GroupPricesProps) {
	const str = s(lang);
	const noteId = useId();
	// The line above the cards already says the note most tiers repeat (one drink),
	// so only notes that add something, like a hotel's service charge, stay on their card.
	const counts = new Map<string, number>();
	for (const group of rows)
		for (const tier of group.tiers)
			if (tier.note) counts.set(t(tier.note, lang), (counts.get(t(tier.note, lang)) ?? 0) + 1);
	const [commonNote, uses] = [...counts].sort((x, y) => y[1] - x[1])[0] ?? [];
	const repeated = uses !== undefined && uses > 1 ? commonNote : undefined;
	return (
		<div className={className}>
			<p {...noteEdit} id={noteId} className="text-highlight m-0 mb-[18px] text-[17.5px] leading-normal font-black">
				{t(note, lang)}
			</p>
			<div className="grid gap-[18px] min-[720px]:grid-cols-2">
				{rows.map((group) => {
					const notes = group.tiers.map((tier) => (tier.note ? t(tier.note, lang) : "")).filter((n) => n && n !== repeated);
					// A note every tier of the card shares is said once under its prices.
					const shared = notes.length === group.tiers.length && notes.every((n) => n === notes[0]) ? notes[0] : undefined;
					return (
						<article key={group.id} aria-labelledby={`${noteId}-${group.id}`} className={cn(card, "flex flex-col")}>
							<h3
								id={`${noteId}-${group.id}`}
								className="font-display text-wine dark:text-gold-soft m-0 text-[21px] leading-[1.45]"
								{...group.title.edit}
							>
								{t(group.title, lang)}
							</h3>
							{group.name ? (
								<p {...group.name.edit} className="font-display m-0 mt-1 text-xl leading-[1.45]">
									{t(group.name, lang)}
								</p>
							) : null}
							{group.venue ? (
								<p {...group.venue.edit} className="text-muted-foreground m-0 mt-0.5 text-[14.5px] font-bold">
									{t(group.venue, lang)}
								</p>
							) : null}
							{group.lines?.length ? <WeekLines lines={group.lines} lang={lang} /> : null}
							{/* A line break the editor types into the note shows as one. */}
							{group.note ? (
								<p {...group.note.edit} className="m-0 mt-2 text-[15px] leading-[1.6] font-bold whitespace-pre-line">
									{t(group.note, lang)}
								</p>
							) : null}
							{/* The night's flyer sits under its words, above its hours and prices. It opens full size like the
							    events' flyers: the page must start this component in the browser (`client:visible`). */}
							{group.poster ? <Poster photo={group.poster} lang={lang} className="mt-3.5 mb-2.5" /> : null}
							{/* Nights at different hours: each one's weeks, then its hours. Each opens its own night, never another. */}
							{group.timetables?.map((table) => (
								<div key={table.lines[0]?.en ?? table.slots[0]?.time}>
									{table.lines.length ? <WeekLines lines={table.lines} lang={lang} /> : null}
									<Hours slots={table.slots} lang={lang} edit={table.edit} />
								</div>
							))}
							{group.slots?.length ? (
								<Hours slots={group.slots} lang={lang} edit={group.edit} />
							) : group.times ? (
								<p data-vl-edit={group.edit ? `${group.edit}:slots` : undefined} className="text-muted-foreground m-0 mt-1 text-[15px] font-black">
									{t(group.times, lang)}
								</p>
							) : null}
							<table className="mt-3.5 w-full border-collapse text-left" aria-describedby={noteId}>
								{caption ? (
									<caption className="sr-only">
										{t(caption, lang)}: {t(group.title, lang)}
									</caption>
								) : null}
								<thead className="sr-only">
									<tr>
										<th scope="col">{str.item}</th>
										<th scope="col">{str.price}</th>
									</tr>
								</thead>
								<tbody>
									{group.tiers.map((tier) => (
										<tr key={tier.id} className="border-border border-t border-dashed align-baseline">
											<th scope="row" className="py-[7px] pe-4 font-normal">
												<span {...tier.label.edit}>{t(tier.label, lang)}</span>
												{tier.note && !shared && t(tier.note, lang) !== repeated ? (
													<span {...tier.note.edit} className="text-muted-foreground block text-[13.5px] font-bold">
														{t(tier.note, lang)}
													</span>
												) : null}
											</th>
											<td className="py-[7px] text-end whitespace-nowrap">
												<Price
													amount={tier.amount}
													lang={lang}
													edit={tier.edit}
													className="text-highlight font-sans text-[16.5px] font-black"
												/>
											</td>
										</tr>
									))}
								</tbody>
							</table>
							{/* Said once for every tier; a click edits the first tier's note, as the others say the same. */}
							{shared ? (
								<p {...group.tiers[0]?.note?.edit} className="text-muted-foreground m-0 mt-2 text-[13.5px] font-bold">
									{shared}
								</p>
							) : null}
						</article>
					);
				})}
			</div>
		</div>
	);
}
