import type { L10n } from "@/data/types";

export interface CopyStep {
	title: L10n;
	body: L10n;
}

export interface CopyTimedStep extends CopyStep {
	/** Display time, such as "19:30". */
	time: string;
}

export interface TeamMember {
	id: string;
	name: L10n;
	role: L10n;
	bio: L10n;
	instagram?: string;
}

export const copy = {
	home: {
		hero: {
			headline: {
				ja: "8時に習って、9時にはもう踊っている。",
				en: "Learn it at eight. Dance it by nine.",
			},
			lead: {
				ja: "大阪・阿波座のビル7階にある、ラテンダンスのスタジオ兼バーです。1時間のレッスンのあと、同じフロアがそのままパーティーになります。レッスンは水曜から土曜、火曜はバータイム。初めての方もおひとりの方も、予約なしでどうぞ。",
				en: "A Latin dance studio and bar on the 7th floor of a building in Awaza, Osaka. You take a one-hour class, then the same floor turns into a party. Classes run Wednesday to Saturday, with bar time on Tuesday. Beginners and people on their own are welcome, and there is nothing to book.",
			},
		},
		firstNight: {
			title: { ja: "はじめての夜", en: "Your first night" },
			steps: [
				{
					title: { ja: "7階まで上がる", en: "Come up to the 7th floor" },
					body: {
						ja: "予約はいりません。受付で料金を現金でお支払いください。1ドリンク付きです。",
						en: "No booking needed. Pay in cash at the door; a drink is included.",
					},
				},
				{
					title: { ja: "レッスンを受ける", en: "Take the class" },
					body: {
						ja: "1時間、レニーとミオが日本語と英語で基本のステップから教えます。パートナーがいなくても大丈夫です。",
						en: "An hour with Lenny and Mio, in English and Japanese, starting from the basic step. You don't need to bring a partner.",
					},
				},
				{
					title: { ja: "そのままパーティーへ", en: "Stay for the party" },
					body: {
						ja: "レッスンが終わると、同じフロアがそのままパーティーに。習ったばかりのステップで踊ってみてください。",
						en: "When the class ends, the same floor becomes the party. Try out what you just learned.",
					},
				},
			] satisfies CopyStep[],
		},
		places: {
			title: { ja: "踊れる場所は3つ", en: "Three places to dance" },
			intro: {
				ja: "ふだんは阿波座のスタジオで。月に2回の金曜日は、W大阪のリビングルームとモクシー大阪本町に場所を移して、レッスンとパーティーを開いています。",
				en: "Most nights are at the studio in Awaza. On two Fridays a month the lesson and party move to a hotel: the Living Room at W Osaka, and Moxy Osaka Honmachi.",
			},
		},
		about: {
			title: { ja: "レニーとミオ", en: "Lenny and Mio" },
			body: {
				ja: "チリ・サンティアゴ出身のレニーと、広島出身のミオ。2002年にブリスベンで出会ってペアで踊りはじめ、2011年に大阪へ。20年以上、教えることと舞台に立つことを続けてきました。",
				en: "Lenny is from Santiago, Chile, and Mio is from Hiroshima. They met in Brisbane in 2002, started dancing as a pair, and came to Osaka in 2011. They have been teaching and performing for more than twenty years.",
			},
		},
		hire: {
			title: { ja: "スタジオを貸し切る", en: "Hire the room" },
			body: {
				ja: "赤いカーテンのステージ、グランドピアノ、バーカウンターのある80㎡のフロアです。発表会、コンサート、撮影、パーティーに。着席40名、立席80名まで。",
				en: "An 80 m² floor with a red-curtained stage, a grand piano and a bar. For recitals, concerts, shoots and parties: 40 seated or 80 standing.",
			},
		},
	},
	lessons: {
		title: { ja: "レッスンと料金", en: "Lessons and prices" },
		intro: {
			ja: "レッスンの夜は毎回同じ流れです。1時間のレッスンのあと、同じフロアでパーティー。料金にはすべて1ドリンクが含まれます。",
			en: "Every class night has the same shape: a one-hour class, then a party on the same floor. Every price includes a drink.",
		},
		group: {
			title: { ja: "グループレッスン", en: "Group classes" },
			intro: {
				ja: "水曜はズークとサルサまたはバチャータ、木曜と土曜はサルサかバチャータ、金曜はバチャータとサルサ。初心者の方も、予約なしでそのままお越しください。",
				en: "Zouk and then salsa or bachata on Wednesdays, salsa or bachata on Thursdays and Saturdays, bachata and salsa on Fridays. Beginners are welcome, and you don't need to book: just come.",
			},
		},
		private: {
			title: { ja: "プライベートレッスン", en: "Private lessons" },
			intro: {
				ja: "レニーとミオのふたりが、1時間つきっきりで教えます。ふたりそろって教わる機会はなかなかありません。どちらか1人を希望される場合も料金は同じです。",
				en: "One hour with Lenny and Mio teaching together, which is rare. The price is the same if you would rather work with just one of them.",
			},
		},
	},
	events: {
		title: { ja: "イベント", en: "Events" },
		intro: {
			ja: "ステージとグランドピアノのあるこの部屋は、ときどき小さな劇場やライブハウスになります。コンサート、ショー、持ち寄りパーティー、子ども向けの人形劇まで。予約が必要なイベントもあるので、各ページでご確認ください。",
			en: "With a stage and a grand piano, the room becomes a small theatre or a live house on some nights: concerts, shows, potluck parties, even a children's puppet show. Some events need a booking, so check each one before you come.",
		},
		hotelNights: {
			title: { ja: "ホテルでのラテンナイト", en: "Hotel nights" },
			intro: {
				ja: "月に2回の金曜日は、W大阪とモクシー大阪本町でレッスンとパーティーを開いています。どちらも初心者向けのレッスンから始まります。その日、阿波座のスタジオはお休みです。",
				en: "On two Fridays a month we teach and host the party at W Osaka and Moxy Osaka Honmachi. Both nights start with a beginner lesson. The Awaza studio is closed on those Fridays.",
			},
		},
	},
	hire: {
		headline: {
			ja: "ステージもピアノもバーも、まるごと貸し切りで。",
			en: "The stage, the piano and the bar, all yours for the day.",
		},
		lead: {
			ja: "阿波座のビル7階、80㎡のフロアと控室をまるごとお貸しします。照明、音響、グランドピアノ、ドラムセット、ダンス用の床と鏡張りの壁まで、すべて料金に含まれます。",
			en: "Hire the whole 7th floor in Awaza: an 80 m² room and a dressing room. Lighting, sound, the grand piano, a drum kit, a sprung floor and a mirror wall are all included in the price.",
		},
		enquire: {
			title: { ja: "お問い合わせの方法", en: "How to enquire" },
			body: {
				ja: "インスタグラムのDM、電話、メールでご連絡ください。次の内容を書いていただくと、すぐにお返事できます。",
				en: "Message us on Instagram, call or email. Include these and we can answer straight away:",
			},
			checklist: [
				{ ja: "希望の日付", en: "The date" },
				{ ja: "利用時間", en: "The hours you need" },
				{ ja: "人数", en: "The number of guests" },
				{ ja: "イベントの内容", en: "The kind of event" },
				{ ja: "使いたい設備", en: "The equipment you want to use" },
			] satisfies L10n[],
		},
	},
	about: {
		title: { ja: "Vida Latina について", en: "About Vida Latina" },
		story: [
			{
				ja: "レニーはチリのサンティアゴ出身、ミオは広島出身です。ふたりは2002年にオーストラリアのブリスベンで出会い、ペアで踊りはじめました。",
				en: "Lenny grew up in Santiago, Chile, and Mio in Hiroshima. They met in Brisbane, Australia, in 2002 and started dancing as a pair.",
			},
			{
				ja: "2005年にブリスベンでスタジオを開き、ダンサーを育てながら、ラテンダンスとアクロバットを組み合わせた舞台で各地をまわりました。",
				en: "In 2005 they opened a studio in Brisbane, trained dancers, and toured stage shows that mixed Latin dance with acrobatics.",
			},
			{
				ja: "2011年に日本へ移り、大阪・十三でスタジオを始めます。2015年7月30日、より広い阿波座の今の部屋へ。ここはスタジオであり、バーであり、小さな劇場とライブ会場でもあります。2026年10月には24周年を迎えました。",
				en: "In 2011 they moved to Japan and opened in Juso, Osaka. On 30 July 2015 they moved to the larger room in Awaza where they are now. It is a studio, a bar, a small theatre and a live music venue in one. In October 2026 they celebrated 24 years.",
			},
		] satisfies L10n[],
		mission: {
			title: { ja: "わたしたちが大切にしていること", en: "What we are here for" },
			body: {
				ja: "ダンスで日本と世界の距離を近づけること。踊りを通して人が出会える場所をつくること。ダンサーを育て、アーティストと一緒に作品をつくり、舞台を届けること。",
				en: "To bring Japan and the world closer through dance. To give people a place to meet by dancing. To train dancers, work with other artists, and put on shows.",
			},
		},
		team: {
			title: { ja: "メンバー", en: "The people" },
			members: [
				{
					id: "lenny",
					name: { ja: "レニー", en: "Lenny" },
					role: { ja: "オーナー、インストラクター", en: "Co-owner and instructor" },
					bio: {
						ja: "チリ・サンティアゴ出身。ミオとともに20年以上プロとしてラテンダンスを教え、舞台に立っています。",
						en: "From Santiago, Chile. Has taught and performed Latin dance professionally with Mio for more than twenty years.",
					},
					instagram: "https://www.instagram.com/lennyandmio/",
				},
				{
					id: "mio",
					name: { ja: "ミオ", en: "Mio" },
					role: { ja: "オーナー、インストラクター、DJ、ピアニスト", en: "Co-owner, instructor, DJ and pianist" },
					bio: {
						ja: "広島出身。レニーと一緒に教えるほか、DJ Mioとしてパーティーの音楽をかけ、ピアノも弾きます。モクシーのラテンナイトではレッスンとDJを担当しています。",
						en: "From Hiroshima. Teaches with Lenny, plays the music at parties as DJ Mio, and plays piano. Teaches and DJs the Moxy nights.",
					},
					instagram: "https://www.instagram.com/mio_vidalatina/",
				},
				{
					id: "na-ko",
					name: { ja: "Na-ko", en: "Na-ko" },
					role: { ja: "ダンサー、インストラクター", en: "Dancer and instructor" },
					bio: {
						ja: "ダンサーとしてミオと一緒にステージに立ち、インストラクターとしても活動しています。",
						en: "Dances on stage with Mio and teaches.",
					},
					instagram: "https://www.instagram.com/na_ko.latindance/",
				},
				{
					id: "vida-latina-dancers",
					name: { ja: "Vida Latina Dancers", en: "The Vida Latina Dancers" },
					role: { ja: "ショーチーム", en: "Show team" },
					bio: {
						ja: "レニーとミオ、ディーン、Na-koによるショーチーム。2026年には着席の舞台公演「IKIGAI」を上演しました。",
						en: "The show team: Lenny and Mio, Dean and Na-ko. In 2026 they staged IKIGAI, a seated theatre show.",
					},
					instagram: "https://www.instagram.com/vidalatinadancers/",
				},
			] satisfies TeamMember[],
		},
	},
	access: {
		title: { ja: "アクセスとお問い合わせ", en: "Access and contact" },
		intro: {
			ja: "スタジオは阿波座駅のすぐ近く、ピオーニビルの7階です。営業は火曜から土曜の夜。ご質問はインスタグラムのDM、電話、メールでどうぞ。",
			en: "The studio is a short walk from Awaza Station, on the 7th floor of the Peony Building. We are open Tuesday to Saturday evenings. For questions, message us on Instagram, call or email.",
		},
		directions: {
			title: { ja: "行き方", en: "Getting here" },
			steps: [
				{
					ja: "大阪メトロの阿波座駅で降ります。",
					en: "Take the Osaka Metro to Awaza Station.",
				},
				{
					ja: "2番出口から地上に出ます。",
					en: "Leave by exit 2.",
				},
				{
					ja: "徒歩2分ほどで、立売堀4丁目のピオーニビルに着きます。",
					en: "Walk about 2 minutes to the Peony Building at 4-3-16 Itachibori.",
				},
				{
					ja: "エレベーターで7階へ上がります。",
					en: "Take the lift to the 7th floor.",
				},
			] satisfies L10n[],
		},
	},
	firstTime: {
		headline: { ja: "はじめてのラテンダンス", en: "Your first time" },
		lead: {
			ja: "踊ったことがなくても、ひとりでも大丈夫です。レッスンの夜は予約不要。7階に上がって、レッスンを受けて、そのままパーティーで踊ってみてください。",
			en: "You don't need any experience, and you don't need to bring anyone. Class nights need no booking: come up to the 7th floor, take the class, and stay for the party.",
		},
		evening: {
			title: { ja: "ある木曜日の夜", en: "What an evening looks like" },
			steps: [
				{
					time: "19:15",
					title: { ja: "到着", en: "Arrive" },
					body: {
						ja: "受付で料金を現金で払い、ドリンクを受け取ります。少し早めに来ると、落ち着いて準備できます。",
						en: "Pay at the door in cash and get your drink. Coming a little early gives you time to settle in.",
					},
				},
				{
					time: "19:30",
					title: { ja: "レッスン", en: "The class" },
					body: {
						ja: "1時間のレッスン。基本のステップから始めるので、初めてでもついていけます。",
						en: "An hour of class, starting from the basic step, so you can follow it on your first night.",
					},
				},
				{
					time: "20:30",
					title: { ja: "パーティー", en: "The party" },
					body: {
						ja: "23:00まで同じフロアでパーティー。誘い合って踊ったり、バーで話したり。帰りたい時間に帰ってかまいません。",
						en: "The party runs on the same floor until 23:00. Dance, or talk at the bar. Leave whenever you like.",
					},
				},
			] satisfies CopyTimedStep[],
		},
		wear: {
			title: { ja: "服装", en: "What to wear" },
			body: {
				ja: "スタジオでは決まりはありません。ダンスの夜なので、おしゃれをして来てくださるとうれしいですが、ジーンズとTシャツでも大丈夫です。W大阪の夜は少しきちんと。男性は長ズボンと、きちんとした靴でお越しください(ランニングシューズは不可、きれいなスニーカーは可)。",
				en: "At the studio there are no rules. It is a dance night, so dressing up is lovely, but jeans and a T-shirt are fine. W Osaka is a little smarter: men should wear long trousers and proper shoes. No running shoes; clean sneakers are fine.",
			},
		},
		languages: {
			title: { ja: "言葉", en: "Languages" },
			body: {
				ja: "レッスンは日本語と英語で行います。バータイムには、ネイティブスピーカーと英語やスペイン語でおしゃべりもできます。",
				en: "Classes are taught in English and Japanese. At the bar you can chat in English or Spanish with native speakers.",
			},
		},
		paying: {
			title: { ja: "お支払い", en: "Paying" },
			body: {
				ja: "現在は当日、受付で現金でのお支払いです。料金にはすべて1ドリンクが含まれます。",
				en: "For now it is cash at the door, on the night. Every price includes a drink.",
			},
		},
	},
};
