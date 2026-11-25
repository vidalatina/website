import { beforeEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Faq, type FaqGroup } from "./Faq";
import { fullBleed, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const groups: Record<"en" | "ja", FaqGroup[]> = {
	en: [
		{
			id: "first",
			title: "Your first visit",
			items: [
				{ id: "booking", question: "Do I need to book?", answer: "Not for a regular class night. Just come.\n\nSpecial events are different: some need a booking and some sell out, so check the event page first." },
				{ id: "partner", question: "Do I need a partner?", answer: "No. Partners rotate during the lesson, and plenty of people come alone." },
				{ id: "language", question: "What language are classes taught in?", answer: "English and Japanese." },
			],
		},
		{
			id: "practical",
			title: "On the night",
			items: [
				{ id: "wear", question: "What should I wear?", answer: "At the studio there are no rules: a dress is lovely, jeans and a T-shirt are fine too.\n\nAt W Osaka it is smarter. Men wear long trousers and proper shoes; clean sneakers are fine, running shoes are not." },
				{ id: "pay", question: "How do I pay?", answer: "Cash at the door. Every price includes one drink." },
			],
		},
	],
	ja: [
		{
			id: "first",
			title: "はじめての方へ",
			items: [
				{ id: "booking", question: "予約は必要ですか？", answer: "通常のレッスンの日は予約不要です。そのままお越しください。\n\n特別イベントは予約が必要な場合や満席になる場合がありますので、事前にイベントページをご確認ください。" },
				{ id: "partner", question: "パートナーがいなくても大丈夫ですか？", answer: "大丈夫です。レッスン中はパートナーを交代しますし、おひとりで来られる方もたくさんいます。" },
				{ id: "language", question: "レッスンは何語ですか？", answer: "日本語と英語です。" },
			],
		},
		{
			id: "practical",
			title: "当日のこと",
			items: [
				{ id: "wear", question: "服装の決まりはありますか？", answer: "スタジオでは特にありません。ワンピースも素敵ですし、ジーンズとTシャツでも大丈夫です。\n\nW大阪では少しきちんとした服装でお願いします。男性は長ズボンと革靴などをお選びください。きれいなスニーカーは可、ランニングシューズはご遠慮ください。" },
				{ id: "pay", question: "支払い方法は？", answer: "受付で現金にてお支払いください。料金にはワンドリンクが含まれています。" },
			],
		},
	],
};

for (const lang of ["en", "ja"] as const) {
	test(`Faq (${lang}) renders groups and splits answers into paragraphs`, async () => {
		const screen = await render(<Faq lang={lang} groups={groups[lang]} />);
		await expect.element(screen.getByRole("heading", { level: 2, name: groups[lang][0].title })).toBeVisible();
		const trigger = screen.getByRole("button", { name: groups[lang][0].items[0].question });
		await trigger.click();
		await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
		const panelText = groups[lang][0].items[0].answer.split("\n\n");
		for (const p of panelText) await expect.element(screen.getByText(p)).toBeVisible();
		await shoot(`faq-${lang}`, screen.container);
	});
}

test("Faq opens an answer with the keyboard", async () => {
	const screen = await render(<Faq lang="en" title="Questions" groups={groups.en} />);
	await expect.element(screen.getByRole("heading", { level: 3, name: "Your first visit" })).toBeVisible();
	const trigger = screen.getByRole("button", { name: "Do I need a partner?" });
	await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
	(trigger.element() as HTMLElement).focus();
	await userEvent.keyboard("{Enter}");
	await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
	await expect.element(screen.getByText("No. Partners rotate during the lesson, and plenty of people come alone.")).toBeVisible();
	await userEvent.keyboard(" ");
	await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
});
