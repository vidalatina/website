import type { EditAttrs, Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export interface BookingBarProps {
	lang: Lang;
	label: string;
	/** In edit mode, the label's dashboard field (`editOf()`). */
	labelEdit?: EditAttrs;
	href: string;
	secondaryLabel?: string;
	secondaryHref?: string;
	note?: string;
}

const focusRing =
	"outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wine-deep";

/** The page's main action, kept in reach of the thumb on phones. Pair it with BookingBarSpacer. */
export function BookingBar({ lang, label, labelEdit, href, secondaryLabel, secondaryHref, note }: BookingBarProps) {
	const external = (url: string) => /^https?:/.test(url);
	const second = secondaryLabel && secondaryHref;
	// A link whose label was emptied in the dashboard is left out; with neither link, so is the bar.
	if (!label && !second) return null;
	return (
		<aside
			aria-label={strings[lang].bookingBar}
			className="bg-wine-deep/95 supports-backdrop-filter:bg-wine-deep/85 fixed inset-x-0 bottom-0 z-30 backdrop-blur-md [box-shadow:0_-1px_0_var(--color-border)] md:hidden"
		>
			<div className="mx-auto flex max-w-xl flex-col gap-2 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
				{note ? <p className="text-cream/80 text-center text-sm">{note}</p> : null}
				<div className="flex gap-2">
					{label ? (
						<a
							href={href}
							rel={external(href) ? "noopener" : undefined}
							className={cn(
								"bg-primary text-primary-foreground hover:bg-primary/85 transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] flex h-12 lift-0 min-w-0 flex-1 items-center justify-center rounded-full px-5 text-base font-semibold",
								focusRing,
							)}
						>
							<span {...labelEdit} className="truncate">{label}</span>
						</a>
					) : null}
					{second ? (
						<a
							href={secondaryHref}
							rel={external(secondaryHref) ? "noopener" : undefined}
							className={cn(
								"text-cream ring-cream/35 hover:bg-cream/10 transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] flex h-12 lift-0 shrink-0 items-center justify-center rounded-full px-5 text-base font-medium ring-1 ring-inset",
								focusRing,
							)}
						>
							{secondaryLabel}
						</a>
					) : null}
				</div>
			</div>
		</aside>
	);
}

/** Room at the end of the page so the bar never covers the last of the content. */
export function BookingBarSpacer({ withNote = false }: { withNote?: boolean }) {
	return (
		<div
			aria-hidden="true"
			className={cn(
				"md:hidden",
				withNote
					? "h-[calc(6.75rem+env(safe-area-inset-bottom))]"
					: "h-[calc(4.5rem+env(safe-area-inset-bottom))]",
			)}
		/>
	);
}
