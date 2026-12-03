/**
 * Properties of the turns pages are rendered in (turns.ts), over random arrivals of visitors' and editors'
 * pages that take random times and sometimes fail.
 *
 * The bug this guards against: a visitor's page rendered while an editor's drafts were written into the
 * shared content picked up the drafts, and Cloudflare kept that page for a day.
 */
import fc from "fast-check";
import { expect, test } from "vitest";
import { createTurns } from "./turns";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const request = fc.record({
	editor: fc.boolean(),
	arrives: fc.nat({ max: 12 }),
	takes: fc.nat({ max: 8 }),
	fails: fc.boolean(),
});

test("an editor's page is never rendered beside another page, and every page is rendered in the end", async () => {
	await fc.assert(
		fc.asyncProperty(fc.array(request, { minLength: 1, maxLength: 8 }), async (requests) => {
			const turns = createTurns({ pause: 1 });
			let visitors = 0;
			let editors = 0;
			const overlaps: string[] = [];
			let done = 0;

			const render = async (editor: boolean, takes: number, fails: boolean) => {
				if (editor ? visitors || editors : editors) overlaps.push(editor ? "editor beside a page" : "visitor beside an editor");
				if (editor) editors++;
				else visitors++;
				try {
					await wait(takes);
					if (fails) throw new Error("render failed");
				} finally {
					if (editor) editors--;
					else visitors--;
				}
			};

			await Promise.all(
				requests.map(async ({ editor, arrives, takes, fails }) => {
					await wait(arrives);
					const work = () => render(editor, takes, fails);
					await (editor ? turns.alone(work) : turns.together(work)).catch(() => {});
					done++;
				}),
			);
			expect(overlaps).toEqual([]);
			expect(done).toBe(requests.length);
		}),
		{ numRuns: 30 },
	);
}, 60_000);
