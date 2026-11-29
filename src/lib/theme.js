// The light / dark choice, run inline at the top of <head> on every load (Site.astro), so the page is drawn
// in the right look from the first paint. Kept as plain JavaScript and loaded as text: it is pasted into the
// page as it is, and the component test runs the same text.
//
// No choice: no attribute on <html>, and global.css follows the device. A choice (the header's theme button)
// is kept in localStorage and put on <html> as data-theme="light" or "dark".
(function () {
	// Once per load. A page swap does not run it again (the swap listener below has set the new page already).
	if (window.__vlTheme) return;
	window.__vlTheme = true;
	var KEY = "vl-theme";
	// A private window may refuse storage: the choice then lasts while the visitor stays on the site.
	var memo = null;
	function stored() {
		try {
			var value = localStorage.getItem(KEY);
			if (value === "light" || value === "dark") return value;
		} catch (e) {}
		return memo;
	}
	function apply(doc, theme) {
		if (theme) doc.documentElement.setAttribute("data-theme", theme);
		else doc.documentElement.removeAttribute("data-theme");
		// Tells the browser which look to draw its own parts in (scroll bars, the page before the styles come).
		var meta = doc.querySelector('meta[name="color-scheme"]');
		if (meta) meta.setAttribute("content", theme || "light dark");
	}
	apply(document, stored());
	// A swap brings a new <html> without the attribute: put it on before the new page is drawn.
	document.addEventListener("astro:before-swap", function (event) {
		apply(event.newDocument, stored());
	});
	document.addEventListener("click", function (event) {
		var button = event.target && event.target.closest && event.target.closest("[data-vl-theme-toggle]");
		if (!button) return;
		var now = document.documentElement.getAttribute("data-theme");
		var dark = now ? now === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
		var next = dark ? "light" : "dark";
		memo = next;
		try {
			localStorage.setItem(KEY, next);
		} catch (e) {}
		apply(document, next);
	});
})();
