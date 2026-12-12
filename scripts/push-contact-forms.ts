/**
 * Sets a running site up for the access page's contact form, which posts to the forms plugin
 * (@emdash-cms/plugin-forms): the plugin stores every message in the dashboard (Forms → Submissions) and emails it
 * to the studio. It creates the plugin's forms the page sends to (`contact` in Japanese, `contact-en` in English)
 * and sets the plugin's Turnstile keys when it has none (--replace-keys sets them again).
 *
 * A form the site already has is left alone, since an administrator may have changed who it notifies. After
 * changing the form's fields in code, delete the site's forms in the dashboard (Forms) and run this again; their
 * messages go with them, so export them first.
 *
 *   bun scripts/push-contact-forms.ts http://localhost:4321
 *   bun scripts/push-contact-forms.ts https://vidalatinajapan.com     (after `bunx emdash login --url https://vidalatinajapan.com`)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { EmDashClient } from "emdash/client";
import { formIds } from "../src/components/vl/contact/plugin";
import { contactSubjects, limits } from "../src/components/vl/contact/schemas";
import { strings } from "../src/components/vl/contact/strings";
import { liveSiteKey, testKeys } from "../src/components/vl/contact/turnstile";
import type { Lang } from "../src/data/types";

/**
 * A client for the site's dashboard API. On localhost the dev server lets it in without signing in. Elsewhere it
 * uses the sign-in the EmDash CLI keeps (`bunx emdash login --url <site>`), and writes a refreshed token back, so
 * the CLI's next command does not start from an expired one.
 */
function siteClient(origin: string) {
	if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(origin)) return new EmDashClient({ baseUrl: origin, devBypass: true });
	const path = join(homedir(), ".config", "emdash", "auth.json");
	const store = JSON.parse(readFileSync(path, "utf8")) as Record<string, { accessToken: string; refreshToken?: string; expiresAt?: string }>;
	const saved = store[origin];
	if (!saved) throw new Error(`Not signed in to ${origin}. Run: bunx emdash login --url ${origin}`);
	return new EmDashClient({
		baseUrl: origin,
		token: saved.accessToken,
		refreshToken: saved.refreshToken,
		onTokenRefresh: (accessToken, expiresIn) => {
			store[origin] = { ...saved, accessToken, expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString() };
			writeFileSync(path, JSON.stringify(store, null, "\t"), { mode: 0o600 });
		},
	});
}

/**
 * Runs a request again while the site fails it: it refuses one now and then (a 503 while the Worker is busy),
 * and the same request passes a moment later. A request it refused on its merits (invalid, not found, not
 * allowed) would be refused again, so that error comes back at once.
 */
async function patiently<T>(what: string, run: () => Promise<T>): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await run();
		} catch (error) {
			// A request the site answered with an error can still have gone through: the retry then finds
			// the thing already there, which is what was wanted.
			if (attempt > 1 && error instanceof Error && /already exists/i.test(error.message)) return undefined as T;
			const refused = error instanceof Error && /invalid|validation|not found|forbidden|unauthor|migration/i.test(error.message);
			if (refused || attempt >= 10) throw new Error(`${what} failed after ${attempt} tries: ${error instanceof Error ? error.message : String(error)}`);
			await new Promise((resolve) => setTimeout(resolve, Math.min(attempt * 2000, 10_000)));
		}
	}
}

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

/**
 * The plugin's copy of the access page's form (src/components/vl/contact/ContactForm.tsx), which draws it itself
 * and posts these fields by name: the plugin checks a message against them, keeps it and words the notification
 * email from their labels. Built from the form's own wording, so the two agree.
 */
