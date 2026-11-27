import type { L10n } from "@/data/types";

export interface FaqItem {
	id: string;
	question: L10n;
	answer: L10n;
}

export interface FaqGroup {
	id: "first-visit" | "classes" | "events" | "venue-hire";
	title: L10n;
	items: FaqItem[];
}

export const faq: FaqGroup[] = [
	{
		id: "first-visit",
		title: { ja: "はじめての方へ", en: "Your first visit" },
		items: [
			{
				id: "booking",
				question: { ja: "予約は必要ですか?", en: "Do I need to book?" },
				answer: {
					ja: "通常のレッスンの夜は予約不要です。営業時間内に7階まで上がってきてください。特別イベントは予約が必要だったり、満席になったりすることがあるので、各イベントのページをご確認ください。",
					en: "Not for a regular class night: just come up to the 7th floor. Special events are different. Some need a booking and some fill up, so check the event's page before you come.",
				},
			},
			{
				id: "alone",
				question: { ja: "ひとりで行っても大丈夫ですか?", en: "Can I come on my own?" },
				answer: {
					ja: "もちろんです。おひとりで来る方はたくさんいます。レッスンからパーティーまで同じフロアで過ごすので、自然と知り合いができます。",
					en: "Yes. Lots of people come on their own. The class and the party happen on the same floor, so by the end of the night you will know a few faces.",
				},
			},
			{
				id: "beginners",
				question: { ja: "まったくの初心者でも参加できますか?", en: "I have never danced. Can I still join?" },
				answer: {
					ja: "はい、初心者の方も大歓迎です。まずはレッスンから参加して、そのままパーティーで踊ってみてください。",
					en: "Yes, beginners are welcome. Take the class first, then try it out at the party straight after.",
				},
			},
			{
				id: "trial",
				question: { ja: "体験レッスンはありますか?", en: "Is there a trial lesson?" },
				answer: {
					ja: "体験料金はありません。初回も通常料金で、どのレッスンにも参加できます。料金には1ドリンクが含まれます。",
					en: "There is no trial price. Your first night is at the normal price, and you can join any class. Every price includes a drink.",
				},
			},
			{
				id: "payment",
				question: { ja: "支払い方法は?", en: "How do I pay?" },
				answer: {
					ja: "お支払いは現金のみです。当日、受付でお支払いください。",
					en: "Cash only, at the door on the night.",
				},
			},
			{
				id: "wear",
				question: { ja: "どんな服装で行けばいいですか?", en: "What should I wear?" },
				answer: {
					ja: "スタジオでは決まりはありません。ダンスの夜なので、おしゃれをして来てくださるとうれしいですが、ジーンズとTシャツでも大丈夫です。W大阪では、男性は長ズボンときちんとした靴でお越しください(ショートパンツとランニングシューズは不可、きれいなスニーカーは可)。",
					en: "At the studio there are no rules. It is a dance night, so dressing up is appreciated, but jeans and a T-shirt are fine too. W Osaka is stricter: men should wear long trousers and proper shoes. No shorts and no running shoes; clean sneakers are fine.",
				},
			},
			{
				id: "find",
				question: { ja: "スタジオはどこですか?", en: "Where is the studio?" },
				answer: {
					ja: "大阪メトロ阿波座駅の2番出口から徒歩2分、ピオーニビルの7階です。",
					en: "On the 7th floor of the Peony Building, 2 minutes on foot from exit 2 of Awaza Station on the Osaka Metro.",
				},
			},
		],
	},
	{
		id: "classes",
		title: { ja: "レッスンについて", en: "Classes" },
		items: [
			{
				id: "language",
				question: { ja: "レッスンは何語ですか?", en: "What language are classes taught in?" },
				answer: {
					ja: "日本語と英語です。バータイムには、ネイティブスピーカーと英語やスペイン語で話すこともできます。",
					en: "English and Japanese. At bar time you can also chat in English or Spanish with native speakers.",
				},
			},
			{
				id: "styles",
				question: { ja: "どんなダンスを習えますか?", en: "Which dances can I learn?" },
				answer: {
					ja: "グループレッスンはサルサ(On1)、バチャータ、ブラジリアン・ズークです。プライベートレッスンでは、キゾンバ、ブラジリアン・サンバ、レディーススタイリング、ラテンフィットネスも習えます。",
					en: "Group classes cover salsa On1, bachata and Brazilian zouk. Private lessons add kizomba, Brazilian samba, ladies styling and Latin fitness.",
				},
			},
			{
				id: "teachers",
				question: { ja: "誰が教えていますか?", en: "Who teaches?" },
				answer: {
					ja: "オーナーのレニーとミオです。ふたりは20年以上、プロとしてラテンダンスを教えています。",
					en: "Lenny and Mio, who run the studio. They have taught Latin dance professionally for more than 20 years.",
				},
			},
			{
				id: "private",
				question: { ja: "プライベートレッスンの予約方法は?", en: "How do I book a private lesson?" },
				answer: {
					ja: "インスタグラムのDM、電話、メールでご希望の日時と人数をお知らせください。レニーとミオから折り返しご連絡します。",
					en: "Send your preferred times and the number of people by Instagram message, phone or email. Lenny and Mio will get back to you to agree a time.",
				},
			},
			{
				id: "packs",
				question: { ja: "回数券はありますか?", en: "Are there lesson packs?" },
				answer: {
					ja: "プライベートレッスンには5回パック(5%オフ、有効期限6か月)と10回パック(10%オフ、有効期限12か月)があります。",
					en: "For private lessons, yes: 5 lessons at 5% off (valid for 6 months) or 10 lessons at 10% off (valid for 12 months).",
				},
			},
		],
	},
	{
		id: "events",
		title: { ja: "イベントについて", en: "Events" },
		items: [
			{
				id: "event-booking",
				question: { ja: "イベントは予約が必要ですか?", en: "Do events need a booking?" },
				answer: {
					ja: "イベントによって異なります。予約が必要なもの、予約すると前売り料金になるもの、満席になることがあるものがあります。当日入れないこともあるので、各イベントのページで確認してから、インスタグラムのDM、電話、メールでご予約ください。",
					en: "It depends on the event. Some need a booking, some are cheaper booked in advance, and some fill up, so you cannot always count on getting in at the door. Check the event's page, then reserve by Instagram message, phone or email.",
				},
			},
			{
				id: "advance-price",
				question: { ja: "前売り料金はどう支払いますか?", en: "How does the advance price work?" },
				answer: {
					ja: "ご予約いただくとお名前をリストに載せ、前売り料金が適用されます。お支払いは当日、会場で現金でお願いします。",
					en: "Book ahead and your name goes on the list at the advance price. You pay in cash on the night.",
				},
			},
			{
				id: "hotel-nights",
				question: { ja: "ホテルでのイベントの日、スタジオは開いていますか?", en: "Is the studio open on hotel nights?" },
				answer: {
					ja: "W大阪とモクシー大阪本町でのイベントの日は、阿波座のスタジオはお休みです。",
					en: "No. On the nights at W Osaka and Moxy Osaka Honmachi, the Awaza studio is closed.",
				},
			},
		],
	},
	{
		id: "venue-hire",
		title: { ja: "貸切・レンタルについて", en: "Venue rental" },
		items: [
			{
				id: "hire-rates",
				question: { ja: "レンタル料金はいくらですか?", en: "How much does it cost to rent the studio?" },
				answer: {
					ja: "2時間24,000円、3時間36,000円、半日(6時間)60,000円、1日(9時間)90,000円で、いずれも税込です。ご利用は2時間からです。ご来場の方お一人につき1ドリンク(500円)が加算されます。",
					en: "Two hours are ¥24,000, three hours ¥36,000, a half day (6 hours) ¥60,000 and a full day (9 hours) ¥90,000, tax included. The minimum is two hours. One ¥500 drink per guest is added on top.",
				},
			},
			{
				id: "hire-capacity",
				question: { ja: "何名まで入れますか?", en: "How many people fit?" },
				answer: {
					ja: "着席で40名、立席で80名です。メインフロアは80㎡で、10㎡の控室があります。",
					en: "40 seated or 80 standing. The main room is 80 m², with a 10 m² dressing room.",
				},
			},
			{
				id: "hire-equipment",
				question: { ja: "設備は使えますか?", en: "Is the equipment included?" },
				answer: {
					ja: "はい。照明、音響、ステージ、グランドピアノ、ドラムセット、バーカウンター、ダンス用の床、鏡張りの壁など、すべて料金に含まれます。ご希望があれば受付スタッフもご用意します。",
					en: "Yes. Lighting, sound, the stage, grand piano, drum kit, bar counter, sprung floor and mirror wall are all included. Reception staff are available on request.",
				},
			},
			{
				id: "hire-enquire",
				question: { ja: "どうやって申し込めばいいですか?", en: "How do I enquire?" },
				answer: {
					ja: "インスタグラムのDM、電話、メールで、希望の日付と時間、人数、イベントの内容、使いたい設備をお知らせください。",
					en: "Send us the date and hours you want, the number of guests, the kind of event and the equipment you need, by Instagram message, phone or email.",
				},
			},
		],
	},
];
