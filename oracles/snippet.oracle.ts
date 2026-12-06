/**
 * This oracle owns `snippet`'s promise for a page description in a search result: the string that
 * `snippet(text, lang)` returns fits the result's room and ends on a whole sentence, or on a word with
 * "…". It owns `src/lib/format.ts#snippet`.
 *
 * ```ts
 * snippet("Open Tuesday to Saturday.  Come along.", "en") // → "Open Tuesday to Saturday. Come along.": it fits, kept whole
 * snippet(`${"あ".repeat(70)}。${"い".repeat(70)}。`, "ja") // → `${"あ".repeat(70)}。`: the whole sentences that fit 120
 * snippet(`「ようこそ。」${"い".repeat(120)}。`, "ja") // → "「ようこそ。」": the closing bracket belongs to the sentence
 * snippet(`${"word ".repeat(40)}end.`, "en") // → "word word … word…": no sentence fits, cut at a word
 * snippet(text, lang) // → at most 120 (ja) / 155 (en) units, well-formed, the same when snipped again, never a throw
 * ```
 *
 * The JSDoc's "whole sentences ... ends on a full stop" reads as "split after 。", and that reading
 * returns `「ようこそ。` for the third line: a prefix that ends on neither a sentence end nor "…", with an
 * open bracket. The same reading drops a 。 that opens the text, and ends `！？` after its first mark.
 *
 * Three parts decide the answer. The room is 120 UTF-16 units in Japanese and 155 in English, measured on
 * the normalized text (every run of whitespace, newlines and U+3000 included, becomes one space, then
 * trimmed). A sentence end is a run of stops (。！？ ! ? ． in Japanese, . ! ? in English) and the closing
 * brackets or quotes right after it (」』）】〕 in Japanese, " ' ” ’ ) ] in English); in English a space or
 * the end of the text must follow. The word cut is the longest prefix that ends at a word and fits the
 * room with its "…": before a space in English, before any character in Japanese; the separators , ; : 、
 * and spaces it ends on are dropped.
 *
 * The laws come from the JSDoc at src/lib/format.ts ("the whole sentences that fit in the room a result
 * has (about 155 letters, 120 in Japanese) ... A first sentence longer than that is cut at a word, with
 * '…'") and from decisions by melkir (GitHub melkir), 2026-12-05 and 2026-12-06. For every text and
 * lang the output is at most the room long (room). A text whose normalized form fits comes back as that normalized form (short
 * kept). A text that does not fit gives a prefix of its normalized form that ends on a sentence end, or a
 * word cut with "…" (shape): nothing is dropped or reordered, so a leading 。 stays and `."` ends an English
 * sentence. When a leading sentence fits, the output is the longest run of whole leading sentences that
 * fits (whole sentences); stops that open the text are a sentence of their own, so `。` then one long
 * sentence gives `。`; a run like `！？` is one sentence end, so one that straddles the room's edge does not
 * fit; and in Japanese ! ? ． end a sentence as 。！？ do. When no sentence fits, the output is the longest
 * word cut (longest cut): `"word ".repeat(31) + "xxxxxxxxxx y."` keeps all 31 words, since the last one ends
 * exactly where "…" still fits; a Japanese cut does not stop at a space; `word,` shows as `word…`. The cut
 * never falls between the halves of a surrogate pair, so an emoji at the edge is left out, not split before "…"
 * (well-formed). Every string and "ja" | "en" gives a string, never a throw (no throw), and snipping the
 * output again changes nothing (idempotence).
 *
 * The model reads only the plan: it normalizes the text, scans it once for sentence ends, and lists every
 * allowed word cut and the longest one. Short kept, whole sentences and longest cut compare exactly; shape
 * accepts the allowed set. The
 * histories are texts built from pieces that carry the edges (stops, closers, openers, separators, every
 * kind of whitespace, emoji, lone surrogates, runs of ten letters to reach the room), and the constructed
 * histories put each edge at the room's edge. The driver calls `snippet`, records its output or its error,
 * and snips the output again.
 *
 * Limits. Lengths are UTF-16 units, not graphemes: a family emoji counts as several letters. English
 * abbreviations (p.m., e.g.) end a sentence like any stop before a space. A long URL after an early space
 * is cut at that space ("See…"). An English text with no space in the room (one word longer than the room)
 * is judged only by shape: any cut in the room.
 */
