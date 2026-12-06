import { sizedPhoto } from "@/lib/photo-sizes";
import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { type ComponentProps, useId, useRef, useState } from "react";
import { SectionHead } from "@/components/vl/home/SectionHead";
import { button, card, focus, ghostButton } from "@/components/vl/home/styles";
import type { EditAttrs, Lang } from "@/data/types";
import { formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CalendarMark, postDate } from "./parts";

export interface BoardPost {
	slug: string;
	href: string;
	title: string;
	summary: string;
	/** ISO date of publication. */
	date?: string;
	/** `edit`: in edit mode, the attribute that opens the post's cover to replace it. */
	cover?: { src: string; width: number; height: number; alt: string; edit?: Record<string, string> };
	/** In edit mode, the attribute of each field shown: title and summary are typed over, the date opens the post. */
	edit?: Partial<Record<"title" | "summary" | "date", Record<string, string>>>;
	/** The language the post is written in. */
	lang: Lang;
	category?: string;
}

export interface BoardTexts {
	listTitle: string;
	empty: string;
	readMore: string;
	recent: string;
	archives: string;
	search: string;
	searchPlaceholder: string;
	showAll: string;
	/** "{filter}" stands for the month. */
	showingMonth: string;
	/** "{filter}" stands for the words searched. */
	showingSearch: string;
	noMatch: string;
	categories: string;
	/** "{filter}" stands for the category. */
	showingCategory: string;
	/** The name of each category, by its value. */
	categoryNames: Record<string, string>;
	/** In edit mode, the dashboard fields of the texts shown whole, by their name here; a category's as `category:<value>`. */
	edit?: Partial<Record<string, EditAttrs>>;
}

type Filter = { kind: "month" | "search" | "category"; value: string } | undefined;

const widgetHead =
	"font-display text-wine dark:text-gold-soft m-0 text-[clamp(21px,4.6vw,26px)] leading-[1.35] after:mt-2.5 after:block after:h-[3px] after:w-14 after:rounded-[2px] after:bg-gold";

const widgetRow =
	"group/row border-border hover:text-highlight data-pressed:text-highlight flex min-h-11 w-full items-center justify-between gap-3 border-t border-dashed bg-transparent px-0.5 py-2.5 text-start font-bold first:border-t-0";
const widgetCount =
	"bg-muted border-border text-highlight group-data-pressed/row:bg-wine group-data-pressed/row:border-wine group-data-pressed/row:text-on-wine group-hover/row:border-gold flex-none rounded-full border px-[11px] py-0.5 text-[13px] font-black";

const monthOf = (date?: string) => date?.slice(0, 7);
const monthLabel = (key: string, lang: Lang) => formatMonth(Number(key.slice(0, 4)), Number(key.slice(5, 7)), lang);

/**
 * The mockup's blog page: the post list, with the recent posts, the monthly archive and a search box beside
 * it on wide screens and under it on narrow ones. The archive and the search filter the list in place.
 */
