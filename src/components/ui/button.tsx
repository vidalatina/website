import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// The mockup's buttons: a pill with a 1.5px edge and heavy type. `default` is the gold one (booking and
// sending), `wine` the burgundy one, `line` the outlined one. The class lists in
// src/components/vl/home/styles.ts come from here, so links and buttons look the same.
const buttonVariants = cva(
  "group/button inline-flex items-center justify-center rounded-full border-[1.5px] text-center font-black no-underline transition-colors outline-none select-none focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "border-gold bg-gold text-on-gold hover:border-gold-soft hover:bg-gold-soft",
        wine: "border-wine bg-wine text-on-wine hover:bg-wine-soft",
        line: "border-wine bg-transparent text-wine hover:bg-wine hover:text-on-wine dark:border-gold-soft dark:text-gold-soft dark:hover:bg-gold-soft dark:hover:text-on-gold",
        outline:
          "border-border bg-input/30 hover:bg-input/50 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "border-transparent hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "border-transparent bg-destructive/10 text-destructive hover:bg-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30",
        link: "border-transparent text-highlight underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-12 px-[26px] lift-3 text-[15.5px] leading-[1.4]",
        xs: "h-6 lift-0 gap-1 px-2.5 text-xs whitespace-nowrap [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 lift-0 gap-1 px-3 text-sm whitespace-nowrap",
        lg: "h-10 lift-0 gap-1.5 px-4 text-sm whitespace-nowrap",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
