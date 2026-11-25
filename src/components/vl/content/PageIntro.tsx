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
								? "max-w-[12em] text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.15] [word-break:auto-phrase]"
								: "max-w-[14ch] text-[clamp(3.25rem,9vw,8rem)] leading-[1]",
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
