import type { Lang } from "@/data/types";
import type { ContactSubject } from "./types";

const ja = {
	channels: {
		heading: "お問い合わせ",
		instagram: "Instagramでメッセージ",
		instagramNote: "いちばん早くお返事できる窓口です。",
		phone: "電話する",
		phoneNote: "出られなかったときは、こちらから折り返します。",
		email: "メールを送る",
		emailNote: "日程や人数など、詳しいご相談に。",
		opensInstagram: "Instagramが開きます",
	},
	send: {
		copyAndOpen: "コピーしてInstagramを開く",
		copyHint: "メッセージをコピーしてからInstagramを開きます。チャット欄に貼り付けて送信してください。",
		copied: "コピーしました。開いたInstagramのチャットに貼り付けて送信してください。",
		copyFailed: "コピーできませんでした。メッセージを選択してコピーし、Instagramに貼り付けてください。",
		email: "メールアプリで送る",
		emailHint: "件名と本文が入った状態でメールアプリが開きます。",
		callPrefix: "お電話でも受け付けています：",
		callNote: "出られなかったときは折り返します。",
	},
	review: {
		heading: "この内容で送ります",
		lead: "まだ送信されていません。下のいずれかの方法で送ってください。",
		edit: "入力内容を修正する",
		messageLabel: "送るメッセージ",
	},
	form: {
		optional: "任意",
	},
	general: {
		name: "お名前",
		namePlaceholder: "山田 花子",
		email: "メールアドレス",
		emailPlaceholder: "example@mail.com",
		phone: "電話番号",
		phonePlaceholder: "090-0000-0000",
		subject: "件名",
		subjects: {
			lessons: "レッスンについて",
			event: "イベントのご予約",
			hire: "会場貸出について",
			private: "プライベートレッスンについて",
			other: "その他",
		} as Record<ContactSubject, string>,
		message: "メッセージ",
		messagePlaceholder: "お問い合わせ内容をご記入ください",
		submit: "送信する",
		submitHint: "このページからは直接送信されません。入力内容から文面を作り、InstagramのDMかメールで送っていただきます。",
		errorName: "お名前を入力してください。",
		errorMessage: "メッセージを入力してください。",
		errorEmail: "メールアドレスの形式を確認してください（例：you@example.com）。",
		errorPhone: "電話番号の形式を確認してください（例：090-1234-5678）。",
	},
};

type Strings = typeof ja;

const en: Strings = {
	channels: {
		heading: "Get in touch",
		instagram: "Message us on Instagram",
		instagramNote: "Where we reply first.",
		phone: "Call us",
		phoneNote: "If we miss your call, we call you back.",
		email: "Email us",
		emailNote: "For dates, numbers and longer questions.",
		opensInstagram: "opens Instagram",
	},
	send: {
		copyAndOpen: "Copy and open Instagram",
		copyHint: "We copy your message, then open Instagram so you can paste it into the chat and send it.",
		copied: "Copied. Paste it into the Instagram chat that just opened, then send.",
		copyFailed: "We could not copy it. Select the message, copy it, then paste it into Instagram.",
		email: "Send by email",
		emailHint: "Opens your email app with the subject and message filled in.",
		callPrefix: "Or call us on",
		callNote: "If we miss your call, we call you back.",
	},
	review: {
		heading: "Here is your message",
		lead: "It has not been sent yet. Send it one of these ways.",
		edit: "Edit my answers",
		messageLabel: "Your message",
	},
	form: {
		optional: "optional",
	},
	general: {
		name: "Name",
		namePlaceholder: "Your name",
		email: "Email",
		emailPlaceholder: "example@mail.com",
		phone: "Phone",
		phonePlaceholder: "090-0000-0000",
		subject: "Subject",
		subjects: {
			lessons: "About lessons",
			event: "Event booking",
			hire: "About venue hire",
			private: "About private lessons",
			other: "Other",
		} as Record<ContactSubject, string>,
		message: "Message",
		messagePlaceholder: "Write your message here",
		submit: "Send",
		submitHint: "This page does not send anything itself. It turns your answers into a message for you to send by Instagram or email.",
		errorName: "Enter your name.",
		errorMessage: "Write your message.",
		errorEmail: "Check the email address (for example you@example.com).",
		errorPhone: "Check the phone number (for example 090-1234-5678).",
	},
};

export const strings: Record<Lang, Strings> = { ja, en };
