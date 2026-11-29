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
		// From Lenny and Mio's mockup (research/muse-mockup/assets/dance-lesson-venue.webp): a painting, not a photo.
		id: "lesson-floor-painting",
		src: "/photos/lesson-floor-painting.jpg",
		width: 2000,
		height: 1120,
		alt: {
			ja: "鏡の壁とパーティーライトに彩られたVida Latinaのフロアで踊るダンサーたちを描いた絵。",
			en: "A painting of dancers on the Vida Latina floor, with the mirror wall and coloured party lights behind them.",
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

	// Photos for the new design (November 2026): Mio's VLNewWebsite folder, and Lenny's mockup
	{
		// VLNewWebsite IMG_3642.WEBP, the painting that opens Lenny's mockup
		id: "hero-painting",
		src: "/photos/hero-painting.jpg",
		width: 1824,
		height: 1376,
		alt: {
			ja: "奥のミラーウォールを背に、色とりどりのパーティーライトが映る木のダンスフロアでサルサを踊る何組ものカップル。左にグランドピアノ、右にバーカウンターのあるVida Latinaの店内を描いた絵。",
			en: "A painting of the Vida Latina room: couples dancing salsa on the wooden floor under coloured party lights, the mirror wall behind them, the grand piano on the left and the bar on the right.",
		},
	},
	{
		// research/muse-mockup/assets/lessons-party-night.jpg: the photo in Lenny's mockup, which Mio did not send separately
		id: "party-night-floor",
		src: "/photos/party-night-floor.jpg",
		width: 1206,
		height: 506,
		alt: {
			ja: "パーティーの夜に踊る人たち。木のフロアでカップルが踊り、奥にバーカウンターが見えます。",
			en: "People dancing on a party night: couples on the wooden floor, with the bar behind them.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 53 55.jpg
		id: "room-stage-view",
		src: "/photos/room-stage-view.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "赤いカーテンのステージを正面に見た店内。木のダンスフロア、左にグランドピアノ、右にカラフルな絵のバーカウンター、手前に丸テーブルと椅子。",
			en: "The room facing the red-curtained stage: the wooden dance floor, the grand piano on the left, the painted bar on the right and round tables and chairs in front.",
		},
	},

	// The empty room for the venue hire slideshow: Mio's VLNewWebsite folder, photos taken 18 November 2026
	{
		// VLNewWebsite 写真 2026-11-18 16 55 16.jpg
		id: "room-stage-piano",
		src: "/photos/room-stage-piano.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "赤いカーテンのステージと、その手前のグランドピアノ。右奥にはバーカウンター、手前には木のダンスフロアが広がっています。",
			en: "The red-curtained stage with the grand piano in front of it, the bar at the back on the right and the wooden dance floor in front.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 39 43.jpg
		id: "room-bar-side",
		src: "/photos/room-bar-side.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "バー側から見た店内。赤い提灯とカラフルなパーティーライトの下に木のダンスフロアが広がり、窓際に客席が並んでいます。",
			en: "The room seen from the bar: a red lantern and coloured party lights over the wooden dance floor, with tables along the windows.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 17 40 42.jpg
		id: "room-night-tables",
		src: "/photos/room-night-tables.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "夜の店内。丸テーブルと椅子を並べた客席、右奥にグランドピアノ、パーティーライトに照らされた木のフロア。",
			en: "The room at night: round tables and chairs set out, the grand piano at the back on the right, the wooden floor lit by party lights.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 56 05.jpg
		id: "room-piano-view",
		src: "/photos/room-piano-view.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "グランドピアノ越しにバーカウンターを見た店内。緑のパーティーライトが木のダンスフロアを照らしています。",
			en: "The room seen over the grand piano towards the bar, green party lights on the wooden dance floor.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 28 59.jpg
		id: "room-bar-front",
		src: "/photos/room-bar-front.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "正面から見たバーカウンター。カラフルな絵が描かれたカウンターと、ボトルが並ぶバックバー、シャンデリア。",
			en: "The bar from the front: the counter painted in bright colours, bottles on the back bar and a chandelier above.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 12 22.jpg
		id: "room-dressing-room",
		src: "/photos/room-dressing-room.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "楽屋。照明付きの鏡とメイク台、衣装や羽根飾りが並ぶ着替えのスペース。",
			en: "The dressing room: a lit mirror and make-up counter, with costumes and feather pieces on the rails.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 25 37.jpg
		id: "room-sound-desk",
		src: "/photos/room-sound-desk.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "音響デスク。ミキサーなどの機材が並ぶブースから、ダンスフロアとバーカウンターを見下ろしています。",
			en: "The sound desk: mixers and equipment in the booth, looking down over the dance floor and the bar.",
		},
	},
	{
		// VLNewWebsite 写真 2026-11-18 16 07 09.jpg
		id: "room-speaker",
		src: "/photos/room-speaker.jpg",
		width: 1600,
		height: 1200,
		alt: {
			ja: "天井に吊られたYamahaのスピーカー。赤いカーテンとパーティーライトのそばに設置されています。",
			en: "A Yamaha speaker hung from the ceiling, next to the red curtain and the party lights.",
		},
	},

	// The room in use, for the venue hire slideshow: sent by Lenny, 29 Nov 2026
	{
		// venue-new-party-crowd-2024-10-19.heic, taken 19 October 2024
		id: "room-party-crowd",
		src: "/photos/room-party-crowd.jpg",
		width: 2400,
		height: 1800,
		alt: {
			ja: "色とりどりのライトの下、踊ったり話したりする人でいっぱいの店内。壁沿いに緑のLEDが光り、奥にはボトルの並ぶバーが見えます。",
			en: "The room full of people dancing and talking under coloured lights, with green LED strips along the walls and the bar and its bottles at the back.",
		},
	},
	{
		// venue-new-dinner-concert-2024-11-12.heic, taken 12 November 2024
		id: "room-dinner-concert",
		src: "/photos/room-dinner-concert.jpg",
		width: 2400,
		height: 1800,
		alt: {
			ja: "木のテーブルと赤いベルベットの椅子で食事を楽しむお客さん。奥の赤いステージカーテンの前には、ドラムやマイク、譜面台などバンドの楽器が並んでいます。",
			en: "Guests eating at wooden tables on red velvet chairs, with a band's drums, microphones and music stands set up in front of the red stage curtain.",
		},
	},
	{
		// VLNewWebsite media-generation-instructors-photo-club-backgro-0-….WEBP, the portrait in Lenny's mockup
		id: "lenny-mio-club",
		src: "/photos/lenny-mio-club.jpg",
		width: 1280,
		height: 1904,
		alt: {
			ja: "緑のライトが光るクラブを背に、手を取り合って微笑むミオとレニー。ミオは黒いスパンコールのドレスにパールのネックレス、レニーは黒いスーツ姿です。",
			en: "Mio and Lenny smiling hand in hand against a club with green lights, Mio in a black sequinned dress and pearls, Lenny in a black suit.",
		},
	},
];

