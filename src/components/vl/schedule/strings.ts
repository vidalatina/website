import { editable } from "@/content/ui";
import type { Booking, Lang } from "@/data/types";

interface ScheduleStrings {
	tonight: string;
	nextNight: string;
	today: string;
	closed: string;
	closedTonight: string;
	closedOnDay: string;
	privateTonight: string;
	privateOnDay: string;
	privateLabel: string;
	privateNote: string;
	closedNote: string;
	nextOpen: string;
	booking: Record<Booking, string>;
	bookingShort: Record<Booking, string>;
	hotelNotice: (venue: string, tonight: boolean) => string;
	hotelShort: string;
	studioClosed: string;
	times: string;
	prices: string;
	where: string;
	openMap: string;
	from: string;
	soldOut: string;
	eventPage: string;
	week: string;
	thisWeek: string;
	thisMonth: string;
	month: string;
	weekLabel: string;
	monthLabel: string;
	daysLabel: string;
	viewLabel: string;
	legend: string;
	calendarLabel: (month: string) => string;
	chooseDay: string;
}

export const strings: Record<Lang, ScheduleStrings> = {
	ja: {
		tonight: "今夜",
		nextNight: "次の営業日",
		today: "今日",
		closed: "休み",
		closedTonight: "今夜はお休みです",
		closedOnDay: "この日はお休みです",
		privateTonight: "今夜は貸切です",
		privateOnDay: "この日は貸切です",
		privateLabel: "貸切",
		privateNote: "プライベートイベントのため、一般のご入場はできません。",
		closedNote: "スタジオはお休みです。",
		nextOpen: "次の営業日",
		booking: {
			"walk-in": "予約不要です。そのままお越しください。",
			recommended: "ご予約をおすすめします。",
			required: "ご予約が必要です。",
		},
		bookingShort: {
			"walk-in": "予約不要",
			recommended: "予約推奨",
			required: "要予約",
		},
		hotelNotice: (venue, tonight) =>
			`${tonight ? "今夜" : "この日"}は${venue}で開催します。阿波座のスタジオはお休みです。`,
		hotelShort: "ホテル",
		studioClosed: "スタジオは休み",
		times: "時間",
		prices: "料金",
		where: "場所",
		openMap: "地図で見る",
		from: "〜",
		soldOut: "完売",
		eventPage: "イベントの詳細を見る",
		week: "週",
		thisWeek: "今週",
		thisMonth: "今月",
		month: "月",
		weekLabel: "今週のスケジュール",
		monthLabel: "月間カレンダー",
		daysLabel: "日付を選ぶ",
		viewLabel: "表示の切り替え",
		legend: "ダンススタイル",
		calendarLabel: (month) => `${month}のスケジュール`,
		chooseDay: "日付を選ぶと、その日の詳細が表示されます。",
	},
	en: {
		tonight: "Tonight",
		nextNight: "Next night",
		today: "Today",
		closed: "Closed",
		closedTonight: "Closed tonight",
		closedOnDay: "Closed on this day",
		privateTonight: "Private event tonight",
		privateOnDay: "Private event",
		privateLabel: "Private",
		privateNote: "The room is booked for a private event and is not open to the public.",
		closedNote: "The studio is closed.",
		nextOpen: "Next open night",
		booking: {
			"walk-in": "No booking needed, just come.",
			recommended: "Booking recommended.",
			required: "Booking required.",
		},
		bookingShort: {
			"walk-in": "No booking needed",
			recommended: "Booking recommended",
			required: "Booking required",
		},
		hotelNotice: (venue, tonight) =>
			`${tonight ? "Tonight" : "This night"} is at ${venue}. The Awaza studio is closed.`,
		hotelShort: "Hotel",
		studioClosed: "Studio closed",
		times: "Times",
		prices: "Prices",
		where: "Where",
		openMap: "Open in Maps",
		from: "from",
		soldOut: "Sold out",
		eventPage: "See the event page",
		week: "Week",
		thisWeek: "This week",
		thisMonth: "This month",
		month: "Month",
		weekLabel: "This week",
		monthLabel: "Month calendar",
		daysLabel: "Choose a day",
		viewLabel: "Schedule view",
		legend: "Dance styles",
		calendarLabel: (month) => `Schedule for ${month}`,
		chooseDay: "Choose a day to see what is on.",
	},
};

editable("schedule", strings);
