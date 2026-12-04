/**
 * Creates the access page's contact forms on a running site: one per language, kept by the forms plugin
 * (@emdash-cms/plugin-forms), which stores every message in the dashboard (Forms → Submissions) and emails it to
 * the studio. The page shows `contact` in Japanese and `contact-en` in English (src/site/Access.astro).
 *
 * A form the site already has is left alone, since editors may have changed it in the dashboard (who is notified,
 * the confirmation, the wording). To bring one back to what is written here, delete it in the dashboard (Forms)
 * and run this again; its messages go with it, so export them first.
 *
 *   bun scripts/push-contact-forms.ts http://localhost:4321
 *   bun scripts/push-contact-forms.ts https://vidalatinajapan.com     (after `bunx emdash login --url https://vidalatinajapan.com`)
 */
import { patiently, siteClient } from "./site-client";

const url = process.argv[2];
if (!url) throw new Error("Give the site's address, such as http://localhost:4321");
const api = siteClient(new URL(url).origin);
// The plugin's routes want the header EmDash's own dashboard sends (its guard against cross-site requests).
const request = (method: string, path: string, body?: unknown) =>
	(
		api as unknown as {
			request: (method: string, path: string, body?: unknown, headers?: Record<string, string>) => Promise<unknown>;
		}
	).request(method, path, body, { "X-EmDash-Request": "1" });

/**
 * Who a new form notifies: the developer's address, so the first messages (the tests after setting a site up) do
 * not reach the studio. Once a form is tested, set its notification to info@vidalatinajapan.com in the dashboard
 * (Forms → the form → settings); Cloudflare Email Routing forwards both addresses.
 */
const notify = ["dev@vidalatinajapan.com"];

/** A select's options, each valued by its own label, so the notification email reads "Subject: About lessons". */
const options = (labels: string[]) => labels.map((label) => ({ label, value: label }));

/**
 * The fields, in the mockup's order. Email is required, so the studio can always reply (and Reply in the
 * notification goes to it); the phone is optional.
 */
const forms = [
	{
		name: "お問い合わせ",
		slug: "contact",
		pages: [
			{
				fields: [
					{ id: "name", type: "text", label: "お名前", name: "name", placeholder: "山田 花子", required: true, validation: { maxLength: 100 } },
					{ id: "email", type: "email", label: "メールアドレス", name: "email", placeholder: "example@mail.com", required: true },
					{ id: "phone", type: "tel", label: "電話番号（任意）", name: "phone", placeholder: "090-0000-0000", required: false },
					{
						id: "subject",
						type: "select",
						label: "件名",
						name: "subject",
						required: true,
						defaultValue: "レッスンについて",
						options: options(["レッスンについて", "イベントのご予約", "会場貸出について", "プライベートレッスンについて", "その他"]),
					},
					{
						id: "message",
						type: "textarea",
						label: "メッセージ",
						name: "message",
						placeholder: "お問い合わせ内容をご記入ください",
						required: true,
						validation: { maxLength: 5000 },
					},
				],
			},
		],
		settings: {
			confirmationMessage: "送信しました。お問い合わせありがとうございます。ご記入のメールアドレスにお返事します。",
			notifyEmails: notify,
			spamProtection: "honeypot",
			submitLabel: "送信する",
		},
	},
	{
		name: "Contact (English)",
		slug: "contact-en",
		pages: [
			{
				fields: [
					{ id: "name", type: "text", label: "Name", name: "name", placeholder: "Your name", required: true, validation: { maxLength: 100 } },
					{ id: "email", type: "email", label: "Email", name: "email", placeholder: "example@mail.com", required: true },
					{ id: "phone", type: "tel", label: "Phone (optional)", name: "phone", placeholder: "090-0000-0000", required: false },
					{
						id: "subject",
						type: "select",
						label: "Subject",
						name: "subject",
						required: true,
						defaultValue: "About lessons",
						options: options(["About lessons", "Event booking", "About venue hire", "About private lessons", "Other"]),
					},
					{
						id: "message",
						type: "textarea",
						label: "Message",
						name: "message",
						placeholder: "Write your message here",
						required: true,
						validation: { maxLength: 5000 },
					},
				],
			},
		],
		settings: {
			confirmationMessage: "Message sent. Thank you for writing: we reply to the email address you gave.",
			notifyEmails: notify,
			spamProtection: "honeypot",
			submitLabel: "Send",
		},
	},
];

const listed = (await patiently("list contact forms", () => request("GET", "/plugins/emdash-forms/forms/list"))) as {
	items: { slug: string }[];
};
const have = new Set(listed.items.map((item) => item.slug));
for (const form of forms) {
	if (have.has(form.slug)) {
		console.log(`${form.slug}: already on the site, left as it is`);
		continue;
	}
	await patiently(`create ${form.slug}`, () => request("POST", "/plugins/emdash-forms/forms/create", form));
	console.log(`${form.slug}: created, notifying ${notify.join(", ")}`);
}
console.log("After testing, set a new form's notification to info@vidalatinajapan.com in the dashboard (Forms).");
