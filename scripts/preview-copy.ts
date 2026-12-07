/**
 * Replaces the preview's database (preview.vidalatinajapan.com, `env.preview` in wrangler.jsonc) with a copy of
 * live. Live is only read. Messages sent through the contact form stay out of the copy.
 * Run with `bun scripts/preview-copy.ts`, then always `bun run deploy:preview`: the import publishes nothing, so
 * pages the preview already stored would keep the old content, and a deploy empties the store.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const live = "vidalatina";
const preview = "vidalatina-preview";
const dir = mkdtempSync(join(tmpdir(), "preview-copy-"));
const dump = join(dir, "live.sql");
const wrangler = (...args: string[]) => execFileSync("bunx", ["wrangler", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

wrangler("d1", "export", live, "--remote", "--output", dump);

const listed: unknown = JSON.parse(
	wrangler("d1", "execute", preview, "--remote", "--json", "--command", "SELECT name, sql FROM sqlite_master WHERE type = 'table'"),
);
const first: unknown = Array.isArray(listed) ? listed[0] : undefined;
const results: unknown = typeof first === "object" && first ? Reflect.get(first, "results") : undefined;
const rows: unknown[] = Array.isArray(results) ? results : [];
/** Each table and the tables it points to (`REFERENCES`), read from how it was created. */
const pointsTo = new Map<string, Set<string>>();
for (const row of rows) {
	const name: unknown = typeof row === "object" && row ? Reflect.get(row, "name") : undefined;
	const create: unknown = typeof row === "object" && row ? Reflect.get(row, "sql") : undefined;
	if (typeof name !== "string" || name.startsWith("_cf_") || name.startsWith("sqlite_")) continue;
	const parents = [...(typeof create === "string" ? create : "").matchAll(/REFERENCES\s+"?([\w]+)"?/gi)].map((match) => match[1] ?? "");
	pointsTo.set(name, new Set(parents.filter((parent) => parent !== name)));
}
// A table goes only once nothing left points to it: the database checks every foreign key at the end.
const tables: string[] = [];
while (pointsTo.size > 0) {
	const free = [...pointsTo.keys()].filter((name) => ![...pointsTo.values()].some((parents) => parents.has(name)));
	if (free.length === 0) throw new Error(`Tables point to each other: ${[...pointsTo.keys()].join(", ")}`);
	for (const name of free) {
		tables.push(name);
		pointsTo.delete(name);
	}
}

const sql = [
	"PRAGMA defer_foreign_keys = true;",
	...tables.map((name) => `DROP TABLE IF EXISTS "${name}";`),
	readFileSync(dump, "utf8"),
	// Every form plugin collection but the forms themselves holds what visitors sent.
	"DELETE FROM _plugin_storage WHERE plugin_id = 'emdash-forms' AND collection != 'forms';",
].join("\n");
const file = join(dir, "preview.sql");
writeFileSync(file, sql);

wrangler("d1", "execute", preview, "--remote", "--yes", "--file", file);
console.log(`${preview} now holds a copy of ${live} (${tables.length} old tables dropped).`);
