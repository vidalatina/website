import type { Lang } from "@/data/types";

export interface FirstNightStep {
	title: string;
	body: string;
}

export interface FirstNightStepsProps {
	lang: Lang;
	title: string;
	lead: string;
	steps: FirstNightStep[];
	id?: string;
}

export function FirstNightSteps({ lang, title, lead, steps, id }: FirstNightStepsProps) {
	return (
		<section id={id} lang={lang} className="shell py-10 sm:py-16">
			<div className="bg-wine rounded-[2rem] px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
				<div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
					<h2 className="font-display text-4xl leading-[1.05] text-balance sm:text-5xl lg:text-6xl">{title}</h2>
					<p className="text-foreground/85 max-w-md text-lg text-pretty">{lead}</p>
				</div>
				<ol role="list" className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-12 xl:grid-cols-4">
					{steps.map((step, i) => (
						<li
							key={step.title}
							className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 sm:block"
						>
							<span
								aria-hidden="true"
								className="font-display text-cream/55 block text-6xl leading-[0.8] tabular-nums sm:text-8xl"
							>
								{i + 1}
							</span>
							<div className="sm:mt-6">
								<h3 className="text-xl font-medium text-pretty">{step.title}</h3>
								<p className="text-foreground/85 mt-2 text-base text-pretty">{step.body}</p>
							</div>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
