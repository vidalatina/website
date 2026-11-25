import { type AnyFieldApi, useSelector } from "@tanstack/react-form";
import type { Lang } from "@/data/types";
import { ChoiceField, FormSection, TextField } from "./parts";
import { strings } from "./strings";
import type { ReplyBy } from "./types";

const replyOrder: ReplyBy[] = ["instagram", "email", "phone"];
const inputFor: Record<ReplyBy, { type: "text" | "email" | "tel"; autoComplete: string }> = {
	instagram: { type: "text", autoComplete: "off" },
	email: { type: "email", autoComplete: "email" },
	phone: { type: "tel", autoComplete: "tel" },
};

type FieldRender = (field: AnyFieldApi) => React.ReactNode;

/**
 * Name, reply channel and the matching contact detail. Shared by the three forms,
 * whose value types differ but all hold `name`, `replyBy` and `replyTo`.
 */
export function ReplySection({
	form,
	lang,
}: {
	// biome-ignore lint/suspicious/noExplicitAny: the three forms have different value types
	form: any;
	lang: Lang;
}) {
	const s = strings[lang].form;
	const replyBy = useSelector(form.store, (state: { values: { replyBy: ReplyBy | "" } }) => state.values.replyBy);
	const Field = form.Field as React.ComponentType<{ name: string; children: FieldRender }>;
	return (
		<FormSection title={s.sections.you}>
			<Field name="name">
				{(field) => <TextField field={field} lang={lang} label={s.name} autoComplete="name" />}
			</Field>
			<Field name="replyBy">
				{(field) => (
					<ChoiceField
						field={field}
						lang={lang}
						label={s.replyBy}
						columns="three"
						options={replyOrder.map((v) => ({ value: v, label: s.replyOptions[v] }))}
					/>
				)}
			</Field>
			{replyBy ? (
				<Field name="replyTo">
					{(field) => (
						<TextField
							key={replyBy}
							field={field}
							lang={lang}
							label={s.replyTo[replyBy]}
							placeholder={s.replyToPlaceholder[replyBy]}
							{...inputFor[replyBy]}
						/>
					)}
				</Field>
			) : null}
		</FormSection>
	);
}
