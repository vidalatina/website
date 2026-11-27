import { tiers } from "@/data/prices";
import type { L10n, VLEvent } from "@/data/types";

const plusDrink: L10n = { ja: "別途ドリンク代500円", en: "Plus a ¥500 drink" };
const withDrink: L10n = { ja: "1ドリンク付き", en: "Includes one drink" };

/**
 * The events the site started with. `scripts/seed-events.ts` writes them into the seed, and the tests use them.
 * The pages read events from the dashboard through `loadEvents()` in `src/lib/events.ts`, not from this list.
 */
export const startingEvents: VLEvent[] = [
	{
		slug: "latin-potluck-party-2026-11",
		title: { ja: "ラテン・ポットラック・パーティー", en: "Latin Potluck Party" },
		date: "2026-11-21",
		venue: "studio",
		styles: ["bachata", "social"],
		kind: "party",
		summary: {
			ja: "食べ物と飲み物を持ち寄って、ミニ・バチャータレッスンのあとは深夜0時までパーティー。",
			en: "Bring food and drink to share, take a short bachata class, then dance until midnight.",
		},
		body: {
			ja: "毎月一度の土曜日に開く、持ち寄りのパーティーです。主催は「Latin John」。好きな料理や飲み物を持ってきて、テーブルに並べてみんなで分け合います。\n\n19:30から30分のミニ・バチャータレッスンがあるので、踊ったことがない方もそのままパーティーに入れます。おひとりでの参加も大歓迎です。",
			en: "Once a month on a Saturday, presented by Latin John. Bring a dish or a bottle, put it on the table, and share.\n\nAt 19:30 there is a 30-minute bachata class, so you can join the party even if you have never danced. You are welcome to come on your own.",
		},
		slots: [
			{ start: "19:00", label: { ja: "開場", en: "Doors" }, kind: "doors" },
			{
				start: "19:30",
				end: "20:00",
				label: { ja: "ミニ・バチャータレッスン", en: "Mini bachata class" },
				kind: "lesson",
				style: "bachata",
			},
			{ start: "20:00", end: "24:00", label: { ja: "パーティー", en: "Party" }, kind: "party", style: "social" },
		],
		prices: [{ id: "entry", label: { ja: "入場", en: "Entry" }, amount: 2000, note: withDrink }],
		booking: "recommended",
		organizer: { ja: "Latin John", en: "Latin John" },
		bring: { ja: "みんなで分け合う食べ物と飲み物", en: "Food and drink to share" },
	},
	{
		slug: "holiday-night-2026-11-23",
		title: { ja: "勤労感謝の日 祝日レッスン&パーティー", en: "Public holiday lessons and party" },
		date: "2026-11-23",
		venue: "studio",
		styles: ["salsa", "bachata"],
		kind: "party",
		summary: {
			ja: "祝日の月曜日、特別にスタジオを開けます。サルサとバチャータのレッスン、そのあとパーティー。",
			en: "The studio opens on the holiday Monday: a salsa class, a bachata class, then a party.",
		},
		body: {
			ja: "11月23日は勤労感謝の日。いつもは定休日の月曜日ですが、この日は特別にスタジオを開けます。\n\n19:00からサルサ、20:00からバチャータのレッスン。21:00から23:00まではパーティーです。予約なしでそのままお越しください。",
			en: "23 November is Labour Thanksgiving Day, so the studio opens on a Monday for once.\n\nSalsa at 19:00, bachata at 20:00, then a party from 21:00 to 23:00. No booking needed: just come up.",
		},
		slots: [
			{ start: "19:00", end: "20:00", label: { ja: "サルサ", en: "Salsa" }, kind: "lesson", style: "salsa" },
			{ start: "20:00", end: "21:00", label: { ja: "バチャータ", en: "Bachata" }, kind: "lesson", style: "bachata" },
			{ start: "21:00", end: "23:00", label: { ja: "パーティー", en: "Party" }, kind: "party", style: "social" },
		],
		prices: tiers.twoClasses,
		booking: "walk-in",
		photoId: "holiday-night",
	},
	{
		slug: "gabriel-palatchi-solo-piano",
		title: { ja: "ガブリエル・パラッチ ソロピアノ・ライブ", en: "Gabriel Palatchi, solo piano" },
		date: "2026-11-27",
		venue: "studio",
		styles: ["show"],
		kind: "concert",
		summary: {
			ja: "ステージのグランドピアノで、ガブリエル・パラッチのソロライブ。",
			en: "Gabriel Palatchi plays a solo set on the studio's grand piano.",
		},
		body: {
			ja: "ふだんはダンスフロアの部屋が、この夜は小さなコンサートホールになります。赤いカーテンのステージに置かれたグランドピアノで、ガブリエル・パラッチがソロで演奏します。\n\n開場19:00、開演20:00。ご予約いただくと前売り料金になります。お支払いは当日、会場で現金でお願いします。",
			en: "For one night the dance floor becomes a small concert hall. Gabriel Palatchi plays solo on the grand piano, on the stage with the red curtain.\n\nDoors at 19:00, music from 20:00. Book ahead for the lower price; you still pay in cash on the night.",
		},
		slots: [
			{ start: "19:00", label: { ja: "開場", en: "Doors" }, kind: "doors" },
			{ start: "20:00", label: { ja: "開演", en: "Concert" }, kind: "show", style: "show" },
		],
		prices: [
			{ id: "advance", label: { ja: "予約", en: "Booked in advance" }, amount: 4000, note: plusDrink },
			{ id: "door", label: { ja: "当日", en: "At the door" }, amount: 4500, note: plusDrink },
		],
		booking: "recommended",
		photoId: "gabriel-palatchi",
	},
	{
		slug: "w-osaka-latin-night-vol-22",
		title: {
			ja: "W大阪 サルサ&ラテンダンスナイト Vol.22",
			en: "W Osaka Salsa & Latin Dance Night Vol.22",
		},
		date: "2026-12-11",
		venue: "w-osaka",
		styles: ["salsa"],
		kind: "party",
		summary: {
			ja: "W大阪のリビングルームで、初心者向けサルサレッスンとDJパーティー。",
			en: "A beginner salsa lesson and a DJ party in the Living Room at W Osaka.",
		},
		body: {
			ja: "毎月のW大阪でのラテンナイトです。12月はホテルの都合で第2金曜日の開催です。この日、阿波座のスタジオはお休みです。\n\n19:00から初心者向けのサルサレッスン、20:00から23:00までDJパーティー。料金にはレッスン、パーティー、1ドリンク、税とサービス料15%が含まれます。ソファ席は数に限りがあるので、ご希望の方はお早めにご予約ください。\n\nドレスコード:男性は長ズボンと革靴などのきちんとした靴でお越しください。ショートパンツとランニングシューズはご遠慮ください。きれいなスニーカーは大丈夫です。",
			en: "The monthly Latin night at W Osaka. In December the hotel has moved it to the 2nd Friday, and the Awaza studio is closed that night.\n\nBeginner salsa lesson at 19:00, then a DJ party from 20:00 to 23:00. The price covers the lesson, the party, one drink, tax and the 15% service charge. Sofa seats are limited, so reserve early if you want one.\n\nDress: men should wear long trousers and proper shoes. No shorts and no running shoes; clean sneakers are fine.",
		},
		slots: [
			{
				start: "19:00",
				end: "20:00",
				label: { ja: "初心者向けサルサレッスン", en: "Beginner salsa lesson" },
				kind: "lesson",
				style: "salsa",
			},
			{ start: "20:00", end: "23:00", label: { ja: "DJパーティー", en: "DJ party" }, kind: "party", style: "social" },
		],
		prices: tiers.wOsaka,
		booking: "recommended",
		photoId: "w-osaka-vol-22",
	},
	{
		slug: "moxy-latin-dance-party-vol-7",
		title: { ja: "モクシー ラテンダンスパーティー Vol.7", en: "Moxy Latin Dance Party Vol.7" },
		date: "2026-12-18",
		venue: "moxy-honmachi",
		styles: ["salsa", "bachata"],
		kind: "party",
		summary: {
			ja: "モクシー大阪本町で、ミオの初心者向けレッスンとDJ Mioのパーティー。",
			en: "Beginner salsa and bachata with Mio, then a party with DJ Mio at Moxy Osaka Honmachi.",
		},
		body: {
			ja: "毎月第3金曜日、モクシー大阪本町でのラテンパーティーです。この日、阿波座のスタジオはお休みです。\n\n19:00からミオが初心者向けにサルサとバチャータを30分ずつ教えます。20:00から23:00まではDJ Mioのパーティー。料金はレッスンと1ドリンク込みで、お食事は別料金で注文できます。",
			en: "The monthly Latin party at Moxy Osaka Honmachi, on the 3rd Friday. The Awaza studio is closed that night.\n\nFrom 19:00 Mio teaches beginner salsa and bachata, 30 minutes each. Then DJ Mio plays from 20:00 to 23:00. The price includes the lesson and one drink; food is available at extra cost.",
		},
		slots: [
			{
				start: "19:00",
				end: "19:30",
				label: { ja: "初心者向けサルサ", en: "Beginner salsa" },
				kind: "lesson",
				style: "salsa",
			},
			{
				start: "19:30",
				end: "20:00",
				label: { ja: "初心者向けバチャータ", en: "Beginner bachata" },
				kind: "lesson",
				style: "bachata",
			},
			{
				start: "20:00",
				end: "23:00",
				label: { ja: "DJ Mioのパーティー", en: "Party with DJ Mio" },
				kind: "party",
				style: "social",
			},
		],
		prices: tiers.moxy,
		booking: "recommended",
		photoId: "moxy-vol-7",
	},
	{
		slug: "jazz-book-lounge-vol-1",
		title: { ja: "ジャズ・ブック・ラウンジ Vol.1", en: "Jazz Book Lounge Vol.1" },
		date: "2026-12-19",
		venue: "studio",
		styles: [],
		kind: "party",
		summary: {
			ja: "ジャズDJの音楽を聴きながら、好きな本を読む夜。22時からは交流タイム。",
			en: "Read a book of your choice while a jazz DJ plays, then talk with the room from 22:00.",
		},
		body: {
			ja: "ダンスはお休みして、本とジャズの夜です。18:00から22:00までは、ジャズDJの選ぶレコードを聴きながら静かに読書を。22:00から深夜0時までは、お酒を片手に自由に交流する時間です。\n\n本は何語でもかまいません。食べ物は持ち込み自由です。",
			en: "A night off from dancing, for books and jazz. From 18:00 to 22:00 a jazz DJ plays while you read. From 22:00 until midnight it turns into a social, with the bar open.\n\nBring a book in any language, and your own food if you like.",
		},
		slots: [
			{
				start: "18:00",
				end: "22:00",
				label: { ja: "ジャズDJと読書ラウンジ", en: "Reading lounge with a jazz DJ" },
				kind: "other",
			},
			{ start: "22:00", end: "24:00", label: { ja: "交流タイム", en: "Social time" }, kind: "party" },
		],
		prices: [
			{ id: "advance", label: { ja: "予約", en: "Booked in advance" }, amount: 2000, note: withDrink },
			{ id: "door", label: { ja: "当日", en: "At the door" }, amount: 2500, note: withDrink },
		],
		booking: "recommended",
		bring: { ja: "好きな本(何語でも)と、食べ物", en: "A book in any language, and your own food" },
		photoId: "jazz-book-lounge",
	},
	{
		slug: "lingo-puppet-theatre-christmas-2026",
		// From the organiser's poster (public/flyers/puppet-show-vol-25.jpg).
		title: {
			ja: "Lingo English Puppet Show Vol.25 えいご人形劇",
			en: "The Lingo English Puppet Show Vol. 25",
		},
		date: "2026-12-20",
		venue: "studio",
		styles: [],
		kind: "family",
		summary: {
			ja: "外国人の先生による、親子で楽しめる英語の人形劇。対象は3〜7歳です。",
			en: "An English puppet show for children and their parents, for ages 3 to 7.",
		},
		body: {
			ja: "毎月スタジオで開かれている、子ども向けの英語の人形劇です。主催は Vida Latina のダンサーでもあるディーン。人形たちといっしょに英語で歌って、笑って、楽しめます。\n\n対象年齢は3〜7歳(7歳以上のお子さまも参加できます)。お菓子と飲み物は持ち込み自由です。\n\nご予約・お問い合わせは humphrey.dc128@gmail.com、vidalatinajapan@hotmail.com、または電話 090-8574-3272 まで。DMでもご予約いただけます。",
			en: "The monthly English puppet show for children, run by Dean, who also dances with the Vida Latina Dancers. Sing, laugh and have fun in English with the puppets.\n\nFor ages 3 to 7; children over 7 may join too. You are welcome to bring snacks and drinks.\n\nTo book or ask a question, write to humphrey.dc128@gmail.com or vidalatinajapan@hotmail.com, or call 090-8574-3272. You can also book by direct message.",
		},
		slots: [
			{ start: "13:00", label: { ja: "開場", en: "Doors" }, kind: "doors" },
			{ start: "13:30", label: { ja: "1回目の公演", en: "First set" }, kind: "show" },
			{ start: "14:00", label: { ja: "お遊び&お菓子タイム", en: "Play and snack time" }, kind: "other" },
			{ start: "14:15", end: "14:45", label: { ja: "2回目の公演", en: "Second set" }, kind: "show" },
		],
		prices: [
			{ id: "one-child", label: { ja: "子ども1人と保護者", en: "1 child and a guardian" }, amount: 2500 },
			{ id: "two-children", label: { ja: "子ども2人と保護者", en: "2 children and a guardian" }, amount: 4000 },
			{ id: "three-children", label: { ja: "子ども3人と保護者", en: "3 children and a guardian" }, amount: 5000 },
			{ id: "under-three", label: { ja: "0〜2歳", en: "Ages 0 to 2" }, amount: 1500 },
		],
		booking: "required",
		organizer: { ja: "Lingo English Puppet Theatre(ディーン)", en: "Lingo English Puppet Theatre (Dean)" },
		bring: { ja: "お菓子と飲み物(持ち込み自由)", en: "Snacks and drinks, if you like" },
		photoId: "puppet-show-vol-25",
	},
	{
		slug: "gozalo-latin-flamenco-trio",
		title: { ja: "ゴサロ ラテン&フラメンコ・トリオ", en: "Gozalo, Latin and flamenco trio" },
		date: "2026-12-26",
		venue: "studio",
		styles: ["show"],
		kind: "concert",
		summary: {
			ja: "ラテンとフラメンコのトリオ、ゴサロのライブ。食べ物の持ち込み自由です。",
			en: "Gozalo, a Latin and flamenco trio, live in the studio. Bring your own food.",
		},
		body: {
			ja: "クリスマスの翌日の土曜日は、ラテンとフラメンコのトリオ「ゴサロ」のライブです。\n\n開場18:30、開演19:00。チャージは3,000円で、ドリンクは別料金です。食べ物は持ち込み自由です。",
			en: "The Saturday after Christmas belongs to Gozalo, a trio playing Latin music and flamenco.\n\nDoors at 18:30, music from 19:00. The cover is ¥3,000; drinks are extra, and you are welcome to bring your own food.",
		},
		slots: [
			{ start: "18:30", label: { ja: "開場", en: "Doors" }, kind: "doors" },
			{ start: "19:00", label: { ja: "開演", en: "Concert" }, kind: "show", style: "show" },
		],
		prices: [
			{
				id: "cover",
				label: { ja: "チャージ", en: "Cover" },
				amount: 3000,
				note: { ja: "ドリンク別", en: "Drinks extra" },
			},
		],
		booking: "recommended",
		bring: { ja: "食べ物(持ち込み自由)", en: "Your own food, if you like" },
		photoId: "gozalo",
	},
	{
		slug: "new-years-eve-latin-party-2026",
		title: { ja: "ニューイヤーズイブ ラテンパーティー", en: "New Year's Eve Latin Party" },
		date: "2026-12-31",
		venue: "moxy-honmachi",
		styles: ["salsa", "bachata", "show"],
		kind: "party",
		summary: {
			ja: "モクシー大阪本町で年越し。レッスン、22時のダンスショー、ビュッフェ、カウントダウン。",
			en: "See in the new year at Moxy Osaka Honmachi: a lesson, a dance show at 22:00, a buffet and the countdown.",
		},
		body: {
			ja: "2026年最後の夜は、モクシー大阪本町で一緒に踊って年を越しましょう。20:00スタートで、まずはレッスンから。22:00からダンスショー、そして深夜0時にカウントダウンです。パーティーは午前1時まで。\n\n料金には1ドリンクとビュッフェが含まれます。プラス2,000円で180分の飲み放題をつけられます。ホテルにご宿泊の方は割引料金です。",
			en: "Dance out 2026 together at Moxy Osaka Honmachi. It starts at 20:00 with a lesson, the dance show is at 22:00, and the countdown is at midnight. The party runs until 01:00.\n\nThe price includes one drink and the buffet. Add 180 minutes of free-flow drinks for ¥2,000 more. Hotel guests pay less.",
		},
		slots: [
			{
				start: "20:00",
				end: "01:00",
				label: { ja: "レッスンとパーティー", en: "Lesson and party" },
				kind: "party",
				style: "social",
			},
			{ start: "22:00", label: { ja: "ダンスショー", en: "Dance show" }, kind: "show", style: "show" },
			{ start: "00:00", label: { ja: "カウントダウン", en: "Countdown" }, kind: "other" },
		],
		prices: [
			{
				id: "general",
				label: { ja: "一般", en: "General" },
				amount: 3500,
				note: { ja: "1ドリンクとビュッフェ付き", en: "Includes one drink and the buffet" },
			},
			{
				id: "hotel-guest",
				label: { ja: "ホテル宿泊者", en: "Hotel guests" },
				amount: 2500,
				note: { ja: "1ドリンクとビュッフェ付き", en: "Includes one drink and the buffet" },
			},
			{
				id: "free-flow",
				label: { ja: "飲み放題180分(追加)", en: "Free-flow drinks, 180 minutes (add-on)" },
				amount: 2000,
			},
		],
		booking: "recommended",
		photoId: "nye-moxy",
	},
];

