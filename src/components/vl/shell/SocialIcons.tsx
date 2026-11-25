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

export const FacebookIcon = (props: SVGProps<SVGSVGElement>) => (
	<Outline {...props}>
		<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
	</Outline>
);

export const YouTubeIcon = (props: SVGProps<SVGSVGElement>) => (
	<Outline {...props}>
		<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
		<path d="m10 15 5-3-5-3z" />
	</Outline>
);

/** A round, thinly outlined icon link. Give the link an `aria-label`. */
export const iconLink =
	"border-cream/20 text-cream/90 hover:border-cream/50 hover:text-cream grid size-12 place-items-center rounded-full border transition-colors [&>svg]:size-5";
