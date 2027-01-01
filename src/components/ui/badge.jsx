import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

// Colour comes from a palette class in className: tagColorClass() for article categories,
// badgeClass() for every other label (c-blue, c-pink, … in index.css).
const badgeVariants = cva(
  "",
  {
    variants: {
      variant: {
        default: "chip",
        eyebrow: "eyebrow",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
