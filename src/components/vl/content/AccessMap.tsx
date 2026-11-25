import { ExternalLinkIcon } from "lucide-react";
import type { Lang } from "@/data/types";
import { strings } from "./strings";

export interface AccessMapProps {
	lang: Lang;
	address: string;
	/** One line, such as "2 minutes on foot from exit 2 of Awaza Station". */
	access: string;
	mapEmbedUrl: string;
	mapUrl: string;
	/** Walking directions, one step per item. */
	directions: string[];
	title?: string;
	id?: string;
}

export function AccessMap({ lang, address, access, mapEmbedUrl, mapUrl, directions, title, id }: AccessMapProps) {
	const s = strings[lang];
	return (
		<section id={id} lang={lang} className="bg-wine-deep py-16 sm:py-24">
			<div className="shell grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
				<div>
					<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title ?? s.accessTitle}</h2>
					<h3 className="sr-only">{s.address}</h3>
					<address className="font-display mt-8 text-2xl leading-snug not-italic text-pretty sm:text-3xl">
						{address}
					</address>
					<p className="text-foreground/85 mt-3 text-lg text-pretty">{access}</p>

					{directions.length ? (
						<>
							<h3 className="mt-10 text-lg font-medium">{s.directions}</h3>
							<ol className="mt-4 grid gap-3">
								{directions.map((step, i) => (
									<li key={step} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2 text-base text-pretty">
										<span aria-hidden="true" className="font-display text-cream/60 text-xl leading-6 tabular-nums">
											{i + 1}
										</span>
										{step}
									</li>
								))}
							</ol>
						</>
					) : null}

					<a
						href={mapUrl}
						target="_blank"
						rel="noreferrer"
						className="bg-cream text-background hover:bg-cream/90 focus-visible:ring-ring/50 mt-10 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
					>
						{s.openInMaps}
						<ExternalLinkIcon aria-hidden="true" className="size-4" />
					</a>
				</div>
				<div className="bg-card min-h-[20rem] overflow-hidden rounded-[1.75rem] lg:min-h-[32rem]">
					<iframe
						src={mapEmbedUrl}
						title={s.mapTitle}
						loading="lazy"
						referrerPolicy="no-referrer-when-downgrade"
						className="size-full min-h-[20rem] border-0 lg:min-h-[32rem]"
					/>
				</div>
			</div>
		</section>
	);
}
