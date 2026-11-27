import { PencilIcon } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/types";
import { SendActions } from "./SendActions";
import { strings } from "./strings";
import type { ComposedMessage, ContactInfo } from "./types";

/** The step after a form: the composed message, how to send it, and a way back. */
export function ReviewStep({
	lang,
	contact,
	message,
	onEdit,
}: {
	lang: Lang;
	contact: ContactInfo;
	message: ComposedMessage;
	onEdit: () => void;
}) {
	const s = strings[lang].review;
	const headingRef = useRef<HTMLHeadingElement>(null);
	const messageId = useId();

	useEffect(() => {
		headingRef.current?.focus();
	}, []);

	return (
		<section aria-labelledby={`${messageId}-h`} className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
			<div className="flex flex-col gap-4">
				<h3
					id={`${messageId}-h`}
					ref={headingRef}
					tabIndex={-1}
					className="font-display m-0 text-[clamp(23px,5vw,30px)] leading-[1.35] outline-none"
				>
					{s.heading}
				</h3>
				<p className="text-muted-foreground text-pretty">{s.lead}</p>
				<figure className="bg-cream text-background mt-2 rounded-2xl p-6 shadow-[0_1px_0_oklch(1_0_0/0.4)_inset] sm:p-8">
					<figcaption className="sr-only">{s.messageLabel}</figcaption>
					<p className="text-background/60 mb-4 text-sm font-medium">{message.subject}</p>
					<pre className="font-sans text-[0.95rem] leading-relaxed whitespace-pre-wrap">
						{message.body}
					</pre>
				</figure>
			</div>
			<div className="flex flex-col gap-8 lg:pt-24">
				<SendActions lang={lang} contact={contact} message={message} />
				<Button variant="ghost" size="lg" onClick={onEdit} className="h-11 w-fit gap-2 px-4">
					<PencilIcon aria-hidden="true" />
					{s.edit}
				</Button>
			</div>
		</section>
	);
}