/** The room, in the order the venue hire slideshow shows it: the empty room first, then the room in use. */
export const hireSlideshow: string[] = [
	"room-stage-view",
	"room-stage-piano",
	"room-bar-side",
	"room-night-tables",
	"room-piano-view",
	"room-bar-front",
	"room-dressing-room",
	"room-sound-desk",
	"room-speaker",
	"room-dinner-concert",
	"room-party-crowd",
	"stage-dance-show-floor",
];

/** Event flyers from the current website, keyed by event. */
export const flyers: Record<string, Photo> = {
	"tuesday-bar-time": {
		id: "tuesday-bar-time",
		src: "/flyers/tuesday-bar-time.jpg",
		width: 1206,
		height: 1507,
		alt: {
			ja: "火曜日のフライヤー「Bar Time and Social Dance」。毎週火曜19:00〜23:00、チャージ1,500円(1ドリンク付)。お酒と踊りを楽しむソーシャルダンスナイト。",
			en: "Flyer for Tuesday's Bar Time and Social Dance: every Tuesday, 7 to 11pm, 1,500 yen with one drink, a relaxed night of drinks and social dancing.",
		},
	},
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
	"nye-moxy-banner": {
		id: "nye-moxy-banner",
		src: "/flyers/nye-moxy-banner.jpg",
		width: 1536,
		height: 1024,
		alt: {
			ja: "モクシー大阪本町「COUNTDOWN TO 2027」ニューイヤーズイブ・ラテンパーティーのバナー。2026年12月31日（木）20:00〜01:00。レニー&ミオのダンスショー、ライブシンガーITZEL。20:00〜21:00 サルサ&バチャータ レッスン、21:00〜22:00 パーティー、22:00 ダンスショー、22:45・23:30・00:15 ライブシンギング、深夜のカウントダウン。ビュッフェ+1ドリンク付き。一般のお客様3,500円、ホテル宿泊者2,500円、180分飲み放題プラン+2,000円。",
			en: "Banner for Moxy Osaka Honmachi's Countdown to 2027, a New Year's Eve Latin party on Thursday 31 December 2026, 20:00 to 01:00, with a dance show by Lenny and Mio and live singer Itzel. 20:00 to 21:00 salsa and bachata lesson, 21:00 to 22:00 party, 22:00 dance show, live singing at 22:45, 23:30 and 00:15, and the midnight countdown. Buffet and one drink included. General admission ¥3,500, Moxy hotel guests ¥2,500, all-you-can-drink plan (180 minutes) ¥2,000 more.",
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
	"w-osaka-vol-22": {
		id: "w-osaka-vol-22",
		src: "/flyers/w-osaka-vol-22.jpg",
		width: 1080,
		height: 1920,
		alt: {
			ja: "W大阪 サルサ&ラテンダンスナイト Vol.22のポスター。2026年12月11日（金）、W大阪リビングルーム。赤い光の中で踊るカップルのシルエット。",
			en: "Poster for W Osaka Salsa & Latin Dance Night Vol.22, Friday 11 December 2026 in the Living Room at W Osaka, with a couple dancing in silhouette against red light.",
		},
	},
	"puppet-show-vol-25": {
		id: "puppet-show-vol-25",
		src: "/flyers/puppet-show-vol-25.jpg",
		width: 1080,
		height: 1350,
		alt: {
			ja: "「The Lingo English Puppet Show Vol.25 えいご人形劇」のポスター。2026年12月20日(日)、Vida Latina にて。サンタ姿のアヒルとトナカイ姿のゾウ、雪だるまの人形。",
			en: "Poster for The Lingo English Puppet Show Vol. 25, Sunday 20 December 2026 at Vida Latina, with a duck in a Santa suit, an elephant dressed as a reindeer and a snowman.",
		},
	},
	"moxy-vol-7": {
		id: "moxy-vol-7",
		src: "/flyers/moxy-vol-7.jpg",
		width: 1206,
		height: 1508,
		alt: {
			ja: "モクシー大阪本町「SALSA NIGHT」のポスター。12月18日（金）、初心者向けサルサ&バチャータレッスンとDJ Mioのサルサナイト。",
			en: "Poster for Salsa Night at Moxy Osaka Honmachi on Friday 18 December: a beginner salsa and bachata lesson, then a salsa night with DJ Mio.",
		},
	},
	"calendar-2026-11": {
		id: "calendar-2026-11",
		src: "/flyers/calendar-2026-11.jpg",
		width: 1206,
		height: 1507,
		alt: {
			ja: "Vida Latina 2026年11月のスケジュールカレンダー。レッスン、パーティー、W大阪、モクシー、ガブリエル・パラッチのピアノライブなど11月の全日程。",
			en: "Vida Latina's schedule calendar for November 2026: every class, party, hotel night and the Gabriel Palatchi piano live.",
		},
	},
	"calendar-2026-12": {
		id: "calendar-2026-12",
		src: "/flyers/calendar-2026-12.jpg",
		width: 1485,
		height: 1856,
		alt: {
			ja: "Vida Latina 2026年12月のスケジュールカレンダー。レッスン、パーティー、W大阪、モクシー、ジャズ・ブック・ラウンジ、パペットショー、Gozaloのライブ、大晦日パーティーなど12月の全日程。",
			en: "Vida Latina's schedule calendar for December 2026: every class and party, the hotel nights, Jazz Book Lounge, the puppet show, Gozalo live and the New Year's Eve party.",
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

/** The printed schedule of each month ("2026-11"), shown beside the live calendar on the home page. */
export const monthCalendars: Record<string, string> = {
	"2026-11": "calendar-2026-11",
	"2026-12": "calendar-2026-12",
};

/** Which photos to use where. */
export const photoRoles: {
	hero: string;
	heroPortrait: string;
	heroPainting: string;
	partyNight: string;
	roomView: string;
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
	heroPainting: "hero-painting",
	partyNight: "party-night-floor",
	roomView: "room-stage-view",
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
