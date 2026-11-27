/** The mockup's shared pieces (its .card, .btn, .tag and .date-badge), as class lists for React and Astro. */
const focus = "outline-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const card = "bg-card text-card-foreground border-border rounded-[14px] border p-[22px] shadow-(--shadow-card)";

export const button = `bg-wine text-on-wine border-wine hover:bg-wine-soft inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] px-[26px] py-3 text-center text-[15.5px] leading-[1.4] font-black no-underline ${focus}`;

export const goldButton = `bg-gold text-on-gold border-gold hover:bg-gold-soft hover:border-gold-soft inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] px-[26px] py-3 text-center text-[15.5px] leading-[1.4] font-black no-underline ${focus}`;

export const ghostButton = `text-wine border-wine hover:bg-wine hover:text-on-wine dark:text-gold-soft dark:border-gold-soft dark:hover:bg-gold-soft dark:hover:text-on-gold inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] bg-transparent px-[26px] py-3 text-center text-[15.5px] leading-[1.4] font-black no-underline ${focus}`;

export const tag = "bg-muted border-border text-foreground me-1.5 mb-2 inline-block rounded-full border px-[13px] py-1 text-[13.5px] font-bold";

export const dateBadge = "bg-wine text-on-wine mb-2.5 inline-block rounded-lg px-3 py-1 text-[15px] font-black tracking-[0.04em]";

/** "Tap to enlarge", over a photo that opens full size. */
export const enlargeChip =
	"pointer-events-none absolute z-[2] rounded-full bg-[rgba(43,5,12,0.82)] px-3 py-[5px] text-xs leading-normal font-bold tracking-[0.05em] text-[#fdf3e3] shadow-[0_4px_12px_rgba(0,0,0,0.3)]";

export const accentText = "text-highlight font-black";
