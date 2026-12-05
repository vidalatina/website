import type { L10n } from "@/data/types";

export interface FaqItem {
	id: string;
	question: L10n;
	answer: L10n;
}

export interface FaqGroup {
	id: "first-visit" | "classes";
	title: L10n;
	items: FaqItem[];
}

/**
 * The question about lesson packs, by the slug its dashboard entry has (`<section>-<id>`). The Lessons page shows
 * the packs under its answer, worded from the Lessons form's pack texts, so the answer need not repeat them.
 */
export const packsQuestion = "classes-packs";

/** A question's slug: the dashboard entry's own, or `<section>-<id>` for one still in code. */
export const questionSlug = (group: FaqGroup, item: FaqItem) => (item.id.startsWith(`${group.id}-`) ? item.id : `${group.id}-${item.id}`);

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
					ja: "プライベートレッスンには、次の回数券があります。",
					en: "For private lessons, yes:",
				},
			},
		],
	},
];
