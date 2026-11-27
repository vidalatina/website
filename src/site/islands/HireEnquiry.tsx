import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartyRequestForm } from "@/components/vl/contact/PartyRequestForm";
import type { ContactInfo, VenueRates } from "@/components/vl/contact/types";
import { VenueEnquiryForm } from "@/components/vl/contact/VenueEnquiryForm";
import type { Lang } from "@/data/types";

type Choice = "hire" | "party";

const labels = {
	ja: { hire: "スペースを借りる", party: "貸切ラテンパーティー", choose: "お問い合わせの内容" },
	en: { hire: "Rent the studio", party: "Private Latin party", choose: "What you are asking about" },
} as const;

export interface HireEnquiryProps {
	lang: Lang;
	contact: ContactInfo;
	rates: VenueRates;
}

const fromHash = (): Choice | null => {
	if (typeof window === "undefined") return null;
	if (window.location.hash === "#party") return "party";
	if (window.location.hash === "#enquire") return "hire";
	return null;
};

/** The two enquiry forms on the venue hire page, one at a time. `#party` opens the party form. */
export function HireEnquiry({ lang, contact, rates }: HireEnquiryProps) {
	const s = labels[lang];
	const [choice, setChoice] = useState<Choice>("hire");

	useEffect(() => {
		const sync = () => {
			const next = fromHash();
			if (next) setChoice(next);
		};
		sync();
		window.addEventListener("hashchange", sync);
		return () => window.removeEventListener("hashchange", sync);
	}, []);

	return (
		<Tabs value={choice} onValueChange={(value) => setChoice(value as Choice)} className="gap-6">
			<TabsList
				aria-label={s.choose}
				className="bg-muted border-border h-auto! w-full gap-1 rounded-full border p-1 sm:w-fit"
			>
				{(["hire", "party"] as const).map((value) => (
					<TabsTrigger
						key={value}
						value={value}
						className="data-active:bg-gold! data-active:text-on-gold! min-h-11 lift-0 flex-1 rounded-full px-5 text-[14.5px] font-bold sm:flex-none"
					>
						{s[value]}
					</TabsTrigger>
				))}
			</TabsList>
			<TabsContent value="hire" className="text-base">
				<VenueEnquiryForm lang={lang} contact={contact} rates={rates} />
			</TabsContent>
			<TabsContent value="party" className="text-base">
				<PartyRequestForm lang={lang} contact={contact} />
			</TabsContent>
		</Tabs>
	);
}
