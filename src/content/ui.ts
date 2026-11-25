/**
 * The labels written inside the page components (section headings, button names, form labels).
 *
 * Unlike the data in `src/data/`, these modules also run in the browser, inside the hydrated components.
 * Each one registers its table here. On the server the registry offers every label for editing and writes
 * the saved wording into the table. In the browser the page hands over the labels that were changed
 * (`window.__VL_UI__`) before any component loads, and `editable()` applies them, so both sides agree.
 */
export type UiRoot = Record<string, unknown>;

declare global {
	interface Window {
		/** Labels changed in the dashboard, as "name.path" to [Japanese, English]. */
		__VL_UI__?: Record<string, [string, string]>;
	}
}

export const uiRoots: Record<string, UiRoot> = {};

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object";

/** A table keeps its two languages apart at the top: `{ ja: { title }, en: { title } }`. */
export const isTable = (root: UiRoot) => isRecord(root.ja) && isRecord(root.en);

const dig = (from: unknown, path: string[]) =>
	path.reduce<unknown>((node, step) => (isRecord(node) ? node[step] : undefined), from);

/** Writes one label into a registered root. `path` is the part of the key after the root's name. */
export function setUi(root: UiRoot, path: string[], value: [string, string]) {
	const last = path.at(-1);
	if (last === undefined) return;
	if (isTable(root)) {
		const ja = dig(root.ja, path.slice(0, -1));
		const en = dig(root.en, path.slice(0, -1));
		if (isRecord(ja) && typeof ja[last] === "string") ja[last] = value[0];
		if (isRecord(en) && typeof en[last] === "string") en[last] = value[1];
		return;
	}
	const leaf = dig(root, path);
	if (isRecord(leaf) && typeof leaf.ja === "string" && typeof leaf.en === "string") {
		leaf.ja = value[0];
		leaf.en = value[1];
	}
}

/** Registers a component's labels so they can be changed from the dashboard. Returns the same object. */
export function editable<T extends object>(name: string, root: T): T {
	uiRoots[name] = root as UiRoot;
	if (typeof window !== "undefined" && window.__VL_UI__) {
		const prefix = `${name}.`;
		for (const [key, value] of Object.entries(window.__VL_UI__)) {
			if (key.startsWith(prefix)) setUi(root as UiRoot, key.slice(prefix.length).split("."), value);
		}
	}
	return root;
}
