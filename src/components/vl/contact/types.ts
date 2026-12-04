import type { ContactEdit } from "@/data/types";

/** How to reach the studio. Pass the values from `src/data/site.ts`. */
export type ContactInfo = {
	/** Opens the Instagram DM thread, such as "https://ig.me/m/vidalatinajapan". */
	dmUrl: string;
	/** Without the @, such as "vidalatinajapan". */
	instagramHandle: string;
	/** As shown, such as "090-8574-3272". */
	phone: string;
	/** Such as "tel:+819085743272". */
	phoneHref: string;
	email: string;
	/** In edit mode, the dashboard fields of the phone number and the email address (`contactEdit()`). */
	edit?: ContactEdit;
};
