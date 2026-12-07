import type { AnyFieldApi } from "@tanstack/react-form";
import { useId } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

const isInvalid = (field: AnyFieldApi) =>
	field.state.meta.isTouched && !field.state.meta.isValid;

// The mockup's fields: 48px tall, 10px corners, a 1.5px edge, filled with the page colour.
const controlClass = "h-12 rounded-[10px] border-[1.5px] bg-background px-3.5 text-base md:text-base dark:bg-background";
// An invalid field keeps its red ring when focused, so focus adds an outline around it.
const invalidFocus =
	"aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring";
const labelClass = "text-[14.5px] font-bold";

/** After a failed submit, move focus to the first field marked invalid, in document order. */
export function focusFirstInvalid(form: HTMLFormElement | null) {
	requestAnimationFrame(() => {
		const field = form?.querySelector<HTMLElement>("[data-invalid='true']");
		if (!field) return;
		const target =
			field.querySelector<HTMLElement>("[role='radio'][tabindex='0']") ??
			field.querySelector<HTMLElement>(
				"input:not([type='hidden']):not([aria-hidden='true']), select, textarea, [role='radio'], [role='checkbox']",
			);
		target?.focus();
	});
}

function Optional({ lang }: { lang: Lang }) {
	return (
		<span className="text-muted-foreground text-sm font-normal">
			{lang === "ja" ? `（${strings.ja.form.optional}）` : `(${strings.en.form.optional})`}
		</span>
	);
}

interface BaseProps {
	field: AnyFieldApi;
	label: string;
	lang: Lang;
	hint?: string;
	optional?: boolean;
	className?: string;
}

export function TextField({
	field,
	label,
	lang,
	hint,
	optional,
	className,
	type = "text",
	multiline,
	...rest
}: BaseProps & {
	type?: "text" | "email" | "tel" | "date" | "time" | "number";
	multiline?: boolean;
	placeholder?: string;
	autoComplete?: string;
	inputMode?: "numeric" | "email" | "tel" | "text";
	min?: string | number;
	max?: string | number;
	maxLength?: number;
}) {
	const id = useId();
	const invalid = isInvalid(field);
	const hintId = hint ? `${id}-hint` : undefined;
	const common = {
		id,
		name: String(field.name),
		value: field.state.value as string,
		onBlur: field.handleBlur,
		"aria-invalid": invalid,
		"aria-describedby": hintId,
		...rest,
	};
	return (
		<Field data-invalid={invalid} className={cn("gap-2 data-[invalid=true]:text-foreground", className)}>
			<FieldLabel htmlFor={id} className={labelClass}>
				{label}
				{optional ? <Optional lang={lang} /> : null}
			</FieldLabel>
			{multiline ? (
				<Textarea
					{...common}
					onChange={(e) => field.handleChange(e.target.value)}
					className={cn("min-h-[120px] resize-y rounded-[10px] border-[1.5px] bg-background px-3.5 py-3 text-base md:text-base dark:bg-background", invalidFocus)}
				/>
			) : (
				<Input
					{...common}
					type={type}
					onChange={(e) => field.handleChange(e.target.value)}
					className={cn(controlClass, invalidFocus)}
				/>
			)}
			{hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
			{invalid ? <FieldError errors={field.state.meta.errors} /> : null}
		</Field>
	);
}

export function SelectField({
	field,
	label,
	lang,
	hint,
	className,
	placeholder,
	options,
}: BaseProps & { placeholder?: string; options: { value: string; label: string }[] }) {
	const id = useId();
	const invalid = isInvalid(field);
	const hintId = hint ? `${id}-hint` : undefined;
	return (
		<Field data-invalid={invalid} className={cn("gap-2 data-[invalid=true]:text-foreground", className)}>
			<FieldLabel htmlFor={id} className={labelClass}>
				{label}
			</FieldLabel>
			<NativeSelect
				id={id}
				name={String(field.name)}
				value={field.state.value as string}
				onChange={(e) => field.handleChange(e.target.value)}
				onBlur={field.handleBlur}
				aria-invalid={invalid}
				aria-describedby={hintId}
				lang={lang}
				className="w-full [&>select]:aria-invalid:focus-visible:outline-solid [&>select]:aria-invalid:focus-visible:outline-2 [&>select]:aria-invalid:focus-visible:outline-offset-2 [&>select]:aria-invalid:focus-visible:outline-ring [&>select]:h-12 [&>select]:rounded-[10px] [&>select]:border-[1.5px] [&>select]:bg-background [&>select]:pl-3.5 [&>select]:text-base dark:[&>select]:bg-background"
			>
				{placeholder ? (
					<NativeSelectOption value="" disabled>
						{placeholder}
					</NativeSelectOption>
				) : null}
				{options.map((o) => (
					<NativeSelectOption key={o.value} value={o.value}>
						{o.label}
					</NativeSelectOption>
				))}
			</NativeSelect>
			{hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
			{invalid ? <FieldError errors={field.state.meta.errors} /> : null}
		</Field>
	);
}
