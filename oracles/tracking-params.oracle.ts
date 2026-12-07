/**
 * This oracle owns the page store's promise for campaign links: `withoutTrackingParams(url)` gives the store key a
 * direct visit would have, with the tracking list it took, and `withTrackingParams(location, tracking, origin)`
 * puts that list back on a same-site redirect and on nothing else. It owns src/lib/cache-key.ts.
 *
 * ```ts
 * withoutTrackingParams(new URL("https://vidalatinajapan.com/events?q=a%20b&_edit&utm_source=ig"))
 *   // → url /events?q=a%20b&_edit, the rest written as it was; tracking [["utm_source", "ig"]]
 *   // → the same URL object and [] when no parameter tracks
 * withTrackingParams("/en/events?page=2#june", [["utm_source", "ig"]], "https://vidalatinajapan.com")
 *   // → "/en/events?page=2&utm_source=ig#june": a same-site path keeps its params, then the list
 * withTrackingParams("lessons", [["utm_source", "ig"]], "https://vidalatinajapan.com") // → "lessons", as given
 * withTrackingParams("https://example.com/", [["utm_source", "ig"]], "https://vidalatinajapan.com") // → as given
 * ```
 *
 * Workers Cache keys a page by its path and query string as written, so `/events?q=a%20b` and `/events?q=a+b` are
 * two keys for one page. Rebuilding the query from `URLSearchParams` is the obvious way to drop a pair, and it
 * re-spells every other pair: `_edit` becomes `_edit=`, `%20` becomes `+`, `~` becomes `%7E`, `;` becomes `%3B`.
 * The campaign click then keys apart from the direct visit and renders the page again.
 *
 * Three parts make this necessary. The key is the path and the raw query string. A piece is the text between two
 * `&`s of that query; a pair is a non-empty piece, its name the decoded text before its first `=`. The put-back
 * runs on the Location of the site's own 301 (src/middleware.ts moves `/p/` to `/p` with the stripped query), and
 * the browser then asks for that Location, which the Worker strips again.
 *
 * The laws, each its own property below: L1 store key (decision by melkir (GitHub melkir), 2026-12-05): for
 * every URL with a tracking pair, the stripped URL keeps the path and every other piece byte for byte, in order,
 * with no stray `&` from a removed pair and no `?` left on an emptied query. Empty pieces are pieces too (decision by
 * melkir (GitHub melkir), 2026-12-06): `?a=1&&b=2&utm_source=x` strips to `?a=1&&b=2`, a direct visit's key. L2 identity (cache-key.ts:32 "The same
 * `url` when it had none"). L3 split: tracking is exactly the pairs whose decoded name starts with `utm_` or is
 * listed (case-sensitive, cache-key.test.ts:20), in order with decoded values; the stripped URL holds the others.
 * `photo` is listed though it is no campaign's (decision by melkir (GitHub melkir), 2026-12-08: the open photo of a
 * gallery is kept in the address, `?photo=<id>`, which only the browser reads, so it stays out of the store key).
 * L4 round trip: on a same-site Location (a path that starts with `/` but not `//` or `/\`, or a `scheme://` address
 * at `origin`) the result, parsed against `origin`, has the Location's params followed by the list, and the same
 * origin, pathname and hash; a path stays a path. L5: any other Location, and any Location with an empty list, comes
 * back as given. L6 (decision by melkir (GitHub melkir), 2026-12-05, per cache-key.ts:44-46): a relative Location
 * (`lessons`, `./x`, `../x`, `?x=1`, `#f`, `""`) and the near-relative `https:evil.com` / `https:/evil.com` come back
 * as given. L7 real flow: a visit to `/p/?…` with a tracking pair, moved by the middleware and put back, strips
 * to the key of `/p` with the same other pieces and carries the same list. L8: none of the three throws on any URL,
 * string Location, list, or valid origin. A broken L1 or L7 shows as a store miss and a render on every campaign
 * click; a broken L5 or L6 hands campaign values to another site or turns a relative redirect into a root one.
 *
 * The model splits the raw query on `&` itself and decodes names and values with its own
 * application/x-www-form-urlencoded decoder; only the platform's URL parser is shared, to read the input URL and
 * the returned text as a browser would. Histories build queries from raw units that the parser keeps as written
 * (`%20`, `+`, `~`, `%7e`, `%zz`, `;`, bare names, empty pieces, a leading `?`) and Locations from a list of forms.
 * The drivers call the real functions and record the whole returned URL (href, search, params), the list, whether
 * the same object came back, and any error. Each check compares those with the model at the call's return.
 *
 * Limits. Whether the rest of a same-site Location keeps its bytes (today a whole address is re-serialized, its
 * host lowercased) is not checked beyond L7's query; a Location that already carries a tracking name gets it twice;
 * `igsh`, `mibextid`, `_ga` and `si` are not tracking parameters. Headers trim a Location, so Locations with
 * leading or trailing whitespace appear only under L8. Tracking lists come from decoding, so L4 to L7 hold no lone
 * surrogates; L8 does. L7 reproduces the middleware's Location line (src/middleware.ts:58) rather than running
 * Astro.
 */
import fc from "fast-check";
import { differs, oracleProperty, pass, violation, type Observation } from "@tanstack/oracles";
import { isTrackingParam, withoutTrackingParams, withTrackingParams } from "../src/lib/cache-key";

const SITE = "https://vidalatinajapan.com";
const ORIGINS = [SITE, "http://localhost:4321"] as const;
const DECISION = "Decision by melkir (GitHub melkir), 2026-12-05";

// ---------------------------------------------------------------------------------------------------------------
// The model. It reads the inputs only: the query of the URL handed in (as the platform parsed it) and the Location.

/** The named tracking parameters, as cache-key.test.ts:20 lists them; every `utm_` name tracks too (:16). `photo`, the
 * open photo of a gallery, by decision of melkir (GitHub melkir), 2026-12-08. */