export function NewsBoard({ lang, posts, texts }: { lang: Lang; posts: BoardPost[]; texts: BoardTexts }) {
	const id = useId();
	const [filter, setFilter] = useState<Filter>();
	const [query, setQuery] = useState("");
	const listRef = useRef<HTMLDivElement>(null);

	const months = [...new Set(posts.flatMap((post) => monthOf(post.date) ?? []))].map((key) => ({
		key,
		count: posts.filter((post) => monthOf(post.date) === key).length,
	}));

	const categories = Object.keys(texts.categoryNames)
		.map((key) => ({ key, count: posts.filter((post) => post.category === key).length }))
		.filter((category) => category.count);

	const words = filter?.kind === "search" ? filter.value.toLocaleLowerCase().split(/\s+/).filter(Boolean) : [];
	const shown = posts.filter((post) => {
		if (filter?.kind === "month") return monthOf(post.date) === filter.value;
		if (filter?.kind === "category") return post.category === filter.value;
		if (filter?.kind === "search") {
			const text = `${post.title} ${post.summary}`.toLocaleLowerCase();
			return words.every((word) => text.includes(word));
		}
		return true;
	});

	const apply = (next: Filter) => {
		setFilter(next);
		if (next?.kind !== "search") setQuery("");
		listRef.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
	};

	const submit: ComponentProps<"form">["onSubmit"] = (event) => {
		event.preventDefault();
		const value = query.trim();
		apply(value ? { kind: "search", value } : undefined);
	};

	const filterText = !filter
		? ""
		: filter.kind === "month"
			? texts.showingMonth.replace("{filter}", monthLabel(filter.value, lang))
			: filter.kind === "category"
				? texts.showingCategory.replace("{filter}", texts.categoryNames[filter.value] ?? filter.value)
				: texts.showingSearch.replace("{filter}", filter.value);

	return (
		<div>
			<SectionHead lang={lang} id={`${id}-title`} title={texts.listTitle} titleEdit={texts.edit?.listTitle} />
			{posts.length ? (
				<div className="grid gap-2 min-[900px]:grid-cols-[minmax(0,1fr)_320px] min-[900px]:items-start min-[900px]:gap-12">
					<div ref={listRef} className="scroll-mt-40">
						<div aria-live="polite">
							{filter ? (
								<div className="bg-muted border-gold mb-[18px] flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2.5 rounded-lg border-[1.5px] border-dashed px-4 py-3">
									<p className="m-0 font-black">{filterText}</p>
									{texts.showAll ? (
										<button
											type="button"
											// In edit mode a click on the label types over it: clearing the filter would take the button away mid-edit.
											onClick={() => texts.edit?.showAll?.["data-emdash-ref"] || apply(undefined)}
											className={cn(ghostButton, "min-h-11 px-5 lift-2 text-[14.5px]")}
										>
											<span {...texts.edit?.showAll}>{texts.showAll}</span>
										</button>
									) : null}
								</div>
							) : null}
						</div>
						{shown.length ? (
							<ul aria-labelledby={`${id}-title`} className="m-0 flex list-none flex-col gap-[18px] p-0">
								{shown.map((post) => (
									<li key={post.slug}>
										<PostCard
											post={post}
											lang={lang}
											readMore={texts.readMore}
											readMoreEdit={texts.edit?.readMore}
											category={post.category ? texts.categoryNames[post.category] : undefined}
											categoryEdit={post.category ? texts.edit?.[`category:${post.category}`] : undefined}
										/>
									</li>
								))}
							</ul>
						) : (
							<p {...texts.edit?.noMatch} className={card}>{texts.noMatch}</p>
						)}
					</div>

					<aside className="mt-[34px] flex flex-col gap-[42px] min-[900px]:mt-0">
						<section aria-labelledby={`${id}-recent`}>
							<h3 {...texts.edit?.recent} id={`${id}-recent`} className={cn(widgetHead, "mb-4")}>
								{texts.recent}
							</h3>
							<ul className="m-0 list-none p-0">
								{posts.slice(0, 5).map((post) => (
									<li
										key={post.slug}
										className="border-border flex items-center gap-3.5 border-t border-dashed py-3 first:border-t-0 first:pt-0.5"
									>
										<Thumb post={post} className="h-[66px] w-[88px] flex-none rounded-lg" />
										<div className="min-w-0 [overflow-wrap:anywhere]">
											<a
												href={post.href}
												lang={post.lang}
												className={cn("text-foreground hover:text-highlight block text-[15.5px] leading-normal font-black no-underline", focus)}
											>
												<span {...post.edit?.title}>{post.title}</span>
											</a>
											{post.date ? (
												<p className="text-muted-foreground m-0 mt-0.5 text-[13px] font-bold" {...post.edit?.date}>{postDate(post.date, lang)}</p>
											) : null}
										</div>
									</li>
								))}
							</ul>
						</section>

						{categories.length ? (
							<section aria-labelledby={`${id}-categories`}>
								<h3 {...texts.edit?.categories} id={`${id}-categories`} className={cn(widgetHead, "mb-4")}>
									{texts.categories}
								</h3>
								<ToggleGroup
									aria-labelledby={`${id}-categories`}
									orientation="vertical"
									value={filter?.kind === "category" ? [filter.value] : []}
									onValueChange={(value) => apply(value[0] ? { kind: "category", value: value[0] } : undefined)}
									className="flex flex-col"
								>
									{categories.map(({ key, count }) => (
										<Toggle key={key} value={key} className={cn(widgetRow, focus)}>
											<span>{texts.categoryNames[key]}</span>
											<span className={widgetCount}>{count}</span>
										</Toggle>
									))}
								</ToggleGroup>
							</section>
						) : null}

						{months.length ? (
							<section aria-labelledby={`${id}-archives`}>
								<h3 {...texts.edit?.archives} id={`${id}-archives`} className={cn(widgetHead, "mb-4")}>
									{texts.archives}
								</h3>
								<ToggleGroup
									aria-labelledby={`${id}-archives`}
									orientation="vertical"
									value={filter?.kind === "month" ? [filter.value] : []}
									onValueChange={(value) => apply(value[0] ? { kind: "month", value: value[0] } : undefined)}
									className="flex flex-col"
								>
									{months.map(({ key, count }) => (
										<Toggle key={key} value={key} className={cn(widgetRow, focus)}>
											<span>{monthLabel(key, lang)}</span>
											<span className={widgetCount}>{count}</span>
										</Toggle>
									))}
								</ToggleGroup>
							</section>
						) : null}

						<section aria-labelledby={`${id}-search`}>
							<h3 {...texts.edit?.search} id={`${id}-search`} className={cn(widgetHead, "mb-4")}>
								{texts.search}
							</h3>
							<form role="search" aria-labelledby={`${id}-search`} onSubmit={submit} className="flex flex-wrap gap-2.5">
								<Input
									type="search"
									aria-label={texts.search}
									placeholder={texts.searchPlaceholder}
									value={query}
									onValueChange={setQuery}
									className={cn(
										"border-input bg-card text-foreground placeholder:text-muted-foreground min-h-12 min-w-0 flex-[1_1_180px] rounded-[10px] border-[1.5px] px-3.5 py-3 text-base",
										focus,
									)}
								/>
								{texts.search ? (
									<Button {...texts.edit?.search} type="submit" className={cn(button, "flex-none")}>
										{texts.search}
									</Button>
								) : null}
							</form>
						</section>
					</aside>
				</div>
			) : (
				<p {...texts.edit?.empty} className={card}>{texts.empty}</p>
			)}
		</div>
	);
}

