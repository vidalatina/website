import type { AstroCookies } from "astro";

/**
 * Whether this page is for a signed-in editor in edit mode: it then shows the unpublished drafts, and
 * every text can be clicked (see marks.ts). EmDash's toolbar sets the cookie; the middleware, the layout
 * and any view that draws a text differently for typing over ask here.
 */
export const isEditing = ({ locals, cookies }: { locals: App.Locals; cookies: AstroCookies }) =>
	!!locals.user && cookies.get("emdash-edit-mode")?.value === "true";
