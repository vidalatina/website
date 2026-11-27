import type { AnyFieldApi } from "@tanstack/react-form";
import { useId, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { strings } from "./strings";

export const isInvalid = (field: AnyFieldApi) =>
	field.state.meta.isTouched && !field.state.meta.isValid;

// The mockup's fields: 48px tall, 10px corners, a 1.5px edge, filled with the page colour.
const controlClass = "h-12 rounded-[10px] border-[1.5px] bg-background px-3.5 text-base md:text-base dark:bg-background";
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
}) {
	const id = useId();
	const invalid = isInvalid(field);
	const hintId = hint ? `${id}-hint` : undefined;
	const common = {
		id,
		name: field.name,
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
					className="min-h-[120px] resize-y rounded-[10px] border-[1.5px] bg-background px-3.5 py-3 text-base md:text-base dark:bg-background"
				/>
			) : (
				<Input
					{...common}
					type={type}
					onChange={(e) => field.handleChange(e.target.value)}
					className={controlClass}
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
				name={field.name}
				value={field.state.value as string}
				onChange={(e) => field.handleChange(e.target.value)}
				onBlur={field.handleBlur}
				aria-invalid={invalid}
				aria-describedby={hintId}
				lang={lang}
				className="w-full [&>select]:h-12 [&>select]:rounded-[10px] [&>select]:border-[1.5px] [&>select]:bg-background [&>select]:pl-3.5 [&>select]:text-base dark:[&>select]:bg-background"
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

export interface Choice {
	value: string;
	label: string;
	detail?: ReactNode;
}

const columnsClass = {
	stack: "grid-cols-1 sm:grid-cols-2",
	pair: "grid-cols-2",
	three: "grid-cols-1 min-[420px]:grid-cols-3",
	four: "grid-cols-2 sm:grid-cols-4",
	five: "grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-5",
} as const;

/** Option cards: one radio each, the whole card is the hit area. */
export function ChoiceField({
	field,
	label,
	lang,
	hint,
	optional,
	className,
	options,
	columns = "stack",
}: BaseProps & { options: Choice[]; columns?: keyof typeof columnsClass }) {
	const id = useId();
	const invalid = isInvalid(field);
	const legendId = `${id}-legend`;
	const hintId = hint ? `${id}-hint` : undefined;
	return (
		<FieldSet data-invalid={invalid} className={cn("gap-0 has-[>[data-slot=radio-group]]:gap-0", className)}>
			<FieldLegend id={legendId} variant="label" className={cn("mb-2", labelClass)}>
				{label}
				{optional ? <> <Optional lang={lang} /></> : null}
			</FieldLegend>
			{hint ? (
				<FieldDescription id={hintId} className="mb-3 -mt-1">
					{hint}
				</FieldDescription>
			) : null}
			<RadioGroup
				name={field.name}
				value={field.state.value as string}
				onValueChange={(v) => {
					field.handleChange(v as string);
					field.handleBlur();
				}}
				aria-labelledby={legendId}
				aria-describedby={hintId}
				aria-invalid={invalid}
				className={cn("grid gap-2", columnsClass[columns])}
			>
				{options.map((o) => (
					<ChoiceCard key={o.value} id={`${id}-${o.value}`} label={o.label} detail={o.detail} invalid={invalid}>
						<RadioGroupItem id={`${id}-${o.value}`} value={o.value} />
					</ChoiceCard>
				))}
			</RadioGroup>
			{invalid ? <FieldError className="mt-2" errors={field.state.meta.errors} /> : null}
		</FieldSet>
	);
}

function ChoiceCard({
	id,
	label,
	detail,
	invalid,
	children,
}: {
	id: string;
	label: string;
	detail?: ReactNode;
	invalid?: boolean;
	children: ReactNode;
}) {
	return (
		<FieldLabel
			htmlFor={id}
			className={cn(
				"bg-background hover:bg-muted w-full cursor-pointer rounded-[10px]! border-[1.5px]! border-input! transition-colors has-data-checked:border-primary! has-data-checked:bg-primary/10",
				invalid && "border-destructive/70!",
			)}
		>
			<Field orientation="horizontal" className="min-h-11 items-center gap-3 px-3.5! py-3! sm:px-4!">
				{children}
				<FieldContent className="gap-0.5">
					<FieldTitle className="text-[0.95rem] leading-snug font-normal">{label}</FieldTitle>
					{detail ? <span className="text-muted-foreground text-sm">{detail}</span> : null}
				</FieldContent>
			</Field>
		</FieldLabel>
	);
}

/** A set of checkboxes stored as an array of values. */
export function CheckField({
	field,
	label,
	lang,
	hint,
	optional,
	className,
	options,
}: BaseProps & { options: Choice[] }) {
	const id = useId();
	const value = field.state.value as string[];
	const hintId = hint ? `${id}-hint` : undefined;
	return (
		<FieldSet className={cn("gap-0", className)} aria-describedby={hintId}>
			<FieldLegend variant="label" className={cn("mb-2", labelClass)}>
				{label}
				{optional ? <> <Optional lang={lang} /></> : null}
			</FieldLegend>
			{hint ? (
				<FieldDescription id={hintId} className="mb-3 -mt-1">
					{hint}
				</FieldDescription>
			) : null}
			<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
				{options.map((o) => (
					<ChoiceCard key={o.value} id={`${id}-${o.value}`} label={o.label} detail={o.detail}>
						<Checkbox
							id={`${id}-${o.value}`}
							name={field.name}
							value={o.value}
							checked={value.includes(o.value)}
							onCheckedChange={(checked) =>
								field.handleChange(
									checked ? [...value, o.value] : value.filter((v) => v !== o.value),
								)
							}
						/>
					</ChoiceCard>
				))}
			</div>
		</FieldSet>
	);
}

/** A titled group of fields inside a form. */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-4">
			<h3 className="font-display m-0 text-xl leading-[1.45]">{title}</h3>
			{children}
		</section>
	);
}
