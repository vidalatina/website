import * as Lightbox from "@ramka/react/lightbox";
import { FileTextIcon, NewspaperIcon } from "lucide-react";
import { card } from "@/components/vl/home/styles";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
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
	"text-highlight mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm text-[14.5px] font-bold underline underline-offset-2 outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring";

export interface PressProps {
	lang: Lang;
	items: PressItem[];
	/** Labels the list when the heading sits outside it. */
	labelledBy?: string;
	className?: string;
}

/** Press coverage as rows in one of the mockup's cards: the date, the outlet, a note and the article. */
export function Press({ lang, items, labelledBy, className }: PressProps) {
	const s = strings[lang];
	return (
		<div lang={lang} className={cn(card, "py-2", className)}>
			<ul role="list" aria-labelledby={labelledBy} className="m-0 list-none p-0">
				{items.map((item) => (
					<li
						key={`${item.outlet}-${item.date}`}
						className="grid gap-x-6 border-t border-dashed py-3.5 first:border-t-0 sm:grid-cols-[11rem_minmax(0,1fr)]"
					>
						<p className="text-muted-foreground m-0 text-[14.5px] font-bold tabular-nums">{item.date}</p>
						<div>
							<p className="font-display m-0 text-lg leading-[1.45] text-balance">{item.outlet}</p>
							{item.note ? <p className="text-muted-foreground m-0 text-[14.5px] text-pretty">{item.note}</p> : null}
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
					</li>
				))}
			</ul>
		</div>
	);
}
