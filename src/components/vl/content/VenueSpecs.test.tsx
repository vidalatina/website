import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { VenueFacilities, VenueSpecs } from "./VenueSpecs";
import { fullBleed, shoot } from "./test-fixtures";

beforeEach(fullBleed);

const content = {
	en: {
		specs: [
			{ value: "80 m²", label: "Main room", note: "7th floor" },
			{ value: "10 m²", label: "Dressing room", note: "With dressing tables" },
			{ value: "40", label: "Seated", note: "Concerts and recitals" },
			{ value: "80", label: "Standing", note: "Dance parties" },
		],
		equipment: ["Stage lighting", "Sound system", "Red-curtained stage", "Grand piano", "Drum kit", "Bar counter", "Sprung dance floor", "Full mirror wall"],
		uses: ["Dance and music recitals", "Concerts", "Theatre", "Video and photo shoots", "Birthday and year-end parties", "Seminars", "Aerial shows"],
	},
	ja: {
		specs: [
			{ value: "80 m²", label: "メインフロア", note: "ビル7階" },
			{ value: "10 m²", label: "控室", note: "ドレッサー付き" },
			{ value: "40", label: "着席", note: "コンサート・発表会" },
			{ value: "80", label: "スタンディング", note: "ダンスパーティー" },
		],
		equipment: ["舞台照明", "音響設備", "赤いカーテンのステージ", "グランドピアノ", "ドラムセット", "バーカウンター", "ダンス用のフロア", "全面鏡"],
		uses: ["ダンス・音楽教室の発表会", "コンサート", "演劇", "映像・写真の撮影", "誕生日会・忘年会", "セミナー", "エアリアルショー"],
	},
};

for (const lang of ["en", "ja"] as const) {
	test(`VenueSpecs (${lang}) pairs each figure with its label`, async () => {
		const screen = await render(
			<div>
				<VenueSpecs lang={lang} specs={content[lang].specs} />
				<VenueFacilities lang={lang} equipment={content[lang].equipment} uses={content[lang].uses} className="mt-5" />
			</div>,
		);
		const terms = [...screen.container.querySelectorAll("dt")].map((dt) => dt.textContent);
		expect(terms).toEqual(content[lang].specs.map((s) => s.label));
		expect(screen.container.querySelector("dd")?.textContent).toBe("80 m²");
		// The rooms share one card and the seats another.
		expect(screen.container.querySelectorAll("dl")).toHaveLength(2);
		await expect.element(screen.getByRole("heading", { level: 3, name: lang === "en" ? "What's in the room" : "設備" })).toBeVisible();
		await expect.element(screen.getByRole("listitem").filter({ hasText: content[lang].uses[0] })).toBeVisible();
		await shoot(`venue-specs-${lang}`, screen.container);
	});
}
