import { type ContentEntry, getEmDashCollection, getEmDashEntry, getMenu, getSiteSettings } from "emdash";
import { menuIn } from "@/components/vl/shell/strings";
import { site } from "@/data/site";
import type { Lang, MenuLink, Shown, Studio } from "@/data/types";
import { emailOf, phoneOf, socialOf, webAddress } from "@/lib/contact";
import { siteMenuName } from "@/site/routes";

/**
 * The studio's contact details (the dashboard's "details" list and Settings › Social), the menu (Menus) and the
 * texts of the shared and Access forms that every page shows. A detail that is missing or not valid is the code's. EmDash keeps each
 * read for the rest of the request, so the layout and a page can both ask.
 */
/** Reads a form entry's texts, each with its edit attribute; a form with no entry gives empty texts. */
const textsOf =
	<D extends object>(entry: ContentEntry<D> | null | undefined) =>
	(field: keyof D & string): Shown => {
		const text: unknown = entry?.data[field];
		return { text: typeof text === "string" ? text : "", edit: entry?.edit[field] };
	};

/**
 * The dashboard's menu in one language, top level only (the header has no room for a second one). Without a
 * menu in that language, or with an empty one, the site keeps the code's: a site with no way to its pages helps
 * nobody. EmDash answers with the other language's menu when one is missing, which is not taken.
 */
const menuOf = (menu: Awaited<ReturnType<typeof getMenu>>, lang: Lang): MenuLink[] => {
	const links = (menu?.locale === lang ? menu.items : [])
		.filter((item) => item.label.trim() && item.url !== "#")
		.map((item) => ({ href: item.url, label: item.label, ...(item.target === "_blank" ? { newTab: true } : {}) }));
	return links.length ? links : menuIn(lang);
};

export async function getStudio(lang: Lang): Promise<Studio> {
	const [details, shared, access, settings, menu] = await Promise.all([
		// One entry per detail for both languages, kept in Japanese, the site's first language.
		getEmDashCollection("details", { locale: "ja" }),
		getEmDashEntry("page_site", "shared", { locale: lang }),
		getEmDashEntry("page_access", "access", { locale: lang }),
		getSiteSettings().catch(() => undefined),
		// The address style is given so the read starts now, with the others. A read that fails stops the page, as the
		// others do: answered with the code's menu, the page would be stored for a day with links the studio removed.
		getMenu(siteMenuName, { locale: lang, trailingSlash: "ignore" }),
	]);
	if (details.error) throw details.error;
	if (shared.error) throw shared.error;
	if (access.error) throw access.error;
	const detail = (key: string) => details.entries.find((entry) => entry.data.key === key);
	const value = (key: string) => detail(key)?.data.value ?? "";
	const phone = phoneOf(value("site.phone")) ?? { phone: site.phone, phoneHref: site.phoneHref };
	const say = textsOf(shared.entry);
	const place = textsOf(access.entry);
	return {
		...phone,
		menu: menuOf(menu, lang),
		email: emailOf(value("site.email")) ?? site.email,
		mapUrl: webAddress(value("site.mapUrl")) ?? site.mapUrl,
		spacemarketUrl: webAddress(value("site.spacemarketUrl")) ?? site.spacemarketUrl,
		social: socialOf(settings?.social),
		edit: { phone: detail("site.phone")?.edit.value, email: detail("site.email")?.edit.value },
		address: place("address"),
		access: place("access"),
		hours: say("hours"),
		headerTagline: say("header_tagline"),
		tagline: say("tagline").text.trim() || site.tagline[lang],
		description: say("description").text.trim() || site.description[lang],
		eventsEmpty: say("events_empty"),
		nights: {
			closedTonight: say("nights_closed_tonight"),
			closedOnDay: say("nights_closed_on_day"),
			privateTonight: say("nights_private_tonight"),
			privateOnDay: say("nights_private_on_day"),
			privateNote: say("nights_private_note"),
			closedNote: say("nights_closed_note"),
			booking: {
				required: say("nights_booking_required"),
				recommended: say("nights_booking_recommended"),
				"walk-in": say("nights_booking_walk_in"),
			},
			chooseDay: say("nights_choose_day"),
		},
	};
}
