import { describe, expect, test } from "vitest";
import { createTurns } from "./turns";

/** Work that stops half way, as a render does at a read of the database, until it is let go. */
function work(log: string[], name: string) {
	let finish = () => {};
	const done = new Promise<void>((resolve) => (finish = resolve));
	return {
		finish,
		run: async () => {
			log.push(`${name} starts`);
			await done;
			log.push(`${name} ends`);
		},
	};
}
const tick = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

describe("turns", () => {
	test("visitors' pages are rendered together", async () => {
		const turns = createTurns({ pause: 1 });
		const log: string[] = [];
		const a = work(log, "a");
		const b = work(log, "b");
		const both = Promise.all([turns.together(a.run), turns.together(b.run)]);
		await tick();
		expect(log).toEqual(["a starts", "b starts"]);
		a.finish();
		b.finish();
		await both;
	});

	test("an editor's page waits for the visitors' pages under way, and later visitors wait for it", async () => {
		const turns = createTurns({ pause: 1 });
		const log: string[] = [];
		const visitor = work(log, "visitor");
		const editor = work(log, "editor");
		const late = work(log, "late visitor");
		const all = [turns.together(visitor.run)];
		await tick();
		all.push(turns.alone(editor.run));
		await tick();
		all.push(turns.together(late.run));
		await tick();
		expect(log).toEqual(["visitor starts"]);
		visitor.finish();
		await tick();
		expect(log).toEqual(["visitor starts", "visitor ends", "editor starts"]);
		editor.finish();
		late.finish();
		await Promise.all(all);
		expect(log).toEqual(["visitor starts", "visitor ends", "editor starts", "editor ends", "late visitor starts", "late visitor ends"]);
	});

	test("two editors' pages are rendered one after the other", async () => {
		const turns = createTurns({ pause: 1 });
		const log: string[] = [];
		const first = work(log, "first");
		const second = work(log, "second");
		const all = [turns.alone(first.run), turns.alone(second.run)];
		await tick();
		expect(log).toEqual(["first starts"]);
		first.finish();
		second.finish();
		await Promise.all(all);
		expect(log).toEqual(["first starts", "first ends", "second starts", "second ends"]);
	});

	test("a turn that is never given back runs out, so a cancelled request cannot hold the site", async () => {
		const turns = createTurns({ pause: 1, lease: 40 });
		const log: string[] = [];
		void turns.alone(work(log, "cancelled").run);
		await tick(5);
		const visitor = work(log, "visitor");
		visitor.finish();
		await turns.together(visitor.run);
		expect(log).toEqual(["cancelled starts", "visitor starts", "visitor ends"]);
	});

	test("work that throws gives its turn back", async () => {
		const turns = createTurns({ pause: 1 });
		await expect(turns.alone(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
		await expect(turns.together(async () => "next")).resolves.toBe("next");
	});
});
