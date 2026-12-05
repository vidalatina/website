/**
 * Reading a list kept the way EmDash is built (calendar changes, the weekly schedule, monthly calendars): one
 * entry per language, the Japanese one and its English translation, joined by their translation group. Its texts
 * are each entry's own fields; the rest (a date, an order) is shared, and EmDash copies it to the other language
 * on publish.
 *
 * Apart from sync.ts, which reads the database, so the tests can run it in a browser.
 */
import type { Lang } from "@/data/types";
import { textOf } from "@/lib/format";

/** A table row as sync.ts reads it: what this needs of one. */
export type TranslatedRow = Record<string, unknown> & { locale: string; translationGroup: string };

/** The entries of the list, each with its row in each language it has one in. */
export function translated<T extends TranslatedRow>(list: T[]): Partial<Record<Lang, T>>[] {
	const groups = new Map<string, Partial<Record<Lang, T>>>();
	for (const row of list) {
		if (row.locale !== "ja" && row.locale !== "en") continue;
		const group = groups.get(row.translationGroup) ?? {};
		group[row.locale] = row;
		groups.set(row.translationGroup, group);
	}
	return [...groups.values()];
}

/** A text of an entry in both languages, each falling back to the other; nothing when both are empty. */
export function eachLanguage(rows: Partial<Record<Lang, TranslatedRow>>, field: string) {
	const ja = textOf(rows.ja?.[field]);
	const en = textOf(rows.en?.[field]);
	return ja || en ? { ja: ja || en, en: en || ja } : undefined;
}

/**
 * Where a text of an entry is saved, in each language it has an entry in: what an edit attribute names. A
 * language without its own entry names nothing, so its page does not offer the other language's text for
 * typing over.
 */
export function eachEntry(rows: Partial<Record<Lang, TranslatedRow>>, field: string): Partial<Record<Lang, { id: string; field: string }>> {
	const found: Partial<Record<Lang, { id: string; field: string }>> = {};
	for (const lang of ["ja", "en"] as const) {
		const id = rows[lang]?.id;
		if (typeof id === "string") found[lang] = { id, field };
	}
	return found;
}

/** Fields that belong to the row itself, never to what both languages share. */
const ownFields = new Set(["id", "slug", "locale", "status", "translationGroup", "translation_group", "hasDraft", "draftAt", "published"]);

/** A stored value as data: a table row holds a list or a date as text, a draft holds it parsed. */
const asData = (value: unknown) => {
	if (typeof value !== "string" || !/^[[{]/.test(value)) return JSON.stringify(value ?? null);
	try {
		return JSON.stringify(JSON.parse(value));
	} catch {
		return JSON.stringify(value);
	}
};

/**
 * The entry's values that both languages share (an amount, a date, a section), as a page shows them. They
 * are the same in both entries once published, since EmDash copies them on publish. Before that, an edit
 * waits in the one entry it was made in: on an editor's page, where the rows carry their unpublished
 * edits (`hasDraft`, with the `published` row beside them), a shared value the other language's edit
 * changed is taken from it, unless the main entry's own edit changed it later. `texts` are the entry's
 * own fields, each language's, which are never taken from the other.
 */
export function sharedOf<T extends TranslatedRow>(rows: Partial<Record<Lang, T>>, texts: readonly string[]): T | undefined {
	const main = rows.ja ?? rows.en;
	const other = rows.ja ? rows.en : undefined;
	if (!main || !other?.hasDraft) return main;
	const changed = (row: T, field: string) => {
		const published = row.published as Record<string, unknown> | undefined;
		return !!row.hasDraft && !!published && asData(row[field]) !== asData(published[field]);
	};
	const newer = String(other.draftAt ?? "") > String(main.draftAt ?? "");
	const merged: Record<string, unknown> = { ...main };
	for (const field of Object.keys(other)) {
		if (ownFields.has(field) || texts.includes(field) || !changed(other, field)) continue;
		if (!changed(main, field) || newer) merged[field] = other[field];
	}
	return merged as T;
}

/**
 * One row per entry of a list that is the same in both languages (the contact details). A translation
 * added from the Translations panel is only a copy: the Japanese row stands for the entry, or whichever
 * row there is.
 */
export function oneRowEach<T extends TranslatedRow>(list: T[]): T[] {
	const found = new Map<string, T>();
	for (const row of list) {
		const kept = found.get(row.translationGroup);
		if (!kept || (kept.locale !== "ja" && row.locale === "ja")) found.set(row.translationGroup, row);
	}
	return [...found.values()];
}

/** The entries of a list with one entry per language, by their `key` (prices and photos are picked by it). */
export function byKey<T extends TranslatedRow>(list: T[]): Map<string, Partial<Record<Lang, T>>> {
	return new Map(
		translated(list).flatMap((rows) => {
			const key = textOf((rows.ja ?? rows.en)?.key);
			return key ? [[key, rows] as const] : [];
		}),
	);
}
