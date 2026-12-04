import type { Lang } from "@/data/types";

/** The forms plugin's public route that takes a message (under `/_emdash/`, which the zone's firewall lets through). */
export const submitUrl = "/_emdash/api/plugins/emdash-forms/submit";

/** The plugin's form each language's messages go to (scripts/push-contact-forms.ts creates them). */
export const formIds: Record<Lang, string> = { ja: "contact", en: "contact-en" };
