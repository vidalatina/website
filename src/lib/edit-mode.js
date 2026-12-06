// Edit mode on the public pages, for a signed-in editor: pasted at the end of <body> by Site.astro, only in
// edit mode, as plain JavaScript loaded as text. A test runs the same text (edit-mode.test.ts).
//
// The texts carry EmDash's own `data-emdash-ref` from the server (`editOf()` in content/sync.ts). This script
// does what the server cannot: it gives an entry's id to the elements that name an entry by its slug, and to
// the site's photos. The page gives it three lists as JSON: "vl-entries" (collection and slug to entry id),
// "vl-photos" (a picture's address to its entry) and "vl-pending" (entries with an unpublished edit).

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

// In edit mode, mark what comes from the dashboard so a click edits it.
(function () {
	var data = document.getElementById("vl-entries");
	if (!data) return;
	var tidy = function (s) {
		return s.replace(/\s+/g, " ").trim();
	};
	// Dates, timetables and amounts cannot be typed over, but they carry the entry they come from
	// (data-vl-edit="collection:slug:field"), so a click opens that entry in the dashboard.
	var ids = JSON.parse(data.textContent || "{}");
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
	// A photo is ringed on its inside (Site.astro). Most photos have square corners and are cut round by a
	// frame around them, which cut the ring off at those corners too. So on hover a photo takes the frame's
	// rounding at each corner it shares with the frame (all four when it fills it, the outer two in a card
	// with the photo to one side), read then so a frame that rounds more on a wider screen is followed.
	function roundedFrame(img, stop) {
		for (var el = img.parentElement, depth = 0; el && el !== stop && depth < 4; el = el.parentElement, depth++) {
			var style = getComputedStyle(el);
			if (style.overflow !== "visible" && parseFloat(style.borderTopLeftRadius)) return el;
		}
		return null;
	}
	function sharedCorners(img, frame) {
		var a = img.getBoundingClientRect();
		var b = frame.getBoundingClientRect();
		var style = getComputedStyle(frame);
		var near = function (x, y) {
			return Math.abs(x - y) < 2;
		};
		var left = near(a.left, b.left);
		var right = near(a.right, b.right);
		var top = near(a.top, b.top);
		var bottom = near(a.bottom, b.bottom);
		if (!(top || bottom) || !(left || right)) return "";
		return [
			top && left ? style.borderTopLeftRadius : "0px",
			top && right ? style.borderTopRightRadius : "0px",
			bottom && right ? style.borderBottomRightRadius : "0px",
			bottom && left ? style.borderBottomLeftRadius : "0px",
		].join(" ");
	}
	// A photo that fills its box is ringed on the box instead, above everything in it: drawn on the photo,
	// the ring faded with a photo shown see-through, lay under a shade laid over the photo (the home
	// painting), and was cut off where the photo is shown larger than its box (that painting on a phone).
	// A picture marked through the element around it (data-vl-edit="…:image", such as a monthly calendar)
	// got EmDash's ring on that element: square, outside the picture, and wider than it when the picture
	// is narrower than its card. It is ringed on the picture's own rounded frame. The ring takes the box's
	// rounding, or the corners it shares with a rounded frame around it (a cover at the side of a card).
	var ringed = null;
	function covers(img, box) {
		var a = img.getBoundingClientRect();
		var b = box.getBoundingClientRect();
		return a.left <= b.left + 2 && a.top <= b.top + 2 && a.right >= b.right - 2 && a.bottom >= b.bottom - 2;
	}
	function ring(holder, box) {
		var style = getComputedStyle(box);
		var outer = parseFloat(style.borderTopLeftRadius) ? null : roundedFrame(box, null);
		box.style.setProperty("--vl-ring-radius", outer ? sharedCorners(box, outer) || "0px" : style.borderRadius);
		if (style.position === "static") box.setAttribute("data-vl-ring-static", "");
		box.setAttribute("data-vl-ring", "");
		holder.setAttribute("data-vl-ringed", "");
		ringed = { holder: holder, frame: box };
	}
	function unring() {
		if (!ringed) return;
		ringed.holder.removeAttribute("data-vl-ringed");
		ringed.frame.removeAttribute("data-vl-ring");
		ringed.frame.removeAttribute("data-vl-ring-static");
		ringed.frame.style.removeProperty("--vl-ring-radius");
		ringed = null;
	}
	document.addEventListener("mouseover", function (event) {
		var target = event.target;
		if (!target || !target.closest) return;
		if (target.tagName === "IMG" && target.hasAttribute("data-emdash-ref")) {
			if (ringed && ringed.holder === target) return;
			unring();
			target.style.borderRadius = "";
			if (target.parentElement && covers(target, target.parentElement)) return ring(target, target.parentElement);
			if (parseFloat(getComputedStyle(target).borderTopLeftRadius)) return;
			var frame = roundedFrame(target, null);
			if (frame) target.style.borderRadius = sharedCorners(target, frame);
			return;
		}
		var holder = target.closest('[data-emdash-ref][data-vl-edit$=":image"]');
		if (ringed && ringed.holder === holder) return;
		unring();
		var img = holder && holder.querySelector("img");
		var around = img && roundedFrame(img, holder);
		if (around) ring(holder, around);
	});
	document.addEventListener("mouseout", function (event) {
		if (ringed && !(event.relatedTarget && ringed.holder.contains(event.relatedTarget))) unring();
	});
	function mark() {
		markEntries();
		markPhotos();
		document.querySelectorAll("[data-emdash-ref]").forEach(function (el) {
			try {
				var ref = JSON.parse(el.getAttribute("data-emdash-ref") || "{}");
				if (ref.collection && ref.id) shown.add(ref.collection + "/" + ref.id);
				// An emptied text is left out of the page for visitors. In edit mode it is still there, empty,
				// and says so, so it can be clicked and written again. A timetable or an amount is not a text.
				if (ref.field && !el.hidden && !el.hasAttribute("data-vl-edit") && el.tagName !== "IMG" && !el.querySelector("img") && !tidy(el.textContent || "")) {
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
