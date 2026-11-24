import "../styles/global.css";
import "../styles/tokens.css";
import "../styles/theme.css";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

// Astro injects the webfonts and their CSS variables at build time. Tests
// load the same two faces directly so components render as they do on the site.
const fonts = document.createElement("link");
fonts.rel = "stylesheet";
fonts.href =
	"https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap";
document.head.appendChild(fonts);

const vars = document.createElement("style");
vars.textContent = `:root{--font-body:"Inter",sans-serif;--font-display:"Instrument Serif",serif}
body{margin:0;padding:24px;background:var(--color-bg);color:var(--color-text);font-family:var(--font-body)}`;
document.head.appendChild(vars);
