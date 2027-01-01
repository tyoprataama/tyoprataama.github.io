import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

// v4 look: text buttons are outlined pills with an offset shadow, icon buttons are perfect circles.
// The shapes live in index.css (.pill, .round, .link); variants only pick them.
const buttonVariants = cva(
  "disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "pill ink",
        outline: "pill",
        lime: "pill lime",
        round: "round",
        danger: "round danger",
        ghost: "round ghost",
        link: "link",
        bare: "", // styled entirely by className (e.g. the code block copy button)
      },
      size: {
        default: "",
        sm: "sm",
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
