import { sizedPhoto } from "@/lib/photo-sizes";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import type { ReactNode } from "react";
import type { Lang, Photo } from "@/data/types";
import { cn } from "@/lib/utils";

export interface HeroProps {
	lang: Lang;
	headline: string;
	lead: string;
	/** A portrait photo, set as a tall panel beside the headline. */
	photo: Photo;
	/** CSS object-position for the photo, to keep faces in frame when it is cropped. */
	photoPosition?: string;
	/** The Tonight card. Runs full width under the headline and the photo. */
	children?: ReactNode;
}

/**
 * The opening of the home page: the headline on the left, a portrait photo in a
 * rounded frame on the right (on phones, a shorter one above the headline), and the
 * Tonight card across the full width underneath.
 */
export function Hero({ lang, headline, lead, photo, photoPosition = "50% 30%", children }: HeroProps) {
	return (
		<section className="shell pt-6 pb-10 sm:pt-10 sm:pb-16">
			<div className="grid gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-10 lg:gap-16">
				<div className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-1000 motion-safe:ease-out order-2 md:order-1 md:pb-6 lg:pb-12">
					<h1
						className={cn(
							"font-display text-balance",
							lang === "ja"
								? "max-w-[11em] text-[clamp(2.5rem,6.4vw,5.75rem)] leading-[1.12]"
								: "text-[clamp(2.75rem,6.6vw,5.75rem)] leading-[1.04]",
						)}
					>
						{headline}
					</h1>
					<p className="text-foreground/90 mt-6 max-w-[34rem] text-lg text-pretty sm:mt-8 sm:text-xl">{lead}</p>
				</div>
				<div className="order-1 md:order-2">
					<AspectRatio
						ratio={5 / 4}
						className="overflow-hidden rounded-[1.75rem] sm:aspect-[4/3] md:aspect-[3/4] md:max-h-[min(80svh,46rem)]"
					>
						<img
							src={photo.src}
							{...sizedPhoto(photo.src, "(min-width: 768px) 50vw, 100vw")}
							width={photo.width}
							height={photo.height}
							alt={photo.alt[lang]}
							fetchPriority="high"
							style={{ objectPosition: photoPosition }}
							className="size-full object-cover"
						/>
					</AspectRatio>
				</div>
			</div>
			{children ? <div className="mt-10 sm:mt-14">{children}</div> : null}
		</section>
	);
}
