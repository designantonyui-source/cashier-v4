import { useId } from "react"
import { cn } from "@/lib/utils"

/**
 * Frosted Glass 3D bonus mark with translucent ice-glass bowl and glowing
 * coral/magenta/violet "+" coin discs.
 */
export function Bonus3DMark({
  active = true,
  className,
}: {
  active?: boolean
  className?: string
}) {
  const uid = useId()
  const leftId = `${uid}-left`
  const rightId = `${uid}-right`
  const heroId = `${uid}-hero`
  const bowlId = `${uid}-bowl`
  const rimId = `${uid}-rim`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center transition-opacity duration-150",
        className ?? "size-11",
        !active && "opacity-55 grayscale-[60%]",
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="size-full" fill="none">
        <defs>
          <linearGradient id={leftId} x1="7" y1="14" x2="22" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-start, #F9A8D4)" />
            <stop offset="100%" stopColor="var(--brand-gift-mid, #C026D3)" />
          </linearGradient>
          <linearGradient id={rightId} x1="25" y1="12" x2="41" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-mid, #C084FC)" />
            <stop offset="100%" stopColor="var(--brand-gift-end, #6D28D9)" />
          </linearGradient>
          <linearGradient id={heroId} x1="14" y1="5" x2="32" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
            <stop offset="48%" stopColor="var(--brand-gift-mid, #EC4899)" />
            <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
          </linearGradient>
          <linearGradient id={bowlId} x1="8" y1="23" x2="40" y2="43" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#E5ECFF" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.84" />
          </linearGradient>
          <linearGradient id={rimId} x1="5" y1="23.5" x2="43" y2="23.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.25" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
          </linearGradient>
          <clipPath id={clipId}>
            <path d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z" />
          </clipPath>
          <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
        </defs>

        <circle cx="14.5" cy="21" r="8.5" fill={`url(#${leftId})`} />
        <circle cx="33.5" cy="20" r="9.2" fill={`url(#${rightId})`} />
        <circle cx="23.5" cy="17" r="11.5" fill={`url(#${heroId})`} />
        <path
          d="M14.5 11.5C17 7.8 22 6 26.8 6.8"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <g transform="rotate(14 23.5 17)">
          <rect x="21.75" y="10.2" width="3.5" height="13.6" rx="1.6" fill="#FFFFFF" />
          <rect x="16.7" y="15.25" width="13.6" height="3.5" rx="1.6" fill="#FFFFFF" />
        </g>

        <g clipPath={`url(#${clipId})`}>
          <rect x="4" y="23" width="40" height="22" fill={`url(#${bowlId})`} />
          <ellipse cx="22" cy="28" rx="12" ry="9" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.46" filter={`url(#${blurId})`} />
          <ellipse cx="32" cy="29" rx="9" ry="7" fill="var(--brand-gift-end, #7C3AED)" fillOpacity="0.34" filter={`url(#${blurId})`} />
          <ellipse cx="14" cy="27" rx="9" ry="6" fill="#FFFFFF" fillOpacity="0.42" filter={`url(#${blurId})`} />
          <path
            d="M9 34.5C13.5 40.5 34.5 40.5 39 34.5"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
            filter={`url(#${blurId})`}
          />
        </g>
        <path
          d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <line
          x1="6"
          y1="23.7"
          x2="42"
          y2="23.7"
          stroke={`url(#${rimId})`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

/**
 * Frosted Glass 3D present mark with translucent ice-glass lid/box and
 * glowing coral/magenta/violet ribbon & bow.
 */
export function BonusGiftMark({
  active = true,
  className,
}: {
  active?: boolean
  className?: string
}) {
  const uid = useId()
  const bowLeftId = `${uid}-bow-left`
  const bowRightId = `${uid}-bow-right`
  const ribbonId = `${uid}-ribbon`
  const bodyGlassId = `${uid}-body-glass`
  const lidGlassId = `${uid}-lid-glass`
  const bodyClipId = `${uid}-body-clip`
  const lidClipId = `${uid}-lid-clip`
  const blurId = `${uid}-blur`

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center transition-opacity duration-150",
        className ?? "size-11",
        !active && "opacity-55 grayscale-[60%]",
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="size-full" fill="none">
        <defs>
          <linearGradient id={bowLeftId} x1="11" y1="6.5" x2="24" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
            <stop offset="100%" stopColor="var(--brand-gift-mid, #EC4899)" />
          </linearGradient>
          <linearGradient id={bowRightId} x1="24" y1="6.5" x2="37" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-mid, #EC4899)" />
            <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
          </linearGradient>
          <linearGradient id={ribbonId} x1="18" y1="12" x2="30" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
            <stop offset="50%" stopColor="var(--brand-gift-mid, #EC4899)" />
            <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
          </linearGradient>
          <linearGradient id={bodyGlassId} x1="9" y1="22" x2="39" y2="43" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={lidGlassId} x1="7.5" y1="16" x2="40.5" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.94" />
            <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.76" />
            <stop offset="100%" stopColor="#C1D1FA" stopOpacity="0.9" />
          </linearGradient>
          <clipPath id={bodyClipId}>
            <rect x="9.5" y="22.5" width="29" height="20" rx="6.5" />
          </clipPath>
          <clipPath id={lidClipId}>
            <rect x="7.5" y="16" width="33" height="8.5" rx="4.25" />
          </clipPath>
          <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>

        {/* Sculpted coral-magenta-violet bow loops */}
        <ellipse cx="18" cy="11.6" rx="6.4" ry="4.1" transform="rotate(-24 18 11.6)" fill={`url(#${bowLeftId})`} />
        <ellipse cx="30" cy="11.6" rx="6.4" ry="4.1" transform="rotate(24 30 11.6)" fill={`url(#${bowRightId})`} />
        <path
          d="M13.6 10.6C15 8.8 18 8.3 20.6 9.5"
          stroke="#FFFFFF"
          strokeOpacity="0.58"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M27.8 9.2C30 8.4 32.5 8.9 34 10.4"
          stroke="#FFFFFF"
          strokeOpacity="0.38"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <rect x="20.6" y="12.2" width="6.8" height="4.8" rx="2.4" fill={`url(#${ribbonId})`} />

        {/* Glowing core vertical ribbon visible behind frosted glass */}
        <rect x="20.8" y="16.5" width="6.4" height="25.5" rx="3.2" fill={`url(#${ribbonId})`} />

        {/* Frosted glass gift box base */}
        <g clipPath={`url(#${bodyClipId})`}>
          <rect x="9.5" y="22.5" width="29" height="20" rx="6.5" fill={`url(#${bodyGlassId})`} />
          <ellipse cx="24" cy="27.5" rx="9" ry="11" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.42" filter={`url(#${blurId})`} />
          <ellipse cx="24" cy="34" rx="10" ry="7" fill="var(--brand-gift-end, #7C3AED)" fillOpacity="0.28" filter={`url(#${blurId})`} />
          <rect x="21.4" y="22.5" width="5.2" height="20" fill="#FFFFFF" fillOpacity="0.62" />
        </g>
        <rect x="9.5" y="22.5" width="29" height="20" rx="6.5" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.95" />

        {/* Wider frosted glass gift box lid */}
        <g clipPath={`url(#${lidClipId})`}>
          <rect x="7.5" y="16" width="33" height="8.5" rx="4.25" fill={`url(#${lidGlassId})`} />
          <ellipse cx="24" cy="19" rx="11" ry="4.8" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.34" filter={`url(#${blurId})`} />
          <rect x="21.4" y="16" width="5.2" height="8.5" fill="#FFFFFF" fillOpacity="0.72" />
        </g>
        <rect x="7.5" y="16" width="33" height="8.5" rx="4.25" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.95" />
        <line x1="11" y1="16.7" x2="37" y2="16.7" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    </span>
  )
}

/**
 * Frosted Glass 3D payment card mark matching the translucent ice-glass +
 * magenta/violet inner core visual language, sized for the 50×32 PaymentChip slot.
 */
export function CardSchemesMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center gap-[2.5px]", className)}
      aria-hidden="true"
    >
      <svg
        viewBox="0 8 24 8"
        className="h-[6px] w-auto shrink-0"
        fill="#1A1F71"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
      </svg>
      <svg
        viewBox="0 0 20.7 12.4"
        className="h-[9.5px] w-auto shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="6.2" cy="6.2" r="6.2" fill="#EB001B" />
        <circle cx="14.5" cy="6.2" r="6.2" fill="#F79E1B" />
        <path d="M10.35 1.594 A6.2 6.2 0 0 1 10.35 10.806 A6.2 6.2 0 0 1 10.35 1.594 Z" fill="#FF5F00" />
      </svg>
    </span>
  )
}