import fc from "fast-check";
import { differs, type Observation, oracleProperty, pass, type Verdict, violation } from "@tanstack/oracles";
import { snippet } from "@/lib/format";

type Lang = "ja" | "en";
interface History {
	lang: Lang;
	text: string;
}

// ---------------------------------------------------------------------------------------------------------
// The model. Written from the law block, not from production: a loop over the normalized text, no regular
// expression for sentences, and an explicit list of the outputs that shape allows.

const ROOM: Record<Lang, number> = { ja: 120, en: 155 };
const STOPS: Record<Lang, string> = { ja: "。！？!?．", en: ".!?" };
const CLOSERS: Record<Lang, string> = { ja: "」』）】〕", en: "\"'”’)]" };
const SEPARATORS = ",;:、";

/** The text as a search result shows it: runs of whitespace (newlines and U+3000 too) as one space, trimmed. */
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

/** The positions right after each sentence end: a run of stops, then any closers; in English, then a space or the end. */
function sentenceEnds(norm: string, lang: Lang): number[] {
	const ends: number[] = [];
	let i = 0;
	while (i < norm.length) {
		if (!STOPS[lang].includes(norm[i])) {
			i++;
			continue;
		}
		let j = i;
		while (j < norm.length && STOPS[lang].includes(norm[j])) j++;
		while (j < norm.length && CLOSERS[lang].includes(norm[j])) j++;
		if (lang === "ja" || j === norm.length || norm[j] === " ") ends.push(j);
		i = j;
	}
	return ends;
}

/** Drops the separators , ; : 、 and the spaces a cut ends on: a cut at "word," shows "word…". */
function withoutSeparators(prefix: string) {
	let end = prefix.length;
	while (end > 0 && (SEPARATORS.includes(prefix[end - 1]) || prefix[end - 1] === " ")) end--;
	return prefix.slice(0, end);
}

/**
 * Every word cut in the room, with its "…": a prefix of at most room − 1 units. In English it stops before a
 * space, or anywhere when no space falls in the room (one word longer than the room); in Japanese anywhere.
 * The separators and spaces it ends on are dropped.
 */
function wordCuts(norm: string, lang: Lang): string[] {
	const last = Math.min(ROOM[lang] - 1, norm.length);
	const spaces: number[] = [];
	for (let k = 1; k <= last; k++) if (norm[k] === " ") spaces.push(k);
	const stops = lang === "en" && spaces.length > 0 ? spaces : Array.from({ length: last + 1 }, (_, k) => k);
	const cuts = new Set<string>();
	for (const k of stops) {
		cuts.add(`${withoutSeparators(norm.slice(0, k))}…`);
	}
	return [...cuts];
}

const isHigh = (code: number) => code >= 0xd800 && code <= 0xdbff;
const isLow = (code: number) => code >= 0xdc00 && code <= 0xdfff;

/**
 * The longest word cut: the longest prefix that ends at a word and fits the room together with its "…". In
 * English the word ends before the last space at or before room − 1, so a word that ends exactly there is
 * kept; in Japanese the cut takes the full room − 1, before any character, and steps back over half an
 * emoji. Undefined for an English text with no space in the room, which no law decides.
 */
function longestCut(norm: string, lang: Lang): string | undefined {
	const room = ROOM[lang];
	let end = room - 1;
	if (lang === "en") {
		end = norm.lastIndexOf(" ", room - 1);
		if (end <= 0) return undefined;
	} else if (isHigh(norm.charCodeAt(end - 1)) && isLow(norm.charCodeAt(end))) end--;
	return `${withoutSeparators(norm.slice(0, end))}…`;
}

