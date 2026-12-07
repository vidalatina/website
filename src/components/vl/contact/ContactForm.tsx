import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMemo, useRef } from "react";
import { Toaster, toast } from "@/components/ui/toast";
import { goldButton } from "@/components/vl/home/styles";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { focusFirstInvalid, SelectField, TextField } from "./parts";
import { formIds, submitUrl } from "./plugin";
import { contactSchema, contactSubjects, limits, normalize } from "./schemas";
import { strings } from "./strings";
import { useTurnstile } from "./turnstile";
import type { ContactValues } from "./types";

const emptyValues: ContactValues = { name: "", email: "", phone: "", subject: "lessons", message: "" };

export interface ContactFormProps {
	lang: Lang;
	/** The Turnstile widget's site key; without one the form sends no Turnstile token (the component tests). */
	turnstileSiteKey?: string;
}

/**
 * The mockup's contact form. It sends the message to the forms plugin (@emdash-cms/plugin-forms), which keeps it
 * in the dashboard (Forms → Submissions) and emails it to the studio; a toast at the top of the screen says
 * whether it went.
 */
export function ContactForm({ lang, turnstileSiteKey }: ContactFormProps) {
	const s = strings[lang];
	const f = s.form;
	const schema = useMemo(() => contactSchema(lang), [lang]);
	const formRef = useRef<HTMLFormElement>(null);
	const turnstile = useTurnstile(turnstileSiteKey, lang);

	const form = useForm({
		defaultValues: emptyValues,
		validationLogic: revalidateLogic(),
		validators: { onDynamic: schema },
		onSubmit: async ({ value, formApi }) => {
			// One toast at a time: a new press clears what the last one said.
			toast.dismiss();
			const sent = await send(value);
			if (sent === "sent") {
				toast.success(s.toast.sent, { description: s.toast.sentBody, duration: 8000 });
				// Clears what was sent; a field changed while the message was on its way keeps the new, unsent text.
				for (const name of Object.keys(value) as (keyof ContactValues)[]) {
					if (formApi.getFieldValue(name) === value[name]) formApi.resetField(name);
				}
			} else {
				const description = sent === "refused" ? s.toast.refusedBody : s.toast.failedBody;
				toast.error(s.toast.failed, { description, duration: Number.POSITIVE_INFINITY });
			}
		},
		onSubmitInvalid: () => focusFirstInvalid(formRef.current),
	});

	/**
	 * Sends the message: "sent" once the plugin has kept it, "refused" when the plugin turned it down as not fitting
	 * its copy of the form (trying again will not help), "failed" otherwise.
	 */
	async function send(value: ContactValues): Promise<"sent" | "refused" | "failed"> {
		try {
			const token = await turnstile.token();
			const res = await fetch(submitUrl, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					formId: formIds[lang],
					data: {
						name: value.name.trim(),
						email: normalize(value.email),
						phone: normalize(value.phone),
						// The plugin's select takes the subject as worded in the form's language.
						subject: f.subjects[value.subject],
						message: value.message.trim(),
						...(token ? { "cf-turnstile-response": token } : {}),
					},
				}),
			});
			const answer = (await res.json().catch(() => null)) as {
				success?: boolean;
				data?: { success?: boolean; errors?: unknown };
			} | null;
			if (res.ok && answer?.success === true && answer.data?.success === true) return "sent";
			return res.ok && answer?.data?.errors ? "refused" : "failed";
		} catch {
			return "failed";
		}
	}

	return (
		<>
			<form
				ref={formRef}
				lang={lang}
				noValidate
				onSubmit={(e) => {
					e.preventDefault();
					// Not disabled while sending, so the button keeps focus; a second press waits for the first.
					if (!form.state.isSubmitting) void form.handleSubmit();
				}}
				className="grid gap-[14px]"
			>
				<form.Field name="name">
					{(field) => (
						<TextField
							field={field}
							lang={lang}
							label={f.name}
							placeholder={f.namePlaceholder}
							autoComplete="name"
							maxLength={limits.name}
						/>
					)}
				</form.Field>
				<form.Field name="email">
					{(field) => (
						<TextField
							field={field}
							lang={lang}
							label={f.email}
							type="email"
							placeholder={f.emailPlaceholder}
							autoComplete="email"
						/>
					)}
				</form.Field>
				<form.Field name="phone">
					{(field) => (
						<TextField
							field={field}
							lang={lang}
							label={f.phone}
							type="tel"
							placeholder={f.phonePlaceholder}
							autoComplete="tel"
							optional
						/>
					)}
				</form.Field>
				<form.Field name="subject">
					{(field) => (
						<SelectField
							field={field}
							lang={lang}
							label={f.subject}
							options={contactSubjects.map((x) => ({ value: x, label: f.subjects[x] }))}
						/>
					)}
				</form.Field>
				<form.Field name="message">
					{(field) => (
						<TextField
							field={field}
							lang={lang}
							label={f.message}
							placeholder={f.messagePlaceholder}
							maxLength={limits.message}
							multiline
						/>
					)}
				</form.Field>
				<div ref={turnstile.element} className="empty:hidden" />
				<div className="flex flex-col gap-2">
					<form.Subscribe selector={(state) => state.isSubmitting}>
						{(sending) => (
							<button
								type="submit"
								aria-disabled={sending}
								className={cn(goldButton, "w-full cursor-pointer aria-disabled:cursor-progress aria-disabled:opacity-80")}
							>
								{sending ? f.sending : f.submit}
							</button>
						)}
					</form.Subscribe>
					<p className="text-muted-foreground m-0 text-sm text-pretty">{f.submitHint}</p>
				</div>
			</form>
			<Toaster side="top" align="center" closeLabel={s.toast.close} />
		</>
	);
}
