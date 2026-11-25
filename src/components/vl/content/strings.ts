import { editable } from "@/content/ui";
import type { Lang } from "@/data/types";

export const strings = {
	ja: {
		ourStudio: "私たちのスタジオ",
		when: "開催日",
		hours: "時間",
		partnerNight: "ホテルでの夜",
		mapFor: "地図",
		storyTitle: "これまでのあゆみ",
		timelineTitle: "年表",
		teamTitle: "スタッフ",
		venueTitle: "スペースと設備",
		equipment: "設備",
		uses: "こんな使い方ができます",
		galleryLabel: "写真",
		openPhoto: "写真を拡大",
		previous: "前の写真",
		next: "次の写真",
		close: "閉じる",
		zoomIn: "拡大",
		readArticle: "記事を読む",
		readArticlePdf: "記事を読む(PDF)",
		morePhotos: (n: number) => `ほか${n}枚`,
		zoomOut: "縮小",
		photoCount: (n: number, total: number) => `${total}枚中${n}枚目`,
		pressTitle: "メディア掲載",
		accessTitle: "アクセス",
		address: "住所",
		directions: "駅からの道順",
		openInMaps: "Google マップで開く",
		mapTitle: "Vida Latina 周辺の地図",
		play: (title: string) => `動画を再生：${title}`,
	},
	en: {
		ourStudio: "Our studio",
		when: "When",
		hours: "Hours",
		partnerNight: "Hotel night",
		mapFor: "Map",
		storyTitle: "How we got here",
		timelineTitle: "Timeline",
		teamTitle: "The people",
		venueTitle: "The room",
		equipment: "What's in the room",
		uses: "What people rent it for",
		galleryLabel: "Photos",
		openPhoto: "Enlarge photo",
		previous: "Previous photo",
		next: "Next photo",
		close: "Close",
		zoomIn: "Zoom in",
		readArticle: "Read the article",
		readArticlePdf: "Read the article (PDF, in Japanese)",
		morePhotos: (n: number) => `${n} more ${n === 1 ? "photo" : "photos"}`,
		zoomOut: "Zoom out",
		photoCount: (n: number, total: number) => `${n} of ${total}`,
		pressTitle: "In the press",
		accessTitle: "Getting here",
		address: "Address",
		directions: "From the station",
		openInMaps: "Open in Google Maps",
		mapTitle: "Map of the area around Vida Latina",
		play: (title: string) => `Play video: ${title}`,
	},
} satisfies Record<Lang, Record<string, unknown>>;

/** Split text into paragraphs on blank lines, dropping empty ones. */
export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);

editable("content", strings);