const LISTED = ["photo", "fbclid", "igshid", "gclid", "gbraid", "wbraid", "srsltid", "dclid", "mc_cid", "mc_eid", "msclkid", "ttclid", "twclid", "yclid", "li_fat_id", "_gl", "gad_source", "gad_campaignid"];

/** cache-key.ts:1-6 and the test's near-misses (:38): a name tracks when it begins `utm_` or is listed, case counted. */
function tracks(name: string) {
	return name.slice(0, 4) === "utm_" || LISTED.includes(name);
}

/**
 * application/x-www-form-urlencoded decoding (WHATWG URL, "percent-decode" after `+` → space): `%` and two hex
 * digits is a byte, any other `%` stays, and the bytes read as UTF-8 with replacement, a leading byte-order mark kept
 * ("UTF-8 decode without BOM").
 */
function formDecode(text: string) {
	const bytes: number[] = [];
	const utf8 = new TextEncoder();
	for (let i = 0; i < text.length; ) {
		const hex = text.slice(i + 1, i + 3);
		if (text[i] === "+") {
			bytes.push(0x20);
			i += 1;
		} else if (text[i] === "%" && /^[0-9A-Fa-f]{2}$/.test(hex)) {
			bytes.push(Number.parseInt(hex, 16));
			i += 3;
		} else {
			const char = String.fromCodePoint(text.codePointAt(i) ?? 0);
			bytes.push(...utf8.encode(char));
			i += char.length;
		}
	}
	return new TextDecoder("utf-8", { ignoreBOM: true }).decode(new Uint8Array(bytes));
}

/** A piece of the raw query: its text, its decoded pair (none for an empty piece), and whether it tracks. */
type Piece = { raw: string; pair: [string, string] | null; tracking: boolean };

/** The raw query (from a URL's `search`) cut on `&`, each non-empty piece split at its first `=`. */
function piecesOf(search: string): Piece[] {
	const query = search.slice(1);
	if (query === "") return [];
	return query.split("&").map((raw) => {
		if (raw === "") return { raw, pair: null, tracking: false };
		const at = raw.indexOf("=");
		const name = formDecode(at < 0 ? raw : raw.slice(0, at));
		const value = at < 0 ? "" : formDecode(raw.slice(at + 1));
		return { raw, pair: [name, value], tracking: tracks(name) };
	});
}

const asSearch = (raws: string[]) => (raws.length === 0 || raws.join("&") === "" ? "" : `?${raws.join("&")}`);

/**
 * What stripping owes for one input URL. L1: the query with the tracking pairs cut out, the others' bytes as written,
 * no `&` left by a removed pair, no `?` on an emptied query; an empty piece is kept as written like any other
 * (decision of 2026-12-06): removing a piece removes one `&` with it. L2/L3: the tracking pairs, decoded, and the decoded others, in order.
 */
function strippedOf(href: string) {
	const input = new URL(href);
	const pieces = piecesOf(input.search);
	const kept = pieces.filter((piece) => !piece.tracking);
	const search = asSearch(kept.map((p) => p.raw));
	// The href around the query, as the input had it: everything before the first `?` and from the first `#`.
	const fragmentAt = input.href.indexOf("#");
	const fragment = fragmentAt < 0 ? "" : input.href.slice(fragmentAt);
	const beforeFragment = fragmentAt < 0 ? input.href : input.href.slice(0, fragmentAt);
	const head = beforeFragment.includes("?") ? beforeFragment.slice(0, beforeFragment.indexOf("?")) : beforeFragment;
	return {
		tracked: pieces.some((piece) => piece.tracking),
		search,
		href: head + search + fragment,
		tracking: pieces.filter((p) => p.tracking).map((p) => p.pair),
		others: kept.flatMap((p) => (p.pair ? [p.pair] : [])),
	};
}

/** L4-L6: a same-site Location is a path that starts with `/` but not `//` or `/\`, or a `scheme://` address, at origin. */
function sameSite(location: string, origin: string) {
	const path = location[0] === "/" && location[1] !== "/" && location[1] !== "\\";
	const address = /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(location);
	return (path || address) && URL.parse(location, origin)?.origin === new URL(origin).origin;
}

// ---------------------------------------------------------------------------------------------------------------
// Histories. Queries are made of raw units the URL parser keeps as written, so the input's own query holds them.

/** One piece as written: a name (a head and some units), then `=` and a value when `eq`. */
type RawPiece = { head: string; tail: string[]; eq: boolean; value: string[] };

const UNITS = ["a", "b", "x", "1", "_", "-", ".", "%20", "+", "~", "%7e", "%7E", "%e6%97%a5", "%E6%97%A5", ";", "%zz", "%", "%2", "!", "'", "*", "/", ":", ",", "?", "=", "日", "é", " ", '"', "%26", "%3D", "%2B", "%5F", "%00", "\t", "utm_"];
const UTM_HEADS = ["utm_", "utm_source", "utm_campaign", "utm%5F", "utm%5f", "%75tm_", "utm_%20"];
const ENCODED_LISTED = ["%66bclid", "gcl%69d", "_g%6C"];
// Heads no unit can complete into a tracking name; the lookalikes take no units after them.
const SAFE_HEADS = ["a", "x", "q", "page", "_edit", "UTM_", "Utm_", "%55tm_", "Fbclid", "GCLID", "?", "%3F", "utm-", " utm_", "+utm_"];
const LOOKALIKES = ["utm", "fbclid_x", "gclid2", "xutm_source", "fbclid%00", "li_fat", "mc_", "_g", "igsh", "mibextid", "_ga", "si", "UTM_source", "photos", "Photo", "photo_id"];

