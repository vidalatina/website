import type { Photo } from "./types";

/*
 * Photographs curated from Vida Latina's own Instagram accounts
 * (vidalatinajapan, lennyandmio, miotakagi_jp). Each entry notes its source
 * post. Width and height are the pixel size of the exported file in /public.
 */
export const photos: Photo[] = [
	// Lenny and Mio
	{
		// miotakagi_jp DSZCgYmke6a (archive photo, around 2009)
		id: "lenny-mio-salsa-studio",
		src: "/photos/lenny-mio-salsa-studio.jpg",
		width: 1440,
		height: 959,
		alt: {
			ja: "鏡張りのスタジオでサルサのポーズをとるレニーとミオ。レニーは黒いレースのトップス、ミオは赤いスパンコールのドレス姿で、二人の姿が鏡に映っています。",
			en: "Lenny and Mio in a salsa pose in a mirrored studio, Lenny in a black lace top and Mio in a red sequinned dress, their reflection behind them.",
		},
	},
	{
		// lennyandmio DQI2SlAieaU (video cover)
		id: "lenny-mio-bachata-red-curtain",
		src: "/photos/lenny-mio-bachata-red-curtain.jpg",
		width: 1125,
		height: 2000,
		alt: {
			ja: "VIDA LATINAの赤いベルベットのカーテンの前で、体を寄せ合ってバチャータを踊るレニーとミオ。ミオは赤い水玉のスカートに赤い花の髪飾りをつけています。",
			en: "Lenny and Mio dancing bachata in a close hold in front of the red velvet curtain at Vida Latina, Mio in a red polka-dot skirt with a red flower in her hair.",
		},
	},
	{
		// vidalatinajapan DcuyJzmGdEP
		id: "lenny-mio-w-osaka",
		src: "/photos/lenny-mio-w-osaka.jpg",
		width: 1440,
		height: 1788,
		alt: {
			ja: "W大阪のラウンジで、ダンスのホールドを組んで笑顔を見せるレニーとミオ。ミオは黒いスパンコールのドレス、後ろには赤いソファが並んでいます。",
			en: "Lenny and Mio smiling in a dance hold in the lounge at W Osaka, Mio in a black sequinned dress, red sofas behind them.",
		},
	},
	{
		// miotakagi_jp DbKsvOcJLad
		id: "lenny-mio-moxy",
		src: "/photos/lenny-mio-moxy.jpg",
		width: 1500,
		height: 2000,
		alt: {
			ja: "大阪のホテルのロビーで寄り添って立つレニーとミオ。ミオはカラフルなストライプのドレス、レニーは黒いシャツ姿です。",
			en: "Lenny and Mio standing arm in arm in an Osaka hotel lobby, Mio in a long multicoloured striped dress and Lenny in a black shirt.",
		},
	},

	// The floor during a party
	{
		// vidalatinajapan Df1HNNomUm0 (Tuesday bar time and social dance)
		id: "floor-social-bar",
		src: "/photos/floor-social-bar.jpg",
		width: 1500,
		height: 2000,
		alt: {
			ja: "VIDA LATINAの木のダンスフロアで踊るペアたち。奥にはシャンデリアとバーカウンターがあり、カウンター前で何人かが談笑しています。",
			en: "Couples dancing on the wooden floor at Vida Latina, with the chandelier and the bar counter behind them and a few people chatting at the bar.",
		},
	},
	{
		// vidalatinajapan Df1HNNomUm0
		id: "floor-social-couples",
		src: "/photos/floor-social-couples.jpg",
		width: 1500,
		height: 2000,
		alt: {
			ja: "青とピンクの照明に照らされたVIDA LATINAのフロアで、二組のペアがサルサを踊っています。",
			en: "Two couples dancing salsa on the floor at Vida Latina under blue and pink lights.",
		},
	},
	{
		// vidalatinajapan DYQ5l9gmTTi
		id: "floor-w-osaka-couples",
		src: "/photos/floor-w-osaka-couples.jpg",
		width: 1350,
		height: 1800,
		alt: {
			ja: "W大阪のLIVING ROOMで開かれたサルサナイト。赤いドレスの女性とパートナーをはじめ、たくさんのペアがフロアいっぱいに踊っています。",
			en: "A salsa night in the Living Room at W Osaka: a woman in a red dress and her partner in front, and many more couples dancing across the floor.",
		},
	},
	{
		// vidalatinajapan Dbr41eHGbcz
		id: "floor-moxy-honmachi",
		src: "/photos/floor-moxy-honmachi.jpg",
		width: 1500,
		height: 2000,
		alt: {
			ja: "モクシー大阪本町の天井の高いラウンジで、ラテンダンスパーティーを楽しむペアたち。",
			en: "Couples dancing at the Latin dance party in the high-ceilinged lounge of Moxy Osaka Honmachi.",
		},
	},

	// Group lessons
	{
		// vidalatinajapan DacK6HZmZiY
		id: "lesson-rueda-circle",
		src: "/photos/lesson-rueda-circle.jpg",
		width: 1350,
		height: 1800,
		alt: {
			ja: "モクシー大阪本町でのビギナーレッスン。ピンクのドレスのミオが参加者と組み、みんなで輪になってパートナーチェンジをしながら練習しています。",
			en: "A beginners' lesson at Moxy Osaka Honmachi: Mio, in a pink dress, partners a student while the class practises in a circle, changing partners.",
		},
	},
	{
		// vidalatinajapan Dbr41eHGbcz
		id: "lesson-mio-teaching",
		src: "/photos/lesson-mio-teaching.jpg",
		width: 1350,
		height: 1800,
		alt: {
			ja: "青いドレスのミオが輪の中心に立ち、まわりを囲む参加者にステップを説明しているレッスンの様子。",
			en: "Mio, in a blue dress, standing in the middle of a circle of students and explaining a step during a lesson.",
		},
	},

	// The room: stage, piano, bar
	{
		// vidalatinajapan DfTmEtcmST3 (Open Stage Vol.3, event photographer)
		id: "room-stage-red-curtain",
		src: "/photos/room-stage-red-curtain.jpg",
		width: 1999,
		height: 1332,
		alt: {
			ja: "赤いベルベットのカーテンの前に出演者が一列に並ぶ、オープンステージのフィナーレ。手前には丸いテーブル席の観客が見えます。",
			en: "Performers lined up in front of the red velvet curtain at the end of Open Stage, with the audience at small round tables in the foreground.",
		},
	},
	{
		// vidalatinajapan DP_Fb9rkiK6 (tango music live)
		id: "room-stage-piano-concert",
		src: "/photos/room-stage-piano-concert.jpg",
		width: 1140,
		height: 1520,
		alt: {
			ja: "赤いカーテンのステージでマイクを持って歌う歌手と、隣に置かれたグランドピアノ。客席の観客がライブを見守っています。",
			en: "A singer at the microphone on the stage with the red curtain, the grand piano beside her and the audience watching from their seats.",
		},
	},
	{
		// vidalatinajapan DfTmEtcmST3 (Open Stage Vol.3, event photographer)
		id: "room-bar-counter",
		src: "/photos/room-bar-counter.jpg",
		width: 1799,
		height: 1198,
		alt: {
			ja: "ボトルが並ぶ棚と暖かな照明に照らされたVIDA LATINAのバーカウンター。帽子をかぶったスタッフがカウンター越しにお客様と話しています。",
			en: "The bar counter at Vida Latina, warmly lit in front of shelves of bottles, with a bartender in a hat talking to a guest across the counter.",
		},
	},
	{
		// vidalatinajapan DfTmEtcmST3 (Open Stage Vol.3, event photographer)
		id: "mio-grand-piano",
		src: "/photos/mio-grand-piano.jpg",
		width: 1333,
		height: 1777,
		alt: {
			ja: "赤いサテンのドレスを着て、VIDA LATINAのグランドピアノを弾くミオ。長い髪に赤い花を飾っています。",
			en: "Mio in a red satin dress playing the grand piano at Vida Latina, a red flower in her long hair.",
		},
	},

	// Live music and shows on the stage
	{
		// vidalatinajapan DaZs7TBmUbj (Latin and flamenco band live)
		id: "stage-latin-flamenco-band",
		src: "/photos/stage-latin-flamenco-band.jpg",
		width: 1474,
		height: 1107,
		alt: {
			ja: "赤いカーテンのステージで演奏するラテン&フラメンコバンド。白いドレスのボーカル、ギター、カホンの三人です。",
			en: "A Latin and flamenco band playing on the stage with the red curtain: a singer in a white gown, a guitarist and a cajón player.",
		},
	},
	{
		// vidalatinajapan De8X-7jGfJA (24th anniversary party)
		id: "stage-samba-show",
		src: "/photos/stage-samba-show.jpg",
		width: 1279,
		height: 1600,
		alt: {
			ja: "24周年記念パーティーのサンバショー。赤と青の羽根飾りの衣装を着たミオとNa-koが、レニーともう一人のダンサーと一緒に赤いカーテンの前に立っています。",
			en: "The samba show at the 24th anniversary party: Mio and Na-ko in red and blue feathered costumes, with Lenny and another dancer, in front of the red curtain.",
		},
	},
	{
		// vidalatinajapan DfTmEtcmST3 (Open Stage Vol.3, event photographer)
		id: "stage-dance-show-floor",
		src: "/photos/stage-dance-show-floor.jpg",
		width: 1999,
		height: 1332,
		alt: {
			ja: "赤いカーテンの前のフロアで踊るダンサーたちと、テーブル席からショーを楽しむ観客。",
			en: "Dancers performing on the floor in front of the red curtain while the audience watches from their tables.",
		},
	},

	// Hotel nights
	{
		// vidalatinajapan DYQ5l9gmTTi
		id: "hotel-w-osaka-night",
		src: "/photos/hotel-w-osaka-night.jpg",
		width: 2000,
		height: 1500,
		alt: {
			ja: "白いランタンとピンクの照明に彩られたW大阪のLIVING ROOMで、大勢のペアが踊るサルサ&ラテンダンスナイト。",
			en: "The Salsa and Latin Dance Night at W Osaka: the Living Room full of dancing couples under white lanterns and pink light.",
		},
	},
	{
		// vidalatinajapan DS9McIDEs_V (New Year's Eve countdown party)
		id: "hotel-moxy-dancers",
		src: "/photos/hotel-moxy-dancers.jpg",
		width: 1440,
		height: 1080,
		alt: {
			ja: "モクシー大阪梅田のカウントダウンパーティーで、おそろいの青いスパンコールの衣装を着てポーズをとるレニーとミオ、VIDA LATINAのダンサーたち。",
			en: "Lenny, Mio and two Vida Latina dancers in matching blue sequinned costumes, posing at the New Year's Eve countdown party at Moxy Osaka Umeda.",
		},
	},

	// Rooftop
	{
		// vidalatinajapan DPGVN13ksN7 (rooftop picnic)
		id: "rooftop-sunset",
		src: "/photos/rooftop-sunset.jpg",
		width: 1440,
		height: 1920,
		alt: {
			ja: "夕暮れのビルの屋上。木のベンチとテーブルが並び、オレンジ色の空の下に大阪の街並みが広がっています。",
			en: "The building's rooftop at sunset, with wooden benches and tables and the Osaka skyline under an orange sky.",
		},
	},
];

