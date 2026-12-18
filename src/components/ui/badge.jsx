import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.7rem] font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-accent uppercase tracking-[0.1em] text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "bg-background text-muted-foreground",
        // Pair with tagColorClass(), which supplies the category colours.
        tag: "border-transparent uppercase tracking-[0.08em]",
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