function Thumb({ post, className }: { post: BoardPost; className?: string }) {
	return post.cover ? (
		<div className={cn("relative overflow-hidden bg-[#111]", className)}>
			<img src={post.cover.src} {...sizedPhoto(post.cover.src, "88px", post.cover.width)} alt="" loading="lazy" {...post.cover.edit} className="absolute inset-0 size-full object-contain" />
		</div>
	) : (
		<div aria-hidden="true" className={cn("bg-muted border-border border", className)} />
	);
}

/** One post in the list, as the mockup's WordPress-style card: the photo to one side, the text beside it. */
function PostCard({
	post,
	lang,
	readMore,
	readMoreEdit,
	category,
	categoryEdit,
}: {
	post: BoardPost;
	lang: Lang;
	readMore: string;
	readMoreEdit?: EditAttrs;
	category?: string;
	categoryEdit?: EditAttrs;
}) {
	const titleId = useId();
	return (
		<article
			aria-labelledby={titleId}
			className="bg-card border-border flex overflow-hidden rounded-lg border shadow-(--shadow-card) [overflow-wrap:anywhere] max-[640px]:flex-col"
		>
			{post.cover ? (
				<div className="relative min-h-[216px] flex-[0_0_33%] bg-[#111] max-[640px]:h-[230px] max-[640px]:min-h-0 max-[640px]:flex-none">
					<img
						src={post.cover.src}
						{...sizedPhoto(post.cover.src, "(min-width: 641px) 340px, 100vw", post.cover.width)}
						width={post.cover.width}
						height={post.cover.height}
						alt={post.cover.alt}
						loading="lazy"
						{...post.cover.edit}
						className="absolute inset-0 size-full object-contain"
					/>
					{category ? (
						<span
							{...categoryEdit}
							lang={lang}
							className="bg-wine text-on-wine absolute end-3 top-3 rounded-full px-3.5 py-1 text-[13px] font-black shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
							{category}
						</span>
					) : null}
				</div>
			) : null}
			<div className="flex min-w-0 flex-auto flex-col px-[22px] py-5" lang={post.lang}>
				<h3 id={titleId} className="font-display m-0 text-[21px] leading-[1.45] [word-break:auto-phrase]">
					<a href={post.href} className={cn("text-foreground hover:text-highlight no-underline", focus)}>
						<span {...post.edit?.title}>{post.title}</span>
					</a>
				</h3>
				<hr className="border-border mt-3 mb-2.5 w-full border-t" />
				{post.date ? (
					<p className="text-muted-foreground m-0 flex items-center gap-[7px] text-sm font-bold" lang={lang}>
						<CalendarMark />
						<time dateTime={post.date} {...post.edit?.date}>{postDate(post.date, lang)}</time>
					</p>
				) : null}
				{/* The list shows the start of a long summary; the post has it whole. */}
				{post.summary ? <p className="mt-2.5 mb-0 line-clamp-4" {...post.edit?.summary}>{post.summary}</p> : null}
				{readMore ? (
					<a
						href={post.href}
						lang={lang}
						className={cn(button, "mt-4 self-end px-6 lift-2.5 text-[14.5px] max-[640px]:self-stretch")}
					>
						<span {...readMoreEdit}>{readMore}</span>
						<span className="sr-only">: {post.title}</span>
					</a>
				) : null}
			</div>
		</article>
	);
}
