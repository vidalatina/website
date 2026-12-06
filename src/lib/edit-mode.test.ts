import { afterAll, beforeAll, describe, expect, test } from "vitest";
import editScript from "@/lib/edit-mode.js?raw";
import toolbarScript from "@/lib/toolbar-after-swap.js?raw";
// EmDash's own script, as shipped: the one the layout's script looks for after a page swap.
import emdashBootstrap from "/node_modules/emdash/src/visual-editing/toolbar-bootstrap.ts?raw";

const ref = (field: string) => `data-emdash-ref='${JSON.stringify({ collection: "page_home", id: "home-en", field })}'`;
const refOf = (id: string) => JSON.parse(document.getElementById(id)?.getAttribute("data-emdash-ref") ?? "null");

let root: HTMLElement;

beforeAll(() => {
	root = document.createElement("div");
	root.innerHTML = `
		<main>
			<h1 id="title" ${ref("title")}>Welcome</h1>
			<p id="gone" ${ref("gone")}></p>
			<p id="hidden" hidden ${ref("hidden")}></p>
			<div id="amount" data-vl-edit="prices:one-class:amount"><span id="inside">One class</span> ¥2,000</div>
			<ul id="no-times" data-vl-edit="prices:one-class:slots"></ul>
			<div id="unknown" data-vl-edit="prices:no-such-price:amount">¥0</div>
			<img id="photo" src="/photos/floor.jpg" alt="Welcome" />
			<img id="other" src="/photos/elsewhere.jpg" alt="" />
			<div style="width: 100px; height: 80px; overflow: hidden; border-radius: 16px"><img id="framed" src="/photos/floor.jpg" alt="" style="display: block; width: 100%; height: 100%" /></div>
			<div style="width: 100px; height: 80px; overflow: hidden; border-radius: 16px"><img id="smaller" src="/photos/floor.jpg" alt="" style="display: block; width: 50%; height: 50%" /></div>
			<a id="link" href="/en/about">About us</a>
			<a id="anchor" href="${location.pathname}#faq">Questions</a>
		</main>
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
	test("a text keeps the attribute the server gave it", () => {
		expect(refOf("title")).toEqual({ collection: "page_home", id: "home-en", field: "title" });
		expect(document.getElementById("title")?.hasAttribute("data-vl-empty")).toBe(false);
	});

	test("an emptied text says it can be written again; a hidden one does not", () => {
		expect(document.getElementById("gone")?.getAttribute("data-vl-empty")).toBeTruthy();
		expect(document.getElementById("hidden")?.hasAttribute("data-vl-empty")).toBe(false);
	});

	test("an empty timetable opens its entry, and does not say it is an empty text", () => {
		expect(refOf("no-times")).toEqual({ collection: "prices", id: "price-1", field: "slots" });
		expect(document.getElementById("no-times")?.hasAttribute("data-vl-empty")).toBe(false);
	});

	test("an amount opens its entry; an entry the page was not told of is left alone", () => {
		expect(refOf("amount")).toEqual({ collection: "prices", id: "price-1", field: "amount" });
		expect(refOf("inside")).toBeNull();
		expect(refOf("unknown")).toBeNull();
	});

	test("a photo that fills a rounded frame is ringed with the frame's corners; one that does not, square", () => {
		const hover = (id: string) => {
			const img = document.getElementById(id) as HTMLImageElement;
			img.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
			return getComputedStyle(img).borderTopLeftRadius;
		};
		expect(hover("framed")).toBe("16px");
		expect(hover("smaller")).toBe("0px");
	});

	test("a photo is found by its address", () => {
		expect(refOf("photo")).toEqual({ collection: "photos", id: "photo-1", field: "image" });
		expect(refOf("other")).toBeNull();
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
