import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { formatYen, todayInOsaka } from "@/lib/format";
import { composeVenueMessage } from "./compose";
import { CheckField, ChoiceField, FormSection, focusFirstInvalid, SelectField, TextField } from "./parts";
import { ReplySection } from "./ReplySection";
import { ReviewStep } from "./ReviewStep";
import { venueSchema } from "./schemas";
import { strings } from "./strings";
import type {
	ComposedMessage,
	ContactInfo,
	Equipment,
	EventType,
	HireLength,
	VenueRates,
	VenueValues,
} from "./types";

const eventTypes: EventType[] = ["recital", "concert", "party", "shoot", "seminar", "other"];
const lengths: HireLength[] = ["2h", "3h", "6h", "9h", "unsure"];
const equipment: Equipment[] = ["lighting", "sound", "piano", "dressing-room", "reception"];

export const emptyVenueValues: VenueValues = {
	eventType: "",
	date: "",
	startTime: "",
	length: "",
	guests: "",
	layout: "",
	equipment: [],
	name: "",
	replyBy: "",
	replyTo: "",
	notes: "",
};

export interface VenueEnquiryFormProps {
	lang: Lang;
	contact: ContactInfo;
	/** Shown beside each length when given, such as `{ "6h": 60000, "9h": 90000 }`. */
	rates?: VenueRates;
	/** ISO date used to reject past dates. Defaults to today in Osaka. */
	today?: string;
	/** Starting values, for prefilled links and tests. */
	defaultValues?: Partial<VenueValues>;
}

export function VenueEnquiryForm({ lang, contact, rates, today, defaultValues }: VenueEnquiryFormProps) {
	const s = strings[lang];
	const v = s.venue;
	const day = today ?? todayInOsaka();
	const schema = useMemo(() => venueSchema(lang, day), [lang, day]);
	const [message, setMessage] = useState<ComposedMessage | null>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const returning = useRef(false);

	const form = useForm({
		defaultValues: { ...emptyVenueValues, ...defaultValues },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: schema },
		onSubmit: ({ value }) => setMessage(composeVenueMessage(value, lang)),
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
			<FormSection title={s.form.sections.event}>
				<form.Field name="eventType">
					{(field) => (
						<SelectField
							field={field}
							lang={lang}
							label={v.eventType}
							placeholder={v.choose}
							options={eventTypes.map((x) => ({ value: x, label: v.eventTypes[x] }))}
						/>
					)}
				</form.Field>
				<div className="grid gap-6 sm:grid-cols-2">
					<form.Field name="date">
						{(field) => (
							<TextField field={field} lang={lang} label={v.date} type="date" min={day} />
						)}
					</form.Field>
					<form.Field name="startTime">
						{(field) => <TextField field={field} lang={lang} label={v.startTime} type="time" />}
					</form.Field>
				</div>
				<form.Field name="length">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={v.length}
							columns="pair"
							options={lengths.map((x) => {
								const rate = x === "unsure" ? undefined : rates?.[x];
								return {
									value: x,
									label: v.lengths[x],
									detail: rate ? formatYen(rate) : undefined,
								};
							})}
						/>
					)}
				</form.Field>
				<div className="grid gap-6 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-start">
					<form.Field name="guests">
						{(field) => (
							<TextField
								field={field}
								lang={lang}
								label={v.guests}
								hint={v.guestsHint}
								type="number"
								inputMode="numeric"
								min={1}
								max={80}
							/>
						)}
					</form.Field>
					<form.Field name="layout">
						{(field) => (
							<ChoiceField
								field={field}
								lang={lang}
								label={v.layout}
								columns="pair"
								options={(["seated", "standing"] as const).map((x) => ({
									value: x,
									label: v.layouts[x],
								}))}
							/>
						)}
					</form.Field>
				</div>
			</FormSection>

			<FormSection title={s.form.sections.needs}>
				<form.Field name="equipment">
					{(field) => (
						<CheckField
							field={field}
							lang={lang}
							label={v.equipment}
							hint={v.equipmentHint}
							options={equipment.map((x) => ({ value: x, label: v.equipments[x] }))}
						/>
					)}
				</form.Field>
				<form.Field name="notes">
					{(field) => (
						<TextField field={field} lang={lang} label={v.notes} hint={v.notesHint} optional multiline />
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
