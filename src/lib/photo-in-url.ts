import * as Lightbox from "@ramka/react/lightbox";
import { useEffect, useRef, useState } from "react";

/**
 * The photo open in a viewer, kept in the address as `?photo=<id>`. EmDash's toolbar loads the page again to turn
 * edit mode on or off and after a publish, and a viewer that only remembered its photo while the page ran came back
 * closed. The address is kept through those loads, so the viewer opens again on the same photo; the address also
 * shares one photo. src/lib/cache-key.ts keeps `photo` out of the store's key, so the page is stored once.
 *
 * The page is rendered with every viewer closed (it is stored), so the photo is opened once the viewer is in the
 * browser. The address is changed in place (`replaceState`): opening and swiping add nothing to Back.
 */
const PARAM = "photo";

// Only one viewer opens the photo, though two on the page may hold it. Cleared for the next page a link swaps in.
let claimed = false;
if (typeof document !== "undefined") document.addEventListener("astro:before-swap", () => (claimed = false));

function writePhoto(id: string | null) {
	const url = new URL(location.href);
	if (url.searchParams.get(PARAM) === id) return;
	if (id === null) url.searchParams.delete(PARAM);
	else url.searchParams.set(PARAM, id);
	// Astro's router keeps its own record in `history.state`; it stays as it is.
	history.replaceState(history.state, "", url);
}

/** Props for a `Lightbox.Root` over `ids`, in the viewer's order (its first item is the one it starts on). */
export function usePhotoInUrl(ids: readonly string[]) {
	const [handle] = useState(() => Lightbox.createHandle());
	const open = useRef(false);
	const current = useRef(ids[0]);

	useEffect(() => {
		const id = new URL(location.href).searchParams.get(PARAM);
		if (claimed || id === null || !ids.includes(id)) return;
		claimed = true;
		handle.open(id);
	}, [handle, ids]);

	return {
		handle,
		onOpenChange: (isOpen: boolean) => {
			open.current = isOpen;
			writePhoto(isOpen ? (current.current ?? null) : null);
		},
		onValueChange: (id: string) => {
			current.current = id;
			if (open.current) writePhoto(id);
		},
	};
}
