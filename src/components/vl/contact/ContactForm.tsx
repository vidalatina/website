import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { goldButton } from "@/components/vl/home/styles";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { composeContactMessage } from "./compose";
import { focusFirstInvalid, SelectField, TextField } from "./parts";
import { ReviewStep } from "./ReviewStep";
import { contactSchema } from "./schemas";
import { strings } from "./strings";
import type { ComposedMessage, ContactInfo, ContactSubject, ContactValues } from "./types";

const subjects: ContactSubject[] = ["lessons", "event", "hire", "private", "other"];

export const emptyContactValues: ContactValues = { name: "", email: "", phone: "", subject: "lessons", message: "" };

export interface ContactFormProps {
	lang: Lang;
	contact: ContactInfo;
	defaultValues?: Partial<ContactValues>;
}

/**
 * The mockup's contact form. The site sends no mail itself, so "Send" turns the answers into a message and the
 * next step sends it by Instagram, email or phone, as the other forms do.
 */
export function ContactForm({ lang, contact, defaultValues }: ContactFormProps) {
	const s = strings[lang];
	const g = s.general;
	const schema = useMemo(() => contactSchema(lang), [lang]);
	const [message, setMessage] = useState<ComposedMessage | null>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const returning = useRef(false);

	const form = useForm({
		defaultValues: { ...emptyContactValues, ...defaultValues },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: schema },
		onSubmit: ({ value }) => setMessage(composeContactMessage(value, lang)),
		onSubmitInvalid: () => focusFirstInvalid(formRef.current),
	});

	useEffect(() => {
		if (!message && returning.current) {
			returning.current = false;
			submitRef.current?.focus();
		}
	}, [message]);

	if (message) {
		return (
			<ReviewStep
				lang={lang}
				contact={contact}
				message={message}
				onEdit={() => {
					returning.current = true;
					setMessage(null);
				}}
			/>
		);
	}

	return (
		<form
			ref={formRef}
			lang={lang}
			noValidate
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
			className="grid gap-[14px]"
		>
			<form.Field name="name">
				{(field) => <TextField field={field} lang={lang} label={g.name} placeholder={g.namePlaceholder} autoComplete="name" />}
			</form.Field>
			<form.Field name="email">
				{(field) => (
					<TextField
						field={field}
						lang={lang}
						label={g.email}
						type="email"
						placeholder={g.emailPlaceholder}
						autoComplete="email"
						optional
					/>
				)}
			</form.Field>
			<form.Field name="phone">
				{(field) => (
					<TextField
						field={field}
						lang={lang}
						label={g.phone}
						type="tel"
						placeholder={g.phonePlaceholder}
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
						label={g.subject}
						options={subjects.map((x) => ({ value: x, label: g.subjects[x] }))}
					/>
				)}
			</form.Field>
			<form.Field name="message">
				{(field) => (
					<TextField field={field} lang={lang} label={g.message} placeholder={g.messagePlaceholder} multiline />
				)}
			</form.Field>
			<div className="flex flex-col gap-2">
				<button ref={submitRef} type="submit" className={cn(goldButton, "w-full cursor-pointer")}>
					{g.submit}
				</button>
				<p className="text-muted-foreground m-0 text-sm text-pretty">{g.submitHint}</p>
			</div>
		</form>
	);
}
