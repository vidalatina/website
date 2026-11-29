import { beforeEach, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { PageIntro } from "./PageIntro";
import { fullBleed, photos, shoot } from "./test-fixtures";

beforeEach(fullBleed);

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
