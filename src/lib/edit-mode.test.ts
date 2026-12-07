import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import editScript from "@/lib/edit-mode.js?raw";
import toolbarScript from "@/lib/toolbar-after-swap.js?raw";
// EmDash's own script, as shipped: the one the layout's script looks for after a page swap.
import emdashBootstrap from "/node_modules/emdash/src/visual-editing/toolbar-bootstrap.ts?raw";
import emdashToolbar from "/node_modules/emdash/src/visual-editing/toolbar.ts?raw";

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
			<div style="width: 100px; height: 80px; overflow: hidden; border-radius: 16px"><img id="smaller" src="/photos/floor.jpg" alt="" style="display: block; width: 50%; height: 50%; margin: 10px" /></div>
			<div style="width: 100px; height: 80px; overflow: hidden; border-radius: 16px"><img id="corner" src="/photos/floor.jpg" alt="" style="display: block; width: 50%; height: 50%" /></div>
			<div id="hero" style="position: relative; width: 100px; height: 60px; overflow: hidden"><img id="larger" src="/photos/floor.jpg" alt="" style="display: block; width: 100%; height: 60px; transform: scale(1.4); opacity: 0.9" /><div style="position: absolute; inset: 0; pointer-events: none"></div></div>
			<article style="display: flex; width: 200px; height: 80px; overflow: hidden; border-radius: 8px"><div style="position: relative; width: 70px"><img id="side" src="/photos/floor.jpg" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%" /></div><p>Text</p></article>
			<div id="calendar" data-vl-edit="month_calendars:2026-12:image"><div style="width: 80px; margin: auto"><button id="calendar-frame" style="display: block; overflow: hidden; border-radius: 10px"><img src="/calendars/dec.jpg" alt="" style="display: block; width: 80px; height: 100px" /></button></div></div>
			<div id="flyer" data-emdash-ref='${JSON.stringify({ collection: "events", id: "event-1", field: "flyer" })}'><img src="/flyers/night.jpg" alt="" /></div>
			<a id="link" href="/en/about">About us</a>
			<a id="anchor" href="${location.pathname}#faq">Questions</a>
		</main>
		<script type="application/json" id="vl-entries">${JSON.stringify({ prices: { "one-class": "price-1" }, month_calendars: { "2026-12": "calendar-1" } })}</script>
		<script type="application/json" id="vl-photos">${JSON.stringify({ "/photos/floor.jpg": "photo-1" })}</script>
		<script type="application/json" id="vl-pending">${JSON.stringify([
			{ collection: "page_home", id: "home-en" },
			{ collection: "page_about", id: "about-en" },
		])}</script>`;
	document.body.appendChild(root);
	document.documentElement.lang = "en";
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

	test("a photo that fills its box is ringed on the box, with its rounding or the corners it shares with a rounded card", () => {
		const hover = (id: string) => {
			const img = document.getElementById(id) as HTMLImageElement;
			img.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
			const box = img.parentElement as HTMLElement;
			return box.hasAttribute("data-vl-ring") ? box.style.getPropertyValue("--vl-ring-radius") : null;
		};
		expect(hover("framed")).toBe("16px");
		// A cover on one side of a rounded card: rounded where it meets the card's corners, square beside the text.
		expect(hover("side")).toBe("8px 0px 0px 8px");
		// Shown larger than its box and see-through, under a shade: the box is ringed, square.
		expect(hover("larger")).toBe("0px");
		expect(document.getElementById("hero")?.hasAttribute("data-vl-ring")).toBe(true);
		// Only one box is ringed at a time.
		expect(document.querySelectorAll("[data-vl-ring]")).toHaveLength(1);
	});

	test("a photo smaller than its box is ringed itself, rounded only at a corner it shares with a rounded frame", () => {
		const hover = (id: string) => {
			const img = document.getElementById(id) as HTMLImageElement;
			img.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
			expect(img.parentElement?.hasAttribute("data-vl-ring")).toBe(false);
			const style = getComputedStyle(img);
			return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].join(" ");
		};
		expect(hover("smaller")).toBe("0px 0px 0px 0px");
		expect(hover("corner")).toBe("16px 0px 0px 0px");
	});

	test("a picture marked through the element around it is ringed on its own rounded frame while hovered", () => {
		const holder = document.getElementById("calendar") as HTMLElement;
		const frame = document.getElementById("calendar-frame") as HTMLElement;
		frame.querySelector("img")?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
		expect(holder.hasAttribute("data-vl-ringed")).toBe(true);
		expect(frame.hasAttribute("data-vl-ring")).toBe(true);
		frame.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }));
		expect(holder.hasAttribute("data-vl-ringed")).toBe(false);
		expect(frame.hasAttribute("data-vl-ring")).toBe(false);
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

describe("the description box of EmDash's picture popup", () => {
	let popup: HTMLElement | undefined;
	afterEach(() => {
		popup?.remove();
		vi.restoreAllMocks();
	});

	/** Clicks the picture in `holder`, then shows a popup as EmDash builds it, its box holding the picture's shared alt. */
	async function open(holder: string, entry: { locale: string; alt: string }) {
		const calls: { url: string; method: string; body: unknown }[] = [];
		vi.spyOn(window, "fetch").mockImplementation((url, init) => {
			calls.push({ url: String(url), method: init?.method ?? "GET", body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined });
			return Promise.resolve(Response.json({ success: true, data: { item: { locale: entry.locale, data: { alt: entry.alt } } } }));
		});
		document.querySelector(`#${holder} img`)?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
		popup = document.createElement("div");
		popup.innerHTML = `<input type="text" id="emdash-img-alt" value="Shared" placeholder="Describe the image" />`;
		document.body.appendChild(popup);
		const input = popup.querySelector("input") as HTMLInputElement;
		// EmDash's own handler, which saves what is typed into the picture.
		const emdash = vi.fn();
		input.addEventListener("input", emdash);
		const type = (value: string) => {
			input.value = value;
			input.dispatchEvent(new Event("input", { bubbles: true }));
		};
		await new Promise((done) => setTimeout(done, 50));
		return { input, calls, emdash, type };
	}

	test("for a calendar it shows the entry's own description, and saves what is typed to the entry, not to the picture", async () => {
		const { input, calls, emdash, type } = await open("calendar", { locale: "en", alt: "December's calendar" });
		expect(input.value).toBe("December's calendar");
		expect(input.disabled).toBe(false);
		const changed = vi.fn();
		document.addEventListener("emdash:content-changed", changed, { once: true });
		type("December 2026");
		await expect.poll(() => calls.find((call) => call.method === "PUT")).toEqual({
			url: "/_emdash/api/content/month_calendars/calendar-1",
			method: "PUT",
			body: { data: { alt: "December 2026" } },
		});
		expect(emdash).not.toHaveBeenCalled();
		await expect.poll(() => changed.mock.calls.length).toBe(1);
	});

	test("on a page whose language has no entry of its own, the box is off: typing would replace the other language's words", async () => {
		const { input, calls } = await open("calendar", { locale: "ja", alt: "12月のカレンダー" });
		expect(input.disabled).toBe(true);
		expect(input.value).toBe("");
		expect(input.placeholder).toContain("Translations");
		expect(calls.every((call) => call.method === "GET")).toBe(true);
	});

	test("a picture with no description of its own (an event's flyer) keeps EmDash's box as it is", async () => {
		const { input, calls, emdash, type } = await open("flyer", { locale: "en", alt: "" });
		expect(input.value).toBe("Shared");
		type("A flyer");
		expect(emdash).toHaveBeenCalledOnce();
		expect(calls).toEqual([]);
	});

	test("EmDash's script still builds the box the page looks for", () => {
		expect(emdashToolbar).toContain('id="emdash-img-alt"');
		expect(emdashToolbar).toContain("document.body.appendChild(backdrop)");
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
