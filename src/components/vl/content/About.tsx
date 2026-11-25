import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface AboutTeaserProps {
	lang: Lang;
	title: string;
	body: string[];
	photo: Photo;
	href: string;
	linkLabel: string;
	/** A short line naming press coverage, shown small under the link. */
	press?: string;
	id?: string;
}

export function AboutTeaser({ lang, title, body, photo, href, linkLabel, press, id }: AboutTeaserProps) {
	return (
		<section id={id} lang={lang} className="shell py-16 sm:py-28">
			<div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
				<img
					src={photo.src}
					width={photo.width}
					height={photo.height}
					alt={photo.alt[lang]}
					loading="lazy"
					className="aspect-[4/5] w-full max-w-[30rem] rounded-[1.75rem] object-cover sm:w-4/5 lg:w-full"
				/>
				<div>
					<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title}</h2>
					<div className="text-foreground/85 mt-6 grid max-w-[36rem] gap-4 text-lg text-pretty">
						{body.map((p) => (
							<p key={p}>{p}</p>
						))}
					</div>
					<a
						href={href}
						className="border-cream/40 hover:border-cream hover:bg-cream hover:text-background focus-visible:ring-ring/50 mt-8 inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
					>
						{linkLabel}
					</a>
					{press ? <p className="text-muted-foreground mt-6 max-w-[36rem] text-sm text-pretty">{press}</p> : null}
				</div>
			</div>
		</section>
	);
}

export interface TimelineEntry {
	year: string;
	text: string;
}

export interface StoryProps {
	lang: Lang;
	paragraphs: string[];
	timeline: TimelineEntry[];
	/** Two or three photos set beside the text. */
	photos: Photo[];
	/** An older photo set beside the timeline, with a caption such as "The Brisbane studio, around 2009". */
	archive?: { photo: Photo; caption: string };
	title?: string;
	id?: string;
}

export function Story({ lang, paragraphs, timeline, photos, archive, title, id }: StoryProps) {
	const s = strings[lang];
	const [first, second] = photos;
	return (
		<section id={id} lang={lang} className="py-16 sm:py-24">
			<div className="shell grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
				<div>
					<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title ?? s.storyTitle}</h2>
					<div className="mt-8 grid max-w-[38rem] gap-5 text-lg text-pretty">
						{paragraphs.map((p, i) => (
							<p
								key={p}
								className={cn(i === 0 ? "font-display text-2xl leading-snug sm:text-3xl" : "text-foreground/85")}
							>
								{p}
							</p>
						))}
					</div>
				</div>
				{first ? (
					<div className="relative grid grid-cols-6 content-start gap-4 lg:pt-24">
						<img
							src={first.src}
							width={first.width}
							height={first.height}
							alt={first.alt[lang]}
							loading="lazy"
							className="col-span-5 aspect-[4/5] w-full rounded-[1.75rem] object-cover"
						/>
						{second ? (
							<img
								src={second.src}
								width={second.width}
								height={second.height}
								alt={second.alt[lang]}
								loading="lazy"
								className="ring-background col-span-4 col-start-3 -mt-24 aspect-[4/3] w-full rounded-[1.5rem] object-cover ring-8 sm:-mt-32"
							/>
						) : null}
					</div>
				) : null}
			</div>

			<div className="shell mt-16 sm:mt-24">
				<div
					className={cn(
						"bg-wine-deep rounded-[2rem] px-6 py-10 sm:px-12 sm:py-14",
						archive && "grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14",
					)}
				>
					{archive ? (
						<figure className="lg:sticky lg:top-28 lg:self-start">
							<img
								src={archive.photo.src}
								width={archive.photo.width}
								height={archive.photo.height}
								alt={archive.photo.alt[lang]}
								loading="lazy"
								className="aspect-[3/2] w-full rounded-[1.5rem] object-cover"
							/>
							<figcaption className="text-foreground/75 mt-3 text-sm text-pretty">{archive.caption}</figcaption>
						</figure>
					) : null}
					<h3 className="sr-only">{s.timelineTitle}</h3>
					<ol
						role="list"
						className={cn("grid gap-8 sm:grid-cols-2", archive ? "lg:gap-x-10 lg:gap-y-12" : "lg:grid-cols-4 lg:gap-10")}
					>
						{timeline.map((entry) => (
							<li key={entry.year} className="border-cream/25 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 sm:block sm:border-t sm:pt-5">
								<span className="font-display text-5xl leading-none tabular-nums sm:text-7xl">{entry.year}</span>
								<p className="text-foreground/85 text-base text-pretty sm:mt-4">{entry.text}</p>
							</li>
						))}
					</ol>
				</div>
			</div>
		</section>
	);
}
