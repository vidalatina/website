import { XIcon } from "lucide-react";
import { type ReactElement, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { Lang } from "@/data/types";
import { composeTopicMessage } from "./compose";
import { SendActions } from "./SendActions";
import { strings } from "./strings";
import type { ContactInfo, MessageTopic } from "./types";

export interface MessageDialogProps {
	lang: Lang;
	contact: ContactInfo;
	topic?: MessageTopic;
	/** The button that opens the dialog, such as `<Button>Message us</Button>`. */
	trigger: ReactElement;
}

/**
 * "Message us": a ready-made message the person can edit, then copy into Instagram
 * or send by email. A bottom sheet on phones, a centred dialog from `sm` up.
 */
export function MessageDialog({ lang, contact, topic = { kind: "general" }, trigger }: MessageDialogProps) {
	const s = strings[lang].dialog;
	const initial = composeTopicMessage(topic, lang);
	const [body, setBody] = useState(initial.body);
	const id = useId();
	const sendRef = useRef<HTMLAnchorElement>(null);

	return (
		<Dialog
			onOpenChange={(open) => {
				if (open) setBody(composeTopicMessage(topic, lang).body);
			}}
		>
			<DialogTrigger render={trigger} />
			<DialogContent
				lang={lang}
				showCloseButton={false}
				initialFocus={sendRef}
				className="top-auto bottom-0 left-0 max-h-[92dvh] max-w-full translate-x-0 translate-y-0 gap-6 overflow-y-auto rounded-t-3xl rounded-b-none bg-wine-deep p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] ring-0 data-open:slide-in-from-bottom-8 data-open:zoom-in-100 sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-8 sm:data-open:slide-in-from-bottom-0 sm:data-open:zoom-in-95"
			>
				<div className="flex flex-col gap-3 pr-10">
					<DialogTitle className="font-display text-[clamp(23px,5vw,30px)] leading-[1.35] font-bold">{s.title}</DialogTitle>
					<DialogDescription className="text-muted-foreground text-[0.95rem] text-pretty">
						{s.lead}
					</DialogDescription>
				</div>
				<Field className="gap-2">
					<FieldLabel htmlFor={`${id}-msg`} className="text-[0.95rem]">
						{s.messageLabel}
					</FieldLabel>
					<Textarea
						id={`${id}-msg`}
						value={body}
						onChange={(e) => setBody(e.target.value)}
						className="bg-cream text-background placeholder:text-background/50 min-h-40 rounded-2xl border-0 px-4 py-3 text-base leading-relaxed md:text-[0.95rem] dark:bg-cream"
					/>
				</Field>
				<SendActions lang={lang} contact={contact} message={{ subject: initial.subject, body }} primaryRef={sendRef} />
				<DialogClose
					render={
						<Button
							variant="ghost"
							size="icon-lg"
							className="absolute top-4 right-4 size-11"
							aria-label={s.close}
						/>
					}
				>
					<XIcon aria-hidden="true" />
				</DialogClose>
			</DialogContent>
		</Dialog>
	);
}
