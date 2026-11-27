import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { card } from "@/components/vl/home/styles";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/utils";
import type { FaqItem } from "./Faq";
import { paragraphs } from "./strings";

/** Questions and answers in one of the mockup's cards, each answer opening under its question. */
export function QuestionList({
	lang,
	items,
	labelledBy,
	className,
}: {
	lang: Lang;
	items: FaqItem[];
	/** The id of the heading that names the list. */
	labelledBy?: string;
	className?: string;
}) {
	return (
		<div lang={lang} className={cn(card, "py-2", className)}>
			<Accordion aria-labelledby={labelledBy} className="rounded-none border-0 **:data-[slot=accordion-content]:px-0">
				{items.map((item) => (
					<AccordionItem key={item.id} value={item.id} className="border-t border-dashed first:border-t-0 data-open:bg-transparent">
						<AccordionTrigger className="focus-visible:ring-ring/50 min-h-12 rounded-lg px-0 py-3.5 text-left text-base font-bold hover:no-underline focus-visible:ring-[3px] **:data-[slot=accordion-trigger-icon]:mt-1 **:data-[slot=accordion-trigger-icon]:size-5">
							{item.question}
						</AccordionTrigger>
						<AccordionContent className="pb-4 text-base text-pretty">
							{paragraphs(item.answer).map((p) => (
								<p key={p} className="my-1.5">
									{p}
								</p>
							))}
						</AccordionContent>
					</AccordionItem>
				))}
			</Accordion>
		</div>
	);
}
