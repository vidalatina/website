import { getEmDashCollection, getEmDashEntry, getSiteSettings } from "emdash";
import { site } from "@/data/site";
import type { EditAttrs, Lang, Shown, Studio } from "@/data/types";
import { emailOf, phoneOf, socialOf, webAddress } from "@/lib/contact";

/**
 * The studio's contact details (the dashboard's "details" list and Settings › Social) and the texts of the shared
 * and Access forms that every page shows. A detail that is missing or not valid is the code's. EmDash keeps each
 * read for the rest of the request, so the layout and a page can both ask.
 */
export async function getStudio(lang: Lang): Promise<Studio> {
	const [details, shared, access, settings] = await Promise.all([
		// One entry per detail for both languages, kept in Japanese, the site's first language.
		getEmDashCollection("details", { locale: "ja" }),
		getEmDashEntry("page_site", "shared", { locale: lang }),
		getEmDashEntry("page_access", "access", { locale: lang }),
		getSiteSettings().catch(() => undefined),
	]);
	if (details.error) throw details.error;
	if (shared.error) throw shared.error;
	if (access.error) throw access.error;
	const detail = (key: string) => details.entries.find((entry) => entry.data.key === key);
	const value = (key: string) => detail(key)?.data.value ?? "";
	const phone = phoneOf(value("site.phone")) ?? { phone: site.phone, phoneHref: site.phoneHref };
	const texts = shared.entry?.data;
	const edits = shared.entry?.edit;
	const shownOf = (text: string | undefined, edit: EditAttrs | undefined): Shown => ({ text: text ?? "", edit });
	return {
		...phone,
		email: emailOf(value("site.email")) ?? site.email,
		mapUrl: webAddress(value("site.mapUrl")) ?? site.mapUrl,
		spacemarketUrl: webAddress(value("site.spacemarketUrl")) ?? site.spacemarketUrl,
		social: socialOf(settings?.social),
		edit: { phone: detail("site.phone")?.edit.value, email: detail("site.email")?.edit.value },
		address: shownOf(access.entry?.data.address, access.entry?.edit.address),
		access: shownOf(access.entry?.data.access, access.entry?.edit.access),
		hours: shownOf(texts?.hours, edits?.hours),
		headerTagline: shownOf(texts?.header_tagline, edits?.header_tagline),
		tagline: texts?.tagline?.trim() || site.tagline[lang],
		description: texts?.description?.trim() || site.description[lang],
		eventsEmpty: shownOf(texts?.events_empty, edits?.events_empty),
		nights: {
			closedTonight: shownOf(texts?.nights_closed_tonight, edits?.nights_closed_tonight),
			closedOnDay: shownOf(texts?.nights_closed_on_day, edits?.nights_closed_on_day),
			privateTonight: shownOf(texts?.nights_private_tonight, edits?.nights_private_tonight),
			privateOnDay: shownOf(texts?.nights_private_on_day, edits?.nights_private_on_day),
			privateNote: shownOf(texts?.nights_private_note, edits?.nights_private_note),
			closedNote: shownOf(texts?.nights_closed_note, edits?.nights_closed_note),
			booking: {
				required: shownOf(texts?.nights_booking_required, edits?.nights_booking_required),
				recommended: shownOf(texts?.nights_booking_recommended, edits?.nights_booking_recommended),
				"walk-in": shownOf(texts?.nights_booking_walk_in, edits?.nights_booking_walk_in),
			},
			chooseDay: shownOf(texts?.nights_choose_day, edits?.nights_choose_day),
		},
	};
}
