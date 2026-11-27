import { ContactForm } from "@/components/vl/contact/ContactForm";
import type { ContactInfo } from "@/components/vl/contact/types";
import type { Lang } from "@/data/types";

/** The contact form on the access page. */
export function AccessMessage({ lang, contact }: { lang: Lang; contact: ContactInfo }) {
	return <ContactForm lang={lang} contact={contact} />;
}
