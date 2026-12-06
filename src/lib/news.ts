import { getEmDashCollection, getTranslations } from "emdash";
import { sizeOf } from "@/data/photos";
import type { Lang } from "@/data/types";
import { imageSrc } from "@/lib/event-records";
import { href, osakaDay } from "@/lib/format";

export interface NewsItem {
	slug: string;
	title: string;
	summary: string;
	/** ISO date of the post, in Osaka time: the date set on it, or else the day it was published. */
	date?: string;
	category?: NewsCategory;
	/** `edit`: in edit mode, EmDash's attribute that opens the post's cover to replace it. */
	cover?: { src: string; width: number; height: number; alt: string; edit?: Record<string, string> };
	/** In edit mode, EmDash's attribute for each field the list shows: a click types over the title or summary, or opens the post for its date. */
	edit?: Partial<Record<"title" | "summary" | "date", Record<string, string>>>;
	/** The language the post is written in, when it is not the page's. */
	lang: Lang;
	/** When the post last changed, as an ISO date and time. */
	updated?: string;
	/** The post's address in each language it is published in: a translation can have a slug of its own. */
	addresses: Partial<Record<Lang, string>>;
}

const newsCategories = ["announcement", "report"] as const;
export type NewsCategory = (typeof newsCategories)[number];
const categoryOf = (value: unknown) => newsCategories.find((category) => category === value);

/** The day a post is dated: editors can set one (to post about something earlier), or it is the publishing day. */
export const dateOf = (record: { date?: Date | string | null; publishedAt?: Date | string | null }) => day(record.date || record.publishedAt);

interface NewsRecord {
	slug: string | null;
	locale: string;
	translationGroup: string;
	title: string;
	summary?: string | null;
	cover?: { src?: string; alt?: string; width?: number; height?: number; meta?: { storageKey?: unknown } } | null;
	publishedAt?: Date | string | null;
	updatedAt?: Date | string | null;
	date?: Date | string | null;
	category?: string | null;
	/** In edit mode: EmDash's attribute for each field the pages show (not stored fields). */
	edits?: Partial<Record<(typeof shownFields)[number], Record<string, string>>>;
}

const shownFields = ["title", "summary", "date", "cover"] as const;

const day = (value: Date | string | null | undefined) =>
	value ? osakaDay(value) : undefined;

/** The cover photo of a post in the shape the pages draw. */
export function coverOf(record: Pick<NewsRecord, "cover" | "title">) {
	const src = record.cover ? imageSrc(record.cover) : undefined;
	if (!record.cover || !src) return undefined;
	// Saved without a size (one of the site's own pictures, picked in the dashboard): its size from the photo list.
	const { width, height } =
		record.cover.width && record.cover.height ? { width: record.cover.width, height: record.cover.height } : (sizeOf(src) ?? { width: 1600, height: 1000 });
	return { src, width, height, alt: record.cover.alt || record.title };
}

const withEdit = <T extends object>(cover: T | undefined, edit: Record<string, string> | undefined) =>
	cover && edit ? { ...cover, edit } : cover;

/**
 * The published posts, newest first. A post written in one language only shows on both sites,
 * as events do; one with a translation shows in the page's language.
 */
export async function loadNews(lang: Lang, limit = 50): Promise<NewsItem[]> {
	try {
		const lists = await Promise.all(
			(["ja", "en"] as const).map((locale) =>
				getEmDashCollection("news" as never, { locale, status: "published", orderBy: { published_at: "desc" }, limit }),
			),
		);
		// In edit mode an entry also carries EmDash's attributes per field. Those of the fields the list shows are
		// kept, as plain objects (they go to a component in the browser), so a click edits this post's own field.
		const records = lists.flatMap((list) =>
			list.entries.map((entry) => {
				const data = entry.data as unknown as NewsRecord;
				const edit = (entry as { edit?: Record<string, Record<string, string> | undefined> }).edit;
				const edits = Object.fromEntries(shownFields.flatMap((field) => (edit?.[field] ? [[field, { ...edit[field] }]] : [])));
				return Object.keys(edits).length ? { ...data, edits } : data;
			}),
		);
		const groups = new Map<string, Partial<Record<Lang, NewsRecord>>>();
		for (const record of records) {
			if (!record.slug || (record.locale !== "ja" && record.locale !== "en")) continue;
			groups.set(record.translationGroup, { ...groups.get(record.translationGroup), [record.locale]: record });
		}
		return [...groups.values()]
			.flatMap((group) => {
				const record = group[lang] ?? group.ja ?? group.en;
				if (!record?.slug) return [];
				return [
					{
						slug: record.slug,
						title: record.title,
						summary: record.summary?.trim() ?? "",
						date: dateOf(record),
						category: categoryOf(record.category),
						cover: withEdit(coverOf(record), record.edits?.cover),
						edit: record.edits && { title: record.edits.title, summary: record.edits.summary, date: record.edits.date },
						lang: record.locale as Lang,
						updated: record.updatedAt ? new Date(record.updatedAt).toISOString() : undefined,
						addresses: Object.fromEntries(
							(["ja", "en"] as const).flatMap((locale) => {
								const slug = group[locale]?.slug;
								return slug ? [[locale, href(`/news/${slug}`, locale)]] : [];
							}),
						),
					},
				];
			})
			.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
			.slice(0, limit);
	} catch {
		// A site without the News list yet simply has no posts.
		return [];
	}
}

/**
 * The address of a post in each language it is published in. A post written in one language only is shown
 * on both sites, but it is one text: search engines are given the address in its own language. A
 * translation can have an address of its own, so the other language is looked up, not assumed.
 */
export async function newsAddresses(id: string): Promise<Partial<Record<Lang, string>>> {
	const found: Partial<Record<Lang, string>> = {};
	try {
		const { translations } = await getTranslations("news", id);
		for (const { locale, slug, status } of translations) {
			if ((locale === "ja" || locale === "en") && slug && status === "published") found[locale] = href(`/news/${slug}`, locale);
		}
	} catch {
		// Without the answer the page names itself, as any other page does.
	}
	return found;
}