interface Expected {
	room: number;
	normalized: string;
	fits: boolean;
	/** Sentence ends in the normalized text. */
	ends: number[];
	/** The longest run of whole leading sentences that fits, when one does (a run of stops alone counts). */
	kept: string | undefined;
	/** The word cuts shape allows when no sentence fits the room. */
	cuts: string[];
	/** The longest word cut, the output when no sentence fits (undefined for one English word past the room). */
	cut: string | undefined;
}

function model(plan: History): Expected {
	const room = ROOM[plan.lang];
	const normalized = normalize(plan.text);
	const ends = sentenceEnds(normalized, plan.lang);
	const fitting = ends.filter((end) => end <= room);
	return {
		room,
		normalized,
		fits: normalized.length <= room,
		ends,
		kept: fitting.length > 0 ? normalized.slice(0, Math.max(...fitting)) : undefined,
		cuts: wordCuts(normalized, plan.lang),
		cut: longestCut(normalized, plan.lang),
	};
}

// ---------------------------------------------------------------------------------------------------------
// The histories. A text is a string of pieces; each piece carries an edge the laws care about. The pieces
// are a fast-check `string` unit, so every constructed text below goes back through the arbitrary.

const PIECES = [
	"いいいいいいいいいい",
	"aaaaaaaaaa",
	"word ",
	"salsa",
	"い",
	"あ",
	"サルサ",
	"Salsa",
	"。",
	"！",
	"？",
	"．",
	".",
	"!",
	"?",
	"...",
	"」",
	"』",
	"）",
	"】",
	"〕",
	'"',
	"'",
	"”",
	"’",
	")",
	"]",
	"「",
	"『",
	"（",
	"(",
	"、",
	",",
	";",
	":",
	" ",
	"　",
	"\n",
	"\t",
	"😀",
	"e.g.",
	"p.m.",
	"https://x.example/aaaaaaaaaaaaaaa",
];
const isLone = (value: unknown): value is string => typeof value === "string" && value.length === 1 && /[\uD800-\uDFFF]/.test(value);
const loneSurrogate = fc.integer({ min: 0xd800, max: 0xdfff }).map(
	(code) => String.fromCharCode(code),
	(value) => {
		if (!isLone(value)) throw new Error("not a lone surrogate");
		return value.charCodeAt(0);
	},
);
const wellFormedUnit = fc.oneof({ arbitrary: fc.constantFrom(...PIECES), weight: 12 }, { arbitrary: fc.string({ unit: "binary", minLength: 1, maxLength: 1 }), weight: 2 });
const anyUnit = fc.oneof({ arbitrary: wellFormedUnit, weight: 12 }, { arbitrary: loneSurrogate, weight: 1 });
// Texts with a lone surrogate come first, so taking a text back never backtracks through the well-formed
// branch; `size` keeps generated texts near the room (up to about 350 units), `maxLength` only bounds what
// the arbitrary takes back.
const text = fc.oneof(
	{ arbitrary: fc.string({ unit: anyUnit, maxLength: 1000, size: "medium" }), weight: 1 },
	{ arbitrary: fc.string({ unit: wellFormedUnit, maxLength: 1000, size: "medium" }), weight: 6 },
);
const arbitrary = fc.record({ lang: fc.constantFrom<Lang>("ja", "en"), text });

const ja = (count: number) => "い".repeat(count);
const a = (count: number) => "a".repeat(count);
/** A short tail from the generated text, after the room's edge, so constructed histories still vary. */
const tail = (base: History) => base.text.slice(0, 20);

