import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { type BoardPost, NewsBoard } from "./NewsBoard";

const texts = {
	listTitle: "Blog Posts",
	empty: "Nothing has been posted yet.",
	readMore: "Read more",
	recent: "Recent Posts",
	archives: "Archives",
	search: "Search",
	searchPlaceholder: "Enter a keyword",
	showAll: "Show all",
	showingMonth: "Posts from {filter}",
	showingSearch: "Results for “{filter}”",
	noMatch: "No posts match.",
	categories: "Categories",
	showingCategory: "Posts in “{filter}”",
	categoryNames: { announcement: "Announcements", report: "Report" },
};

const posts: BoardPost[] = [
	{ slug: "w", href: "/en/news/w", title: "W Osaka night", summary: "Salsa on 11 December.", date: "2026-11-23", lang: "en", category: "announcement" },
	{ slug: "party", href: "/en/news/party", title: "Thank you for the party", summary: "Our anniversary.", date: "2026-10-23", lang: "en", category: "report" },
	{ slug: "welcome", href: "/en/news/welcome", title: "Welcome, beginners", summary: "No partner needed.", date: "2026-09-22", lang: "en" },
];

const titles = (screen: Awaited<ReturnType<typeof render>>) =>
	[...screen.container.querySelectorAll("article h3")].map((h) => h.textContent);

describe("NewsBoard", () => {
	test("a category in the side list narrows the posts to it", async () => {
		const screen = await render(<NewsBoard lang="en" posts={posts} texts={texts} />);
		await userEvent.click(screen.getByRole("button", { name: /Report/ }));
		expect(titles(screen)).toEqual(["Thank you for the party"]);
		await expect.element(screen.getByText("Posts in “Report”")).toBeVisible();
		await userEvent.click(screen.getByRole("button", { name: "Show all" }));
		expect(titles(screen)).toHaveLength(3);
	});

	test("lists every post with a Read more link, the recent posts and the months", async () => {
		const screen = await render(<NewsBoard lang="en" posts={posts} texts={texts} />);
		expect(titles(screen)).toEqual(["W Osaka night", "Thank you for the party", "Welcome, beginners"]);
		await expect.element(screen.getByRole("link", { name: /^Read more.*W Osaka night$/ })).toHaveAttribute("href", "/en/news/w");
		await expect.element(screen.getByRole("heading", { name: "Recent Posts" })).toBeVisible();
		await expect.element(screen.getByRole("button", { name: /October 2026/ })).toHaveAttribute("aria-pressed", "false");
		await expect.element(screen.getByText("23 November 2026").first()).toBeVisible();
	});

	test("a month in the archive filters the list, and Show all brings everything back", async () => {
		const screen = await render(<NewsBoard lang="en" posts={posts} texts={texts} />);
		await userEvent.click(screen.getByRole("button", { name: /October 2026/ }));
		expect(titles(screen)).toEqual(["Thank you for the party"]);
		await expect.element(screen.getByText("Posts from October 2026")).toBeVisible();
		await expect.element(screen.getByRole("button", { name: /October 2026/ })).toHaveAttribute("aria-pressed", "true");
		await userEvent.click(screen.getByRole("button", { name: "Show all" }));
		expect(titles(screen)).toHaveLength(3);
	});

	test("search keeps the posts whose title or summary hold every word", async () => {
		const screen = await render(<NewsBoard lang="ja" posts={posts} texts={texts} />);
		await userEvent.fill(screen.getByRole("searchbox", { name: "Search" }), "partner");
		await userEvent.keyboard("{Enter}");
		expect(titles(screen)).toEqual(["Welcome, beginners"]);
		await userEvent.fill(screen.getByRole("searchbox", { name: "Search" }), "nothing like this");
		await userEvent.click(screen.getByRole("button", { name: "Search" }));
		await expect.element(screen.getByText("No posts match.")).toBeVisible();
	});

	test("in edit mode a post's title, date, summary and cover each carry that post's own field, in the list and the side list", async () => {
		const ref = (field: string) => ({ "data-emdash-ref": JSON.stringify({ collection: "news", id: "post-w", field }) });
		const edited: BoardPost = {
			...posts[0]!,
			cover: { src: "/flyers/w.jpg", width: 1080, height: 1920, alt: "W Osaka night", edit: ref("cover") },
			edit: { title: ref("title"), summary: ref("summary"), date: ref("date") },
		};
		const screen = await render(<NewsBoard lang="en" posts={[edited]} texts={texts} />);
		const card = screen.container.querySelector("article") as HTMLElement;
		const fieldOf = (text: string) => {
			const el = [...card.querySelectorAll("[data-emdash-ref]")].find((node) => node.textContent === text);
			return el && JSON.parse(el.getAttribute("data-emdash-ref") ?? "{}").field;
		};
		expect(fieldOf("W Osaka night")).toBe("title");
		expect(fieldOf("Salsa on 11 December.")).toBe("summary");
		expect(fieldOf("23 November 2026")).toBe("date");
		expect(JSON.parse(card.querySelector("img")?.getAttribute("data-emdash-ref") ?? "{}").field).toBe("cover");
		// The same post in the side list of recent posts.
		const recent = screen.container.querySelector("aside li") as HTMLElement;
		const refs = [...recent.querySelectorAll("[data-emdash-ref]")].map((el) => JSON.parse(el.getAttribute("data-emdash-ref") ?? "{}").field);
		expect(refs).toEqual(["cover", "title", "date"]);
	});

	test("with no posts, says so and leaves out the sidebar", async () => {
		const screen = await render(<NewsBoard lang="en" posts={[]} texts={texts} />);
		await expect.element(screen.getByText("Nothing has been posted yet.")).toBeVisible();
		expect(screen.container.querySelector("aside")).toBeNull();
	});
});