/** Event flyers from the current website, keyed by event. */
export const flyers: Record<string, Photo> = {
	"gabriel-palatchi": {
		id: "gabriel-palatchi",
		src: "/flyers/gabriel-palatchi.jpg",
		width: 960,
		height: 1200,
		alt: {
			ja: "ガブリエル・パラッチ ソロピアノライブのフライヤー。2026年11月27日（金）、ピアノを弾くパラッチのモノクロ写真入り。",
			en: "Flyer for Gabriel Palatchi's solo piano live on Friday 27 November 2026, with a black-and-white photo of him at the piano.",
		},
	},
	"jazz-book-lounge": {
		id: "jazz-book-lounge",
		src: "/flyers/jazz-book-lounge.jpg",
		width: 960,
		height: 1200,
		alt: {
			ja: "ジャズ&ブックラウンジのフライヤー。12月19日（土）18:00〜22:00、本を読む人たちとDJブースの写真入り。",
			en: "Flyer for Jazz and Book Lounge on Saturday 19 December, 18:00 to 22:00, with photos of the DJ booth and people reading at tables.",
		},
	},
	gozalo: {
		id: "gozalo",
		src: "/flyers/gozalo.jpg",
		width: 850,
		height: 1200,
		alt: {
			ja: "ラテン&フラメンコトリオ「Gozalo」ライブのフライヤー。12月26日（土）、三人のメンバーの写真入り。",
			en: "Flyer for the Latin and flamenco trio Gozalo, live on Saturday 26 December, with photos of the three musicians.",
		},
	},
	"nye-moxy": {
		id: "nye-moxy",
		src: "/flyers/nye-moxy.jpg",
		width: 847,
		height: 1200,
		alt: {
			ja: "モクシー大阪本町の大晦日ラテンパーティーのフライヤー。2026年12月31日、レニー&ミオのダンスショーとITZELのライブ。",
			en: "Flyer for the New Year's Eve Latin party at Moxy Osaka Honmachi on 31 December 2026, with Lenny and Mio's dance show and live singer Itzel.",
		},
	},
	potluck: {
		id: "potluck",
		src: "/flyers/potluck.jpg",
		width: 959,
		height: 1200,
		alt: {
			ja: "ラテン・ポットラック・パーティーのフライヤー。2026年8月29日（土）20:00〜24:00、DJ MIOとDJ TONY。",
			en: "Flyer for the Latin Potluck Party on Saturday 29 August 2026, 20:00 to 24:00, with DJ Mio and DJ Tony.",
		},
	},
	"holiday-night": {
		id: "holiday-night",
		src: "/flyers/holiday-night.jpg",
		width: 960,
		height: 1200,
		alt: {
			ja: "祝日スペシャル「サルサ・バチャータ with レニー&ミオ」のフライヤー。11月23日（月）、レッスンとラテンダンスパーティー。",
			en: "Flyer for the public holiday special, Salsa and Bachata with Lenny and Mio, on Monday 23 November: lessons and a Latin dance party.",
		},
	},
	"open-stage": {
		id: "open-stage",
		src: "/flyers/open-stage.jpg",
		width: 960,
		height: 1200,
		alt: {
			ja: "VIDA LATINA「OPEN STAGE!」の出演者募集フライヤー（英語）。赤いカーテンを背景に、概要と日程が書かれています。",
			en: "Flyer calling for performers for Vida Latina's Open Stage, in English, with the details set over a red curtain.",
		},
	},
	"venue-hire": {
		id: "venue-hire",
		src: "/flyers/venue-hire.jpg",
		width: 1200,
		height: 1200,
		alt: {
			ja: "VIDA LATINAの会場レンタル案内。ダンスパーティー、ライブ、エアリアルショー、グランドピアノのあるステージなどの写真のコラージュ。",
			en: "Vida Latina venue rental collage: photos of dance parties, live music, an aerial show and the stage with the grand piano.",
		},
	},
};

