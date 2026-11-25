import type { Lang } from "@/data/types";
import { strings } from "./strings";

export interface VenueSpec {
	/** A short figure, such as "80 m²" or "40". */
	value: string;
	label: string;
	note?: string;
}

export interface VenueSpecsProps {
	lang: Lang;
	specs: VenueSpec[];
	equipment: string[];
	uses: string[];
	title?: string;
	equipmentTitle?: string;
	usesTitle?: string;
	id?: string;
}

function Figure({ value }: { value: string }) {
	const match = /^([\d.,]+)\s*([^\d\s.,].*)$/.exec(value);
	if (!match) return value;
	return (
		<>
			{match[1]}
			<span className="text-[0.42em]"> {match[2]}</span>
		</>
	);
}

export function VenueSpecs({ lang, specs, equipment, uses, title, equipmentTitle, usesTitle, id }: VenueSpecsProps) {
	const s = strings[lang];
	return (
		<section id={id} lang={lang} className="bg-wine py-16 sm:py-24">
			<div className="shell">
				<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title ?? s.venueTitle}</h2>
				<dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-x-10">
					{specs.map((spec) => (
						<div key={spec.label} className="flex flex-col">
							<dt className="order-2 mt-3 text-base font-medium sm:text-lg">{spec.label}</dt>
							<dd className="font-display order-1 text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.85] whitespace-nowrap tabular-nums">
								<Figure value={spec.value} />
							</dd>
							{spec.note ? <dd className="text-foreground/75 order-3 mt-1 text-sm">{spec.note}</dd> : null}
						</div>
					))}
				</dl>

				<div className="bg-wine-deep mt-14 grid gap-10 rounded-[2rem] px-6 py-10 sm:mt-20 sm:px-12 sm:py-12 lg:grid-cols-2 lg:gap-16">
					<div>
						<h3 className="text-xl font-medium">{equipmentTitle ?? s.equipment}</h3>
						<ul role="list" className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
							{equipment.map((item) => (
								<li key={item} className="flex gap-3 text-base text-pretty">
									<span aria-hidden="true" className="bg-cream/50 mt-[0.6em] size-1.5 shrink-0 rounded-full" />
									{item}
								</li>
							))}
						</ul>
					</div>
					<div>
						<h3 className="text-xl font-medium">{usesTitle ?? s.uses}</h3>
						<ul role="list" className="mt-5 flex flex-wrap gap-2">
							{uses.map((use) => (
								<li key={use} className="border-cream/30 rounded-full border px-4 py-2 text-sm">
									{use}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</section>
	);
}