const units = (max: number) => fc.array(fc.constantFrom(...UNITS), { maxLength: max });
const none = fc.array(fc.constantFrom(...UNITS), { maxLength: 0 });
const pieceOf = (head: fc.Arbitrary<string>, tail: fc.Arbitrary<string[]>, eq = fc.boolean()) =>
	fc.record({ head, tail, eq, value: units(4) });

const trackingPiece = fc.oneof(
	pieceOf(fc.constantFrom(...LISTED, ...ENCODED_LISTED), none),
	pieceOf(fc.constantFrom(...UTM_HEADS), units(3)),
);
const otherPiece = fc.oneof(pieceOf(fc.constantFrom(...LOOKALIKES), none), pieceOf(fc.constantFrom(...SAFE_HEADS), units(3)));
const emptyPiece = fc.record({ head: fc.constantFrom(""), tail: none, eq: fc.constantFrom(false), value: none });
const emptyName = fc.record({ head: fc.constantFrom(""), tail: none, eq: fc.constantFrom(true), value: units(4) });
const cleanPiece = fc.oneof({ arbitrary: otherPiece, weight: 4 }, emptyPiece, emptyName);
const anyPiece = fc.oneof({ arbitrary: otherPiece, weight: 3 }, { arbitrary: trackingPiece, weight: 2 }, emptyPiece, emptyName);

const render = (piece: RawPiece) => piece.head + piece.tail.join("") + (piece.eq ? `=${piece.value.join("")}` : "");
const query = (pieces: RawPiece[]) => (pieces.length === 0 ? "" : `?${pieces.map(render).join("&")}`);
const fragment = (hash: string[] | null) => (hash === null ? "" : `#${hash.join("")}`);

const PATH_UNITS = ["lessons", "en", "events", "a b", "%7e", "~", "日", "x"];
const HASH_UNITS = ["a", " ", "%20", "?", "&", "=", "#"];
const hashOf = fc.option(fc.array(fc.constantFrom(...HASH_UNITS), { maxLength: 3 }), { nil: null });

/** A visit: path, the pieces before, the tracking pieces, the pieces after, a hash. */
type Visit = { path: string[]; before: RawPiece[]; tracked: RawPiece[]; after: RawPiece[]; hash: string[] | null };
const visit = (side: fc.Arbitrary<RawPiece>, tracked: fc.Arbitrary<RawPiece[]>) =>
	fc.record({
		path: fc.array(fc.constantFrom(...PATH_UNITS), { maxLength: 3 }),
		before: fc.array(side, { maxLength: 12 }),
		tracked,
		after: fc.array(side, { maxLength: 12 }),
		hash: hashOf,
	});
const hrefOf = (v: Visit) => `${SITE}/${v.path.join("/")}${query([...v.before, ...v.tracked, ...v.after])}${fragment(v.hash)}`;

/** States a visit enters, read from the model's pieces of its query. */
function visitStates(href: string) {
	const pieces = piecesOf(new URL(href).search);
	const kept = pieces.filter((p) => !p.tracking);
	const trackedAt = pieces.flatMap((p, i) => (p.tracking ? [i] : []));
	const states = new Set<string>();
	if (pieces.length === 0) states.add("no query");
	if (kept.some((p) => p.pair && !p.raw.includes("="))) states.add("kept bare name");
	if (kept.some((p) => /%[0-9A-Fa-f]{2}|\+|~|;|%(?![0-9A-Fa-f]{2})/.test(p.raw))) states.add("kept escape");
	if (kept[0]?.raw[0] === "?") states.add("kept starts with ?");
	if (pieces.some((p) => p.raw === "")) states.add("empty piece");
	if (trackedAt.length > 0 && kept.every((p) => !p.pair)) states.add("only tracking");
	if (trackedAt.some((i) => pieces.slice(0, i).some((p) => p.pair && !p.tracking) && pieces.slice(i + 1).some((p) => p.pair && !p.tracking))) states.add("tracking between kept");
	if (pieces.some((p) => p.tracking && p.raw.split("=")[0]?.includes("%"))) states.add("encoded tracking name");
	if (LISTED.every((name) => pieces.some((p) => p.pair?.[0] === name))) states.add("every listed name");
	if (kept.some((p) => p.pair && /^(utm|UTM_|igsh|_ga|si|fbclid_x|gclid2|photos|Photo|photo_)/.test(p.pair[0]))) states.add("lookalike name");
	return [...states];
}

// Pieces the constructed histories place; each is a value the piece arbitraries generate.
const BARE: RawPiece = { head: "_edit", tail: [], eq: false, value: [] };
const ESCAPED: RawPiece = { head: "q", tail: [";", "%zz"], eq: true, value: ["%20", "+", "~", "%7e"] };
const QUESTION: RawPiece = { head: "?", tail: ["a"], eq: true, value: ["1"] };
const EMPTY: RawPiece = { head: "", tail: [], eq: false, value: [] };
const UTM: RawPiece = { head: "utm_source", tail: [], eq: true, value: ["a", "b"] };
const ENCODED: RawPiece = { head: "utm%5F", tail: ["x"], eq: true, value: ["1"] };
const LOOKALIKE: RawPiece = { head: "UTM_source", tail: [], eq: true, value: ["1"] };
const cap = (pieces: RawPiece[]) => pieces.slice(0, 12);

// ---------------------------------------------------------------------------------------------------------------
// Drivers. Each calls the real function and records the whole result, or the error it threw.

const errorOf = (error: unknown) => ({ error: error instanceof Error ? `${error.name}: ${error.message}` : String(error) });

function stripDriver(plan: { href: string }, observe: (checkpoint: string, value: unknown) => void) {
	const input = new URL(plan.href);
	try {
		const { url, tracking } = withoutTrackingParams(input);
		observe("stripped", { same: url === input, href: url.href, params: [...url.searchParams], tracking: tracking.map(([n, v]) => [n, v]) });
	} catch (error) {
		observe("stripped", errorOf(error));
	}
}

