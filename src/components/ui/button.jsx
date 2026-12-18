import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[0.88rem] font-medium transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_.arw]:transition-transform [&_.arw]:duration-200 hover:[&_.arw]:translate-x-[3px] hover:[&_.arw]:-translate-y-[3px]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_10px_24px_-8px_rgba(27,26,23,0.25)] hover:-translate-y-0.5 hover:bg-brand hover:text-brand-foreground",
        destructive:
          "border border-destructive/30 text-destructive hover:bg-destructive/10",
        outline:
          "border border-input bg-card text-foreground hover:-translate-y-0.5 hover:border-brand hover:bg-accent hover:text-accent-foreground",
        secondary:
          "border border-border bg-secondary/55 text-foreground hover:border-input hover:bg-card",
        ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
        link: "text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 px-[18px] text-[0.82rem]",
        xs: "h-8 px-3.5 text-xs",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
