import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { FirstNightSteps } from "./FirstNightSteps";
import { fullBleed, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const content = {
	en: {
		title: "Your first night",
		lead: "No partner and no booking needed on a class night. Here is how the evening goes.",
		steps: [
			{ title: "Come up to the 7th floor", body: "Take the lift in the Peony Building, two minutes from exit 2 of Awaza Station. Arrive ten minutes before the lesson." },
			{ title: "Pay at the door", body: "Cash at the door. Every price includes one drink from the bar." },
			{ title: "Take the lesson", body: "Lenny and Mio teach in English and Japanese. Partners rotate, so coming alone is normal." },
			{ title: "Stay for the party", body: "The floor turns into a social dance party. Ask anyone to dance, or sit at the bar and talk." },
		],
	},
	ja: {
		title: "はじめての夜",
		lead: "レッスンの日は予約もパートナーも不要です。当日の流れをご紹介します。",
		steps: [
			{ title: "7階までお越しください", body: "阿波座駅2番出口から徒歩2分、ピオーニビルのエレベーターで7階へ。レッスンの10分前を目安にどうぞ。" },
			{ title: "受付でお支払い", body: "お支払いは受付で現金にてお願いします。料金にはワンドリンクが含まれています。" },
			{ title: "レッスンを受ける", body: "レニーとミオが日本語と英語で教えます。パートナーは交代していくので、おひとりでも安心です。" },
			{ title: "そのままパーティーへ", body: "レッスンのあとはソーシャルダンスの時間です。誰でも誘って踊れますし、バーでおしゃべりするだけでも大歓迎です。" },
		],
	},
};

for (const lang of ["en", "ja"] as const) {
	test(`FirstNightSteps (${lang}) renders an ordered list of steps`, async () => {
		const c = content[lang];
		const screen = await render(<FirstNightSteps lang={lang} {...c} />);
		await expect.element(screen.getByRole("heading", { level: 2, name: c.title })).toBeVisible();
		const items = screen.getByRole("list").getByRole("listitem");
		expect(items.elements()).toHaveLength(4);
		expect(screen.getByRole("list").element().tagName).toBe("OL");
		await expect.element(screen.getByRole("heading", { level: 3, name: c.steps[0].title })).toBeVisible();
		await shoot(`first-night-${lang}`, screen.container);
	});
}
