import type { Lang } from "@/data/types";

const ja = {
	channels: {
		instagram: "Instagramでメッセージ",
		phone: "電話する",
		email: "メールを送る",
		opensInstagram: "Instagramが開きます",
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
};

export const strings: Record<Lang, Strings> = { ja, en };
