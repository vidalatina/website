import { AspectRatio } from "@/components/ui/aspect-ratio";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface TeamMember {
	name: string;
	role: string;
	body: string;
	photo?: Photo;
}

export interface TeamProps {
	lang: Lang;
	people: TeamMember[];
	title?: string;
	id?: string;
}

export function Team({ lang, people, title, id }: TeamProps) {
	const s = strings[lang];
	return (
		<section id={id} lang={lang} className="bg-card py-16 sm:py-24">
			<div className="shell">
				<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title ?? s.teamTitle}</h2>
				<ul
					role="list"
					className={cn(
						"mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2",
						people.length % 4 === 0 ? "lg:grid-cols-4 lg:gap-x-6" : "lg:grid-cols-3",
					)}
				>
					{people.map((person) => (
						<li key={person.name}>
							{person.photo ? (
								<AspectRatio ratio={5 / 4} className="overflow-hidden rounded-[1.5rem] sm:aspect-[4/5]">
									<img
										src={person.photo.src}
										width={person.photo.width}
										height={person.photo.height}
										alt={person.photo.alt[lang]}
										loading="lazy"
										className="size-full object-cover"
									/>
								</AspectRatio>
							) : (
								<AspectRatio
									ratio={5 / 4}
									aria-hidden="true"
									className="bg-wine font-display text-cream/80 grid place-items-center rounded-[1.5rem] text-[7rem] leading-none sm:aspect-[4/5]"
								>
									{Array.from(person.name)[0]}
								</AspectRatio>
							)}
							<h3 className="font-display mt-6 text-3xl leading-tight sm:text-4xl">{person.name}</h3>
							<p className="text-muted-foreground mt-1 text-sm font-medium">{person.role}</p>
							<p className="text-foreground/85 mt-4 text-base text-pretty">{person.body}</p>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