export const findEvent = (events: VLEvent[], slug: string) =>
	events.find((event) => event.slug === slug || event.aliases?.includes(slug));

/** Events on or after `from` (ISO date), soonest first. */
export const upcomingEvents = (events: VLEvent[], from: string, limit?: number) => {
	const list = events.filter((event) => event.date >= from).sort((a, b) => a.date.localeCompare(b.date));
	return limit === undefined ? list : list.slice(0, limit);
};

export interface RecurringFormat {
	id: string;
	title: L10n;
	description: L10n;
}

export const recurringFormats: RecurringFormat[] = [
	{
		id: "open-stage",
		title: { ja: "オープンステージ", en: "Open Stage" },
		description: {
			ja: "ダンサー、歌い手、演奏家なら、レベルを問わず誰でも出られるステージです。2026年は5月、8月、11月に開催しました。出演は1組約4分、エントリー3,500円(チャージと1ドリンク込み、2曲目は追加1,500円)。観覧は3,000円と別途ドリンク500円で、要予約です。お子さま料金もあります。",
			en: "An open stage for dancers, singers and musicians of any level. In 2026 it ran in May, August and November. Each act gets about four minutes; entry is ¥3,500 with cover and one drink, and a second piece is ¥1,500 more. Audience tickets are ¥3,000 plus a ¥500 drink, booking essential, with prices for children.",
		},
	},
	{
		id: "potluck",
		title: { ja: "ラテン・ポットラック・パーティー", en: "Latin Potluck Party" },
		description: {
			ja: "ほぼ毎月、土曜日に開く持ち寄りパーティー。主催は「Latin John」。食べ物と飲み物を持ってきて、ミニ・バチャータレッスンのあとは深夜0時まで踊ります。1ドリンク付き2,000円。",
			en: "A Saturday party most months, presented by Latin John. Bring food and drink, take a mini bachata class, then dance until midnight. ¥2,000 with one drink.",
		},
	},
	{
		id: "ikigai",
		title: { ja: "IKIGAI", en: "IKIGAI" },
		description: {
			ja: "ショーチーム Vida Latina Dancers(レニーとミオ、ディーン、Na-ko)による着席の舞台公演。定員20名で、短いステージが2部、そのあとパーティーです。2026年の3月、4月、5月に上演しました。",
			en: "A seated theatre show by the Vida Latina Dancers (Lenny and Mio, Dean and Na-ko), for 20 guests at most: two short stages, then a party. It ran in March, April and May 2026.",
		},
	},
	{
		id: "hotel-nights",
		title: { ja: "ホテルでのラテンナイト", en: "Hotel nights" },
		description: {
			ja: "月に2回の金曜日は、ホテルでレッスンとパーティー。W大阪のリビングルーム(通常は第1金曜日)と、モクシー大阪本町(第3金曜日)です。どちらも初心者向けレッスンから始まるので、初めての方も安心です。その日、阿波座のスタジオはお休みです。",
			en: "On two Fridays a month the night moves to a hotel: the Living Room at W Osaka (usually the 1st Friday) and Moxy Osaka Honmachi (the 3rd Friday). Both start with a beginner lesson, so they are a good first night. The Awaza studio is closed on those Fridays.",
		},
	},
];