const constructed: { name: string; enters: string[]; build: (base: History) => History }[] = [
	{ name: "fits", enters: ["fits"], build: (base) => ({ lang: base.lang, text: base.text.slice(0, 40) }) },
	{ name: "fits exactly (ja)", enters: ["fits", "fits exactly"], build: () => ({ lang: "ja", text: `${ja(119)}。` }) },
	{ name: "fits exactly (en)", enters: ["fits", "fits exactly"], build: () => ({ lang: "en", text: `${a(154)}.` }) },
	{
		name: "whitespace collapsed",
		enters: ["fits", "whitespace collapsed"],
		build: (base) => ({ lang: base.lang, text: `  Open Tuesday\n\nto Saturday.　Come along.\t${base.text.slice(0, 40)}` }),
	},
	{ name: "empty", enters: ["fits", "empty"], build: (base) => ({ lang: base.lang, text: " \n\t　 " }) },
	{ name: "one past the room (ja)", enters: ["one past the room", "word cut"], build: () => ({ lang: "ja", text: `${ja(120)}。` }) },
	{ name: "one past the room (en)", enters: ["one past the room", "word cut", "one long word"], build: () => ({ lang: "en", text: `${a(155)}.` }) },
	{
		name: "one past the room, a sentence fits",
		enters: ["one past the room", "sentences kept"],
		build: () => ({ lang: "ja", text: `${ja(59)}。${ja(60)}。` }),
	},
	{ name: "sentences kept (ja)", enters: ["sentences kept"], build: (base) => ({ lang: "ja", text: `${"あ".repeat(70)}。${ja(70)}。${tail(base)}` }) },
	{
		name: "sentences kept (en)",
		enters: ["sentences kept"],
		build: (base) => ({
			lang: "en",
			text: `Weekly salsa, bachata and zouk classes with a party after each one, in a room that is also a bar, a small theatre and a live music venue. Beginners and people coming alone are welcome. ${tail(base)}`,
		}),
	},
	{ name: "ja closer kept", enters: ["sentences kept", "closer kept"], build: (base) => ({ lang: "ja", text: `「ようこそ。」${ja(120)}。${tail(base)}` }) },
	{ name: "ja closer kept mid-text", enters: ["sentences kept", "closer kept"], build: (base) => ({ lang: "ja", text: `${ja(50)}『だ。』${ja(80)}。${tail(base)}` }) },
	{ name: "en quote after stop", enters: ["sentences kept", "closer kept"], build: (base) => ({ lang: "en", text: `He said "Come." ${"word ".repeat(30)}end.${tail(base)}` }) },
	{ name: "en bracket after stop", enters: ["sentences kept", "closer kept"], build: (base) => ({ lang: "en", text: `(Bring water.) ${"word ".repeat(30)}end.${tail(base)}` }) },
	{ name: "leading stop (ja)", enters: ["sentences kept", "leading stop"], build: (base) => ({ lang: "ja", text: `。${ja(60)}。${ja(70)}。${tail(base)}` }) },
	{ name: "leading stop (en)", enters: ["sentences kept", "leading stop"], build: (base) => ({ lang: "en", text: `! Come along. ${"word ".repeat(40)}end.${tail(base)}` }) },
	{ name: "ja half-width stop", enters: ["sentences kept", "ja other stop"], build: (base) => ({ lang: "ja", text: `${ja(60)}!${ja(70)}!${tail(base)}` }) },
	{ name: "ja full-width period", enters: ["sentences kept", "ja other stop"], build: (base) => ({ lang: "ja", text: `${ja(60)}．${ja(70)}．${tail(base)}` }) },
	{
		name: "sentence end at the room's edge (ja)",
		enters: ["sentences kept", "closer kept", "sentence end at the room's edge"],
		build: (base) => ({ lang: "ja", text: `${ja(59)}。${ja(58)}。」${ja(10)}。${tail(base)}` }),
	},
	{
		name: "sentence end at the room's edge (en)",
		enters: ["sentences kept", "closer kept", "sentence end at the room's edge"],
		build: (base) => ({ lang: "en", text: `${a(153)}." more words here.${tail(base)}` }),
	},
	{
		name: "closer across the room's edge",
		enters: ["sentences kept", "sentence end across the room's edge"],
		build: (base) => ({ lang: "ja", text: `${ja(59)}。${ja(59)}。」${ja(10)}。${tail(base)}` }),
	},
	{
		name: "stop run across the room's edge",
		enters: ["sentences kept", "sentence end across the room's edge"],
		build: (base) => ({ lang: "ja", text: `${ja(59)}。${ja(59)}！？${ja(10)}。${tail(base)}` }),
	},
	{
		name: "only a leading stop fits",
		enters: ["sentences kept", "leading stop", "only a leading stop fits"],
		build: (base) => ({ lang: "ja", text: `。${ja(130)}。${tail(base)}` }),
	},
	{ name: "word cut (ja)", enters: ["word cut"], build: (base) => ({ lang: "ja", text: `${ja(130)}。${tail(base)}` }) },
	{ name: "space before the cut", enters: ["word cut", "space before the cut"], build: (base) => ({ lang: "ja", text: `${ja(118)} ${ja(10)}。${tail(base)}` }) },
	{ name: "space in a Japanese cut", enters: ["word cut", "space in a Japanese cut"], build: (base) => ({ lang: "ja", text: `${ja(50)} ${ja(100)}。${tail(base)}` }) },
	{ name: "separator before the cut", enters: ["word cut", "separator before the cut"], build: (base) => ({ lang: "en", text: `${"word, ".repeat(30)}end.${tail(base)}` }) },
	{ name: "word ends at the room's edge", enters: ["word cut", "word ends at the room's edge"], build: (base) => ({ lang: "en", text: `${"word ".repeat(31)}${a(10)} y.${tail(base)}` }) },
	{ name: "word cut (en)", enters: ["word cut", "word ends at the room's edge"], build: (base) => ({ lang: "en", text: `${"word ".repeat(40)}end.${tail(base)}` }) },
	{ name: "one long word", enters: ["word cut", "one long word"], build: (base) => ({ lang: "en", text: `${a(200)} end.${tail(base)}` }) },
	{ name: "pair at the room's edge (ja)", enters: ["word cut", "pair at the room's edge"], build: () => ({ lang: "ja", text: `${ja(118)}😀${ja(5)}` }) },
	{
		name: "pair at the room's edge (en)",
		enters: ["word cut", "one long word", "pair at the room's edge"],
		build: () => ({ lang: "en", text: `${a(153)}😀😀 rest.` }),
	},
	{ name: "lone surrogate", enters: ["word cut", "lone surrogate"], build: () => ({ lang: "ja", text: `${ja(130)}\uD83D。` }) },
	// The text's own lone high surrogate right before the cut is not half of a pair the cut split: it stays.
	{
		name: "lone half before an English cut",
		enters: ["word cut", "lone surrogate", "lone half at the cut"],
		build: () => ({ lang: "en", text: `${ja(20)}\uD800\n${ja(200)}` }),
	},
	{ name: "lone half before a Japanese cut", enters: ["word cut", "lone surrogate", "lone half at the cut"], build: () => ({ lang: "ja", text: `${ja(118)}\uD800${ja(10)}` }) },
	{ name: "lone surrogate, short", enters: ["fits", "lone surrogate"], build: () => ({ lang: "en", text: "\uDE00a\uD83D" }) },
];


