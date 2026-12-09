import * as React from "react"
import { cn } from "cn"

/**
 * Floating-label input: the label rests inside the field while empty and
 * floats to the top edge on focus or once a value is present. The input
 * keeps a transparent background; the wrapper owns the surface and ring.
 */
function FloatingInput({
  label,
  id,
  className,
  inputClassName,
  labelClassName,
  error,
  grouped = false,
  surface = "default",
  ...props
}: React.ComponentProps<"input"> & {
  label: string
  error?: boolean
  grouped?: boolean
  surface?: "default" | "card" | "inset"
  inputClassName?: string
  labelClassName?: string
}) {
  return (
    <div className={cn("relative", className)}>
      <input
        id={id}
        placeholder=" "
        aria-invalid={error || undefined}
        className={cn(
          "peer h-14 w-full px-3 pb-1 pt-5 text-[17px] font-[var(--weight-medium)] leading-[22px] text-foreground outline-none placeholder:text-transparent disabled:pointer-events-none disabled:opacity-50",
          grouped
            ? "h-[54px] rounded-none border-0 bg-transparent transition-[box-shadow,background-color] focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-transparent dark:focus:ring-primary"
            : "rounded-control border border-hairline bg-surface-1 transition-[border-color,box-shadow,background-color] focus:border-primary focus:ring-[3px] focus:ring-ring/20 dark:border-hairline-strong dark:bg-surface-1 dark:focus:border-primary dark:focus:ring-ring/25",
          error &&
            (grouped
              ? "ring-2 ring-inset ring-danger/70 focus:ring-danger dark:ring-danger/60 dark:focus:ring-danger"
              : surface === "inset"
                ? "border-danger/60 bg-danger-surface focus:border-danger"
                : "border-danger/70 focus:border-danger focus:ring-danger/15 dark:border-danger/60 dark:focus:border-danger dark:focus:ring-danger/20"),
          inputClassName,
        )}
        {...props}
      />
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground transition-all duration-150",
          "peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-[var(--weight-medium)] peer-focus:tracking-[0.02em] peer-focus:text-primary",
          "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-[var(--weight-medium)] peer-[:not(:placeholder-shown)]:tracking-[0.02em]",
          labelClassName,
        )}
      >
        {label}
      </label>
    </div>
  )
}

export { FloatingInput }
