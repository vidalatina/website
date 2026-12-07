import type { Lang } from "@/data/types";
import { href } from "@/lib/format";

export const eventHref = (lang: Lang) => (slug: string) => href(`/events/${slug}`, lang);
