import type { ContactInfo } from "@/components/vl/contact/types";
import type { TicketContact } from "@/components/vl/events/TicketPanel";
import { site, venues } from "@/data/site";
import type { Lang, Venue } from "@/data/types";
import { href } from "@/lib/format";

/** Contact facts in the shapes the components take. */
export const contactInfo: ContactInfo = {
	dmUrl: site.instagram.dmUrl,
	instagramHandle: site.instagram.handle.replace(/^@/, ""),
	phone: site.phone,
	phoneHref: site.phoneHref,
	email: site.email,
};

export const ticketContact: TicketContact = {
	dmUrl: site.instagram.dmUrl,
	email: site.email,
	phoneHref: site.phoneHref,
	phone: site.phone,
};

export const venueList: Venue[] = Object.values(venues);

export const eventHref = (lang: Lang) => (slug: string) => href(`/events/${slug}`, lang);
