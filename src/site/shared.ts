import { venues } from "@/data/site";
import type { Lang, Venue } from "@/data/types";
import { href } from "@/lib/format";

export const venueList: Venue[] = Object.values(venues);

export const eventHref = (lang: Lang) => (slug: string) => href(`/events/${slug}`, lang);
