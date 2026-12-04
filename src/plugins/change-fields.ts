/**
 * Which fields of a calendar change (`calendar_changes`) matter for the kind of change chosen: the Vol.
 * number only for a hotel night, the hours only for a bar-time night (`changeFor()` in src/data/schedule.ts
 * reads nothing else). The dashboard script hides the others while that kind is chosen. A value already
 * typed stays saved, and is used again if the kind is switched back.
 */

/** Each field shown for some kinds only, with those kinds; every other field is always shown. */
export const fieldsByKind: Record<string, readonly string[]> = {
	volume: ["w-osaka", "moxy"],
	start: ["bar-time"],
	end: ["bar-time"],
};

/** Every kind of change, as `changeKinds` in src/data/schedule.ts has them (a test keeps them in step). */
export const kinds = ["closed", "private", "bar-time", "usual", "studio", "w-osaka", "moxy"];

/**
 * The fields to hide for the kind the "What changes" box shows. EmDash shows a choice as its value with a
 * capital letter ("W-osaka", "Bar-time"); a wording that is no kind hides nothing.
 */
export function hiddenChangeFields(shown: string | null | undefined): string[] {
	const kind = shown?.trim().toLowerCase() ?? "";
	if (!kinds.includes(kind)) return [];
	return Object.entries(fieldsByKind)
		.filter(([, kinds]) => !kinds.includes(kind))
		.map(([field]) => field);
}

/** Whether a dashboard address is the editor of a calendar change. */
export const isChangeEditor = (path: string) => /^\/_emdash\/admin\/content\/calendar_changes\/[^/]+\/?$/.test(path);
