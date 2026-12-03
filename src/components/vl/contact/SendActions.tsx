import { CopyIcon, MailIcon, PhoneIcon } from "lucide-react";
import { type Ref, useState } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import { mailtoHref } from "./compose";
import { strings } from "./strings";
import type { ComposedMessage, ContactInfo } from "./types";

type CopyStatus = "idle" | "copied" | "failed";

/**
 * The ways to send a composed message. Instagram cannot pre-fill a DM, so the
 * main action copies the text and lets the link open the chat in the same click.
 */
export function SendActions({
	lang,
	contact,
	message,
	className,
	primaryRef,
}: {
	lang: Lang;
	contact: ContactInfo;
	message: ComposedMessage;
	className?: string;
	primaryRef?: Ref<HTMLAnchorElement>;
}) {
	const s = strings[lang].send;
	const [status, setStatus] = useState<CopyStatus>("idle");

	const copy = () => {
		const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
		if (!clipboard) {
			setStatus("failed");
			return;
		}
		// Started inside the click so the browser still counts it as a user action.
		clipboard.writeText(message.body).then(
			() => setStatus("copied"),
			() => setStatus("failed"),
		);
	};

	return (
		<div className={cn("flex flex-col gap-5", className)}>
			<div className="flex flex-col gap-2">
				<a
					ref={primaryRef}
					href={contact.dmUrl}
					target="_blank"
					rel="noopener noreferrer"
					onClick={copy}
					className={cn(buttonVariants({ size: "lg" }), "h-12 w-full gap-2 px-6 text-base sm:w-fit")}
				>
					<CopyIcon aria-hidden="true" />
					{s.copyAndOpen}
				</a>
				<p className="text-muted-foreground text-sm text-pretty">{s.copyHint}</p>
				<p
					role="status"
					className={cn(
						"text-sm font-medium empty:hidden",
						status === "failed" ? "text-destructive" : "text-highlight",
					)}
				>
					{status === "copied" ? s.copied : status === "failed" ? s.copyFailed : ""}
				</p>
			</div>
			<div className="flex flex-col gap-2">
				<a
					href={mailtoHref(contact.email, message)}
					className={cn(
						buttonVariants({ variant: "outline", size: "lg" }),
						"h-12 w-full gap-2 px-6 text-base sm:w-fit",
					)}
				>
					<MailIcon aria-hidden="true" />
					{s.email}
				</a>
				<p className="text-muted-foreground text-sm text-pretty">{s.emailHint}</p>
			</div>
			<p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
				<PhoneIcon aria-hidden="true" className="text-muted-foreground size-4" />
				<span>{s.callPrefix}</span>
				<a
					href={contact.phoneHref}
					className="inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-4 hover:text-highlight sm:min-h-0"
				>
					{contact.phone}
				</a>
				<span className="text-muted-foreground basis-full">{s.callNote}</span>
			</p>
		</div>
	);
}