/** The declared states a history entered, from the plan and the model only. */
function reached(plan: History, expected: Expected): string[] {
	const { room, normalized, fits, kept } = expected;
	const states: string[] = [];
	const cut = !fits && kept === undefined;
	if (fits) states.push("fits");
	if (normalized.length === room) states.push("fits exactly");
	if (fits && plan.text !== normalized) states.push("whitespace collapsed");
	if (normalized === "") states.push("empty");
	if (normalized.length === room + 1) states.push("one past the room");
	if (!fits && kept !== undefined) {
		states.push("sentences kept");
		if (CLOSERS[plan.lang].includes(kept.at(-1) ?? "")) states.push("closer kept");
		if (STOPS[plan.lang].includes(normalized[0])) states.push("leading stop");
		if (plan.lang === "ja" && /[!?．][」』）】〕]*$/.test(kept)) states.push("ja other stop");
		if ([...kept].every((char) => `${STOPS[plan.lang]}${CLOSERS[plan.lang]}`.includes(char))) states.push("only a leading stop fits");
		if (kept.length === room) states.push("sentence end at the room's edge");
		// The edge falls inside a sentence end: after a stop, before more stops or a closer that belong to it.
		if (STOPS[plan.lang].includes(normalized[room - 1]) && `${STOPS[plan.lang]}${CLOSERS[plan.lang]}`.includes(normalized[room])) states.push("sentence end across the room's edge");
	}
	if (cut) {
		states.push("word cut");
		if (plan.lang === "en" && !normalized.slice(1, room).includes(" ")) states.push("one long word");
		if (isHigh(normalized.charCodeAt(room - 2)) && isLow(normalized.charCodeAt(room - 1))) states.push("pair at the room's edge");
		if (plan.lang === "en" && normalized[room - 1] === " ") states.push("word ends at the room's edge");
		if (normalized[room - 2] === " ") states.push("space before the cut");
		if (plan.lang === "ja" && normalized.slice(1, room - 1).includes(" ")) states.push("space in a Japanese cut");
		const lastSpace = normalized.lastIndexOf(" ", room - 1);
		if (plan.lang === "en" && lastSpace > 0 && SEPARATORS.includes(normalized[lastSpace - 1])) states.push("separator before the cut");
	}
	if (!plan.text.isWellFormed()) states.push("lone surrogate");
	if (expected.cut !== undefined && isHigh(expected.cut.charCodeAt(expected.cut.length - 2))) states.push("lone half at the cut");
	return states;
}

