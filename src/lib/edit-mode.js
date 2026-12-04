// Edit mode on the public pages, for a signed-in editor: pasted at the end of <body> by Site.astro, only in
// edit mode, as plain JavaScript loaded as text. A test runs the same text (edit-mode.test.ts).
//
// The page gives it four lists as JSON: "vl-marks" (what each mark stands for), "vl-entries" (collection and
// slug to entry id), "vl-photos" (a picture's address to its entry) and "vl-pending" (entries with an
// unpublished edit). See content/marks.ts and AGENTS.md for the rules a text must meet to be typed over.

// Visitors get kept pages, and a kept page has no edit mode. So while editing, a link to another
// page of the site asks for it fresh ("?_edit"), and edit mode carries on there.
document.addEventListener(
	"click",
	function (event) {
		var link = event.target && event.target.closest && event.target.closest("a[href]");
		if (!link || link.origin !== location.origin || link.pathname.indexOf("/_emdash") === 0) return;
		if (link.pathname === location.pathname && link.hash) return;
		var to = new URL(link.href);
		if (to.searchParams.has("_edit")) return;
		to.searchParams.set("_edit", "1");
		link.href = to.toString();
	},
	true,
);

// In edit mode, mark each text that comes from the dashboard so a click edits it in place.
(function () {
	var data = document.getElementById("vl-marks");
	if (!data) return;
	var tidy = function (s) {
		return s.replace(/\s+/g, " ").trim();
	};
	// Each text ends with an invisible mark: a number into this list, which names the entry and the
	// field the text is saved in, and the words to expect (content/marks.ts).
	var defs = JSON.parse(data.textContent || "[]");
	var MARK = /\u2063([\u200B\u200C\u200D\u2060]+)\u2063/g;
	var DIGIT = { "\u200B": 0, "\u200C": 1, "\u200D": 2, "\u2060": 3 };
	function numberOf(run) {
		var n = 0;
		for (var i = 0; i < run.length; i++) n = n * 4 + DIGIT[run[i]];
		return n;
	}
	// Dates, timetables and amounts cannot be typed over, but they carry the entry they come from
	// (data-vl-edit="collection:slug:field"), so a click opens that entry in the dashboard.
	var ids = JSON.parse((document.getElementById("vl-entries") || {}).textContent || "{}");
	function markEntries() {
		document.body.querySelectorAll("[data-vl-edit]:not([data-emdash-ref])").forEach(function (el) {
			var part = (el.getAttribute("data-vl-edit") || "").split(":");
			var id = (ids[part[0]] || {})[part[1]];
			if (!id || !part[2]) return;
			el.setAttribute("data-emdash-ref", JSON.stringify({ collection: part[0], id: id, field: part[2] }));
		});
	}
	// A photo of the site is found by its address; a click offers to replace it.
	var photos = JSON.parse((document.getElementById("vl-photos") || {}).textContent || "{}");
	function markPhotos() {
		document.querySelectorAll("main img:not([data-emdash-ref])").forEach(function (img) {
			var id = photos[img.getAttribute("src") || ""];
			if (id) img.setAttribute("data-emdash-ref", JSON.stringify({ collection: "photos", id: id, field: "image" }));
		});
	}
	// A component that runs in the browser is left alone until it has started (Astro then drops
	// `ssr`): it compares the page with its own copy of the texts, marks and all.
	function waiting(el) {
		return !!el.closest("astro-island[ssr]");
	}
	// A text is also written into links, labels and descriptions; the mark has no business there.
	function cleanAttributes() {
		document.querySelectorAll("a[href], img[alt], [aria-label], [title], [placeholder], meta[content]").forEach(function (el) {
			if (waiting(el)) return;
			["href", "alt", "aria-label", "title", "placeholder", "content"].forEach(function (name) {
				var value = el.getAttribute(name);
				if (value && value.indexOf("\u2063") >= 0) el.setAttribute(name, value.replace(MARK, ""));
			});
		});
		if (document.title.indexOf("\u2063") >= 0) document.title = document.title.replace(MARK, "");
	}
	// Offers the element for editing, when it holds the marked text and nothing else.
	function offer(el, def) {
		if (!def || el.hasAttribute("data-emdash-ref")) return;
		// Inside a timetable or an amount, a click opens that entry; its words are not edited one by one.
		if (el.closest("[data-vl-edit]")) return;
		// A bullet dot or an icon beside the text is fine; an element with its own text inside is not.
		for (var i = 0; i < el.children.length; i++) {
			if ((el.children[i].textContent || "").trim()) return;
		}
		// The page's own content and the footer. The top bar and the menus stay as they are, so
		// an editor can still move between pages.
		if (!el.closest("footer") && !el.closest("main")) return;
		// The language switch names languages; it is not a text to edit.
		if (el.closest("[role=group]")) return;
		// The lists of page links, in the footer too, are labels from the code, not texts to edit.
		if (el.closest("nav, [role=dialog], [role=tablist]")) return;
		// Typing over the element saves all of its words. So it must show the text whole and alone:
		// not cut short, not worded into a sentence with a number, not beside another text.
		if (tidy(el.textContent || "") !== tidy(def.text)) return;
		// EmDash edits in place only an element with nothing but text in it. Beside a dot or an icon,
		// the words get a wrapper of their own to be that element.
		if (el.children.length) {
			var words = Array.prototype.filter.call(el.childNodes, function (node) {
				return node.nodeType === 3 && node.data.trim();
			});
			if (words.length !== 1) return;
			var wrapper = document.createElement("span");
			el.replaceChild(wrapper, words[0]);
			wrapper.appendChild(words[0]);
			el = wrapper;
		}
		el.setAttribute("data-emdash-ref", JSON.stringify({ collection: def.collection, id: def.id, field: def.field }));
		// An emptied text is left out of the page for visitors. In edit mode it is still there, empty,
		// and says so, so it can be clicked and written again.
		if (!tidy(el.textContent || "")) {
			el.setAttribute("data-vl-empty", document.documentElement.lang === "en" ? "Empty: click to write" : "空欄:クリックして入力");
		}
	}
	function mark() {
		markEntries();
		markPhotos();
		cleanAttributes();
		var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		var marked = [];
		while (walker.nextNode()) {
			if (walker.currentNode.data.indexOf("\u2063") >= 0) marked.push(walker.currentNode);
		}
		// The marks an element's own words carry. One mark: one text, which may be offered.
		var found = new Map();
		marked.forEach(function (node) {
			var el = node.parentElement;
			if (!el || el.tagName === "SCRIPT" || el.tagName === "STYLE" || waiting(el)) return;
			var numbers = found.get(el) || [];
			node.data = node.data.replace(MARK, function (_, run) {
				numbers.push(numberOf(run));
				return "";
			});
			found.set(el, numbers);
		});
		found.forEach(function (numbers, el) {
			if (numbers.length === 1) offer(el, defs[numbers[0]]);
			numbers.forEach(function (n) {
				if (defs[n]) shown.add(defs[n].collection + "/" + defs[n].id);
			});
		});
		document.querySelectorAll("[data-emdash-ref]").forEach(function (el) {
			try {
				var ref = JSON.parse(el.getAttribute("data-emdash-ref") || "{}");
				if (ref.collection && ref.id) shown.add(ref.collection + "/" + ref.id);
				// A text given its attribute by the page (`editOf()`), emptied: the same placeholder as above.
				if (ref.field && !el.hidden && el.tagName !== "IMG" && !el.querySelector("img") && !tidy(el.textContent || "")) {
					el.setAttribute("data-vl-empty", document.documentElement.lang === "en" ? "Empty: click to write" : "空欄:クリックして入力");
				}
			} catch (e) {}
		});
		offerPublish();
	}
	// The toolbar's Publish publishes every entry it is told has an unpublished edit. It is told
	// only of the entries this page shows a text of, so publishing here leaves other pages' drafts
	// alone. A hidden element is read when the toolbar starts; the event reaches it after that, for
	// a text a component in the browser shows later.
	var pending = JSON.parse((document.getElementById("vl-pending") || {}).textContent || "[]");
	var shown = new Set();
	var offered = new Set();
	function offerPublish() {
		pending.forEach(function (entry) {
			var key = entry.collection + "/" + entry.id;
			if (offered.has(key) || !shown.has(key)) return;
			offered.add(key);
			var ref = document.createElement("span");
			ref.hidden = true;
			ref.setAttribute(
				"data-emdash-ref",
				JSON.stringify({ collection: entry.collection, id: entry.id, status: "published", hasDraft: true }),
			);
			document.body.appendChild(ref);
			document.dispatchEvent(new CustomEvent("emdash:content-changed", { detail: { collection: entry.collection, id: entry.id } }));
		});
	}
	mark();
	var timer;
	new MutationObserver(function () {
		clearTimeout(timer);
		timer = setTimeout(mark, 300);
	}).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["ssr"] });
})();
