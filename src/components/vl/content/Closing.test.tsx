import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { AccessMap } from "./AccessMap";
import { CallToAction } from "./CallToAction";
import { Press } from "./Press";
import { fullBleed, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const press = {
	en: [
		{ outlet: "Osaka Nichinichi Shimbun", date: "23 March 2024", note: "A feature on the studio in Awaza." },
		{ outlet: "Konohen Traveler", date: "31 March 2012", note: "TV programme." },
		{ outlet: "Dance View", date: "February 2012", note: "Magazine article, written when the studio was in Juso." },
	],
	ja: [
		{ outlet: "大阪日日新聞", date: "2024年3月23日", note: "阿波座のスタジオを紹介していただきました。" },
		{ outlet: "この辺トラベラー", date: "2012年3月31日", note: "テレビ番組" },
		{ outlet: "Dance View", date: "2012年2月", note: "十三にスタジオがあった頃の雑誌記事です。" },
	],
};

const access = {
	en: {
		address: "Peony Building 7F, 4-3-16 Itachibori, Nishi-ku, Osaka 550-0012",
		access: "2 minutes on foot from exit 2 of Awaza Station, Osaka Metro.",
		directions: [
			"Leave Awaza Station by exit 2.",
			"Walk west along the main road for about a minute.",
			"The Peony Building is on your right. Take the lift to the 7th floor.",
		],
	},
	ja: {
		address: "〒550-0012 大阪市西区立売堀4丁目3−16 ピオーニビル7F",
		access: "大阪メトロ阿波座駅2番出口から徒歩2分です。",
		directions: ["阿波座駅の2番出口を出ます。", "大通り沿いに西へ1分ほど歩きます。", "右手のピオーニビルに入り、エレベーターで7階へお上がりください。"],
	},
};

for (const lang of ["en", "ja"] as const) {
	test(`Press (${lang}) lists each outlet with its date`, async () => {
		// The page sets the heading above the card; the list takes its name from it.
		const title = lang === "en" ? "In the press" : "メディア掲載";
		const screen = await render(
			<div>
				<h2 id="press-title">{title}</h2>
				<Press lang={lang} items={press[lang]} labelledBy="press-title" />
			</div>,
		);
		await expect.element(screen.getByRole("list", { name: title })).toBeVisible();
		expect(screen.getByRole("listitem").elements()).toHaveLength(3);
		await expect.element(screen.getByText(press[lang][0].date)).toBeVisible();
		await shoot(`press-${lang}`, screen.container);
	});

	test(`AccessMap (${lang}) has a titled lazy map and a named Maps link`, async () => {
		const screen = await render(
			<AccessMap
				lang={lang}
				{...access[lang]}
				mapEmbedUrl="about:blank"
				mapUrl="https://maps.google.com/?q=Vida+Latina+Osaka"
			/>,
		);
		const frame = screen.container.querySelector("iframe")!;
		expect(frame.getAttribute("loading")).toBe("lazy");
		expect(frame.title).toBe(lang === "en" ? "Map of the area around Vida Latina" : "Vida Latina 周辺の地図");
		await expect
			.element(screen.getByRole("link", { name: lang === "en" ? "Open in Google Maps" : "Google マップで開く" }))
			.toHaveAttribute("href", "https://maps.google.com/?q=Vida+Latina+Osaka");
		expect(screen.getByRole("listitem").elements()).toHaveLength(3);
		await shoot(`access-${lang}`, screen.container);
	});

	test(`CallToAction (${lang}) renders its links by name`, async () => {
		const c =
			lang === "en"
				? {
						title: "Come dancing this week",
						body: "No booking needed on class nights. For events, private lessons or renting the studio, send us a message on Instagram.",
						primary: { label: "Message us on Instagram", href: "https://ig.me/m/vidalatinajapan" },
						secondary: { label: "See the schedule", href: "/en/schedule" },
					}
				: {
						title: "今週、踊りに来ませんか",
						body: "レッスンの日は予約不要です。イベントやプライベートレッスン、貸切のご相談はインスタグラムのメッセージでどうぞ。",
						primary: { label: "インスタグラムでメッセージ", href: "https://ig.me/m/vidalatinajapan" },
						secondary: { label: "スケジュールを見る", href: "/schedule" },
					};
		const screen = await render(<CallToAction lang={lang} {...c} />);
		const primary = screen.getByRole("link", { name: c.primary.label });
		await expect.element(primary).toHaveAttribute("href", c.primary.href);
		await expect.element(primary).toHaveAttribute("target", "_blank");
		const secondary = screen.getByRole("link", { name: c.secondary.label });
		await expect.element(secondary).not.toHaveAttribute("target");
		await shoot(`cta-${lang}`, screen.container);
	});
}
