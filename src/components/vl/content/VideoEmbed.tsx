import { PlayIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface VideoEmbedProps {
	youtubeId: string;
	title: string;
	/** Language of the play button's name. Defaults to Japanese. */
	lang?: Lang;
	className?: string;
}

/** Shows a poster until the person presses play; YouTube is contacted only then. */
export function VideoEmbed({ youtubeId, title, lang = "ja", className }: VideoEmbedProps) {
	const [playing, setPlaying] = useState(false);
	const frame = useRef<HTMLIFrameElement>(null);
	const id = encodeURIComponent(youtubeId);

	useEffect(() => {
		if (playing) frame.current?.focus();
	}, [playing]);

	return (
		<div className={cn("bg-card relative aspect-video overflow-hidden rounded-[1.5rem]", className)}>
			{playing ? (
				<iframe
					ref={frame}
					src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
					title={title}
					allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
					allowFullScreen
					className="absolute inset-0 size-full border-0"
				/>
			) : (
				<button
					type="button"
					onClick={() => setPlaying(true)}
					aria-label={strings[lang].play(title)}
					className="group focus-visible:ring-ring absolute inset-0 grid size-full cursor-pointer place-items-center focus-visible:ring-[3px] focus-visible:outline-none focus-visible:ring-inset"
				>
					<img
						src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
						alt=""
						loading="lazy"
						width={480}
						height={360}
						className="absolute inset-0 size-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
					/>
					<span className="bg-cream text-background relative grid size-16 place-items-center rounded-full shadow-lg transition-transform group-hover:scale-105 motion-reduce:transition-none sm:size-20">
						<PlayIcon aria-hidden="true" className="ms-1 size-7 fill-current sm:size-8" />
					</span>
				</button>
			)}
		</div>
	);
}
