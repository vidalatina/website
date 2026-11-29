import { expect, test } from "vitest";
import { mailtoHref } from "./compose";

test("mailtoHref encodes the subject and body", () => {
	expect(mailtoHref("a@b.jp", { subject: "Venue & hire?", body: "Line 1\nLine 2" })).toBe(
		"mailto:a@b.jp?subject=Venue%20%26%20hire%3F&body=Line%201%0D%0ALine%202",
	);
});
