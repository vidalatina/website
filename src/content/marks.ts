/**
 * How a text on the page says which dashboard entry it comes from, for an editor in edit mode.
 *
 * A text reaches the page as a plain string, handed from the content through views and components, so it
 * cannot carry an attribute with it. Instead, in edit mode only, each text ends with a mark: a number
 * written in characters that take no room and draw nothing. The script in `Site.astro` reads the number,
 * looks it up in the list the page was given (`getMarkDefs()` in sync.ts), sets EmDash's own
 * `data-emdash-ref` on the element, and takes the mark out of the text again.
 *
 * Before this, a text was found by its words, which mistook texts that read the same ("Closed", "Blog")
 * for each other and needed a hand-kept list of which page draws which form.
 *
 * None of these characters is white space to `trim()`, so a mark survives tidying.
 */
const EDGE = "⁣";
const DIGITS = ["​", "‌", "‍", "⁠"];

/** The mark for entry number `n` of the page's list. */
export function markOf(n: number): string {
	let digits = "";
	let rest = Math.max(0, Math.floor(n));
	do {
		digits = DIGITS[rest % 4] + digits;
		rest = Math.floor(rest / 4);
	} while (rest > 0);
	return EDGE + digits + EDGE;
}

const pattern = /⁣[​‌‍⁠]+⁣/g;

/** The text without its marks. */
export const stripMarks = (text: string) => (text.includes(EDGE) ? text.replace(pattern, "") : text);
