/**
 * The forms' names, field labels and help texts are written in both languages, "質問 / Question", since
 * EmDash keeps one label per field for everyone. In the dashboard, each person sees the half in the
 * language they chose for it (Settings, or the sign-in page): Japanese for a Japanese dashboard, English
 * for any other. Agents and the API still read both.
 *
 * `labelIn` is the rule, `followDashboardLanguage` applies it to the page (from page-forms-admin.ts).
 */

const japanese = /[぀-ヿ㐀-鿿！-｠]/;

/**
 * The half of a "日本語 / English" text in one language, or the text itself when it is not one. It splits
 * at the first " / " with Japanese before it and an English word (or a bracket) right after it, so an
 * English half may still hold a Japanese word ("Booking (walk-in = 予約不要)").
 */
export function labelIn(text: string, lang: "ja" | "en"): string {
	let from = 0;
	for (;;) {
		const at = text.indexOf(" / ", from);
		if (at < 0) return text;
		const before = text.slice(0, at);
		const after = text.slice(at + 3);
		if (japanese.test(before) && /^[A-Za-z(“"]/.test(after)) return lang === "ja" ? before.trim() : after.trim();
		from = at + 3;
	}
}

/** The dashboard's language, as EmDash puts it on the page. */
const dashboardLanguage = (): "ja" | "en" => (document.documentElement.lang.toLowerCase().startsWith("ja") ? "ja" : "en");

/** Shows each "日本語 / English" text of the dashboard in its language, and keeps doing so as it redraws. */
export function followDashboardLanguage() {
	// What each changed text said, and what it was changed to, so a change of language can show the other half.
	const changed = new WeakMap<Text, { source: string; shown: string }>();
	let lang = dashboardLanguage();

	const fix = (node: Text) => {
		// Wording someone is typing is content, never a label.
		const parent = node.parentElement;
		if (!parent || parent.closest("[contenteditable], textarea, script, style")) return;
		const now = node.nodeValue ?? "";
		const before = changed.get(node);
		// Still showing what was put there: start again from both halves. Otherwise EmDash wrote it afresh.
		const source = before && now === before.shown ? before.source : now;
		if (!source.includes(" / ")) return;
		const shown = labelIn(source.trim(), lang);
		if (shown === source.trim()) return;
		changed.set(node, { source, shown });
		if (now !== shown) node.nodeValue = shown;
	};

	const fixAll = (root: Node) => {
		if (root.nodeType === Node.TEXT_NODE) {
			fix(root as Text);
			return;
		}
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) fix(node as Text);
	};

	fixAll(document.body);
	new MutationObserver((records) => {
		const next = dashboardLanguage();
		if (next !== lang) {
			// A new language: every text it changed goes back to both halves, then the new half is taken.
			lang = next;
			fixAll(document.body);
			return;
		}
		for (const record of records) {
			if (record.type === "characterData") fix(record.target as Text);
			else for (const added of record.addedNodes) fixAll(added);
		}
	}).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["lang"] });
}
