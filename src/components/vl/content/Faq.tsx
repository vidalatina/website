import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Lang } from "@/data/types";
import { paragraphs } from "./strings";

export interface FaqItem {
	id: string;
	question: string;
	/** Paragraphs separated by blank lines. */
	answer: string;
}

export interface FaqGroup {
	id: string;
	title: string;
	items: FaqItem[];
}

export interface FaqProps {
	lang: Lang;
	groups: FaqGroup[];
	/** Section heading. Without one, the group titles become the h2s. */
	title?: string;
	id?: string;
}

export function Faq({ lang, groups, title, id }: FaqProps) {
	const GroupHeading = title ? "h3" : "h2";
	return (
		<section id={id} lang={lang} className="shell py-16 sm:py-24">
			{title ? (
				<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{title}</h2>
			) : null}
			<div className="mt-10 grid gap-14 sm:mt-14 sm:gap-20">
				{groups.map((group) => (
					<div key={group.id} className="grid gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
						<GroupHeading
							id={`faq-${group.id}`}
							className="font-display text-3xl leading-tight text-balance sm:text-4xl lg:pt-3"
						>
							{group.title}
						</GroupHeading>
						<Accordion aria-labelledby={`faq-${group.id}`} className="rounded-none border-0 border-t **:data-[slot=accordion-content]:px-0">
							{group.items.map((item) => (
								<AccordionItem key={item.id} value={item.id} className="border-b data-open:bg-transparent">
									<AccordionTrigger className="focus-visible:ring-ring/50 min-h-14 rounded-lg px-0 py-5 text-left text-base font-medium hover:no-underline focus-visible:ring-[3px] sm:text-lg **:data-[slot=accordion-trigger-icon]:mt-1 **:data-[slot=accordion-trigger-icon]:size-5">
										{item.question}
									</AccordionTrigger>
									<AccordionContent className="text-foreground/85 max-w-[40rem] pb-6 text-base text-pretty">
										{paragraphs(item.answer).map((p) => (
											<p key={p}>{p}</p>
										))}
									</AccordionContent>
								</AccordionItem>
							))}
						</Accordion>
					</div>
				))}
			</div>
		</section>
	);
}
