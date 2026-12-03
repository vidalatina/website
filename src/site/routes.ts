/**
 * The site's pages and the dashboard lists they read, named once.
 *
 * `astro.config.mjs` builds the stored-page rules from this, the sitemap lists `publicPages`, the registry
 * makes one form per name in `pageForms`, and `sync.ts` reads `syncedLists`. A new page is a line here and
 * its two route files (`src/pages/<path>.astro` and `src/pages/en/<path>.astro`; a test checks they exist).
 *
 * No imports: the Astro config reads this file before the `@/` alias exists.
 */

/** The pages that have a form in the dashboard ("site" holds the texts several pages share). */
export const pageForms = ["home", "schedule", "lessons", "events", "rental", "about", "access", "first-time", "site"] as const;

/** The collection a page's form is saved in: "first-time" is `page_first_time`. */
export const formCollection = (page: string) => `page_${page.replace(/-/g, "_")}`;

/** The dashboard lists the site reads itself, each time something changes (content/sync.ts). */
export const syncedLists = ["prices", "details", "faq", "calendar_changes", "events", "regular_nights", "photos", "month_calendars"] as const;

/** Every list a public page can show something of: a stored page is cleared when one of them is published. */
export const lists = [...syncedLists, "news", ...pageForms.map(formCollection)];

/** The pages a visitor can open, as language-neutral paths, in the order the sitemap lists them. */
export const publicPages = ["/", "/schedule", "/lessons", "/events", "/venue-hire", "/about", "/news", "/access", "/first-time"];

/** The pages that show one entry: an event, a news post. */
export const entryPages = ["/events/[slug]", "/news/[slug]"];
