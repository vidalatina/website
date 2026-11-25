import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { todayInOsaka } from "@/lib/format";
import { composePartyMessage } from "./compose";
import { ChoiceField, FormSection, focusFirstInvalid, TextField } from "./parts";
import { ReplySection } from "./ReplySection";
import { ReviewStep } from "./ReviewStep";
import { partySchema } from "./schemas";
import { strings } from "./strings";
import type { ComposedMessage, ContactInfo, PartyMusic, PartyStyle, PartyValues, ShowAddOn } from "./types";

const partyStyles: PartyStyle[] = ["salsa", "bachata", "zouk", "kizomba"];
const musics: PartyMusic[] = ["dj", "playlist"];
const shows: ShowAddOn[] = ["0", "1", "2"];

export const emptyPartyValues: PartyValues = {
	date: "",
	guests: "",
	style: "",
	music: "",
	show: "0",
	name: "",
	replyBy: "",
	replyTo: "",
};

export interface PartyRequestFormProps {
	lang: Lang;
	contact: ContactInfo;
	/** ISO date used to reject past dates. Defaults to today in Osaka. */
	today?: string;
	defaultValues?: Partial<PartyValues>;
}

export function PartyRequestForm({ lang, contact, today, defaultValues }: PartyRequestFormProps) {
	const s = strings[lang];
	const p = s.party;
	const day = today ?? todayInOsaka();
	const schema = useMemo(() => partySchema(lang, day), [lang, day]);
	const [message, setMessage] = useState<ComposedMessage | null>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const returning = useRef(false);

	const form = useForm({
		defaultValues: { ...emptyPartyValues, ...defaultValues },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: schema },
		onSubmit: ({ value }) => setMessage(composePartyMessage(value, lang)),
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
			className="flex max-w-2xl flex-col gap-12"
		>
			<FormSection title={s.form.sections.party}>
				<div className="grid gap-6 sm:grid-cols-2 sm:items-start">
					<form.Field name="date">
						{(field) => (
							<TextField field={field} lang={lang} label={p.date} hint={p.dateHint} type="date" min={day} />
						)}
					</form.Field>
					<form.Field name="guests">
						{(field) => (
							<TextField
								field={field}
								lang={lang}
								label={p.guests}
								hint={p.guestsHint}
								type="number"
								inputMode="numeric"
								min={10}
								max={80}
							/>
						)}
					</form.Field>
				</div>
				<form.Field name="style">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={p.style}
							columns="pair"
							options={partyStyles.map((x) => ({ value: x, label: p.styles[x] }))}
						/>
					)}
				</form.Field>
				<form.Field name="music">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={p.music}
							options={musics.map((x) => ({ value: x, label: p.musics[x] }))}
						/>
					)}
				</form.Field>
				<form.Field name="show">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={p.show}
							hint={p.showHint}
							columns="three"
							options={shows.map((x) => ({ value: x, label: p.shows[x] }))}
						/>
					)}
				</form.Field>
			</FormSection>

			<ReplySection form={form} lang={lang} />

			<div className="flex flex-col gap-3">
				<Button ref={submitRef} type="submit" size="lg" className="h-12 w-full px-8 text-base sm:w-fit">
					{s.form.submit}
				</Button>
				<p className="text-muted-foreground text-sm">{s.form.submitHint}</p>
			</div>
		</form>
	);
}
