import type { Booking, L10n, Lang } from "@/data/types";

/**
 * The schedule's words for a closed or private night and for how to book, from the shared form
 * (`copy.shared.nights`): the page hands them over through `shown()`, so they can be typed over in edit mode.
 */
export interface NightTexts {
	closedTonight: L10n;
	closedOnDay: L10n;
	privateTonight: L10n;
	privateOnDay: L10n;
	privateNote: L10n;
	closedNote: L10n;
	booking: Record<Booking, L10n>;
	chooseDay: L10n;
}

interface ScheduleStrings {
	tonight: string;
	nextNight: string;
	today: string;
	closed: string;
	privateLabel: string;
	nextOpen: string;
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
}

export const strings: Record<Lang, ScheduleStrings> = {
	ja: {
		tonight: "今夜",
		nextNight: "次の営業日",
		today: "今日",
		closed: "休み",
		privateLabel: "貸切",
		nextOpen: "次の営業日",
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
	},
	en: {
		tonight: "Tonight",
		nextNight: "Next night",
		today: "Today",
		closed: "Closed",
		privateLabel: "Private",
		nextOpen: "Next open night",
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
	},
};
