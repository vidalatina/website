import "../styles/global.css";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

document.documentElement.classList.add("dark");
document.documentElement.lang = "en";
document.body.style.padding = "24px";
