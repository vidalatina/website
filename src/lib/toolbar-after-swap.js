// EmDash puts its "Edit" button on the page with a script that runs once per load. A link swaps the page in
// place (Astro's ClientRouter), and the button goes with the old page, so after each swap EmDash's script is
// run again for a signed-in editor. Pasted into <head> by Site.astro as it is; a test runs the same text.
//
// It finds EmDash's script by the ids it gives its button and its toolbar. The test reads EmDash's own
// script for those ids, so an EmDash update that renames them fails the test instead of losing the button.
(function () {
	var loaded = false;
	document.addEventListener("astro:page-load", function () {
		// The first time is the load itself, where EmDash's script has just run.
		if (!loaded) return void (loaded = true);
		if (document.getElementById("emdash-toolbar-bootstrap") || document.getElementById("emdash-toolbar")) return;
		document.querySelectorAll("body script:not([src]):not([type])").forEach(function (old) {
			if (old.textContent.indexOf("emdash-toolbar-bootstrap") < 0) return;
			var fresh = document.createElement("script");
			fresh.textContent = old.textContent;
			old.replaceWith(fresh);
		});
	});
})();
