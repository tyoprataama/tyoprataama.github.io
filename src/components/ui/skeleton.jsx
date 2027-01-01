import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <span
      className={cn("sk", className)}
      {...props}
    />
  )
}

export { Skeleton }
