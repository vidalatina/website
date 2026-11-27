import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Hero } from "./Hero";
import { PageIntro } from "./PageIntro";
import { fullBleed, photos, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const copy = {
	en: {
		headline: "Dance with us tonight in Awaza",
		lead: "A Latin dance studio, bar and small stage on the 7th floor, two minutes from Awaza Station. Come alone, come as a beginner: the lesson starts at 19:00 and the party runs until late.",
	},
	ja: {
		headline: "今夜、阿波座で踊ろう",
		lead: "阿波座駅から徒歩2分、ビルの7階にあるラテンダンスのスタジオ兼バーです。おひとりでも、はじめてでも大丈夫。19時のレッスンのあとは、そのままパーティーをお楽しみください。",
	},
};

function TonightStub({ lang }: { lang: "ja" | "en" }) {
	return (
		<div className="bg-card rounded-[1.5rem] p-6 shadow-2xl">
			<p className="text-highlight text-sm font-medium">{lang === "ja" ? "今夜" : "Tonight"}</p>
			<p className="font-display mt-2 text-6xl leading-none">11.25</p>
			<p className="mt-3">Zouk 19:00, bachata 20:00, party until 23:00</p>
			<p className="text-muted-foreground mt-1 text-sm">¥3,500 two classes</p>
			<div className="bg-primary text-primary-foreground mt-5 rounded-full px-4 py-3 text-center text-sm font-medium">
				See tonight
			</div>
		</div>
	);
}

for (const lang of ["en", "ja"] as const) {
	test(`Hero (${lang}) shows the headline, the lead, the photo and the Tonight card`, async () => {
		const screen = await render(
			<div lang={lang}>
				<Hero lang={lang} headline={copy[lang].headline} lead={copy[lang].lead} photo={photos.curtain}>
					<TonightStub lang={lang} />
				</Hero>
				<div className="shell py-16 text-muted-foreground">Next section</div>
			</div>,
		);
		await expect.element(screen.getByRole("heading", { level: 1, name: copy[lang].headline })).toBeVisible();
		await expect.element(screen.getByRole("img", { name: photos.curtain.alt[lang] })).toBeVisible();
		await expect.element(screen.getByText(copy[lang].lead)).toBeVisible();
		await shoot(`hero-${lang}`, screen.container);
	});
}

test("Hero headline and Tonight card do not overlap on desktop", async () => {
	const screen = await render(
		<Hero lang="en" headline={copy.en.headline} lead={copy.en.lead} photo={photos.curtain}>
			<TonightStub lang="en" />
		</Hero>,
	);
	const h1 = screen.getByRole("heading", { level: 1 }).element().getBoundingClientRect();
	const card = screen.getByText("See tonight").element().closest(".bg-card")!.getBoundingClientRect();
	const apart = h1.right <= card.left || h1.bottom <= card.top;
	expect(apart).toBe(true);
});

for (const lang of ["en", "ja"] as const) {
	test(`PageIntro (${lang}) with and without a photo`, async () => {
		const title = lang === "en" ? "Rent the studio" : "スペースを借りる";
		const lead =
			lang === "en"
				? "An 80 m² floor with a stage, a grand piano, a bar and a dressing room, for recitals, concerts, shoots and parties."
				: "ステージ、グランドピアノ、バー、控室を備えた80㎡のフロアです。発表会やコンサート、撮影、パーティーにどうぞ。";
		const screen = await render(
			<div lang={lang}>
				<PageIntro lang={lang} title={title} lead={lead} photo={photos.room} />
				<PageIntro lang={lang} title={lang === "en" ? "Questions" : "よくある質問"} lead={lead} />
			</div>,
		);
		await expect.element(screen.getByRole("heading", { level: 1, name: title })).toBeVisible();
		await shoot(`page-intro-${lang}`, screen.container);
	});
}
