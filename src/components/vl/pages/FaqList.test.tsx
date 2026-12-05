import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { type FaqListGroup, FaqList } from "./FaqList";

const ref = (field: string) => ({ "data-emdash-ref": JSON.stringify({ collection: "page_lessons", id: "x", field }) });

const groups: FaqListGroup[] = [
	{
		id: "classes",
		title: "Classes",
		items: [
			{
				id: "classes-packs",
				question: "Are there lesson packs?",
				answer: "For private lessons, yes:",
				lines: [
					[{ text: "5 lessons", edit: ref("label") }, { text: ": " }, { text: "10% off", edit: ref("saving") }],
					[{ text: "10 lessons" }, { text: ": " }, { text: "15% off" }],
				],
			},
		],
	},
];

test("an answer shows its rows under it, each text in its own element with its field", async () => {
	const screen = await render(<FaqList lang="en" groups={groups} />);
	await screen.getByText("Are there lesson packs?").click();

	await expect.element(screen.getByText("For private lessons, yes:")).toBeVisible();
	const rows = [...screen.container.querySelectorAll("details ul li")];
	expect(rows.map((row) => row.textContent)).toEqual(["5 lessons: 10% off", "10 lessons: 15% off"]);
	// Only the texts are editable, each whole in its own element, never the punctuation between them.
	expect([...rows[0]!.querySelectorAll("[data-emdash-ref]")].map((el) => el.textContent)).toEqual(["5 lessons", "10% off"]);
	await expect.element(screen.getByText("10% off")).toHaveAttribute("data-emdash-ref", ref("saving")["data-emdash-ref"]);
	expect(rows[1]!.querySelector("[data-emdash-ref]")).toBeNull();
});
