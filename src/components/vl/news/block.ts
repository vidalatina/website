/** Readers for a rich-text block's fields, which arrive as the editor saved them: any may be missing or of another type. */
export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
export const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);
export const size = (value: unknown) => (typeof value === "number" && value > 0 ? value : undefined);
