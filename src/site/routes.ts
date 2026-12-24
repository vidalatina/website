/**
 * The site's pages and the dashboard lists they read, named once.
 *
 * `astro.config.mjs` builds the stored-page rules from this, the sitemap lists `publicPages`, and edit mode looks
 * for unpublished edits in each of `pageForms` (content/pending.ts). A new page is a line here and
 * its two route files (`src/pages/<path>.astro` and `src/pages/en/<path>.astro`; a test checks they exist).
 *
 * No imports: the Astro config reads this file before the `@/` alias exists.
 */

/** The pages that have a form in the dashboard ("site" holds the texts several pages share). */
export const pageForms = ["home", "lessons", "events", "rental", "corporate", "about", "access", "site"] as const;

/** The collection a page's form is saved in: "venue-hire" would be `page_venue_hire`. */
export const formCollection = (page: string) => `page_${page.replace(/-/g, "_")}`;

/** Every list a public page can show something of: a stored page is cleared when one of them is published. */
export const lists = ["prices", "details", "calendar_changes", "events", "regular_nights", "photos", "month_calendars", "news", ...pageForms.map(formCollection)];

/**
 * The menu of the header and the footer, in the dashboard's Menus: one per language under this name.
 * A stored page is cleared when it changes.
 */
export const siteMenuName = "primary";

/** The pages a visitor can open, as language-neutral paths, in the order the sitemap lists them. */
export const publicPages = ["/", "/lessons", "/events", "/venue-hire", "/corporate", "/about", "/news", "/access"];

/** The pages that show one entry: an event, a news post. */
export const entryPages = ["/events/[slug]", "/news/[slug]"];
