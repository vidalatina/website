import { describe, expect, test } from "vitest";
import { labelIn } from "./dashboard-language";

describe("a label in the dashboard's language", () => {
	test("takes the half of a 日本語 / English label", () => {
		expect(labelIn("質問 / Question", "ja")).toBe("質問");
		expect(labelIn("質問 / Question", "en")).toBe("Question");
		expect(labelIn("並び順 / Order (small first)", "en")).toBe("Order (small first)");
	});

	test("an English half may hold Japanese, and a Japanese half may hold a slash", () => {
		expect(labelIn("予約 / Booking (walk-in = 予約不要)", "en")).toBe("Booking (walk-in = 予約不要)");
		expect(labelIn("ID(変更しないでください) / ID (do not change)", "ja")).toBe("ID(変更しないでください)");
		expect(labelIn("日付 / 時刻 / Date and time", "en")).toBe("Date and time");
		expect(labelIn("日付 / 時刻 / Date and time", "ja")).toBe("日付 / 時刻");
	});

	test("a long help text splits the same way", () => {
		const help = "このページの文章です。英語は右の Translations から EN を開きます。 / The texts of this page. For English, open EN under Translations.";
		expect(labelIn(help, "ja")).toBe("このページの文章です。英語は右の Translations から EN を開きます。");
		expect(labelIn(help, "en")).toBe("The texts of this page. For English, open EN under Translations.");
	});

	test("anything else is left as it is", () => {
		expect(labelIn("Prices / Notes", "ja")).toBe("Prices / Notes");
		expect(labelIn("12 / 24", "en")).toBe("12 / 24");
		expect(labelIn("予約は必要ですか?", "en")).toBe("予約は必要ですか?");
	});
});
