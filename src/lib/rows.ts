import type { L10n, Lang, Shown } from "@/data/types";

const cell = (row: object, key: string): string => {
	const value: unknown = Reflect.get(row, key);
	return typeof value === "string" ? value.trim() : "";
};

/**
 * The texts of a list field (rows holding `<column>_ja` and `<column>_en`) in one language. A row written in one
 * language only shows that language's words; an empty row is left out.
 */
export const rowTexts = (value: unknown, lang: Lang, column = "text"): string[] => {
	const other: Lang = lang === "ja" ? "en" : "ja";
	const rows: unknown[] = Array.isArray(value) ? value : [];
	return rows.flatMap((row) => {
		if (typeof row !== "object" || row === null) return [];
		const text = cell(row, `${column}_${lang}`) || cell(row, `${column}_${other}`);
		return text ? [text] : [];
	});
};

/** A text kept in both languages (a price's name, a venue's), in one, with its edit attribute. */
export const shownIn = (value: L10n, lang: Lang): Shown => ({ text: value[lang], edit: value.edit });
