import type { DanceStyle, Lang } from "@/data/types";
import { formatYen } from "@/lib/format";
import { cn } from "@/lib/utils";

const styleNames: Record<DanceStyle, Record<Lang, string>> = {
	salsa: { ja: "サルサ", en: "Salsa" },
	bachata: { ja: "バチャータ", en: "Bachata" },
	zouk: { ja: "ズーク", en: "Zouk" },
	kizomba: { ja: "キゾンバ", en: "Kizomba" },
	social: { ja: "ソーシャル", en: "Social dancing" },
	show: { ja: "ショー・ライブ", en: "Show & live" },
};

const styleColor: Record<DanceStyle, string> = {
	salsa: "bg-salsa",
	bachata: "bg-bachata",
	zouk: "bg-zouk",
	kizomba: "bg-kizomba",
	social: "bg-social",
	show: "bg-show",
};

export const styleName = (style: DanceStyle, lang: Lang) => styleNames[style][lang];

/** The coloured dot that marks a dance style. Decorative: pair it with the name. */
export function StyleDot({ style, className }: { style: DanceStyle; className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn("inline-block size-2 shrink-0 rounded-full", styleColor[style], className)}
		/>
	);
}

export function StyleTag({
	style,
	lang,
	className,
}: {
	style: DanceStyle;
	lang: Lang;
	className?: string;
}) {
	return (
		<span className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
			<StyleDot style={style} />
			{styleName(style, lang)}
		</span>
	);
}

/** A price in the display face. `from` adds "from" / "〜". */
export function Price({
	amount,
	lang,
	from = false,
	padFrom = false,
	className,
	edit,
}: {
	amount: number;
	lang: Lang;
	from?: boolean;
	/** In a right-aligned column, keep room for the Japanese "〜" on exact prices too, so the figures line up. */
	padFrom?: boolean;
	className?: string;
	/** The dashboard entry of this price ("collection:slug"), so edit mode can open it. */
	edit?: string;
}) {
	return (
		<span
			data-vl-edit={edit ? `${edit}:amount` : undefined}
			className={cn("font-display tabular-nums", padFrom && !from && lang === "ja" && "pe-[1em]", className)}
		>
			{from && lang === "en" ? "from " : ""}
			{formatYen(amount)}
			{from && lang === "ja" ? "〜" : ""}
		</span>
	);
}

/** Section heading: a display-face h2 with an optional lead paragraph. */
export function SectionHeading({
	title,
	lead,
	as: Tag = "h2",
	className,
}: {
	title: string;
	lead?: string;
	as?: "h1" | "h2" | "h3";
	className?: string;
}) {
	return (
		<div className={cn("max-w-2xl", className)}>
			<Tag className="font-display text-4xl leading-[1.05] text-balance sm:text-5xl">{title}</Tag>
			{lead ? <p className="text-muted-foreground mt-4 text-lg text-pretty">{lead}</p> : null}
		</div>
	);
}
