import { paragraphs } from "@/components/vl/content/strings";
import { card } from "@/components/vl/home/styles";
import type { EditAttrs, Lang } from "@/data/types";
import { cn } from "@/lib/utils";

export interface FaqListGroup {
	id: string;
	/** Shown as an h3 above the group's card; leave out when the section heading says it already. */
	title?: string;
	titleEdit?: EditAttrs;
	/**
	 * `questionEdit`, `answerEdit`: in edit mode, the question's dashboard field (`editOf()`). `lines`: rows shown
	 * under the answer, worded from other texts (a price's name and amount, say); each part carries its own field.
	 */
	items: { id: string; question: string; answer: string; questionEdit?: EditAttrs; answerEdit?: EditAttrs; lines?: FaqLine[] }[];
}

/** A row under an answer, in parts: a text with its field, or the punctuation between them (no field). */
export type FaqLine = { text: string; edit?: EditAttrs }[];

/**
 * Questions as the mockup draws lists: a paper card with dashed rules between the rows. Each question opens
 * with the browser's own disclosure, so it works before any script loads and is read as a button.
 */
export function FaqList({ lang, groups, className }: { lang: Lang; groups: FaqListGroup[]; className?: string }) {
	return (
		<div lang={lang} className={cn("grid gap-[18px]", groups.length > 1 && "min-[820px]:grid-cols-2 min-[820px]:items-start", className)}>
			{groups.map((group) => (
				<div key={group.id} className={card}>
					{group.title ? (
						<h3 {...group.titleEdit} className="font-display text-wine dark:text-gold-soft m-0 mb-1.5 text-xl leading-[1.45]">{group.title}</h3>
					) : null}
					<ul className="m-0 list-none p-0">
						{group.items.map((item) => (
							<li key={item.id} className="border-border border-t border-dashed first:border-t-0">
								<details className="group">
									<summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2.5 font-bold outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
										<span {...item.questionEdit}>{item.question}</span>
										<svg
											viewBox="0 0 24 24"
											aria-hidden="true"
											className="text-highlight size-5 flex-none transition-transform group-open:rotate-180 motion-reduce:transition-none"
											fill="none"
											stroke="currentColor"
											strokeWidth={2.5}
										>
											<path d="m6 9 6 6 6-6" />
										</svg>
									</summary>
									<div className="hidden pb-3 group-open:block">
										{item.answerEdit?.["data-emdash-ref"] ? (
											// In edit mode the answer is one element, its paragraphs kept apart, so it is typed over whole.
											<p {...item.answerEdit} className="m-0 whitespace-pre-line">
												{item.answer}
											</p>
										) : (
											paragraphs(item.answer).map((p) => (
												<p key={p} className="m-0 mt-1.5 first:mt-0">
													{p}
												</p>
											))
										)}
										{item.lines?.length ? (
											<ul className="m-0 mt-1.5 list-none p-0">
												{item.lines.map((line) => (
													<li key={line.map((part) => part.text).join("")} className="m-0">
														{line.map((part, i) =>
															part.edit ? (
																<span key={i} {...part.edit}>
																	{part.text}
																</span>
															) : (
																part.text
															),
														)}
													</li>
												))}
											</ul>
										) : null}
									</div>
								</details>
							</li>
						))}
					</ul>
				</div>
			))}
		</div>
	);
}
