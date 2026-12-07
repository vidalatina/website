import { copy } from "@/data/copy";
import { site } from "@/data/site";
import { nightTexts } from "@/components/vl/schedule/test-fixtures";
import type { Contact, Lang, Studio } from "@/data/types";

/** How to reach the studio, as `getStudio()` gives it outside edit mode. */
export const contact: Contact = {
	phone: site.phone,
	phoneHref: site.phoneHref,
	email: site.email,
	social: {
		instagramHandle: site.instagram.handle,
		instagramUrl: site.instagram.url,
		dmUrl: site.instagram.dmUrl,
		facebookUrl: site.facebook.url,
		youtubeUrl: site.youtube.url,
	},
	edit: {},
};

/** The studio in one language, as `getStudio()` gives it outside edit mode. */
export const studioIn = (lang: Lang): Studio => ({
	...contact,
	mapUrl: site.mapUrl,
	spacemarketUrl: site.spacemarketUrl,
	address: { text: site.address[lang] },
	access: { text: site.access[lang] },
	hours: { text: site.hours[lang] },
	headerTagline: { text: copy.shared.header.tagline[lang] },
	tagline: site.tagline[lang],
	description: site.description[lang],
	eventsEmpty: { text: copy.shared.events.empty[lang] },
	nights: nightTexts(lang),
});
