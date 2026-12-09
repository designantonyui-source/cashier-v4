import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Reward badge — solid brand-blue pill with a clipped white disc.
 *
 * The disc is the "counter": the plus runs through it and is cut by its edge,
 * so the mark reads as a stamp rather than a glyph sitting in a circle. One
 * accent only: the fill is the CTA blue (`--button-bg-primary`), white ink on
 * it (4.49:1), no gradient and no shadow, per the solid-CTA rule. Brand skins
 * recolor it automatically through the token.
 */
export function RewardBadge({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--button-bg-primary)] py-[3px] pl-[3px] pr-2.5 text-[12px] font-semibold leading-4 tabular-nums text-[var(--button-text-primary)]",
        className,
      )}
    >
      <span className="relative grid size-[22px] shrink-0 place-items-center overflow-hidden rounded-full bg-white">
        <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden="true">
          <g fill="var(--button-bg-primary)">
            <rect x="9.9" y="-2" width="4.2" height="28" />
            <rect x="-2" y="9.9" width="28" height="4.2" />
          </g>
        </svg>
      </span>
      <span className="whitespace-nowrap">{children}</span>
    </span>
  )
}
