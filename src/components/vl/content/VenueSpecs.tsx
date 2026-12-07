import { card, tag } from "@/components/vl/home/styles";
import type { EditAttrs, Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface VenueSpec {
	/** A short figure, such as "80 m²" or "40". */
	value: string;
	label: string;
	note?: string;
	/** In edit mode, the dashboard fields of the three. */
	edits?: Partial<Record<"value" | "label" | "note", EditAttrs>>;
}

export interface VenueSpecsProps {
	lang: Lang;
	/** In pairs: the first two (the rooms) share a card, then the next two (the seats). */
	specs: VenueSpec[];
	className?: string;
}

const pairs = <T,>(items: T[]) => Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));

/** The room's sizes and capacity as the mockup's two cards, each figure set large above its label. */
export function VenueSpecs({ lang, specs, className }: VenueSpecsProps) {
	return (
		<div lang={lang} className={cn("grid gap-[18px] min-[720px]:grid-cols-2", className)}>
			{pairs(specs).map((group) => (
				// Each figure takes half of the card, so the two cards read as four even columns, not as two
				// clumps at the left with the rest of each card empty.
				<dl key={group[0]?.label} className={cn(card, "m-0 grid grid-cols-2 gap-x-6 gap-y-4")}>
					{group.map((spec) => (
						<div key={spec.label} className="flex min-w-0 flex-col">
							<dt {...spec.edits?.label} className="order-2 text-[15px] font-bold">
								{spec.label}
							</dt>
							<dd {...spec.edits?.value} className="text-wine dark:text-gold-soft order-1 m-0 text-[26px] leading-[1.4] font-black whitespace-nowrap tabular-nums">
								{spec.value}
							</dd>
							{spec.note ? (
								<dd {...spec.edits?.note} className="text-muted-foreground order-3 m-0 text-sm">
									{spec.note}
								</dd>
							) : null}
						</div>
					))}
				</dl>
			))}
		</div>
	);
}

export interface VenueFacilitiesProps {
	lang: Lang;
	equipment: string[];
	uses: string[];
	equipmentTitle?: string;
	usesTitle?: string;
	/** Under the equipment list, such as who may use the sound desk. */
	equipmentNote?: string;
	/** In edit mode, the dashboard fields of the texts, those of the lists in their order. */
	edits?: {
		equipment?: EditAttrs[];
		uses?: EditAttrs[];
		equipmentTitle?: EditAttrs;
		usesTitle?: EditAttrs;
		equipmentNote?: EditAttrs;
	};
	className?: string;
}

const check =
	"relative border-t border-dashed py-2 ps-[30px] first:border-t-0 before:absolute before:start-0.5 before:top-[15px] before:h-2 before:w-3.5 before:-rotate-45 before:border-b-[3px] before:border-s-[3px] before:border-gold";

/** What is in the room as a checklist, and what people rent it for as tags, side by side. */
export function VenueFacilities({ lang, equipment, uses, equipmentTitle, usesTitle, equipmentNote, edits, className }: VenueFacilitiesProps) {
	const s = strings[lang];
	return (
		<div lang={lang} className={cn("grid gap-[18px] min-[720px]:grid-cols-2", className)}>
			<div className={card}>
				<h3 {...(equipmentTitle ? edits?.equipmentTitle : {})} className="font-display m-0 mb-1.5 text-xl leading-[1.45]">
					{equipmentTitle ?? s.equipment}
				</h3>
				<ul role="list" className="m-0 mt-2 list-none p-0">
					{equipment.map((item, i) => (
						<li key={item} {...edits?.equipment?.[i]} className={check}>
							{item}
						</li>
					))}
				</ul>
				{equipmentNote ? (
					<p {...edits?.equipmentNote} className="text-muted-foreground mt-3 mb-0 text-[14.5px]">
						{equipmentNote}
					</p>
				) : null}
			</div>
			<div className={card}>
				<h3 {...(usesTitle ? edits?.usesTitle : {})} className="font-display m-0 mb-1.5 text-xl leading-[1.45]">
					{usesTitle ?? s.uses}
				</h3>
				<ul role="list" className="m-0 mt-2.5 list-none p-0">
					{uses.map((use, i) => (
						<li key={use} {...edits?.uses?.[i]} className={tag}>
							{use}
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
