import { site } from "@/data/site";
import type { Social } from "@/data/types";

/** A full https link, or nothing. */
export const webAddress = (value: string) => (/^https:\/\/\S+$/.test(value.trim()) ? value.trim() : undefined);

/** A Japanese phone number as written, with the link that dials it, or nothing when it is not one. */
export function phoneOf(value: string): { phone: string; phoneHref: string } | undefined {
	const digits = value.replace(/\D/g, "");
	return /^0\d{9,10}$/.test(digits) ? { phone: value.trim(), phoneHref: `tel:+81${digits.slice(1)}` } : undefined;
}

/** An email address, or nothing when it is not one. */
export const emailOf = (value: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? value.trim() : undefined);

// Taken when the module loads, before the dashboard's settings are applied to `site`.
const starting: Social = {
	instagramHandle: site.instagram.handle,
	instagramUrl: site.instagram.url,
	dmUrl: site.instagram.dmUrl,
	facebookUrl: site.facebook.url,
	youtubeUrl: site.youtube.url,
};

/** A full link, or the account name turned into one. */
const accountLink = (value: string | undefined, base: string) => {
	const given = value?.trim();
	if (!given) return undefined;
	return webAddress(given) ?? (/^@?[A-Za-z0-9._-]{1,60}$/.test(given) ? `${base}${given}` : undefined);
};

/**
 * The accounts from Settings › Social. Instagram may be given as a link or as an account name; the profile
 * link and the direct-message link both follow it. An account that is not set, or not readable, is the code's.
 */
export function socialOf(given: { instagram?: string; facebook?: string; youtube?: string } = {}): Social {
	const instagram = given.instagram?.trim() ?? "";
	const name =
		/^@?([A-Za-z0-9._]{1,30})$/.exec(instagram)?.[1] ??
		/^https:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/.exec(instagram)?.[1];
	return {
		...(name
			? { instagramHandle: `@${name}`, instagramUrl: `https://www.instagram.com/${name}/`, dmUrl: `https://ig.me/m/${name}` }
			: { instagramHandle: starting.instagramHandle, instagramUrl: starting.instagramUrl, dmUrl: starting.dmUrl }),
		facebookUrl: accountLink(given.facebook, "https://www.facebook.com/") ?? starting.facebookUrl,
		youtubeUrl: accountLink(given.youtube, "https://www.youtube.com/") ?? starting.youtubeUrl,
	};
}
