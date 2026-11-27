// Finds text that sits on top of other text on the page that is open in the browser, and says when the
// page is wider than the screen. Run it in the page, for example:
//   agent-browser eval "$(cat scripts/find-overlaps.js)"
// It prints one line per pair, with the distance from the top of the page, or nothing when all is well.
// It compares the boxes of the text, so a few pixels between two tight lines is reported too: look at
// the place before deciding it is a problem.
(() => {
  const items = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.data.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest("script,style,noscript,[hidden],#emdash-toolbar")) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) {
      if (b.width < 2 || b.height < 2) continue;
      // skip text clipped away by an overflow-hidden ancestor of zero size (sr-only)
      if (el.closest(".sr-only")) continue;
      items.push({ el, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, t: n.data.trim().slice(0, 40) });
    }
  }
  const out = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
    if (b.y > a.y + a.h + 400) break;
    const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (ox > 4 && oy > 4) {
      const fixed = (e) => { for (let p = e; p; p = p.parentElement) { const q = getComputedStyle(p).position; if (q === "fixed" || q === "sticky") return true; } return false; };
      if (fixed(a.el) !== fixed(b.el)) continue;
      out.push(`${Math.round(a.y)}px: "${a.t}" <${a.el.tagName.toLowerCase()}.${(a.el.className + "").slice(0, 40)}> × "${b.t}" <${b.el.tagName.toLowerCase()}> (${Math.round(ox)}×${Math.round(oy)})`);
    }
  }
  const wide = document.documentElement.scrollWidth > innerWidth ? ` | page wider than screen: ${document.documentElement.scrollWidth}` : "";
  return [...new Set(out)].slice(0, 12).join("\n") + wide;
})()
