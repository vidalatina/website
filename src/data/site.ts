import type { L10n, Photo, Venue, VenueId } from "@/data/types";


export interface TimelineEntry {
	/** Year, or ISO date when the day is known. */
	date: string;
	text: L10n;
}

export interface PressEntry {
	outlet: L10n;
	/** ISO date, or "YYYY-MM" when only the month is known. Absent for a listing. */
	date?: string;
	note?: L10n;
	/** Scans of a printed piece, shown in the photo viewer. */
	scans?: Photo[];
	/** A file or page to open instead, such as a PDF of the article. */
	href?: string;
}

export interface SocialAccount {
	handle: string;
	url: string;
	label: L10n;
}

export const site = {
	name: "Vida Latina",
	fullName: "Vida Latina Dance Co.",
	established: 2002,
	url: "https://vidalatinajapan.com",
	tagline: {
		ja: "大阪・阿波座のラテンバー＆ダンススクール",
		en: "Latin bar and dance school in Awaza, Osaka",
	} satisfies L10n,
	description: {
		ja: "サルサ、バチャータ、ズークのレッスンとパーティーを毎週開催。バー、小さな劇場、ライブ会場を兼ねたひとつの部屋です。初めての方もおひとりの方も歓迎します。",
		en: "Weekly salsa, bachata and zouk classes with a party after each one, in a room that is also a bar, a small theatre and a live music venue. Beginners and people coming alone are welcome.",
	} satisfies L10n,
	phone: "090-8574-3272",
	phoneHref: "tel:+819085743272",
	email: "vidalatinajapan@hotmail.com",
	emailHref: "mailto:vidalatinajapan@hotmail.com",
	instagram: {
		handle: "@vidalatinajapan",
		url: "https://www.instagram.com/vidalatinajapan/",
		dmUrl: "https://ig.me/m/vidalatinajapan",
	},
	facebook: {
		url: "https://www.facebook.com/vidalatina.osaka.japan",
	},
	youtube: {
		handle: "@VidaLatinaLive",
		url: "https://www.youtube.com/@VidaLatinaLive",
	},
	address: {
		ja: "〒550-0012 大阪市西区立売堀4丁目3-16 ピオーニビル7F",
		en: "Peony Building 7F, 4-3-16 Itachibori, Nishi-ku, Osaka 550-0012",
	} satisfies L10n,
	access: {
		ja: "大阪メトロ阿波座駅2番出口から徒歩2分",
		en: "2 minutes on foot from exit 2 of Awaza Station (Osaka Metro)",
	} satisfies L10n,
	mapUrl: "https://maps.app.goo.gl/z4k4pq2cYW6G7FsY7",
	mapEmbedUrl: "https://www.google.com/maps?q=VIDA+LATINA&ll=34.6802052,135.488328&z=17&output=embed",
	hours: {
		ja: "火曜〜土曜の夜に営業。日曜・月曜は定休日です(祝日は営業することがあります)。",
		en: "Open Tuesday to Saturday evenings. Closed Sunday and Monday, though some public holidays are open.",
	} satisfies L10n,
};

export const venues: Record<VenueId, Venue> = {
	studio: {
		id: "studio",
		name: { ja: "Vida Latina スタジオ(阿波座)", en: "Vida Latina studio, Awaza" },
		address: site.address,
		access: site.access,
		mapUrl: site.mapUrl,
		isHome: true,
	},
	"w-osaka": {
		id: "w-osaka",
		name: { ja: "W大阪", en: "W Osaka" },
		address: {
			ja: "大阪市中央区南船場4-1-3 W大阪 リビングルーム",
			en: "Living Room, W Osaka, 4-1-3 Minami Semba, Chuo-ku, Osaka",
		},
		mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("W Osaka, 4-1-3 Minamisenba, Chuo-ku, Osaka")}`,
		isHome: false,
	},
	"moxy-honmachi": {
		id: "moxy-honmachi",
		name: { ja: "モクシー大阪本町", en: "Moxy Osaka Honmachi" },
		address: {
			ja: "大阪市中央区瓦町2-2-9 モクシー大阪本町",
			en: "Moxy Osaka Honmachi, 2-2-9 Kawaramachi, Chuo-ku, Osaka",
		},
		mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Moxy Osaka Honmachi, 2-2-9 Kawaramachi, Chuo-ku, Osaka")}`,
		isHome: false,
	},
};
