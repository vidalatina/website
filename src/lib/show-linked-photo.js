// An address with `?photo=<id>` (src/lib/photo-in-url.ts) opens that photo's viewer. The viewers come to life
// only when they scroll into view (`client:visible`), and the page often loads at its top: EmDash's edit switch
// loads it again without its scroll, and a shared link starts there. So the viewer holding the photo
// (`data-photos` lists its photos) is brought into view, which wakes it, and it opens the photo.
// Pasted into <head> by Site.astro as it is. Edit mode has no page swaps (no ClientRouter), so it runs on the
// load itself, and again after each swap.
(function () {
	function show() {
		var id = new URL(location.href).searchParams.get("photo");
		if (!id) return;
		var holder = document.querySelector('[data-photos~="' + CSS.escape(id) + '"]');
		if (holder) holder.scrollIntoView({ block: "center", behavior: "instant" });
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
	else show();
	document.addEventListener("astro:after-swap", show);
})();
