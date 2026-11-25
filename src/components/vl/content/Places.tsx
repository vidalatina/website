import { MapPinIcon } from "lucide-react";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../common";
import { strings } from "./strings";

export interface Place {
	id: string;
	/** When the night happens there, such as "Tuesday to Saturday" or "1st Friday". */
	when: string;
	name: string;
	hours: string;
	body: string[];
	mapUrl?: string;
	isHome: boolean;
}

export interface PlacesProps {
	lang: Lang;
	title: string;
	lead: string;
	places: Place[];
	id?: string;
}

function MapLink({ url, name, lang, className }: { url: string; name: string; lang: Lang; className?: string }) {
	const s = strings[lang];
	return (
		<a
			href={url}
			target="_blank"
			rel="noreferrer"
			aria-label={`${s.mapFor}: ${name}`}
			className={cn(
				"inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:outline-none",
				className,
			)}
		>
			<MapPinIcon aria-hidden="true" className="size-4" />
			{s.mapFor}
		</a>
	);
}

export function Places({ lang, title, lead, places, id }: PlacesProps) {
	const s = strings[lang];
	const home = places.filter((p) => p.isHome);
	const away = places.filter((p) => !p.isHome);

	return (
		<section id={id} lang={lang} className="shell py-16 sm:py-24">
			<SectionHeading title={title} lead={lead} />
			<div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
				{home.map((place) => (
					<article
						key={place.id}
						aria-labelledby={`place-${place.id}`}
						className="bg-cream text-background flex flex-col rounded-[2rem] p-7 sm:p-12"
					>
						<p className="text-wine text-sm font-semibold">{s.ourStudio}</p>
						<h3 id={`place-${place.id}`} className="font-display mt-3 text-5xl leading-none text-balance sm:text-7xl">
							{place.name}
						</h3>
						<dl className="mt-8 grid gap-x-10 gap-y-4 sm:grid-cols-2">
							<div>
								<dt className="sr-only">{s.when}</dt>
								<dd className="font-display text-3xl leading-tight sm:text-4xl">{place.when}</dd>
							</div>
							<div>
								<dt className="sr-only">{s.hours}</dt>
								<dd className="font-display text-3xl leading-tight tabular-nums sm:text-4xl">{place.hours}</dd>
							</div>
						</dl>
						<div className="mt-8 grid max-w-[38rem] gap-3 text-base text-pretty sm:text-lg">
							{place.body.map((p) => (
								<p key={p}>{p}</p>
							))}
						</div>
						{place.mapUrl ? (
							<MapLink
								url={place.mapUrl}
								name={place.name}
								lang={lang}
								className="text-wine focus-visible:ring-wine/50 mt-auto self-start pt-6"
							/>
						) : null}
					</article>
				))}
				<div className="grid gap-5 lg:gap-6">
					{away.map((place) => (
						<article
							key={place.id}
							aria-labelledby={`place-${place.id}`}
							className="bg-card flex flex-col rounded-[2rem] p-7 sm:p-9"
						>
							<p className="font-display text-3xl leading-tight">{place.when}</p>
							<h3 id={`place-${place.id}`} className="mt-2 text-xl font-medium text-balance">
								{place.name}
							</h3>
							<p className="text-muted-foreground mt-1 text-sm tabular-nums">{place.hours}</p>
							<div className="text-foreground/85 mt-4 grid gap-2 text-base text-pretty">
								{place.body.map((p) => (
									<p key={p}>{p}</p>
								))}
							</div>
							{place.mapUrl ? (
								<MapLink
									url={place.mapUrl}
									name={place.name}
									lang={lang}
									className="text-foreground focus-visible:ring-ring/50 mt-auto self-start pt-4"
								/>
							) : null}
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
