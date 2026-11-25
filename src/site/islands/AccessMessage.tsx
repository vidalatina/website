import { MessageCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MessageDialog } from "@/components/vl/contact/MessageDialog";
import type { ContactInfo } from "@/components/vl/contact/types";
import type { Lang } from "@/data/types";

const label = { ja: "メッセージを書く", en: "Write us a message" } as const;

/** "Message us" button for the access page; opens the general message dialog. */
export function AccessMessage({ lang, contact }: { lang: Lang; contact: ContactInfo }) {
	return (
		<MessageDialog
			lang={lang}
			contact={contact}
			trigger={
				<Button
					size="lg"
					variant="outline"
					className="border-cream/40 hover:bg-cream hover:text-background h-12 gap-2 bg-transparent px-6 text-base"
				>
					<MessageCircleIcon aria-hidden="true" />
					{label[lang]}
				</Button>
			}
		/>
	);
}