const formOf = (lang: Lang, name: string) => {
	const f = strings[lang].form;
	const optional = lang === "ja" ? `（${f.optional}）` : ` (${f.optional})`;
	const subjects = contactSubjects.map((key) => f.subjects[key]);
	return {
		name,
		slug: formIds[lang],
		pages: [
			{
				fields: [
					{ id: "name", type: "text", label: f.name, name: "name", required: true, validation: { maxLength: limits.name } },
					{ id: "email", type: "email", label: f.email, name: "email", required: true },
					{ id: "phone", type: "tel", label: f.phone + optional, name: "phone", required: false },
					{
						id: "subject",
						type: "select",
						label: f.subject,
						name: "subject",
						required: true,
						defaultValue: subjects[0],
						// Each valued by its own label, so the notification email reads "Subject: About lessons".
						options: subjects.map((label) => ({ label, value: label })),
					},
					{ id: "message", type: "textarea", label: f.message, name: "message", required: true, validation: { maxLength: limits.message } },
				],
			},
		],
		settings: {
			confirmationMessage: strings[lang].toast.sentBody,
			notifyEmails: notify,
			spamProtection: "turnstile",
			submitLabel: f.submit,
		},
	};
};

const forms = [formOf("ja", "お問い合わせ"), formOf("en", "Contact (English)")];

/**
 * The Turnstile keys the plugin checks a message with, and the page draws its widget with: Cloudflare's test keys on
 * a local site, the "Contact form" widget's on the live one (its secret from TURNSTILE_SECRET_KEY in .env). Set when
 * the site has none yet; keys it has are left alone, since an administrator may have changed them (a new widget, a
 * rotated secret), unless the run is given --replace-keys. The secret is write-only: the site says only whether one is
 * set.
 */
const local = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
const replaceKeys = process.argv.includes("--replace-keys");
const current = (await patiently("read the Turnstile keys", () => request("GET", "/admin/plugins/emdash-forms/settings"))) as {
	values: { turnstileSiteKey?: string | null };
	secretsSet: { turnstileSecretKey?: boolean };
};
const haveKeys = Boolean(current.values.turnstileSiteKey) && current.secretsSet.turnstileSecretKey === true;
if (haveKeys && !replaceKeys) {
	console.log("Turnstile: the site's keys are left as they are (--replace-keys sets them again)");
} else {
	const secret = local ? testKeys.secret : process.env.TURNSTILE_SECRET_KEY;
	if (!secret) throw new Error("Put the Turnstile widget's secret in .env as TURNSTILE_SECRET_KEY");
	await patiently("set the Turnstile keys", () =>
		request("PUT", "/admin/plugins/emdash-forms/settings", {
			values: { turnstileSiteKey: local ? testKeys.site : liveSiteKey, turnstileSecretKey: secret },
		}),
	);
	console.log(`Turnstile: ${local ? "test keys" : "the Contact form widget's keys"} set`);
}

type Form = ReturnType<typeof formOf>;
const listed = (await patiently("list contact forms", () => request("GET", "/plugins/emdash-forms/forms/list"))) as {
	items: Form[];
};

/**
 * What the plugin checks a message against, as a text to compare: each field's name, type, label, whether it is
 * required, its limit and its options. The page sends the subject as worded in code, so a stored form whose wording
 * differs refuses every message with that subject.
 */
const shape = (form: Pick<Form, "pages">) =>
	JSON.stringify(
		form.pages.flatMap((page) =>
			page.fields.map((field: Form["pages"][number]["fields"][number] & { options?: { label: string; value: string }[] }) => ({
				name: field.name,
				type: field.type,
				label: field.label,
				required: field.required,
				maxLength: field.validation?.maxLength,
				options: field.options?.map((o) => [o.label, o.value]),
			})),
		),
	);

const stale: string[] = [];
for (const form of forms) {
	const existing = listed.items.find((item) => item.slug === form.slug);
	if (existing) {
		if (shape(existing) === shape(form)) console.log(`${form.slug}: already on the site, left as it is`);
		else stale.push(form.slug);
		continue;
	}
	await patiently(`create ${form.slug}`, () => request("POST", "/plugins/emdash-forms/forms/create", form));
	console.log(`${form.slug}: created, notifying ${notify.join(", ")}`);
}
console.log("After testing, set a new form's notification to info@vidalatinajapan.com in the dashboard (Forms).");
if (stale.length > 0) {
	throw new Error(
		`${stale.join(", ")}: the site's form no longer matches the fields or wording in code, so it refuses messages. ` +
			"Export its messages, delete it in the dashboard (Forms), and run this again.",
	);
}
