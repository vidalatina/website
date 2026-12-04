import type { Booking, L10n } from "@/data/types";

export interface CopyStep {
	title: L10n;
	body: L10n;
}

export interface CopyTimedStep extends CopyStep {
	/** Display time, such as "19:30". */
	time: string;
}

export const copy = {
	home: {
		hero: {
			headline: {
				ja: "8時に習って、9時にはもう踊っている。",
				en: "Learn it at eight. Dance it by nine.",
			},
			lead: {
				ja: "大阪・阿波座のビル7階にある、ラテンダンスのスタジオ兼バーです。1時間のレッスンのあと、同じフロアがそのままパーティーになります。レッスンは水曜から土曜、火曜はバータイム。初めての方も、おひとりの方も歓迎です。",
				en: "A Latin dance studio and bar on the 7th floor of a building in Awaza, Osaka. You take a one-hour class, then the same floor turns into a party. Classes run Wednesday to Saturday, with bar time on Tuesday. Beginners and people on their own are welcome.",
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
		about: {
			title: { ja: "レニーとミオ", en: "Lenny and Mio" },
			body: {
				ja: "チリ・サンティアゴ出身のレニーと、広島出身のミオ。2002年にブリスベンで出会ってペアで踊りはじめ、2011年に大阪へ。20年以上、教えることと舞台に立つことを続けてきました。",
				en: "Lenny is from Santiago, Chile, and Mio is from Hiroshima. They met in Brisbane in 2002, started dancing as a pair, and came to Osaka in 2011. They have been teaching and performing for more than twenty years.",
			},
		},
		hire: {
			title: { ja: "スタジオを貸し切る", en: "Rent the studio" },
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
			/* The last row of the price table: a bigger group has no fixed price. */
			largeGroup: { ja: "5名以上", en: "5 or more" },
			largeGroupPrice: { ja: "お問い合わせください", en: "Ask us" },
			/* The headings of the section's cards: the price table, the packs, the styles and who it suits. */
			perPersonHour: { ja: "1時間あたり、お一人の料金", en: "Per person, per hour" },
			packsTitle: { ja: "回数券", en: "Lesson packs" },
			stylesTitle: { ja: "教えられるスタイル", en: "Styles we teach" },
			reasonsTitle: { ja: "こんな方に", en: "Good for" },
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
		/* The texts every event's own page shows around the event's details. */
		event: {
			tickets: { ja: "チケット", en: "Tickets" },
			/* Under "Tickets", by the event's booking setting. */
			booking: {
				required: {
					ja: "ご予約が必要です。お名前と人数をお知らせください。",
					en: "Booking is required. Send us your name and how many people are coming.",
				},
				recommended: {
					ja: "ご予約をおすすめします。当日参加もできますが、満席の場合があります。",
					en: "Booking is recommended. You can walk in, but it may be full.",
				},
				"walk-in": { ja: "予約は不要です。そのままお越しください。", en: "No booking needed, just come." },
			} satisfies Record<Booking, L10n>,
			payAtDoor: { ja: "お支払いは当日、受付で現金でお願いします。", en: "You pay at the door on the night, in cash." },
			orContact: { ja: "Instagramを使っていない方は、メールかお電話でどうぞ。", en: "Not on Instagram? Email or call us." },
			/* For an event sold online, before the links to Instagram, email and the phone. */
			questions: { ja: "ご質問はInstagramのメッセージ、メール、お電話で承ります。", en: "Questions? Send us a message, email or call." },
			programme: { ja: "タイムテーブル", en: "Running order" },
			bring: { ja: "持ち物", en: "What to bring" },
			performer: { ja: "出演", en: "Performing" },
			organizer: { ja: "主催", en: "Organised by" },
			awayFromStudio: { ja: "スタジオではなくこちらの会場で開催します。", en: "This one is not at the studio. Head to this address instead." },
		},
	},
	hire: {
		lead: {
			ja: "阿波座のビル7階、80㎡のフロアと控室をまるごとお貸しします。照明、音響、グランドピアノ、ドラムセット、ダンス用の床と鏡張りの壁まで、すべて料金に含まれます。",
			en: "Rent the whole 7th floor in Awaza: an 80 m² room and a dressing room. Lighting, sound, the grand piano, a drum kit, a sprung floor and a mirror wall are all included in the price.",
		},
		enquire: {
			checklist: [
				{ ja: "希望の日付", en: "The date" },
				{ ja: "利用時間", en: "The hours you need" },
				{ ja: "人数", en: "The number of guests" },
				{ ja: "イベントの内容", en: "The kind of event" },
				{ ja: "使いたい設備", en: "The equipment you want to use" },
			] satisfies L10n[],
		},
		/* From Lenny and Mio's mockup (November 2026). */
		facilitiesNote: {
			ja: "音響デスクの操作はDJと店舗スタッフのみです。音響デスクの上に飲み物を置くことはできません。バーカウンターはスタッフのみが操作します。ピアノの上に飲み物を置くことはできません。",
			en: "The sound desk is operated by DJs and venue staff only. No drinks on the sound desk. The bar counter is staff only. No drinks on the piano at any time.",
		},
		rules: [
			{
				ja: "料理の調理はできません（ケータリング・調理済みの持ち込みはOKです）",
				en: "No cooking on site. Catering and ready-made food brought in are fine.",
			},
			{ ja: "プロジェクター・スクリーンはありません", en: "There is no projector or projection screen." },
			{
				ja: "平日（月〜金）昼間（17時頃まで）は、大きな音・ジャンプはできません",
				en: "No loud music or jumping on weekday daytimes, Monday to Friday until about 17:00.",
			},
			{
				ja: "楽屋はきれいにご使用ください。ゴミは袋に入れてスタッフへお渡しください",
				en: "Please leave the dressing room clean. Put rubbish in a bag and hand it to staff.",
			},
			{
				ja: "楽屋での飲み物は、ペットボトル等のボトル入り飲料のみです",
				en: "In the dressing room, bottled drinks only, such as plastic bottles.",
			},
		] satisfies L10n[],
	},
	about: {
		title: { ja: "Vida Latina について", en: "About Vida Latina" },
		/* One text, so it is typed over in place as a whole. A blank line starts a new paragraph. */
		history: {
			ja: "レニーはチリのサンティアゴ出身、ミオは広島出身です。ふたりは2002年にオーストラリアのブリスベンで出会い、ペアで踊りはじめました。\n\n2005年にブリスベンでスタジオを開き、ダンサーを育てながら、ラテンダンスとアクロバットを組み合わせた舞台で各地をまわりました。\n\n2011年に日本へ移り、大阪・十三でスタジオを始めます。2015年7月30日、より広い阿波座の今の部屋へ。ここはスタジオであり、バーであり、小さな劇場とライブ会場でもあります。2026年10月には24周年を迎えました。",
			en: "Lenny grew up in Santiago, Chile, and Mio in Hiroshima. They met in Brisbane, Australia, in 2002 and started dancing as a pair.\n\nIn 2005 they opened a studio in Brisbane, trained dancers, and toured stage shows that mixed Latin dance with acrobatics.\n\nIn 2011 they moved to Japan and opened in Juso, Osaka. On 30 July 2015 they moved to the larger room in Awaza where they are now. It is a studio, a bar, a small theatre and a live music venue in one. In October 2026 they celebrated 24 years.",
		},
		/* Lenny and Mio's own profile, from their mockup (November 2026). */
		instructors: {
			title: { ja: "インストラクター", en: "Instructors" },
			name: { ja: "Lenny & Mio（レニー＆ミオ）", en: "Lenny & Mio" },
			roles: {
				ja: "Salsa & Latin Dancers / Choreographers / Instructors",
				en: "Salsa & Latin Dancers | Choreographers | Instructors",
			},
			/* One text, so it is typed over in place as a whole. A blank line starts a new paragraph. */
			profile: {
				ja: "南米チリ・サンティアゴ出身のレニーと、広島出身のミオ。2002年、オーストラリア・ブリスベンで出会い、ダンスパートナーとしての活動をスタート。2005年に同地でラテンダンスカンパニー VIDA LATINA（ヴィダ・ラティーナ） を設立し、スタジオをオープン。2011年には活動拠点を日本へ移し、大阪にスタジオを開設した。\n\nサルサをはじめとする多彩なラテンダンスをベースに、アクロバットを取り入れたダイナミックで躍動感あふれるパフォーマンスを得意とし、独自のスタイルでダンスショーの振付・演出・制作を手がける。これまでオーストラリア、ニュージーランド、マレーシア、シンガポール、日本など、国内外のさまざまな都市でショーやワークショップを開催し、多くのダンサーを育成してきた。\n\n日本を代表するサルサバンド「オルケスタ・デ・ラ・ルス」の30周年記念ライブや、世界的なサルサシンガー、ビクトル・マヌエルの日本公演にもダンサーとして出演。\n\n現在は大阪を拠点に、ダンスレッスンやパフォーマンス、アーティストとのコラボレーション、イベントやショーのプロデュースなど幅広く活動している。また、ライブハウス＆多目的アートスペース VIDA LATINA の運営・クリエイティブプロデュースにも携わり、ダンスと音楽、アートを通じて人々が出会い、新たなライフスタイルを楽しめる場を創造している。\n\nオーストラリアで培った国際的な経験と独自の表現力を生かし、ラテンダンスの魅力をより多くの人々へ届けるとともに、ダンスを通じた人と人とのつながり、新しい文化やコミュニティの創出を目指している。",
				en: "Lenny, originally from Santiago, Chile, and Mio, from Hiroshima, Japan, met in Brisbane, Australia, in 2002 and began their journey as dance partners. In 2005, they founded VIDA LATINA and opened their first studio in Brisbane. In 2011, they relocated their base to Japan and opened their studio in Osaka.\n\nCombining a wide range of Latin dance styles with dynamic acrobatics, Lenny & Mio are known for their energetic performances, distinctive choreography, and captivating stage presence. As choreographers, performers, and instructors, they have created and produced numerous dance shows, trained dancers, and presented workshops and performances in cities across Australia, New Zealand, Malaysia, Singapore, Japan, and beyond.\n\nTheir performance credits include the 30th anniversary concert of Japan’s leading salsa band, Orquesta de la Luz, and the Japanese tour of internationally acclaimed salsa singer Víctor Manuelle.\n\nBased in Osaka, Lenny & Mio continue to share their passion for Latin dance through classes, live performances, artist collaborations, and the production of dance shows and events. They also manage and creatively direct VIDA LATINA, a live music venue and multipurpose arts space that brings together dance, music, and art.\n\nThrough their international experience and unique artistic expression, Lenny & Mio aim to introduce more people to the joy of Latin dance, create opportunities for meaningful connections, and inspire a vibrant lifestyle through dance and culture.",
			},
			note: {
				ja: "Lenny & Mio は、日本のラテンダンス界を代表するアーティストとして知られています。トップアーティストのショーを間近で見られるのも、VIDA LATINA の魅力の一つです。",
				en: "Lenny and Mio are recognised among the top Latin artists in Japan, and their shows can be seen up close here at VIDA LATINA.",
			},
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
		/* The line under each way to reach the studio, in the contact list. */
		channels: {
			instagramNote: { ja: "いちばん早くお返事できる窓口です。", en: "Where we reply first." },
			phoneNote: { ja: "出られなかったときは、こちらから折り返します。", en: "If we miss your call, we call you back." },
			emailNote: { ja: "日程や人数など、詳しいご相談に。", en: "For dates, numbers and longer questions." },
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
				ja: "お支払いは現金のみです。当日、受付でお支払いください。料金にはすべて1ドリンクが含まれます。",
				en: "Cash only, at the door on the night. Every price includes a drink.",
			},
		},
	},
	/*
	 * Texts several pages show, in the shared form: the line under the name in the header, the schedule's words
	 * for a closed or private night and for how to book (Home and Schedule), and the empty list of events
	 * (Home and Events).
	 */
	shared: {
		header: {
			tagline: { ja: "ラテンバー＆ダンススクール", en: "Latin Bar & Dance School" },
		},
		nights: {
			/* Under a hotel night in the calendar. */
			hotelNote: { ja: "この日、阿波座のスタジオはお休みです。", en: "The Awaza studio is closed tonight." },
			closedTonight: { ja: "今夜はお休みです", en: "Closed tonight" },
			closedOnDay: { ja: "この日はお休みです", en: "Closed on this day" },
			privateTonight: { ja: "今夜は貸切です", en: "Private event tonight" },
			privateOnDay: { ja: "この日は貸切です", en: "Private event" },
			privateNote: {
				ja: "プライベートイベントのため、一般のご入場はできません。",
				en: "The room is booked for a private event and is not open to the public.",
			},
			closedNote: { ja: "スタジオはお休みです。", en: "The studio is closed." },
			/* Under an open night, by its booking setting. */
			booking: {
				"walk-in": { ja: "予約不要です。そのままお越しください。", en: "No booking needed, just come." },
				recommended: { ja: "ご予約をおすすめします。", en: "Booking recommended." },
				required: { ja: "ご予約が必要です。", en: "Booking required." },
			} satisfies Record<Booking, L10n>,
			chooseDay: { ja: "日付を選ぶと、その日の詳細が表示されます。", en: "Choose a day to see what is on." },
		},
		events: {
			empty: {
				ja: "いま予定しているイベントはありません。新しい日程はInstagramで先にお知らせします。",
				en: "Nothing is announced yet. New dates go up on Instagram first, so check there or come to a regular class night.",
			},
		},
	},
};