export function CardBadgeMark({ className }: { className?: string }) {
  const uid = useId()
  const backId = `${uid}-back`
  const frontId = `${uid}-front`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-[29px] shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={backId} x1="10" y1="8" x2="38" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
          <stop offset="50%" stopColor="var(--brand-gift-mid, #EC4899)" />
          <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
        </linearGradient>
        <linearGradient id={frontId} x1="6" y1="19" x2="40" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.88" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="6" y="19" width="34" height="22" rx="6" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      <g transform="rotate(-10 25 22)">
        <rect x="10" y="9" width="32" height="21" rx="5.5" fill={`url(#${backId})`} />
        <rect x="14" y="14" width="6.5" height="4.8" rx="1.4" fill="#FFFFFF" fillOpacity="0.88" />
      </g>

      <g clipPath={`url(#${clipId})`}>
        <rect x="6" y="19" width="34" height="22" rx="6" fill={`url(#${frontId})`} />
        <ellipse cx="22" cy="23" rx="13" ry="8" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.45" filter={`url(#${blurId})`} />
        <ellipse cx="32" cy="26" rx="10" ry="7" fill="var(--brand-gift-end, #7C3AED)" fillOpacity="0.34" filter={`url(#${blurId})`} />
        <rect x="10.5" y="25" width="7" height="5" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
        <rect x="10.5" y="34" width="16" height="2.2" rx="1.1" fill="#94A3B8" fillOpacity="0.42" />
      </g>
      <rect x="6" y="19" width="34" height="22" rx="6" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <line x1="9" y1="19.6" x2="37" y2="19.6" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Flat architectural bank mark sized for the 50×32 PaymentChip slot,
 * matching the monochrome fintech weight of Apple Pay, Google Pay, and Revolut.
 */
export function BankTransferMark({
  instant = false,
  className,
}: {
  instant?: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className ?? "size-[21px] shrink-0"}
      aria-hidden="true"
    >
      <path
        d="M3.5 9.5L12 4.5L20.5 9.5H3.5Z"
        fill="#18181B"
        fillOpacity="0.08"
        stroke="#18181B"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.25 10V18M10.1 10V18M13.9 10V18M17.75 10V18"
        stroke="#18181B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M3.5 18.75H20.5"
        stroke="#18181B"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      {instant ? (
        <>
          <circle cx="19" cy="5.5" r="4.6" fill="var(--button-bg-primary, #7C3AED)" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M19.5 3.1L17.2 6h1.6l-.4 2.1L20.8 5.1h-1.6l.3-2Z" fill="var(--button-text-primary, #FFFFFF)" />
        </>
      ) : null}
    </svg>
  )
}

/**
 * Frosted Glass 3D history/activity icon for empty transaction states.
 */
export function HistoryGlassMark({ className }: { className?: string }) {
  const uid = useId()
  const backId = `${uid}-back`
  const glassId = `${uid}-glass`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-16 shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={backId} x1="10" y1="6" x2="36" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
          <stop offset="50%" stopColor="var(--brand-gift-mid, #EC4899)" />
          <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
        </linearGradient>
        <linearGradient id={glassId} x1="7" y1="16" x2="41" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.88" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="8" y="16" width="32" height="26" rx="7" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>

      {/* Tilted glowing token card peeking behind receipt */}
      <g transform="rotate(8 26 17)">
        <rect x="13" y="7" width="24" height="19" rx="5" fill={`url(#${backId})`} />
        <circle cx="25" cy="14" r="3.6" fill="#FFFFFF" fillOpacity="0.88" />
      </g>

      {/* Frosted glass receipt shell */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="8" y="16" width="32" height="26" rx="7" fill={`url(#${glassId})`} />
        <ellipse cx="26" cy="21" rx="13" ry="8" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.44" filter={`url(#${blurId})`} />
        <ellipse cx="18" cy="24" rx="10" ry="7" fill="var(--brand-gift-end, #7C3AED)" fillOpacity="0.28" filter={`url(#${blurId})`} />
        <rect x="13.5" y="22.5" width="14" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
        <rect x="13.5" y="28.5" width="21" height="2.4" rx="1.2" fill="#94A3B8" fillOpacity="0.45" />
        <rect x="13.5" y="33.5" width="16" height="2.4" rx="1.2" fill="#94A3B8" fillOpacity="0.35" />
      </g>
      <rect x="8" y="16" width="32" height="26" rx="7" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <line x1="11" y1="16.6" x2="37" y2="16.6" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Frosted Glass 3D alert/error bowl for failed loads or connection errors.
 */
export function ErrorGlassMark({ className }: { className?: string }) {
  const uid = useId()
  const leftId = `${uid}-left`
  const rightId = `${uid}-right`
  const heroId = `${uid}-hero`
  const bowlId = `${uid}-bowl`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-16 shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={leftId} x1="7" y1="14" x2="22" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id={rightId} x1="25" y1="12" x2="41" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id={heroId} x1="14" y1="5" x2="32" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="48%" stopColor="#FF5C77" />
          <stop offset="100%" stopColor="#E12D4E" />
        </linearGradient>
        <linearGradient id={bowlId} x1="8" y1="23" x2="40" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#FFE8EE" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E5E7EB" stopOpacity="0.82" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>

      <circle cx="14.5" cy="21" r="8.5" fill={`url(#${leftId})`} />
      <circle cx="33.5" cy="20" r="9" fill={`url(#${rightId})`} />
      <circle cx="24" cy="17" r="11.5" fill={`url(#${heroId})`} />
      <path d="M20.2 12.6L27.8 20.2M27.8 12.6L20.2 20.2" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />

      <g clipPath={`url(#${clipId})`}>
        <rect x="4" y="23" width="40" height="22" fill={`url(#${bowlId})`} />
        <ellipse cx="23" cy="28" rx="13" ry="9" fill="#F43F5E" fillOpacity="0.42" filter={`url(#${blurId})`} />
        <ellipse cx="14" cy="27" rx="9" ry="6" fill="#FFFFFF" fillOpacity="0.45" filter={`url(#${blurId})`} />
      </g>
      <path
        d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="0.9"
      />
      <line x1="6" y1="23.7" x2="42" y2="23.7" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Frosted Glass 3D identity badge for verification gate states.
 */
export function IdentityGlassMark({ className }: { className?: string }) {
  const uid = useId()
  const backId = `${uid}-back`
  const glassId = `${uid}-glass`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-16 shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={backId} x1="12" y1="6" x2="36" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
          <stop offset="50%" stopColor="var(--brand-gift-mid, #EC4899)" />
          <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
        </linearGradient>
        <linearGradient id={glassId} x1="6" y1="18" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.88" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="7" y="18" width="34" height="23" rx="6" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      {/* Verified shield disc behind ID card */}
      <circle cx="29" cy="15.5" r="10.5" fill={`url(#${backId})`} />
      <path d="M25 15.5l2.6 2.6 5.4-5.4" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Frosted glass ID card front */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="7" y="18" width="34" height="23" rx="6" fill={`url(#${glassId})`} />
        <ellipse cx="28" cy="21" rx="12" ry="8" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.44" filter={`url(#${blurId})`} />
        <circle cx="15.5" cy="27.5" r="3.2" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M11 35c0-2.2 2-3.5 4.5-3.5s4.5 1.3 4.5 3.5" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="23" y="25" width="12.5" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.9" />
        <rect x="23" y="30.5" width="9" height="2.4" rx="1.2" fill="#94A3B8" fillOpacity="0.42" />
      </g>
      <rect x="7" y="18" width="34" height="23" rx="6" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <line x1="10" y1="18.6" x2="38" y2="18.6" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Frosted Glass 3D pending review clock bowl for verification-in-progress state.
 */
export function PendingGlassMark({ className }: { className?: string }) {
  const uid = useId()
  const leftId = `${uid}-left`
  const heroId = `${uid}-hero`
  const bowlId = `${uid}-bowl`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-16 shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={leftId} x1="8" y1="14" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
        <linearGradient id={heroId} x1="15" y1="5" x2="34" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFCA62" />
          <stop offset="50%" stopColor="#FFAA33" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={bowlId} x1="8" y1="23" x2="40" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#FFF2E2" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E5E7EB" stopOpacity="0.82" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>

      <circle cx="15" cy="21" r="8.5" fill={`url(#${leftId})`} />
      <circle cx="25" cy="17" r="11.5" fill={`url(#${heroId})`} />
      <path d="M25 11.5v5.8l3.8 2.2" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      <g clipPath={`url(#${clipId})`}>
        <rect x="4" y="23" width="40" height="22" fill={`url(#${bowlId})`} />
        <ellipse cx="24" cy="28" rx="13" ry="9" fill="#F97316" fillOpacity="0.4" filter={`url(#${blurId})`} />
        <ellipse cx="14" cy="27" rx="9" ry="6" fill="#FFFFFF" fillOpacity="0.48" filter={`url(#${blurId})`} />
      </g>
      <path
        d="M4.5 23.5H43.5C43.5 34.8 34.8 43.5 24 43.5C13.2 43.5 4.5 34.8 4.5 23.5Z"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="0.9"
      />
      <line x1="6" y1="23.7" x2="42" y2="23.7" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Frosted Glass 3D wallet mark matching CardBadgeMark and Bonus3DMark,
 * sized for the 50×32 PaymentChip slot.
 */
export function WalletBadgeMark({ className }: { className?: string }) {
  const uid = useId()
  const backId = `${uid}-back`
  const glassId = `${uid}-glass`
  const clipId = `${uid}-clip`
  const blurId = `${uid}-blur`

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className ?? "size-[29px] shrink-0"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={backId} x1="12" y1="7" x2="36" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-gift-start, #FB5B4C)" />
          <stop offset="52%" stopColor="var(--brand-gift-mid, #EC4899)" />
          <stop offset="100%" stopColor="var(--brand-gift-end, #7C3AED)" />
        </linearGradient>
        <linearGradient id={glassId} x1="7" y1="18" x2="41" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#E5ECFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#B6C8FA" stopOpacity="0.88" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="7" y="18" width="34" height="23" rx="7" />
        </clipPath>
        <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      <rect x="12" y="9" width="24" height="15" rx="4.5" fill={`url(#${backId})`} />

      <g clipPath={`url(#${clipId})`}>
        <rect x="7" y="18" width="34" height="23" rx="7" fill={`url(#${glassId})`} />
        <ellipse cx="24" cy="22" rx="13" ry="8" fill="var(--brand-gift-mid, #EC4899)" fillOpacity="0.45" filter={`url(#${blurId})`} />
        <rect x="27" y="25.5" width="14" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.88" />
        <circle cx="31.5" cy="29.5" r="2.2" fill="var(--primary, #006EFF)" />
      </g>
      <rect x="7" y="18" width="34" height="23" rx="7" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <line x1="10" y1="18.6" x2="38" y2="18.6" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Miniature back-of-card CVC visual cue showing the magnetic stripe and 3-digit
 * security code badge, matching Stripe/Apple Pay field hints.
 */
export function CvcHintMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 20"
      fill="none"
      className={className ?? "h-5 w-7 shrink-0"}
      aria-hidden="true"
    >
      <rect x="0.75" y="0.75" width="26.5" height="18.5" rx="3.25" fill="#FFFFFF" stroke="#C5CBD6" strokeWidth="1.25" />
      <rect x="1.4" y="4.2" width="25.2" height="3.4" fill="#9CA3AF" />
      <rect x="3.5" y="10.6" width="8.5" height="3.4" rx="1" fill="#E5E7EB" />
      <rect x="12.5" y="9.4" width="13" height="7" rx="3.5" fill="#6B7280" />
      <text
        x="19"
        y="14.55"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="5"
        fontWeight="700"
        letterSpacing="0.15"
        fontFamily="-apple-system, BlinkMacSystemFont, Arial, sans-serif"
      >
        123
      </text>
    </svg>
  )
}
