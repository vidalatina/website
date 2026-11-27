import type { ReactNode, SVGProps } from "react";

// The icon set has no brand marks, so these three are drawn here in the same outline style.
function Outline({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			{...props}
		>
			{children}
		</svg>
	);
}

export const InstagramIcon = (props: SVGProps<SVGSVGElement>) => (
	<Outline {...props}>
		<rect x="2" y="2" width="20" height="20" rx="5" />
		<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
		<path d="M17.5 6.5h.01" />
	</Outline>
);

/** A round, thinly outlined icon link. Give the link an `aria-label`. */
export const iconLink =
	"border-cream/20 text-cream/90 hover:border-cream/50 hover:text-cream grid size-12 place-items-center rounded-full border transition-colors [&>svg]:size-5";
