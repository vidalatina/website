import type { ContactInfo } from "@/components/vl/contact/types";
import type { TicketContact } from "@/components/vl/events/TicketPanel";
import { editOf } from "@/content/sync";
import { site, venues } from "@/data/site";
import type { ContactEdit, Lang, Venue } from "@/data/types";
import { href } from "@/lib/format";

/** Contact facts in the shapes the components take. */
const buildContactInfo = (): ContactInfo => ({
	dmUrl: site.instagram.dmUrl,
	instagramHandle: site.instagram.handle.replace(/^@/, ""),
	phone: site.phone,
	phoneHref: site.phoneHref,
	email: site.email,
});

const buildTicketContact = (): TicketContact => ({
	dmUrl: site.instagram.dmUrl,
	email: site.email,
	phoneHref: site.phoneHref,
	phone: site.phone,
});

export const contactInfo: ContactInfo = buildContactInfo();
export const ticketContact: TicketContact = buildTicketContact();

/** Call after the contact details change, so these two follow. */
export const refreshContact = () => {
	Object.assign(contactInfo, buildContactInfo());
	Object.assign(ticketContact, buildTicketContact());
};

/** In edit mode, the edit attributes of the phone number and the email address (`editOf()`); nothing otherwise. */
export const contactEdit = (lang: Lang): ContactEdit => ({ phone: editOf(lang, site, "phone"), email: editOf(lang, site, "email") });

export const venueList: Venue[] = Object.values(venues);

export const eventHref = (lang: Lang) => (slug: string) => href(`/events/${slug}`, lang);