const states = [
	"fits",
	"fits exactly",
	"whitespace collapsed",
	"empty",
	"one past the room",
	"sentences kept",
	"closer kept",
	"leading stop",
	"ja other stop",
	"sentence end at the room's edge",
	"sentence end across the room's edge",
	"word cut",
	"one long word",
	"pair at the room's edge",
	"lone surrogate",
	"lone half at the cut",
	"only a leading stop fits",
	"word ends at the room's edge",
	"space before the cut",
	"space in a Japanese cut",
	"separator before the cut",
];
const measured: string[] = [];

// ---------------------------------------------------------------------------------------------------------
// The driver: the real `snippet`, its output or its error, and the output snipped again.

function driver(plan: History, observe: (checkpoint: string, value: unknown) => void) {
	const message = (error: unknown) => (error instanceof Error ? `${error.name}: ${error.message}` : String(error));
	let output: unknown;
	try {
		output = snippet(plan.text, plan.lang);
	} catch (error) {
		observe("error", message(error));
		return;
	}
	observe("snippet", output);
	try {
		observe("again", snippet(output as string, plan.lang));
	} catch (error) {
		observe("error", message(error));
	}
}

// ---------------------------------------------------------------------------------------------------------
// The checks: one law each. A history whose call threw has no output to judge, which every law rejects.

const seen = (observations: ReadonlyArray<Observation>, checkpoint: string) => observations.find((o) => o.checkpoint === checkpoint);

function outputOf(observations: ReadonlyArray<Observation>, law: string): string | Verdict {
	const output = seen(observations, "snippet")?.value;
	if (typeof output === "string") return output;
	return violation("snippet", `snippet returned no string (${String(seen(observations, "error")?.value ?? typeof output)})`, law);
}

const histories = { arbitrary, states, measured, runs: 100, fixedSeeds: [20261205], constructed };
const authority =
	"JSDoc of snippet, src/lib/format.ts (\"the whole sentences that fit in the room a result has (about 155 letters, 120 in Japanese), so it ends on a full stop instead of being cut mid-sentence. A first sentence longer than that is cut at a word, with '…'\"); src/lib/structured-data.test.ts, \"a description in a search result\"";
const decision = "Decision by melkir (GitHub melkir), 2026-12-05";
const decision2 = "Decision by melkir (GitHub melkir), 2026-12-06";
const limits =
	"Lengths are UTF-16 units, not graphemes. English abbreviations (p.m., e.g.) end a sentence. A long URL after an early space is cut at that space. An English text with no space in the room (one word longer than it) may be cut anywhere in the room.";

/** Replaces one observation's value: the calibrations' corrupted traces. */
const replace = (trace: ReadonlyArray<Observation>, checkpoint: string, value: unknown) =>
	trace.map((o) => (o.checkpoint === checkpoint ? { checkpoint, value } : o));

