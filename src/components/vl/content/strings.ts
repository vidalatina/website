import type { Lang } from "@/data/types";

export const strings = {
	ja: {
		equipment: "設備",
		uses: "こんな使い方ができます",
		galleryLabel: "写真",
		openPhoto: "写真を拡大",
		mixedLabel: "写真と動画",
		previousItem: "前へ",
		nextItem: "次へ",
		itemCount: (n: number, total: number) => `${total}件中${n}件目`,
		video: "動画",
		playVideo: "動画を再生",
		previous: "前の写真",
		next: "次の写真",
		close: "閉じる",
		zoomIn: "拡大",
		morePhotos: (n: number) => `ほか${n}枚`,
		zoomOut: "縮小",
		photoCount: (n: number, total: number) => `${total}枚中${n}枚目`,
		address: "住所",
		directions: "駅からの道順",
		openInMaps: "Google マップで開く",
		mapTitle: "Vida Latina 周辺の地図",
	},
	en: {
		equipment: "What's in the room",
		uses: "What people rent it for",
		galleryLabel: "Photos",
		openPhoto: "Enlarge photo",
		mixedLabel: "Photos and videos",
		previousItem: "Previous",
		nextItem: "Next",
		itemCount: (n: number, total: number) => `${n} of ${total}`,
		video: "Video",
		playVideo: "Play video",
		previous: "Previous photo",
		next: "Next photo",
		close: "Close",
		zoomIn: "Zoom in",
		morePhotos: (n: number) => `${n} more ${n === 1 ? "photo" : "photos"}`,
		zoomOut: "Zoom out",
		photoCount: (n: number, total: number) => `${n} of ${total}`,
		address: "Address",
		directions: "From the station",
		openInMaps: "Open in Google Maps",
		mapTitle: "Map of the area around Vida Latina",
	},
} satisfies Record<Lang, Record<string, unknown>>;

/** Split text into paragraphs on blank lines, dropping empty ones. */
export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);