type Stripped = { same: boolean; href: string; params: [string, string][]; tracking: [string, string][] } | { error: string };
const strippedValue = (trace: ReadonlyArray<Observation>) => trace.find((o) => o.checkpoint === "stripped")?.value as Stripped | undefined;

const withTracked = (trace: ReadonlyArray<Observation>, change: (value: Exclude<Stripped, { error: string }>) => object) =>
	trace.map((o) => (o.checkpoint === "stripped" && !("error" in (o.value as Stripped)) ? { ...o, value: change(o.value as Exclude<Stripped, { error: string }>) } : o));

// ---------------------------------------------------------------------------------------------------------------
// L1 store key.

oracleProperty({
	id: "tracking-params/store-key",
	law: {
		statement:
			"For every request URL with at least one tracking parameter, the stripped URL has the same path, and the same query string as the original with the tracking pairs cut out: every byte of the other pieces kept as written and in order (bare names, %20, ~, lowercase hex, ;, invalid escapes), no & left by a removed pair, and no ? on an emptied query; an empty piece (a=1&&b=2, a trailing &) is a piece and is kept as written; everything else in the URL is unchanged.",
		authority: `${DECISION}: a campaign click keys the same as a direct visit that never had the parameters (cache-key.ts:1-6, worker.ts:8-11, docs/operations.md: the store keys by path and query string). Decision by melkir (GitHub melkir), 2026-12-06: empty pieces are kept as written, so ?a=1&&b=2&utm_source=x strips to ?a=1&&b=2, the same store key as a direct visit.`,
		limits:
			"Paths and hashes come from a short list of units; the host is the site's.",
	},
	owns: ["src/lib/cache-key.ts#withoutTrackingParams"],
	histories: {
		arbitrary: visit(anyPiece, fc.array(trackingPiece, { minLength: 1, maxLength: 3 })),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["kept bare name", "kept escape", "kept starts with ?", "empty piece", "only tracking", "tracking between kept"],
		measured: ["no query", "encoded tracking name", "every listed name", "lookalike name"],
		constructed: [
			{ name: "bare name kept", enters: ["kept bare name"], build: (b): Visit => ({ ...b, before: cap([BARE, ...b.before]) }) },
			{ name: "escapes kept", enters: ["kept escape"], build: (b): Visit => ({ ...b, after: cap([ESCAPED, ...b.after]) }) },
			{ name: "query starts with ?", enters: ["kept starts with ?"], build: (b): Visit => ({ ...b, before: [QUESTION, ...b.before.filter((p) => p.head !== "")].slice(0, 12) }) },
			{ name: "empty pieces", enters: ["empty piece"], build: (b): Visit => ({ ...b, before: cap([BARE, EMPTY, ...b.before]), after: cap([EMPTY, ...b.after, EMPTY]) }) },
			{ name: "only tracking", enters: ["only tracking"], build: (b): Visit => ({ ...b, before: [], after: [] }) },
			{ name: "tracking between kept", enters: ["tracking between kept"], build: (b): Visit => ({ ...b, before: cap([ESCAPED, ...b.before]), after: cap([BARE, ...b.after]) }) },
		],
	},
	resolve: (v) => ({ href: hrefOf(v) }),
	reached: (plan) => visitStates(plan.href),
	model: (plan) => strippedOf(plan.href),
	driver: stripDriver,
	check: (_plan, trace, expected) => {
		const got = strippedValue(trace);
		if (!got || "error" in got) return violation("stripped", `threw or returned nothing: ${JSON.stringify(got)}`, "L1 store key");
		return differs("stripped", "L1 store key", got.href, expected.href, "the stripped URL is not the original with the tracking pairs cut out") ?? pass;
	},
	calibrations: [
		{
			name: "query rebuilt by URLSearchParams",
			law: "L1 store key",
			history: { constructed: "escapes kept" },
			corrupt: (trace) =>
				withTracked(trace, (got) => {
					const url = new URL(got.href);
					url.search = new URLSearchParams(got.params).toString();
					return { ...got, href: url.href };
				}),
		},
		{
			name: "empty pieces dropped",
			law: "L1 store key",
			history: { constructed: "empty pieces" },
			corrupt: (trace) =>
				withTracked(trace, (got) => {
					const url = new URL(got.href);
					url.search = url.search.slice(1).split("&").filter(Boolean).join("&");
					return { ...got, href: url.href };
				}),
		},
		{
			name: "trailing ? left on an emptied query",
			law: "L1 store key",
			history: { constructed: "only tracking" },
			corrupt: (trace) => withTracked(trace, (got) => ({ ...got, href: got.href.replace(/(#.*)?$/, (hash) => `?${hash}`) })),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L2 identity.

oracleProperty({
	id: "tracking-params/identity",
	law: {
		statement: "For every URL with no tracking parameter, withoutTrackingParams returns that same URL object and an empty list.",
		authority: "cache-key.ts:32: \"The same `url` when it had none.\"; cache-key.test.ts:36-41.",
		limits: "Names come from lookalikes and heads no unit completes into a tracking name; the model still classifies each one.",
	},
	owns: ["src/lib/cache-key.ts#withoutTrackingParams"],
	histories: {
		arbitrary: visit(cleanPiece, fc.array(trackingPiece, { maxLength: 0 })),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["no query", "kept bare name", "empty piece", "lookalike name"],
		measured: ["kept escape", "kept starts with ?"],
		constructed: [
			{ name: "no query", enters: ["no query"], build: (b): Visit => ({ ...b, before: [], after: [] }) },
			{ name: "bare name", enters: ["kept bare name"], build: (b): Visit => ({ ...b, before: cap([BARE, ...b.before]) }) },
			// A lone empty piece is the query `?`, which the URL parser empties; after a pair it is `a&`, a piece of its own.
			// It goes first, so `cap` never cuts it off a full list.
			{ name: "empty pieces", enters: ["empty piece"], build: (b): Visit => ({ ...b, before: cap([BARE, EMPTY, ...b.before]) }) },
			{ name: "lookalike", enters: ["lookalike name"], build: (b): Visit => ({ ...b, before: cap([LOOKALIKE, ...b.before]) }) },
		],
	},
	resolve: (v) => ({ href: hrefOf(v) }),
	reached: (plan) => visitStates(plan.href),
	model: (plan) => ({ same: !strippedOf(plan.href).tracked, tracking: strippedOf(plan.href).tracking }),
	driver: stripDriver,
	check: (_plan, trace, expected) => {
		const got = strippedValue(trace);
		if (!got || "error" in got) return violation("stripped", `threw or returned nothing: ${JSON.stringify(got)}`, "L2 identity");
		return differs("stripped", "L2 identity", { same: got.same, tracking: got.tracking }, expected) ?? pass;
	},
	calibrations: [
		{
			name: "a copy instead of the same URL",
			law: "L2 identity",
			history: { constructed: "bare name" },
			corrupt: (trace) => withTracked(trace, (got) => ({ ...got, same: false })),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L3 split.

oracleProperty({
	id: "tracking-params/split",
	law: {
		statement:
			"For every URL, the tracking list is exactly the pairs whose decoded name starts with utm_ or is listed (case-sensitive), in their order, with decoded values; the stripped URL's params are the other pairs, decoded, in their order.",
		authority: "cache-key.ts:1-6 and :32; cache-key.test.ts:7-34 (the list at :20, near-misses at :36-41). Decision by melkir (GitHub melkir), 2026-12-08: photo, the open photo of a gallery, is listed.",
		limits: "The names igsh, mibextid, _ga and si are not tracking parameters; whether they should be is not decided.",
	},
	owns: ["src/lib/cache-key.ts#withoutTrackingParams", "src/lib/cache-key.ts#isTrackingParam"],
	histories: {
		arbitrary: visit(anyPiece, fc.array(trackingPiece, { maxLength: 3 })),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["encoded tracking name", "every listed name", "lookalike name", "tracking between kept"],
		measured: ["no query", "kept bare name", "kept escape", "kept starts with ?", "empty piece", "only tracking"],
		constructed: [
			{ name: "encoded name", enters: ["encoded tracking name"], build: (b): Visit => ({ ...b, tracked: [ENCODED, ...b.tracked].slice(0, 3) }) },
			{
				name: "every listed name",
				enters: ["every listed name"],
				build: (b): Visit => ({ ...b, before: LISTED.slice(0, 9).map((head) => ({ head, tail: [], eq: true, value: ["a"] })), after: LISTED.slice(9).map((head) => ({ head, tail: [], eq: false, value: [] })) }),
			},
			{ name: "lookalike", enters: ["lookalike name"], build: (b): Visit => ({ ...b, before: cap([LOOKALIKE, ...b.before]) }) },
			{ name: "tracking between kept", enters: ["tracking between kept"], build: (b): Visit => ({ ...b, before: cap([BARE, ...b.before]), tracked: [UTM], after: cap([ESCAPED, ...b.after]) }) },
		],
	},
	resolve: (v) => ({ href: hrefOf(v) }),
	reached: (plan) => visitStates(plan.href),
	model: (plan) => ({ tracking: strippedOf(plan.href).tracking, params: strippedOf(plan.href).others }),
	driver: stripDriver,
	check: (_plan, trace, expected) => {
		const got = strippedValue(trace);
		if (!got || "error" in got) return violation("stripped", `threw or returned nothing: ${JSON.stringify(got)}`, "L3 split");
		return differs("stripped", "L3 split", { tracking: got.tracking, params: got.params }, expected) ?? pass;
	},
	calibrations: [
		{
			name: "tracking list out of order",
			law: "L3 split",
			history: { constructed: "every listed name" },
			corrupt: (trace) => withTracked(trace, (got) => ({ ...got, tracking: [...got.tracking].reverse() })),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// Locations: a form, a path, pieces, a hash. The form is text the Location starts with.

type Loc = { form: string; path: string[]; pieces: RawPiece[]; hash: string[] | null };
type PutBack = { loc: Loc; tracking: [string, string][]; origin: string };

const SAME_SITE_FORMS = ["/", "/en/", `${SITE}/`, "HTTPS://VIDALATINAJAPAN.COM/", "https://VidaLatinaJapan.com:443/", "https://u:p@vidalatinajapan.com/", `${SITE}\\`, `${SITE}/en?`];
// `//` and `/\` forms stay as given whatever host they name, the site's included (L5).
const FOREIGN_FORMS = ["//evil.com/", "/\\evil.com/", "//vidalatinajapan.com/", "/\\vidalatinajapan.com/", "//localhost:4321/", "/\\localhost:4321/", "\\\\evil.com/", "\\/evil.com/", "/\t/evil.com/", "http://vidalatinajapan.com/", "https://localhost:4321/", "https://www.vidalatinajapan.com/", "https://example.com/", "HTTPS://EXAMPLE.COM/", "https://vidalatinajapan.com.evil.com/", "https://vidalatinajapan.com@evil.com/", "https:///evil.com/", "https:\\\\evil.com/", "mailto:", "javascript:", "data:,", "tel:", "http://[bad/"];
const RELATIVE_FORMS = ["", "./", "../", "?", "#", "https:evil.com/", "https:/evil.com/", "https:vidalatinajapan.com/", "https:/vidalatinajapan.com/"];
const LOC_PATH_UNITS = ["lessons", "en", "a b", "%7e", "日", ".."];

const locOf = (forms: readonly string[]) =>
	fc.record({ form: fc.constantFrom(...forms), path: fc.array(fc.constantFrom(...LOC_PATH_UNITS), { maxLength: 3 }), pieces: fc.array(anyPiece, { maxLength: 4 }), hash: hashOf });
const locationOf = (l: Loc) => `${l.form}${l.path.join("/")}${query(l.pieces)}${fragment(l.hash)}`;

/** A tracking list as stripping gives it: decoded strings, so no lone surrogates. */
const TEXT_UNITS = ["a", "_", " ", "+", "%", "%20", "&", "=", "#", "?", "/", "日", "é", "\u0000", "\n", "\uFEFF", "%EF%BB%BF"];
const text = fc.oneof(fc.string({ unit: fc.constantFrom(...TEXT_UNITS), maxLength: 5 }), fc.string({ unit: "binary", maxLength: 5 }));
const trackingList = (min: number, max: number) => fc.array(fc.tuple(fc.oneof(fc.constantFrom("utm_source", "fbclid", "gclid", "utm_"), text), text), { minLength: min, maxLength: max });

function putBackDriver(plan: { location: string; tracking: [string, string][]; origin: string }, observe: (checkpoint: string, value: unknown) => void) {
	try {
		observe("put back", { location: withTrackingParams(plan.location, plan.tracking, plan.origin) });
	} catch (error) {
		observe("put back", errorOf(error));
	}
}
const putBackValue = (trace: ReadonlyArray<Observation>) => trace.find((o) => o.checkpoint === "put back")?.value as { location: string } | { error: string } | undefined;
const putBackPlan = (h: PutBack) => ({ location: locationOf(h.loc), tracking: h.tracking, origin: h.origin });
const changeLocation = (trace: ReadonlyArray<Observation>, change: (location: string) => string) =>
	trace.map((o) => (o.checkpoint === "put back" && "location" in (o.value as object) ? { ...o, value: { location: change((o.value as { location: string }).location) } } : o));

function locationStates(plan: { location: string; tracking: [string, string][]; origin: string }) {
	const states = new Set<string>();
	const l = plan.location;
	if (l[0] === "/") states.add(sameSite(l, plan.origin) ? "path" : "slash but foreign");
	else if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(l)) states.add(sameSite(l, plan.origin) ? "whole address" : "other origin");
	else if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(l)) states.add("scheme without //");
	else states.add(l === "" ? "empty" : "relative");
	if (/[?]/.test(l.split("#")[0] ?? "")) states.add("has query");
	if (l.includes("#")) states.add("has hash");
	if (plan.tracking.length === 0) states.add("nothing to put back");
	return [...states];
}

// ---------------------------------------------------------------------------------------------------------------
// L4 round trip.

oracleProperty({
	id: "tracking-params/round-trip",
	law: {
		statement:
			"For every same-site Location (a path starting with / but not // or /\\, or a scheme:// address at origin) and non-empty tracking list, the result parsed against origin has the Location's params followed by the tracking list, equal after decoding and in order, the same origin, pathname and hash, and a path stays a path.",
		authority: "cache-key.ts:42-46 (\"A redirect's `Location` with the tracking parameters put back... Only a location on the same site gets them: a path, or a whole address at `origin`\"); cache-key.test.ts:50-57, :73-84.",
		limits: "Whether the rest of the Location keeps its bytes is not checked here (L7 checks the query on the middleware's Location); a Location that already holds a tracking name gets it again. The origin is the site's.",
	},
	owns: ["src/lib/cache-key.ts#withTrackingParams"],
	histories: {
		arbitrary: fc.record({ loc: locOf(SAME_SITE_FORMS), tracking: trackingList(1, 3), origin: fc.constantFrom(SITE) }),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["path", "whole address", "has query", "has hash"],
		measured: [],
		constructed: [
			{ name: "path with query and hash", enters: ["path", "has query", "has hash"], build: (b): PutBack => ({ ...b, loc: { form: "/en/", path: ["a b"], pieces: [BARE, ESCAPED], hash: ["a"] } }) },
			{ name: "whole address", enters: ["whole address"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "HTTPS://VIDALATINAJAPAN.COM/" } }) },
		],
	},
	resolve: putBackPlan,
	reached: locationStates,
	model: (plan) => {
		const before = new URL(plan.location, plan.origin);
		const params = piecesOf(before.search).flatMap((p) => (p.pair ? [p.pair] : []));
		return { sameSite: sameSite(plan.location, plan.origin), isPath: plan.location[0] === "/", origin: before.origin, pathname: before.pathname, hash: before.hash, params: [...params, ...plan.tracking] };
	},
	driver: putBackDriver,
	check: (plan, trace, expected) => {
		const got = putBackValue(trace);
		if (!expected.sameSite) return violation("put back", `the history's Location is not same-site: ${plan.location}`, "L4 round trip");
		if (!got || "error" in got) return violation("put back", `threw or returned nothing: ${JSON.stringify(got)}`, "L4 round trip");
		const after = URL.parse(got.location, plan.origin);
		if (!after) return violation("put back", `the result does not parse: ${got.location}`, "L4 round trip");
		const stillPath = got.location[0] === "/" && got.location[1] !== "/" && got.location[1] !== "\\";
		const seen = {
			sameSite: true,
			isPath: expected.isPath ? stillPath : false,
			origin: after.origin,
			pathname: after.pathname,
			hash: after.hash,
			params: piecesOf(after.search).flatMap((p) => (p.pair ? [p.pair] : [])),
		};
		return differs("put back", "L4 round trip", seen, expected) ?? pass;
	},
	calibrations: [
		{
			name: "last tracking parameter lost",
			law: "L4 round trip",
			history: { constructed: "path with query and hash" },
			corrupt: (trace) => changeLocation(trace, (l) => l.replace(/&[^&#]*(#|$)/, "$1")),
		},
		{
			name: "path made a whole address",
			law: "L4 round trip",
			history: { constructed: "path with query and hash" },
			corrupt: (trace) => changeLocation(trace, (l) => new URL(l, SITE).href),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L5 untouched.

oracleProperty({
	id: "tracking-params/untouched",
	law: {
		statement: "For every Location that is not same-site (another origin or scheme, //, backslash forms, mailto:, malformed), and for every Location when the tracking list is empty, withTrackingParams returns the Location unchanged.",
		authority: "cache-key.ts:42-46 (\"Any other location is left as it is, and so is the form it was written in\"); cache-key.test.ts:59-68.",
		limits: "Locations with leading or trailing whitespace are left to L8: a Location header never carries them.",
	},
	owns: ["src/lib/cache-key.ts#withTrackingParams"],
	histories: {
		arbitrary: fc.oneof(
			fc.record({ loc: locOf(FOREIGN_FORMS), tracking: trackingList(1, 3), origin: fc.constantFrom(...ORIGINS) }),
			fc.record({ loc: locOf([...SAME_SITE_FORMS, ...FOREIGN_FORMS, ...RELATIVE_FORMS]), tracking: trackingList(0, 0), origin: fc.constantFrom(...ORIGINS) }),
		),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["slash but foreign", "other origin", "scheme without //", "nothing to put back", "path"],
		measured: ["whole address", "relative", "empty", "has query", "has hash"],
		constructed: [
			{ name: "protocol-relative", enters: ["slash but foreign"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "//vidalatinajapan.com/" }, tracking: [["utm_source", "x"]], origin: SITE }) },
			{ name: "backslash", enters: ["slash but foreign"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "/\\vidalatinajapan.com/" }, tracking: [["utm_source", "x"]], origin: SITE }) },
			{ name: "same host, other scheme", enters: ["other origin"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "http://vidalatinajapan.com/" }, tracking: [["fbclid", "a b"]] }) },
			{ name: "mailto", enters: ["scheme without //"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "mailto:" }, tracking: [["gclid", "1"]] }) },
			{ name: "same-site path, empty list", enters: ["path", "nothing to put back"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "/" }, tracking: [], origin: SITE }) },
		],
	},
	resolve: putBackPlan,
	reached: locationStates,
	model: (plan) => ({ location: plan.location }),
	driver: putBackDriver,
	check: (_plan, trace, expected) => differs("put back", "L5 untouched", putBackValue(trace), expected) ?? pass,
	calibrations: [
		{
			name: "params put on another site",
			law: "L5 untouched",
			history: { constructed: "same host, other scheme" },
			corrupt: (trace) => changeLocation(trace, (l) => `${l}?utm_source=x`),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L6 relative untouched.

oracleProperty({
	id: "tracking-params/relative-untouched",
	law: {
		statement: "For every relative Location (no leading /, no scheme: lessons, ./x, ../x, ?x=1, #f, \"\") and the near-relative https:evil.com and https:/evil.com, withTrackingParams returns the Location unchanged.",
		authority: `${DECISION}, per cache-key.ts:44-46 ("Only a location on the same site gets them: a path, or a whole address at \`origin\`. Any other location is left as it is").`,
		limits: "Locations with leading whitespace are left to L8. The origin is the site's.",
	},
	owns: ["src/lib/cache-key.ts#withTrackingParams"],
	histories: {
		arbitrary: fc.record({ loc: locOf(RELATIVE_FORMS), tracking: trackingList(1, 3), origin: fc.constantFrom(SITE) }),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["relative", "empty", "scheme without //"],
		measured: ["has query", "has hash"],
		constructed: [
			{ name: "word", enters: ["relative"], build: (b): PutBack => ({ ...b, loc: { form: "", path: ["lessons"], pieces: b.loc.pieces, hash: b.loc.hash } }) },
			{ name: "empty", enters: ["empty"], build: (b): PutBack => ({ ...b, loc: { form: "", path: [], pieces: [], hash: null } }) },
			{ name: "near-relative", enters: ["scheme without //"], build: (b): PutBack => ({ ...b, loc: { ...b.loc, form: "https:evil.com/" } }) },
		],
	},
	resolve: putBackPlan,
	reached: locationStates,
	model: (plan) => ({ location: plan.location }),
	driver: putBackDriver,
	check: (_plan, trace, expected) => differs("put back", "L6 relative untouched", putBackValue(trace), expected) ?? pass,
	calibrations: [
		{
			name: "resolved to the site root",
			law: "L6 relative untouched",
			history: { constructed: "word" },
			corrupt: (trace) => changeLocation(trace, (l) => new URL(l, SITE).href),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L7 real flow: a visit to /p/?…, the middleware's 301 to /p with the stripped query, the put-back, the next request.

type Flow = { path: string[]; before: RawPiece[]; tracked: RawPiece[]; after: RawPiece[] };
const flowOf = (f: Flow) => ({ href: `${SITE}/${f.path.join("/")}/${query([...f.before, ...f.tracked, ...f.after])}`, page: `${SITE}/${f.path.join("/")}` });

oracleProperty({
	id: "tracking-params/real-flow",
	law: {
		statement:
			"For every visitor URL /p/ with other and tracking params, the middleware's trailing-slash 301 and the Location put back give a next request that strips to the same key as /p with the same other params, carrying the same tracking list.",
		authority: "worker.ts:8-11 (\"A redirect gets the parameters back, so the campaign is still counted\"); src/middleware.ts:52-58; cache-key.test.ts:73-84; and L1's decision.",
		limits: "The middleware's Location line is reproduced, not run through Astro.",
	},
	owns: ["src/lib/cache-key.ts#withoutTrackingParams", "src/lib/cache-key.ts#withTrackingParams"],
	histories: {
		arbitrary: fc.record({
			path: fc.array(fc.constantFrom(...PATH_UNITS), { minLength: 1, maxLength: 3 }),
			before: fc.array(anyPiece, { maxLength: 12 }),
			tracked: fc.array(trackingPiece, { minLength: 1, maxLength: 3 }),
			after: fc.array(anyPiece, { maxLength: 12 }),
		}),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["kept bare name", "kept escape", "empty piece", "only tracking"],
		measured: ["kept starts with ?", "tracking between kept", "encoded tracking name", "every listed name", "lookalike name", "no query"],
		constructed: [
			{ name: "bare name and escapes", enters: ["kept bare name", "kept escape"], build: (b): Flow => ({ ...b, before: cap([BARE, ESCAPED, ...b.before]) }) },
			{ name: "empty pieces", enters: ["empty piece"], build: (b): Flow => ({ ...b, before: cap([BARE, EMPTY, ...b.before]), after: cap([EMPTY, ...b.after]) }) },
			{ name: "campaign only", enters: ["only tracking"], build: (b): Flow => ({ ...b, before: [], after: [] }) },
		],
	},
	resolve: flowOf,
	reached: (plan) => visitStates(plan.href),
	model: (plan) => {
		const expected = strippedOf(plan.href);
		const page = new URL(plan.page);
		// The next request is the page's own address with a query a direct visit would have: the whole href, so a `?`
		// left on an emptied query counts.
		return { href: `${page.origin}${page.pathname}${expected.search}`, tracking: expected.tracking };
	},
	driver: (plan, observe) => {
		try {
			const requested = new URL(plan.href);
			const first = withoutTrackingParams(requested);
			// src/middleware.ts:58, on the stripped URL the Worker asked itself for.
			const location = `${first.url.pathname.replace(/\/+$/, "")}${first.url.search}`;
			const next = new URL(withTrackingParams(location, first.tracking, requested.origin), requested.href);
			const second = withoutTrackingParams(next);
			observe("next request", { href: second.url.href, tracking: second.tracking.map(([n, v]) => [n, v]) });
		} catch (error) {
			observe("next request", errorOf(error));
		}
	},
	check: (_plan, trace, expected) => {
		const got = trace.find((o) => o.checkpoint === "next request")?.value as { href: string; tracking: [string, string][] } | { error: string } | undefined;
		if (!got || "error" in got) return violation("next request", `threw or returned nothing: ${JSON.stringify(got)}`, "L7 real flow");
		return (
			differs("next request", "L7 real flow", got.href, expected.href, "the next request keys apart from a direct visit to the page") ??
			differs("next request", "L7 real flow", got.tracking, expected.tracking) ??
			pass
		);
	},
	calibrations: [
		{
			name: "query re-spelled on the way",
			law: "L7 real flow",
			history: { constructed: "bare name and escapes" },
			corrupt: (trace) =>
				trace.map((o) => {
					const value = o.value as { href: string };
					if (o.checkpoint !== "next request" || !("href" in value)) return o;
					const url = new URL(value.href);
					url.search = new URLSearchParams(url.search).toString();
					return { ...o, value: { ...value, href: url.href } };
				}),
		},
	],
});

// ---------------------------------------------------------------------------------------------------------------
// L8 no throw.

const anyText = (max: number) => fc.string({ unit: fc.oneof(fc.string({ unit: "binary", minLength: 1, maxLength: 1 }), fc.constantFrom("\uD800", "\uDFFF", "/", "\\", "?", "#", "&", "=", "%", ":")), maxLength: max });

oracleProperty({
	id: "tracking-params/no-throw",
	law: {
		statement: "For every URL, string Location, tracking list and valid origin, isTrackingParam, withoutTrackingParams and withTrackingParams return (a boolean, a URL with a list of pairs, a string) without throwing.",
		authority: "worker.ts:51-62: the Worker calls them on every stored-page request and on every redirect it relays; a throw is a failed page.",
		limits: "URLs are the site's with any path, query and hash text; origins are two valid ones.",
	},
	owns: ["src/lib/cache-key.ts"],
	histories: {
		arbitrary: fc.record({ rest: anyText(16), location: anyText(16), tracking: fc.array(fc.tuple(anyText(4), anyText(4)), { maxLength: 3 }), origin: fc.constantFrom(...ORIGINS) }),
		runs: 100,
		fixedSeeds: [20261205],
		states: ["lone surrogate"],
		measured: [],
		constructed: [{ name: "lone surrogates", enters: ["lone surrogate"], build: (b) => ({ ...b, rest: "?utm_\uD800=\uDFFF", location: "/\uD800", tracking: [["u\uD800", "\uDFFF"] as [string, string]] }) }],
	},
	reached: (plan) => (/[\uD800-\uDFFF]/.test(plan.rest + plan.location + plan.tracking.flat().join("")) ? ["lone surrogate"] : []),
	model: () => ({ name: "boolean", stripped: "URL and list", location: "string" }),
	driver: (plan, observe) => {
		try {
			const name = isTrackingParam(plan.location);
			const { url, tracking } = withoutTrackingParams(new URL(`${SITE}/${plan.rest}`));
			const location = withTrackingParams(plan.location, plan.tracking, plan.origin);
			observe("returned", {
				name: typeof name,
				stripped: Object.prototype.toString.call(url) === "[object URL]" && Array.isArray(tracking) && tracking.every((p) => p.length === 2) ? "URL and list" : "something else",
				location: typeof location,
			});
		} catch (error) {
			observe("returned", errorOf(error));
		}
	},
	check: (_plan, trace, expected) => differs("returned", "L8 no throw", trace.find((o) => o.checkpoint === "returned")?.value, expected) ?? pass,
	calibrations: [{ name: "a throw", law: "L8 no throw", history: { constructed: "lone surrogates" }, corrupt: (trace) => trace.map((o) => ({ ...o, value: { error: "TypeError: Invalid URL" } })) }],
});

