import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { type Place, Places } from "./Places";
import { fullBleed, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const places: Record<"en" | "ja", Place[]> = {
	en: [
		{
			id: "studio",
			when: "Tuesday to Saturday",
			name: "Vida Latina, Awaza",
			hours: "19:00 to 23:00",
			body: [
				"Our own room on the 7th floor of the Peony Building, two minutes from Awaza Station: a sprung floor, a red curtain, a grand piano and a bar.",
				"A lesson, then a party, every night we are open. Tuesdays are bar time with social dancing.",
			],
			mapUrl: "https://maps.google.com/?q=Vida+Latina+Osaka",
			isHome: true,
		},
		{
			id: "w-osaka",
			when: "1st Friday",
			name: "W Osaka, Living Room",
			hours: "19:00 lesson, party 20:00 to 23:00",
			body: ["A beginner salsa lesson, then a DJ party in the hotel's Living Room. The studio is closed that night."],
			mapUrl: "https://maps.google.com/?q=W+Osaka",
			isHome: false,
		},
		{
			id: "moxy",
			when: "3rd Friday",
			name: "Moxy Osaka Honmachi",
			hours: "19:00 lesson, party 20:00 to 23:00",
			body: ["Beginner salsa and bachata with Mio, then a party with DJ Mio."],
			isHome: false,
		},
	],
	ja: [
		{
			id: "studio",
			when: "火曜〜土曜",
			name: "Vida Latina 阿波座",
			hours: "19:00〜23:00",
			body: [
				"阿波座駅から徒歩2分、ピオーニビル7階の私たちのスタジオです。ダンス用の床、赤いカーテン、グランドピアノ、そしてバーがあります。",
				"営業日は毎晩レッスンのあとにパーティー。火曜日はバータイムで、気軽に踊れます。",
			],
			mapUrl: "https://maps.google.com/?q=Vida+Latina+Osaka",
			isHome: true,
		},
		{
			id: "w-osaka",
			when: "第1金曜",
			name: "W大阪 リビングルーム",
			hours: "19:00 レッスン、20:00〜23:00 パーティー",
			body: ["初心者向けサルサレッスンのあと、DJパーティー。この日はスタジオはお休みです。"],
			mapUrl: "https://maps.google.com/?q=W+Osaka",
			isHome: false,
		},
		{
			id: "moxy",
			when: "第3金曜",
			name: "モクシー大阪本町",
			hours: "19:00 レッスン、20:00〜23:00 パーティー",
			body: ["ミオによるサルサとバチャータの初心者レッスンのあと、DJ Mio のパーティー。"],
			isHome: false,
		},
	],
};

for (const lang of ["en", "ja"] as const) {
	test(`Places (${lang}) leads with the studio and names its map links`, async () => {
		const title = lang === "en" ? "Three places to dance" : "踊れる場所は3つ";
		const lead =
			lang === "en"
				? "Most nights we are at the studio in Awaza. Twice a month the party moves to a hotel."
				: "ふだんは阿波座のスタジオで。月に2回、ホテルでのパーティーも開いています。";
		const screen = await render(<Places lang={lang} title={title} lead={lead} places={places[lang]} />);
		const articles = screen.getByRole("article").elements();
		expect(articles).toHaveLength(3);
		expect(articles[0].textContent).toContain(places[lang][0].name);
		const map = lang === "en" ? "Map" : "地図";
		await expect.element(screen.getByRole("link", { name: `${map}: ${places[lang][0].name}` })).toBeVisible();
		await expect.element(screen.getByRole("link", { name: `${map}: ${places[lang][1].name}` })).toBeVisible();
		expect(screen.getByRole("link").elements()).toHaveLength(2);
		await shoot(`places-${lang}`, screen.container);
	});
}
