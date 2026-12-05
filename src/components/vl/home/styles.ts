/** The mockup's shared pieces (its .card, .btn, .tag and .date-badge), as class lists for React and Astro. */
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

/** Keyboard focus on the page: a solid outline in the ring colour (berry on cream, gold on burgundy). */
export const focus = "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A card holds editors' words: `min-w-0` and `overflow-wrap: anywhere` keep a long URL, email or Japanese phrase from widening it past the screen. */
export const card = "bg-card text-card-foreground border-border min-w-0 rounded-lg border p-[22px] shadow-(--shadow-card) [overflow-wrap:anywhere]";

/** The three buttons, for a link that should look like one. A real button uses `<Button>`. */
export const button = cn(buttonVariants({ variant: "wine" }));
export const goldButton = cn(buttonVariants());
export const ghostButton = cn(buttonVariants({ variant: "line" }));

export const tag = "bg-muted border-border text-foreground me-1.5 mb-2 inline-block rounded-full border px-[13px] lift-1 text-[13.5px] font-bold";

export const dateBadge = "bg-wine text-on-wine mb-2.5 inline-block rounded-lg px-3 lift-1 text-[15px] font-black tracking-[0.04em]";

/** "Tap to enlarge", over a photo that opens full size. */
export const enlargeChip =
	"pointer-events-none absolute z-[2] rounded-full bg-[rgba(43,5,12,0.82)] px-3 lift-[5px] text-xs leading-normal font-bold tracking-[0.05em] text-[#fdf3e3] shadow-[0_4px_12px_rgba(0,0,0,0.3)]";
