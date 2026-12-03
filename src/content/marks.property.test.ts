/**
 * Properties of the edit-mode marks (marks.ts) and of the script that reads them (lib/edit-mode.js).
 *
 * Bugs these guard against: texts that read the same ("Closed", "Blog") were once mistaken for each other,
 * and a mark that `trim()` or the script's own tidying ate would leave a text without its entry.
 */
import fc from "fast-check";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { markOf, stripMarks } from "@/content/marks";
import { plain } from "@/lib/format";
import editScript from "@/lib/edit-mode.js?raw";

const EDGE = "⁣";
/** Any text an editor could type: a mark's edge is the one character the code may assume is not in it. */
const words = fc.string({ unit: "grapheme", maxLength: 40 }).filter((s) => !s.includes(EDGE));
const number = fc.nat({ max: 100_000 });

describe("markOf and stripMarks", () => {
	test("a text keeps its words once its mark is taken out", () => {
		fc.assert(fc.property(words, number, (text, n) => stripMarks(text + markOf(n)) === text));
	});

	test("several marked texts joined together lose only their marks", () => {
		fc.assert(
			fc.property(fc.array(fc.tuple(words, number), { maxLength: 6 }), (parts) => {
				const marked = parts.map(([text, n]) => text + markOf(n)).join("");
				return stripMarks(marked) === parts.map(([text]) => text).join("");
			}),
		);
	});

	test("two different entries never get the same mark, so texts that read the same stay apart", () => {
		fc.assert(fc.property(number, number, (a, b) => a === b || markOf(a) !== markOf(b)));
	});

	test("texts that read the same compare equal through plain(), whatever their marks", () => {
		fc.assert(fc.property(words, number, number, (text, a, b) => plain(text + markOf(a)) === plain(text + markOf(b))));
	});

	test("tidying a text, as the page and the script do, never eats a mark", () => {
		fc.assert(
			fc.property(number, (n) => {
				const mark = markOf(n);
				return mark.trim() === mark && mark.replace(/\s+/g, " ") === mark;
			}),
		);
	});

	test("a text without a mark comes back unchanged, emoji joiners and all", () => {
		fc.assert(fc.property(words, (text) => stripMarks(text) === text));
	});
});

/** The script reads the marks back. Run it once over many marked elements: it starts an observer and a listener. */
describe("edit-mode.js reads every mark back to its number", () => {
	const numbers = [...new Set([0, 1, 3, 4, 15, 16, 255, 256, 4095, ...fc.sample(fc.nat({ max: 20_000 }), { numRuns: 200, seed: 42 })])];
	const max = Math.max(...numbers);
	let root: HTMLElement;

	beforeAll(() => {
		const defs = Array.from({ length: max + 1 }, (_, n) => ({ collection: "page_home", id: `entry-${n}`, field: "f", text: `Text ${n}` }));
		root = document.createElement("div");
		root.innerHTML = `<main>${numbers.map((n) => `<p data-n="${n}">Text ${n}${markOf(n)}</p>`).join("")}</main>
			<script type="application/json" id="vl-marks">${JSON.stringify(defs)}</script>`;
		document.body.appendChild(root);
		new Function(editScript)();
	});
	afterAll(() => root.remove());

	test("each element names the entry its mark stands for, and shows its words without the mark", () => {
		for (const n of numbers) {
			const el = root.querySelector(`[data-n="${n}"]`);
			expect(JSON.parse(el?.getAttribute("data-emdash-ref") ?? "null")?.id, String(n)).toBe(`entry-${n}`);
			expect(el?.textContent).toBe(`Text ${n}`);
		}
	});
});