/** Which photos to use where. */
export const photoRoles: {
	hero: string;
	heroPortrait: string;
	floor: string[];
	lesson: string[];
	room: string[];
	stage: string[];
	hotel: string[];
	rooftop?: string;
	about: string[];
} = {
	hero: "lenny-mio-salsa-studio",
	heroPortrait: "lenny-mio-bachata-red-curtain",
	floor: ["floor-social-bar", "floor-social-couples", "floor-w-osaka-couples", "floor-moxy-honmachi"],
	lesson: ["lesson-rueda-circle", "lesson-mio-teaching"],
	room: ["room-stage-red-curtain", "room-stage-piano-concert", "room-bar-counter", "mio-grand-piano"],
	stage: ["stage-latin-flamenco-band", "stage-samba-show", "stage-dance-show-floor"],
	hotel: ["hotel-w-osaka-night", "hotel-moxy-dancers"],
	rooftop: "rooftop-sunset",
	about: ["lenny-mio-w-osaka", "lenny-mio-moxy"],
};

/** Finds a photo or flyer by id. Throws on an unknown id. */
export function getPhoto(id: string): Photo {
	const photo = photos.find((p) => p.id === id) ?? flyers[id];
	if (!photo) {
		throw new Error(`Unknown photo id: ${id}`);
	}
	return photo;
}
