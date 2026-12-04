import type { Lang } from "@/data/types";
import type { ContactSubject } from "./types";

const ja = {
	channels: {
		instagram: "Instagramでメッセージ",
		phone: "電話する",
		email: "メールを送る",
		opensInstagram: "Instagramが開きます",
	},
	form: {
		optional: "任意",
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
		sending: "送信中…",
		submitHint: "ご記入のメールアドレスにお返事します。",
		errorName: "お名前を入力してください。",
		errorEmailMissing: "メールアドレスを入力してください。",
		errorEmail: "メールアドレスの形式を確認してください（例：you@example.com）。",
		errorPhone: "電話番号の形式を確認してください（例：090-1234-5678）。",
		errorMessage: "メッセージを入力してください。",
	},
	toast: {
		sent: "送信しました",
		sentBody: "お問い合わせありがとうございます。ご記入のメールアドレスにお返事します。",
		failed: "送信できませんでした",
		failedBody: "時間をおいてもう一度お試しください。お急ぎの場合はInstagramかお電話でご連絡ください。",
		refusedBody: "このフォームからは送信できませんでした。お手数ですが、Instagramかお電話でご連絡ください。",
		close: "閉じる",
	},
};

type Strings = typeof ja;

const en: Strings = {
	channels: {
		instagram: "Message us on Instagram",
		phone: "Call us",
		email: "Email us",
		opensInstagram: "opens Instagram",
	},
	form: {
		optional: "optional",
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
		sending: "Sending…",
		submitHint: "We reply to the email address you give.",
		errorName: "Enter your name.",
		errorEmailMissing: "Enter your email address.",
		errorEmail: "Check the email address (for example you@example.com).",
		errorPhone: "Check the phone number (for example 090-1234-5678).",
		errorMessage: "Write your message.",
	},
	toast: {
		sent: "Message sent",
		sentBody: "Thank you for writing. We reply to the email address you gave.",
		failed: "Your message was not sent",
		failedBody: "Please try again in a moment. If it is urgent, message us on Instagram or call us.",
		refusedBody: "This form could not take your message. Please message us on Instagram or call us.",
		close: "Close",
	},
};

export const strings: Record<Lang, Strings> = { ja, en };
