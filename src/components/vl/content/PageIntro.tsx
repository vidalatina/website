import { sizedPhoto } from "@/lib/photo-sizes";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";

export interface PageIntroProps {
	lang: Lang;
	title: string;
	lead: string;
	photo?: Photo;
}

export function PageIntro({ lang, title, lead, photo }: PageIntroProps) {
	return (
		<header className="shell pt-14 pb-16 sm:pt-20 sm:pb-24">
			<div
				className={cn(
					"grid gap-10",
					photo && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16",
				)}
			>
				<div>
					<h1
						className={cn(
							"font-display text-balance",
							// Japanese glyphs are a full em wide: a width in ch (the width of "0") would hold only half as many.
							lang === "ja"
								? "max-w-[14em] text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.2] [word-break:auto-phrase]"
								: "max-w-[18ch] text-[clamp(2.5rem,5vw,4rem)] leading-[1.08]",
						)}
					>
						{title}
					</h1>
					<p className="text-muted-foreground mt-6 max-w-[38rem] text-lg text-pretty sm:text-xl">
						{lead}
					</p>
				</div>
				{photo ? (
					<AspectRatio ratio={4 / 3} className="overflow-hidden rounded-[1.75rem] lg:aspect-[4/5]">
						<img
							src={photo.src}
							{...sizedPhoto(photo.src, "(min-width: 1024px) 50vw, 100vw", photo.width)}
							width={photo.width}
							height={photo.height}
							alt={photo.alt[lang]}
							className="size-full object-cover"
						/>
					</AspectRatio>
				) : null}
			</div>
		</header>
	);
}
