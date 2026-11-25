import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { AboutTeaser, Story } from "./About";
import { Team } from "./Team";
import { fullBleed, photos, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const teaser = {
	en: {
		title: "Lenny and Mio",
		body: [
			"Lenny is from Santiago, Chile; Mio is from Hiroshima. They met in Brisbane in 2002, started dancing as a pair, and have taught for more than twenty years.",
			"In 2011 they brought the studio to Osaka. Since 2015 it has been this room in Awaza: a dance floor, a bar and a small stage.",
		],
		linkLabel: "Read our story",
		press: "Featured in the Osaka Nichinichi Shimbun and on the TV programme Konohen Traveler.",
	},
	ja: {
		title: "レニーとミオ",
		body: [
			"チリ・サンティアゴ出身のレニーと、広島出身のミオ。2002年にブリスベンで出会い、ペアで踊り始めました。指導歴は20年以上になります。",
			"2011年に大阪へ。2015年からは阿波座のこのスペースで、ダンスフロアとバーと小さなステージを営んでいます。",
		],
		linkLabel: "私たちのあゆみを読む",
		press: "大阪日日新聞、テレビ番組「この辺トラベラー」などで紹介されました。",
	},
};

const story = {
	en: {
		paragraphs: [
			"Vida Latina started with two people dancing together in Brisbane.",
			"Lenny and Mio opened their first studio there in 2005, trained dancers, and toured stage shows that mixed Latin dance with acrobatics.",
			"In 2011 they moved to Japan and opened in Juso, Osaka. On 30 July 2015 the studio moved to a larger room in Awaza, where it is today.",
		],
		timeline: [
			{ year: "2002", text: "Lenny and Mio meet in Brisbane and start dancing as a pair." },
			{ year: "2005", text: "They open a studio in Brisbane and tour stage shows." },
			{ year: "2011", text: "They move to Japan and open in Juso, Osaka." },
			{ year: "2015", text: "The studio moves to its current room in Awaza." },
		],
	},
	ja: {
		paragraphs: [
			"Vida Latina は、ブリスベンで一緒に踊り始めたふたりから始まりました。",
			"2005年、レニーとミオはブリスベンにスタジオを開き、ダンサーを育てながら、ラテンダンスとアクロバットを組み合わせた舞台で各地を回りました。",
			"2011年に日本へ移り、大阪・十三でスタジオを開設。2015年7月30日に、より広い阿波座の現在の場所へ移転しました。",
		],
		timeline: [
			{ year: "2002", text: "ブリスベンで出会い、ペアで踊り始める。" },
			{ year: "2005", text: "ブリスベンにスタジオを開き、舞台公演を行う。" },
			{ year: "2011", text: "日本へ移り、大阪・十三にスタジオを開設。" },
			{ year: "2015", text: "阿波座の現在のスタジオへ移転。" },
		],
	},
};

const team = {
	en: [
		{ name: "Lenny", role: "Founder and instructor", body: "From Santiago, Chile. Teaches salsa, bachata and zouk, and leads every class with Mio.", photo: photos.lenny },
		{ name: "Mio", role: "Founder, instructor and DJ", body: "From Hiroshima. Teaches, plays the piano, and plays the music at the parties as DJ Mio.", photo: photos.mio },
		{ name: "Na-ko", role: "Dancer and instructor", body: "Performs with Mio and the Vida Latina Dancers." },
	],
	ja: [
		{ name: "レニー", role: "創設者・インストラクター", body: "チリ・サンティアゴ出身。サルサ、バチャータ、ズークを、ミオとふたりで教えています。", photo: photos.lenny },
		{ name: "ミオ", role: "創設者・インストラクター・DJ", body: "広島出身。レッスンのほか、ピアノを弾き、パーティーでは DJ Mio として音楽を担当します。", photo: photos.mio },
		{ name: "Na-ko", role: "ダンサー・インストラクター", body: "ミオや Vida Latina Dancers とともにステージに立っています。" },
	],
};

for (const lang of ["en", "ja"] as const) {
	test(`AboutTeaser (${lang}) links to the about page by name`, async () => {
		const c = teaser[lang];
		const screen = await render(<AboutTeaser lang={lang} {...c} photo={photos.floor} href="/about" />);
		await expect.element(screen.getByRole("link", { name: c.linkLabel })).toHaveAttribute("href", "/about");
		await expect.element(screen.getByRole("heading", { level: 2, name: c.title })).toBeVisible();
		await shoot(`about-teaser-${lang}`, screen.container);
	});

	test(`Story (${lang}) shows the paragraphs and an ordered timeline`, async () => {
		const c = story[lang];
		const screen = await render(<Story lang={lang} {...c} photos={[photos.room, photos.dancing]} />);
		const years = screen.getByRole("list").getByRole("listitem").elements();
		expect(years.map((li) => li.textContent?.slice(0, 4))).toEqual(["2002", "2005", "2011", "2015"]);
		await expect.element(screen.getByRole("heading", { level: 2 })).toHaveTextContent(lang === "en" ? "How we got here" : "これまでのあゆみ");
		await shoot(`story-${lang}`, screen.container);
	});

	test(`Team (${lang}) names each person, with a monogram when there is no photo`, async () => {
		const screen = await render(<Team lang={lang} people={team[lang]} />);
		for (const p of team[lang]) await expect.element(screen.getByRole("heading", { level: 3, name: p.name })).toBeVisible();
		expect(screen.getByRole("img").elements()).toHaveLength(2);
		await shoot(`team-${lang}`, screen.container);
	});
}
