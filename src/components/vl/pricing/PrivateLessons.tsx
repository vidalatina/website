import { Price } from "@/components/vl/common";
import { button, card, tag } from "@/components/vl/home/styles";
import type { L10n, Lang } from "@/data/types";
import { t } from "@/lib/format";
import { cn } from "@/lib/utils";
import { payLink } from "./PriceList";
import { s } from "./strings";

export interface PrivateLessonPrice {
	/** Group size. The last row can be "5 or more" with no amount. */
	people: number;
	/** Yen per person for one hour. Leave out for "ask us". */
	amount?: number;
	/** The dashboard entry of this price ("collection:slug"). */
	edit?: string;
	/** Marks the row as "N or more". */
	orMore?: boolean;
	/** The row's name as the dashboard has it ("2 people"). Without one it is worded from `people`. */
	label?: L10n;
	/** What stands in place of an amount ("Ask us"), when the dashboard has a text for it. */
	ask?: L10n;
}

export interface LessonPack {
	id: string;
	/** "5 lessons" */
	label: L10n;
	lessons: number;
	/** The saving as a number, worded by the component. */
	discountPercent?: number;
	/** The saving as the dashboard words it ("5% off"); shown in place of the number. */
	saving?: L10n;
	/** "Valid for 6 months" */
	validity: L10n;
	payUrl?: string;
}

/** The headings of the cards, from the Lessons page's form (`copy.lessons.private`, through `shown()`). */
export interface PrivateLessonTexts {
	perPersonHour: L10n;
	packsTitle: L10n;
	stylesTitle: L10n;
	reasonsTitle: L10n;
	/** The button to the contact form. Left out when emptied. */
	askDate: L10n;
}

export interface PrivateLessonsProps {
	lang: Lang;
	texts: PrivateLessonTexts;
	prices: PrivateLessonPrice[];
	packs: LessonPack[];
	styles: L10n[];
	/** Who it suits, one reason per item. */
	reasons: L10n[];
	requestHref: string;
	/** A line under the prices, such as "Same price if you book only one of us". */
	note?: L10n;
	className?: string;
}

export function PrivateLessons({
	lang,
	texts,
	prices,
	packs,
	styles,
	reasons,
	requestHref,
	note,
	className,
}: PrivateLessonsProps) {
	const str = s(lang);
	return (
		<div className={cn("grid gap-[18px] min-[720px]:grid-cols-2", className)}>
			<div className={card}>
				<table className="w-full border-collapse text-left">
					<caption className="font-display text-wine dark:text-gold-soft mb-1.5 text-start text-xl leading-[1.45]">
						<span {...texts.perPersonHour.edit}>{t(texts.perPersonHour, lang)}</span>
					</caption>
					<thead className="sr-only">
						<tr>
							<th scope="col">{str.item}</th>
							<th scope="col">{str.price}</th>
						</tr>
					</thead>
					<tbody>
						{prices.map((row) => (
							<tr key={row.people} className="border-border border-t border-dashed align-baseline">
								<th {...row.label?.edit} scope="row" className="py-[7px] pe-4 font-normal">
									{row.label ? t(row.label, lang) : row.orMore ? str.peopleOrMore(row.people) : str.people(row.people)}
								</th>
								<td className="py-[7px] text-end">
									{row.amount !== undefined ? (
										<Price
											amount={row.amount}
											lang={lang}
											edit={row.edit}
											className="text-highlight font-sans text-[16.5px] font-black"
										/>
									) : (
										<span {...row.ask?.edit} className="text-highlight font-bold">
											{row.ask ? t(row.ask, lang) : str.ask}
										</span>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{note ? (
					<p {...note.edit} className="text-muted-foreground m-0 mt-2 text-[13.5px] font-bold text-pretty">
						{t(note, lang)}
					</p>
				) : null}
			</div>

			{packs.length ? (
				<section className={card}>
					<h3 className="font-display text-wine dark:text-gold-soft m-0 mb-1.5 text-xl leading-[1.45]" {...texts.packsTitle.edit}>
						{t(texts.packsTitle, lang)}
					</h3>
					<ul className="m-0 list-none p-0">
						{packs.map((pack) => (
							<li
								key={pack.id}
								className="border-border flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-dashed py-[7px]"
							>
								<span className="flex flex-col">
									<span {...pack.label.edit} className="font-bold">
										{t(pack.label, lang)}
									</span>
									<span {...pack.validity.edit} className="text-muted-foreground text-[13.5px] font-bold">
										{t(pack.validity, lang)}
									</span>
								</span>
								<span className="flex items-center gap-5">
									<span {...pack.saving?.edit} className="text-highlight text-[16.5px] font-black">
										{pack.saving ? t(pack.saving, lang) : pack.discountPercent !== undefined ? str.packDiscount(pack.discountPercent) : null}
									</span>
									{pack.payUrl ? (
										<a href={pack.payUrl} className={payLink}>
											{str.buy}
											<span className="sr-only"> ({t(pack.label, lang)})</span>
										</a>
									) : null}
								</span>
							</li>
						))}
					</ul>
				</section>
			) : null}

			<section className={card}>
				<h3 className="font-display text-wine dark:text-gold-soft m-0 mb-2.5 text-xl leading-[1.45]" {...texts.stylesTitle.edit}>
					{t(texts.stylesTitle, lang)}
				</h3>
				<ul className="m-0 list-none p-0">
					{styles.map((style) => (
						<li key={style.en} {...style.edit} className={tag}>
							{t(style, lang)}
						</li>
					))}
				</ul>
			</section>

			<section className={card}>
				<h3 className="font-display text-wine dark:text-gold-soft m-0 mb-1 text-xl leading-[1.45]" {...texts.reasonsTitle.edit}>
					{t(texts.reasonsTitle, lang)}
				</h3>
				<ul className="m-0 list-none p-0">
					{reasons.map((reason) => (
						<li
							key={reason.en}
							{...reason.edit}
							className="border-border relative border-t border-dashed py-2 ps-[30px] text-pretty first:border-t-0 before:absolute before:start-0.5 before:top-[15px] before:h-2 before:w-3.5 before:-rotate-45 before:border-b-[3px] before:border-s-[3px] before:border-gold before:content-['']"
						>
							{t(reason, lang)}
						</li>
					))}
				</ul>
			</section>

			{t(texts.askDate, lang) ? (
				<div className="min-[720px]:col-span-2">
					<a href={requestHref} className={button} {...texts.askDate.edit}>
						{t(texts.askDate, lang)}
					</a>
				</div>
			) : null}
		</div>
	);
}
