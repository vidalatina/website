import * as Lightbox from "@ramka/react/lightbox";
import { FileTextIcon, NewspaperIcon } from "lucide-react";
import type { Lang, Photo } from "@/data/types";
import { PhotoViewer } from "./PhotoViewer";
import { strings } from "./strings";

export interface PressItem {
	outlet: string;
	/** Already formatted for the language, such as "23 March 2024" or "2024年3月23日". */
	date: string;
	note?: string;
	/** Scans of the printed piece; "Read the article" opens them in the photo viewer. */
	scans?: Photo[];
	/** A PDF or page to open in a new tab. */
	href?: string;
}

const action =
	"text-wine decoration-wine/40 hover:decoration-wine focus-visible:outline-wine mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm text-base font-medium underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2";

export interface PressProps {
	lang: Lang;
	items: PressItem[];
	title?: string;
	id?: string;
}

export function Press({ lang, items, title, id }: PressProps) {
	const s = strings[lang];
	return (
		<section id={id} lang={lang} className="shell py-10 sm:py-16">
			<div className="bg-cream text-background grid gap-8 rounded-[2rem] px-6 py-10 sm:px-12 sm:py-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
				<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-5xl">{title ?? s.pressTitle}</h2>
				<ul role="list" className="divide-background/15 divide-y">
					{items.map((item) => (
						<li
							key={`${item.outlet}-${item.date}`}
							className="grid gap-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
						>
							<div>
								<p className="font-display text-2xl leading-tight text-balance sm:text-3xl">{item.outlet}</p>
								{item.note ? <p className="text-background/75 mt-1 text-sm text-pretty">{item.note}</p> : null}
								{item.scans?.length ? (
									<Lightbox.Root viewTransition={false} loop>
										<Lightbox.Trigger index={0} aria-label={`${s.readArticle}: ${item.outlet}`} className={action}>
											<NewspaperIcon aria-hidden="true" className="size-4" />
											{s.readArticle}
										</Lightbox.Trigger>
										<PhotoViewer lang={lang} photos={item.scans} label={item.outlet} />
									</Lightbox.Root>
								) : item.href ? (
									<a
										href={item.href}
										target="_blank"
										rel="noreferrer"
										aria-label={`${s.readArticlePdf}: ${item.outlet}`}
										className={action}
									>
										<FileTextIcon aria-hidden="true" className="size-4" />
										{s.readArticlePdf}
									</a>
								) : null}
							</div>
							<p className="text-background/75 order-first text-sm tabular-nums sm:order-none">{item.date}</p>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
