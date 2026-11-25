import { revalidateLogic, useForm, useSelector } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { formatYen } from "@/lib/format";
import { composeLessonMessage } from "./compose";
import { ChoiceField, FormSection, focusFirstInvalid, SelectField, TextField } from "./parts";
import { ReplySection } from "./ReplySection";
import { ReviewStep } from "./ReviewStep";
import { lessonSchema } from "./schemas";
import { strings } from "./strings";
import type {
	ComposedMessage,
	ContactInfo,
	Experience,
	GroupSize,
	LessonGoal,
	LessonPrices,
	LessonValues,
} from "./types";

const sizes: GroupSize[] = ["1", "2", "3", "4", "5+"];
const experiences: Experience[] = ["new", "some", "social", "advanced"];
const goals: LessonGoal[] = ["wedding", "competition", "catch-up", "fun"];

export const emptyLessonValues: LessonValues = {
	style: "",
	groupSize: "",
	when: "",
	experience: "",
	goal: "",
	name: "",
	replyBy: "",
	replyTo: "",
};

export interface PrivateLessonFormProps {
	lang: Lang;
	contact: ContactInfo;
	/** Styles taught privately, names already in the page language. */
	styles: { id: string; name: string }[];
	/** Price per person, per hour, by group size, such as `{ "1": 15000, "2": 11000 }`. */
	prices?: LessonPrices;
	defaultValues?: Partial<LessonValues>;
}

export function PrivateLessonForm({ lang, contact, styles, prices, defaultValues }: PrivateLessonFormProps) {
	const s = strings[lang];
	const l = s.lesson;
	const schema = useMemo(() => lessonSchema(lang), [lang]);
	const [message, setMessage] = useState<ComposedMessage | null>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const returning = useRef(false);

	const form = useForm({
		defaultValues: { ...emptyLessonValues, ...defaultValues },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: schema },
		onSubmit: ({ value }) => setMessage(composeLessonMessage(value, lang, styles)),
		onSubmitInvalid: () => focusFirstInvalid(formRef.current),
	});
	const groupSize = useSelector(form.store, (state) => state.values.groupSize);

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

	const price = groupSize ? prices?.[groupSize] : undefined;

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
			<FormSection title={s.form.sections.lesson}>
				<form.Field name="style">
					{(field) => (
						<SelectField
							field={field}
							lang={lang}
							label={l.style}
							placeholder={l.choose}
							options={styles.map((x) => ({ value: x.id, label: x.name }))}
						/>
					)}
				</form.Field>
				<div className="flex flex-col gap-3">
					<form.Field name="groupSize">
						{(field) => (
							<ChoiceField
								field={field}
								lang={lang}
								label={l.groupSize}
								columns="five"
								options={sizes.map((x) => ({ value: x, label: l.groupSizes[x] }))}
							/>
						)}
					</form.Field>
					{prices && groupSize ? (
						<p aria-live="polite" className="bg-wine-deep flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl px-4 py-3">
							{price ? (
								<>
									<span className="font-display text-3xl tabular-nums">{formatYen(price)}</span>
									<span className="text-muted-foreground text-sm">{l.perPerson}</span>
								</>
							) : (
								<span className="text-sm">{l.askPrice}</span>
							)}
						</p>
					) : null}
				</div>
				<form.Field name="when">
					{(field) => (
						<TextField
							field={field}
							lang={lang}
							label={l.when}
							hint={l.whenHint}
							placeholder={l.whenPlaceholder}
							multiline
						/>
					)}
				</form.Field>
				<form.Field name="experience">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={l.experience}
							options={experiences.map((x) => ({ value: x, label: l.experiences[x] }))}
						/>
					)}
				</form.Field>
				<form.Field name="goal">
					{(field) => (
						<ChoiceField
							field={field}
							lang={lang}
							label={l.goal}
							optional
							options={goals.map((x) => ({ value: x, label: l.goals[x] }))}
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
