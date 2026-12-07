/**
 * The wording the components' tests use: the texts the dashboard's forms started with. The site reads its texts
 * from EmDash; these only give the tests realistic words in both languages.
 */
export const texts = {
	"nights": {
		"hotelNote": {
			"ja": "この日、阿波座のスタジオはお休みです。",
			"en": "The Awaza studio is closed tonight."
		},
		"closedTonight": {
			"ja": "今夜はお休みです",
			"en": "Closed tonight"
		},
		"closedOnDay": {
			"ja": "この日はお休みです",
			"en": "Closed on this day"
		},
		"privateTonight": {
			"ja": "今夜は貸切です",
			"en": "Private event tonight"
		},
		"privateOnDay": {
			"ja": "この日は貸切です",
			"en": "Private event"
		},
		"privateNote": {
			"ja": "プライベートイベントのため、一般のご入場はできません。",
			"en": "The room is booked for a private event and is not open to the public."
		},
		"closedNote": {
			"ja": "スタジオはお休みです。",
			"en": "The studio is closed."
		},
		"booking": {
			"walk-in": {
				"ja": "予約不要です。そのままお越しください。",
				"en": "No booking needed, just come."
			},
			"recommended": {
				"ja": "ご予約をおすすめします。",
				"en": "Booking recommended."
			},
			"required": {
				"ja": "ご予約が必要です。",
				"en": "Booking required."
			}
		},
		"chooseDay": {
			"ja": "日付を選ぶと、その日の詳細が表示されます。",
			"en": "Choose a day to see what is on."
		}
	},
	"headerTagline": {
		"ja": "ラテンバー＆ダンススクール",
		"en": "Latin Bar & Dance School"
	},
	"eventsEmpty": {
		"ja": "いま予定しているイベントはありません。新しい日程はInstagramで先にお知らせします。",
		"en": "Nothing is announced yet. New dates go up on Instagram first, so check there or come to a regular class night."
	},
	"event": {
		"tickets": {
			"ja": "チケット",
			"en": "Tickets"
		},
		"booking": {
			"required": {
				"ja": "ご予約が必要です。お名前と人数をお知らせください。",
				"en": "Booking is required. Send us your name and how many people are coming."
			},
			"recommended": {
				"ja": "ご予約をおすすめします。当日参加もできますが、満席の場合があります。",
				"en": "Booking is recommended. You can walk in, but it may be full."
			},
			"walk-in": {
				"ja": "予約は不要です。そのままお越しください。",
				"en": "No booking needed, just come."
			}
		},
		"payAtDoor": {
			"ja": "お支払いは当日、受付で現金でお願いします。",
			"en": "You pay at the door on the night, in cash."
		},
		"orContact": {
			"ja": "Instagramを使っていない方は、メールかお電話でどうぞ。",
			"en": "Not on Instagram? Email or call us."
		},
		"questions": {
			"ja": "ご質問はInstagramのメッセージ、メール、お電話で承ります。",
			"en": "Questions? Send us a message, email or call."
		},
		"programme": {
			"ja": "タイムテーブル",
			"en": "Running order"
		},
		"bring": {
			"ja": "持ち物",
			"en": "What to bring"
		},
		"performer": {
			"ja": "出演",
			"en": "Performing"
		},
		"organizer": {
			"ja": "主催",
			"en": "Organised by"
		},
		"awayFromStudio": {
			"ja": "スタジオではなくこちらの会場で開催します。",
			"en": "This one is not at the studio. Head to this address instead."
		}
	},
	"channels": {
		"instagramNote": {
			"ja": "いちばん早くお返事できる窓口です。",
			"en": "Where we reply first."
		},
		"phoneNote": {
			"ja": "出られなかったときは、こちらから折り返します。",
			"en": "If we miss your call, we call you back."
		},
		"emailNote": {
			"ja": "日程や人数など、詳しいご相談に。",
			"en": "For dates, numbers and longer questions."
		}
	},
	"privateLesson": {
		"title": {
			"ja": "プライベートレッスン",
			"en": "Private lessons"
		},
		"intro": {
			"ja": "レニーとミオのふたりが、1時間つきっきりで教えます。ふたりそろって教わる機会はなかなかありません。どちらか1人を希望される場合も料金は同じです。",
			"en": "One hour with Lenny and Mio teaching together, which is rare. The price is the same if you would rather work with just one of them."
		},
		"largeGroup": {
			"ja": "5名以上",
			"en": "5 or more"
		},
		"largeGroupPrice": {
			"ja": "お問い合わせください",
			"en": "Ask us"
		},
		"perPersonHour": {
			"ja": "1時間あたり、お一人の料金",
			"en": "Per person, per hour"
		},
		"packsTitle": {
			"ja": "回数券",
			"en": "Lesson packs"
		},
		"stylesTitle": {
			"ja": "教えられるスタイル",
			"en": "Styles we teach"
		},
		"reasonsTitle": {
			"ja": "こんな方に",
			"en": "Good for"
		},
		"askDate": {
			"ja": "日程を相談する",
			"en": "Ask about a date"
		}
	}
} as const;
