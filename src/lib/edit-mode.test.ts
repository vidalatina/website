import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { markOf } from "@/content/marks";
import editScript from "@/lib/edit-mode.js?raw";
import toolbarScript from "@/lib/toolbar-after-swap.js?raw";
// EmDash's own script, as shipped: the one the layout's script looks for after a page swap.
import emdashBootstrap from "/node_modules/emdash/src/visual-editing/toolbar-bootstrap.ts?raw";

const defs = [
	{ collection: "page_home", id: "home-en", field: "title", text: "Welcome" },
	{ collection: "page_home", id: "home-en", field: "intro", text: "Come and dance" },
	{ collection: "page_home", id: "home-en", field: "note", text: "A long note that the page cuts short" },
	{ collection: "prices", id: "price-1", field: "name_en", text: "One class" },
	{ collection: "page_site", id: "site-en", field: "menu", text: "Lessons" },
	{ collection: "page_home", id: "home-en", field: "bullet", text: "Bring shoes" },
	{ collection: "page_home", id: "home-en", field: "gone", text: "" },
	{ collection: "page_about", id: "about-en", field: "title", text: "About" },
];
const m = (n: number) => markOf(n);
const refOf = (id: string) => JSON.parse(document.getElementById(id)?.getAttribute("data-emdash-ref") ?? "null");

let root: HTMLElement;

beforeAll(() => {
	root = document.createElement("div");
	root.innerHTML = `
		<nav><a id="menu" href="/lessons">Lessons${m(4)}</a></nav>
		<main>
			<h1 id="title">Welcome${m(0)}</h1>
			<p id="two">Come and dance${m(1)} · One class${m(3)}</p>
			<p id="cut">A long note that…${m(2)}</p>
			<li id="bullet"><span aria-hidden="true"></span>Bring shoes${m(5)}</li>
			<p id="gone">${m(6)}</p>
			<div id="amount" data-vl-edit="prices:one-class:amount"><span id="inside">One class${m(3)}</span> ¥2,000</div>
			<img id="photo" src="/photos/floor.jpg" alt="Welcome${m(0)}" />
			<a id="link" href="/en/about">About us</a>
			<a id="anchor" href="${location.pathname}#faq">Questions</a>
		</main>
		<script type="application/json" id="vl-marks">${JSON.stringify(defs)}</script>
		<script type="application/json" id="vl-entries">${JSON.stringify({ prices: { "one-class": "price-1" } })}</script>
		<script type="application/json" id="vl-photos">${JSON.stringify({ "/photos/floor.jpg": "photo-1" })}</script>
		<script type="application/json" id="vl-pending">${JSON.stringify([
			{ collection: "page_home", id: "home-en" },
			{ collection: "page_about", id: "about-en" },
		])}</script>`;
	document.body.appendChild(root);
	new Function(editScript)();
});

afterAll(() => root.remove());

describe("edit mode marks the page", () => {
	test("a text that fills its element is offered for typing over, and its mark is taken out", () => {
		expect(refOf("title")).toEqual({ collection: "page_home", id: "home-en", field: "title" });
		expect(document.getElementById("title")?.textContent).toBe("Welcome");
	});

	test("two texts in one element, a text cut short and a menu link are left alone, without their marks", () => {
		for (const id of ["two", "cut", "menu"]) {
			expect(refOf(id), id).toBeNull();
			expect(document.getElementById(id)?.textContent, id).not.toContain("⁣");
		}
	});

	test("words beside a bullet get an element of their own to be typed over", () => {
		const words = document.querySelector("#bullet > span:not([aria-hidden])");
		expect(words?.textContent).toBe("Bring shoes");
		expect(JSON.parse(words?.getAttribute("data-emdash-ref") ?? "null")).toMatchObject({ field: "bullet" });
	});

	test("an emptied text says it can be written again", () => {
		expect(refOf("gone")).toMatchObject({ field: "gone" });
		expect(document.getElementById("gone")?.getAttribute("data-vl-empty")).toBeTruthy();
	});

	test("an amount opens its entry, and the words inside it are not offered one by one", () => {
		expect(refOf("amount")).toEqual({ collection: "prices", id: "price-1", field: "amount" });
		expect(refOf("inside")).toBeNull();
	});

	test("a photo is found by its address, and its description loses the mark", () => {
		expect(refOf("photo")).toEqual({ collection: "photos", id: "photo-1", field: "image" });
		expect(document.getElementById("photo")?.getAttribute("alt")).toBe("Welcome");
	});

	test("only the entries this page shows are offered for publishing", () => {
		const offered = [...document.querySelectorAll("span[hidden][data-emdash-ref]")].map((el) => JSON.parse(el.getAttribute("data-emdash-ref") ?? "{}"));
		expect(offered).toEqual([{ collection: "page_home", id: "home-en", status: "published", hasDraft: true }]);
	});

	test("a link to another page asks for it fresh, so edit mode carries on; a link within the page does not", () => {
		const click = (id: string) => {
			const link = document.getElementById(id) as HTMLAnchorElement;
			link.addEventListener("click", (event) => event.preventDefault(), { once: true });
			link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
			return new URL(link.href);
		};
		expect(click("link").searchParams.get("_edit")).toBe("1");
		expect(click("anchor").searchParams.has("_edit")).toBe(false);
	});
});

describe("the Edit button after a page swap", () => {
	test("EmDash's script still uses the ids the layout looks for", () => {
		expect(emdashBootstrap).toContain("emdash-toolbar-bootstrap");
		expect(emdashBootstrap).toContain('"emdash-toolbar"');
	});

	test("EmDash's script is run again after a swap, not on the first load, and not while its button is there", () => {
		const runs = () => (window as unknown as { vlRuns?: number }).vlRuns ?? 0;
		const old = document.createElement("script");
		old.textContent = 'window.vlRuns = (window.vlRuns || 0) + 1; // emdash-toolbar-bootstrap';
		root.appendChild(old);
		expect(runs()).toBe(1);
		new Function(toolbarScript)();
		const swap = () => document.dispatchEvent(new Event("astro:page-load"));
		swap();
		expect(runs()).toBe(1);
		swap();
		expect(runs()).toBe(2);
		const button = document.createElement("div");
		button.id = "emdash-toolbar-bootstrap";
		root.appendChild(button);
		swap();
		expect(runs()).toBe(2);
	});
});