const shared = { histories, model, reached: (plan: History, _trace: ReadonlyArray<Observation>, expected: Expected) => reached(plan, expected), driver };

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/room",
	law: { statement: "For every text and lang, snippet's output is at most 120 UTF-16 units long in Japanese and 155 in English.", authority: `${authority}; ${decision}: the room is counted in UTF-16 units.`, limits },
	check: (_plan, observations, expected) => {
		const output = outputOf(observations, "room");
		if (typeof output !== "string") return output;
		return output.length <= expected.room ? pass : violation("snippet", `the output is ${output.length} units long, the room is ${expected.room}`, "room", { actual: output.length, expected: expected.room });
	},
	calibrations: [{ name: "the whole text past the room", law: "room", history: { constructed: "one past the room (ja)" }, corrupt: (trace, plan) => replace(trace, "snippet", normalize(plan.text)) }],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/short kept",
	law: {
		statement: "For every text whose normalized form (each run of whitespace, newlines and U+3000 included, as one space, trimmed) fits the room, snippet returns that normalized form.",
		authority: `${authority}; ${decision}.`,
		limits,
	},
	check: (_plan, observations, expected) => {
		if (!expected.fits) return pass;
		const output = outputOf(observations, "short kept");
		if (typeof output !== "string") return output;
		return differs("snippet", "short kept", output, expected.normalized) ?? pass;
	},
	calibrations: [{ name: "the raw text, not normalized", law: "short kept", history: { constructed: "whitespace collapsed" }, corrupt: (trace, plan) => replace(trace, "snippet", plan.text) }],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/shape",
	law: {
		statement:
			'For every text that does not fit the room, snippet returns a prefix of the normalized text that ends on a sentence end (a run of stops 。！？!?． in Japanese or .!? in English, then any closers 」』）】〕 or "\'”’)], and in English then a space or the end), or a word cut in the room followed by "…"; nothing is dropped or reordered.',
		authority: `${authority}; ${decision}: closing brackets and quotes right after a stop belong to the sentence, and a text that begins with a stop keeps it.`,
		limits,
	},
	check: (_plan, observations, expected) => {
		if (expected.fits) return pass;
		const output = outputOf(observations, "shape");
		if (typeof output !== "string") return output;
		const allowed = new Set([...expected.ends.map((end) => expected.normalized.slice(0, end)), ...expected.cuts]);
		return allowed.has(output) ? pass : violation("snippet", "the output is neither whole leading sentences nor a word cut with …", "shape", { actual: output, expected: [...allowed].sort((x, y) => y.length - x.length).slice(0, 3) });
	},
	calibrations: [
		{ name: "closing bracket dropped", law: "shape", history: { constructed: "ja closer kept" }, corrupt: (trace) => replace(trace, "snippet", "「ようこそ。") },
		{ name: "leading stop dropped", law: "shape", history: { constructed: "leading stop (ja)" }, corrupt: (trace) => replace(trace, "snippet", `${ja(60)}。`) },
	],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/whole sentences",
	law: {
		statement: "For every text that does not fit the room while at least one whole leading sentence does (stops that open the text count as one), snippet returns the longest run of whole leading sentences that fits.",
		authority: `${authority}; ${decision}: in Japanese, ! ? and ． also end a sentence. ${decision2}: a run of stops such as ！？ is one sentence end, and stops that open the text are a sentence of their own (。 or ! alone).`,
		limits,
	},
	check: (_plan, observations, expected) => {
		if (expected.fits || expected.kept === undefined) return pass;
		const output = outputOf(observations, "whole sentences");
		if (typeof output !== "string") return output;
		return differs("snippet", "whole sentences", output, expected.kept) ?? pass;
	},
	calibrations: [
		{ name: "one sentence fewer", law: "whole sentences", history: { constructed: "sentence end at the room's edge (ja)" }, corrupt: (trace) => replace(trace, "snippet", `${ja(59)}。`) },
		{ name: "a word cut although a sentence fits", law: "whole sentences", history: { constructed: "ja half-width stop" }, corrupt: (trace) => replace(trace, "snippet", `${ja(119)}…`) },
		{ name: "leading stops skipped", law: "whole sentences", history: { constructed: "only a leading stop fits" }, corrupt: (trace) => replace(trace, "snippet", `。${ja(118)}…`) },
	],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/longest cut",
	law: {
		statement:
			'For every text that does not fit the room and has no sentence end in it, snippet returns the longest cut at a word that fits the room with its "…": in English up to the last space at or before room − 1 (a word ending exactly there is kept), in Japanese the full room − 1 before any character; the separators , ; : 、 and spaces the cut ends on are dropped.',
		authority: `${authority}; ${decision2}: keep a word that ends exactly at the edge; a Japanese cut falls before any character, using the full room; a trailing , ; : 、 or space before "…" is dropped.`,
		limits,
	},
	check: (_plan, observations, expected) => {
		if (expected.fits || expected.kept !== undefined || expected.cut === undefined) return pass;
		const output = outputOf(observations, "longest cut");
		if (typeof output !== "string") return output;
		return differs("snippet", "longest cut", output, expected.cut) ?? pass;
	},
	calibrations: [
		{ name: "the word at the edge dropped", law: "longest cut", history: { constructed: "word ends at the room's edge" }, corrupt: (trace) => replace(trace, "snippet", `${"word ".repeat(30)}word…`.replace(/ word…$/, "…")) },
		{ name: "Japanese cut at a space", law: "longest cut", history: { constructed: "space in a Japanese cut" }, corrupt: (trace) => replace(trace, "snippet", `${ja(50)}…`) },
		{ name: "separator kept", law: "longest cut", history: { constructed: "separator before the cut" }, corrupt: (trace, plan) => replace(trace, "snippet", `${normalize(plan.text).slice(0, normalize(plan.text).lastIndexOf(" ", 154))}…`) },
	],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/well-formed",
	law: {
		statement: "For every text, snippet's cut never falls between the two halves of a surrogate pair, so a well-formed text gives a well-formed output.",
		authority: `${authority}; ${decision}.`,
		limits: `${limits} A text with a lone surrogate is judged only on the cut: its own lone halves stay.`,
	},
	check: (plan, observations) => {
		const output = outputOf(observations, "well-formed");
		if (typeof output !== "string") return output;
		const body = output.endsWith("…") ? output.slice(0, -1) : output;
		const rest = normalize(plan.text).slice(body.length);
		const split = isHigh(body.charCodeAt(body.length - 1)) && isLow(rest.charCodeAt(0));
		return split ? violation("snippet", "the cut splits a surrogate pair", "well-formed", { actual: output, expected: "a cut before or after the pair" }) : pass;
	},
	calibrations: [
		{ name: "emoji split before …", law: "well-formed", history: { constructed: "pair at the room's edge (ja)" }, corrupt: (trace) => replace(trace, "snippet", `${ja(118)}\uD83D…`) },
	],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/no throw",
	law: { statement: 'For every string and "ja" | "en", snippet returns a string without throwing.', authority: `${decision}.`, limits },
	check: (_plan, observations) => {
		const error = seen(observations, "error");
		if (error) return violation("error", `snippet threw: ${String(error.value)}`, "no throw");
		return typeof seen(observations, "snippet")?.value === "string" ? pass : violation("snippet", "snippet returned no string", "no throw");
	},
	calibrations: [
		{
			name: "throws on a lone surrogate",
			law: "no throw",
			history: { constructed: "lone surrogate" },
			driver: (_plan, observe) => {
				observe("error", "URIError: URI malformed");
			},
		},
	],
});

oracleProperty({
	...shared,
	owns: ["src/lib/format.ts#snippet"],
	id: "snippet/idempotence",
	law: { statement: "For every text and lang, snipping snippet's output again returns that output unchanged.", authority: `${decision}.`, limits },
	check: (_plan, observations) => {
		const output = outputOf(observations, "idempotence");
		if (typeof output !== "string") return output;
		const again = seen(observations, "again");
		if (!again) return violation("again", "the output could not be snipped again", "idempotence");
		return differs("again", "idempotence", again.value, output) ?? pass;
	},
	calibrations: [{ name: "a second snip shortens", law: "idempotence", history: { constructed: "word cut (en)" }, corrupt: (trace) => replace(trace, "again", "word…") }],
});
