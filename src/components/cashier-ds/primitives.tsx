import { cva, type VariantProps } from "class-variance-authority"
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Delete,
  Info,
  Landmark,
  Loader2,
  Lock,
  MessageCircleQuestionMark,
  X,
  type LucideIcon,
} from "lucide-react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import { FloatingInput } from "@/components/ui/floating-input"
import { currencyExponent, formatNumber, normalizeAmountInput } from "./money"

const CashierSurfaceContext = createContext<HTMLElement | null>(null)

/* -------------------------------------------------------------------------- */
/* Surfaces and chrome                                                        */
/* -------------------------------------------------------------------------- */

export function CashierSurface({
  children,
  showGlow = false,
  className,
  label = "Cashier",
}: {
  children: ReactNode
  showGlow?: boolean
  className?: string
  label?: string
}) {
  const [surfaceEl, setSurfaceEl] = useState<HTMLElement | null>(null)
  return (
    <CashierSurfaceContext.Provider value={surfaceEl}>
      <section
        ref={setSurfaceEl}
        aria-label={label}
        style={showGlow ? { backgroundImage: "var(--surface-glow)" } : undefined}
        className={cn(
          "relative flex h-[760px] w-full max-w-[420px] flex-col overflow-hidden rounded-sheet bg-background bg-no-repeat text-foreground shadow-[var(--surface-shadow)] dark:ring-1 dark:ring-hairline",
          className,
        )}
      >
        {children}
      </section>
    </CashierSurfaceContext.Provider>
  )
}

export function CashierShell({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex min-h-svh items-center justify-center bg-background p-0 text-foreground sm:p-6",
        className,
      )}
    >
      <CashierSurface className="h-svh rounded-none ring-0 sm:h-[780px] sm:max-h-[calc(100svh-48px)] sm:rounded-sheet dark:sm:ring-1 dark:sm:ring-hairline">
        {children}
      </CashierSurface>
    </div>
  )
}

export function IconButton({
  label,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-transparent text-foreground/80 transition-[background-color,border-color,color,transform] duration-150 before:absolute before:-inset-1 before:content-[''] hover:border-hairline-strong hover:bg-foreground/[0.04] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-40 [&_svg]:stroke-[1.65]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function CashierHeader({
  title,
  subtitle,
  onBack,
  onClose,
  leading,
  trailing,
  seamless = false,
  className,
}: {
  title: string
  subtitle?: ReactNode
  onBack?: () => void
  onClose?: () => void
  leading?: ReactNode
  trailing?: ReactNode
  /** Hides the bottom divider and backdrop fill while at rest over the Home Hub glow. */
  seamless?: boolean
  className?: string
}) {
  // Keep Close pinned on the trailing side across every screen so it never
  // jumps left/right between hub, pushed forms, and settled status views.
  const closeOnRight = Boolean(onClose)
  const showLeft = Boolean(onBack || leading)
  return (
    <header
      className={cn(
        "relative z-10 flex h-14 shrink-0 items-center justify-between border-b px-4 transition-[background-color,border-color,box-shadow] duration-150",
        seamless
          ? "border-transparent bg-transparent"
          : "border-hairline bg-background/85 backdrop-blur-xl",
        className,
      )}
    >
      {showLeft ? (
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          {onBack ? (
            <IconButton label="Go back" onClick={onBack}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </IconButton>
          ) : null}
          {leading}
          {!closeOnRight && onClose ? (
            <IconButton label="Close" onClick={onClose}>
              <X className="size-[15px]" aria-hidden="true" />
            </IconButton>
          ) : null}
        </div>
      ) : (
        <span className="size-9 shrink-0" aria-hidden="true" />
      )}
      <div className="pointer-events-none absolute left-1/2 top-1/2 flex max-w-[calc(100%-6.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
        <h1 className="type-headline max-w-full truncate">
          {title}
        </h1>
        {subtitle ? (
          <div className="pointer-events-auto mt-0.5 max-w-full truncate text-[12px] leading-4 tabular-nums text-muted-foreground">
            {subtitle}
          </div>
        ) : null}
      </div>
      {(trailing || closeOnRight) && (
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          {trailing}
          {closeOnRight && onClose ? (
            <IconButton label="Close" onClick={onClose}>
              <X className="size-[15px]" aria-hidden="true" />
            </IconButton>
          ) : null}
        </div>
      )}
    </header>
  )
}

export function CashierSheet({
  open,
  title,
  onClose,
  children,
  footer,
  className,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  className?: string
}) {
  const surfaceEl = useContext(CashierSurfaceContext)
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = dialogRef.current
    const getFocusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ) ?? [],
      )

    getFocusable()[0]?.focus()

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      onCloseRef.current()
    }

    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("keydown", handleEscape)
      previous?.focus()
    }
  }, [open])

  if (!open) return null

  const getFocusable = () =>
    Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ) ?? [],
    )

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return

    const focusable = getFocusable()
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const content = (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={trapFocus}
        className={cn(
          "relative z-10 max-h-[86%] overflow-y-auto rounded-t-sheet border-t border-hairline-strong bg-surface-1 px-5 pb-6 pt-5 shadow-[0_-24px_80px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom-6 duration-200 ease-out motion-reduce:animate-none",
          className,
        )}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="type-title">{title}</h2>
          <IconButton label={`Close ${title}`} onClick={onClose}>
            <X className="size-[15px]" aria-hidden="true" />
          </IconButton>
        </div>
        {children}
        {footer ? <div className="mt-5">{footer}</div> : null}
      </div>
    </div>
  )

  return surfaceEl ? createPortal(content, surfaceEl) : content
}

/* -------------------------------------------------------------------------- */
/* Actions                                                                    */
/* -------------------------------------------------------------------------- */

const actionButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-button,999px)] transition-[background-color,color,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--button-bg-primary)] font-semibold tracking-[-0.01em] text-[var(--button-text-primary)] shadow-[var(--button-shadow-primary,0_2px_8px_rgba(124,58,237,0.2))] hover:bg-[var(--button-bg-primary-hover)] active:bg-[var(--button-bg-primary-hover)] disabled:bg-surface-3 disabled:text-muted-foreground disabled:shadow-none disabled:opacity-100",
        secondary:
          "bg-[var(--button-bg-secondary)] font-medium tracking-[-0.01em] text-[var(--button-text-secondary)] ring-1 ring-hairline hover:bg-[var(--button-bg-secondary-hover)]",
        ghost: "bg-transparent font-medium tracking-[-0.01em] text-foreground hover:bg-surface-2",
        danger: "bg-danger-surface font-semibold tracking-[-0.01em] text-danger hover:bg-danger/20",
      },
      size: {
        lg: "h-[52px] px-6 text-[14.5px] leading-5",
        md: "h-12 px-5 text-[14.5px] leading-5",
        sm: "h-10 px-4 text-[13px] leading-4",
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "lg",
      fullWidth: true,
    },
  },
)

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof actionButtonVariants> & {
    loading?: boolean
    loadingLabel?: string
    leadingIcon?: ReactNode
  }

export function ActionButton({
  className,
  variant,
  size,
  fullWidth,
  loading = false,
  loadingLabel = "Processing…",
  leadingIcon,
  children,
  disabled,
  ...props
}: ActionButtonProps) {
  const resolvedSize = size ?? (variant === "secondary" ? "md" : "lg")
  return (
    <button
      type="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(actionButtonVariants({ variant, size: resolvedSize, fullWidth }), className)}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          {leadingIcon}
          {children}
        </>
      )}
    </button>
  )
}

/**
 * Standardized support trigger with consistent icon and hierarchy across all flows.
 * Defaults to `48px` (`size="md"`) for secondary, `52px` (`size="lg"`) for primary,
 * and `40px` (`size="sm"`) for ghost/compact utility contexts.
 */
export function SupportButton({
  label = "Contact support",
  variant = "secondary",
  size,
  className,
  ...props
}: Omit<ActionButtonProps, "children" | "leadingIcon"> & {
  label?: string
}) {
  const resolvedSize = size ?? (variant === "secondary" ? "md" : variant === "ghost" ? "sm" : "lg")
  return (
    <ActionButton
      variant={variant}
      size={resolvedSize}
      leadingIcon={<MessageCircleQuestionMark className={cn("shrink-0", resolvedSize === "sm" ? "size-3.5" : "size-4")} aria-hidden="true" />}
      className={className}
      {...props}
    >
      <span>{label}</span>
    </ActionButton>
  )
}

/**
 * Brand-compliant Apple Pay & Google Pay express checkout buttons.
 * Uses solid black in Light mode and solid white in Dark mode per Apple Pay HIG
 * and Google Pay brand guidelines, while matching the cashier's 52px pill shape.
 */
export function ExpressPayButton({
  provider,
  disabled,
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  provider: "applepay" | "googlepay"
}) {
  const isApple = provider === "applepay"
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={isApple ? "Pay with Apple Pay" : "Pay with Google Pay"}
      className={cn(
        "inline-flex h-[52px] w-full items-center justify-center gap-1.5 rounded-full px-5 font-medium transition-[background-color,color,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.985]",
        "bg-[#000000] text-[#FFFFFF] shadow-[var(--shadow-soft)] hover:bg-[#1A1A1A] active:bg-[#1A1A1A]",
        "dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#EAEAEA] dark:active:bg-[#EAEAEA]",
        "disabled:pointer-events-none disabled:bg-surface-3 disabled:text-muted-foreground disabled:shadow-none disabled:dark:bg-surface-3 disabled:dark:text-muted-foreground",
        className,
      )}
      {...props}
    >
      {isApple ? (
        <span className="inline-flex items-center gap-[5px] text-[17px] leading-none tracking-[-0.02em]">
          <span className="font-normal">Pay with</span>
          <span className="inline-flex items-center gap-[2px] font-semibold">
            <svg
              aria-hidden="true"
              viewBox="0 0 14 17"
              className="-mt-[2px] h-[16px] w-[13px] fill-current"
            >
              <path d="M11.67 9.02c-.02-1.88 1.54-2.79 1.61-2.83-.88-1.29-2.25-1.46-2.73-1.48-1.15-.12-2.27.69-2.86.69-.59 0-1.49-.67-2.46-.65-1.25.02-2.41.74-3.06 1.87-1.32 2.29-.34 5.66.93 7.51.63.91 1.37 1.92 2.34 1.88.94-.04 1.3-.6 2.44-.6 1.13 0 1.46.6 2.45.58 1.02-.02 1.66-.92 2.27-1.83.72-1.05 1.01-2.08 1.03-2.13-.02-.01-1.95-.75-1.96-3.01ZM9.8 3.47c.52-.63.87-1.5.77-2.38-.75.03-1.66.5-2.19 1.13-.47.55-.89 1.44-.78 2.29.84.07 1.69-.42 2.2-1.04Z" />
            </svg>
            <span>Pay</span>
          </span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-[6px] text-[16px] leading-none tracking-[-0.01em]">
          <span className="font-normal">Pay with</span>
          <span className="inline-flex items-center gap-[3px] font-semibold">
            <svg aria-hidden="true" viewBox="0 0 18 18" className="size-[17px]">
              <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
              <path fill="#FBBC05" d="M3.96 10.71A5.41 5.41 0 0 1 3.68 9c0-.59.1-1.17.28-1.71V4.96H.96a9 9 0 0 0 0 8.08l3-2.33Z" />
              <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z" />
            </svg>
            <span>Pay</span>
          </span>
        </span>
      )}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Amount entry and money anatomy                                             */
/* -------------------------------------------------------------------------- */

/**
 * Splits a formatted money string into sign, currency prefix, whole digits,
 * fractional digits, and trailing currency code so every money surface shares
 * one disciplined hierarchy (whole > decimal > code) and uses a true minus `−`.
 */
function parseMoneyParts(raw: string) {
  const trimmed = raw.trim()
  const match = /^([+\-\u2212]?)([^\d+\-\u2212]*)([\d\s\u00a0\u202f]+(?:[.,]\d+)?)([^\d]*)$/.exec(trimmed)
  if (!match) return null

  const [, rawSign = "", rawPrefix = "", numeric = "", rawSuffix = ""] = match
  const sign = rawSign === "-" ? "\u2212" : rawSign
  const prefix = rawPrefix.trim()
  const suffix = rawSuffix.trim()

  // Split integer vs decimal at the final `,` or `.` when 1–2 fractional digits follow
  const decMatch = /^([\d\s\u00a0\u202f]+)([.,]\d{1,4})$/.exec(numeric.trim())
  const whole = decMatch ? decMatch[1] : numeric.trim()
  const fraction = decMatch ? decMatch[2] : ""

  return { sign, prefix, whole, fraction, suffix }
}

export function MoneyText({
  value,
  size = "card",
  muted = false,
  inheritColor = false,
  quietDecimals,
  className,
}: {
  value: string
  size?: "xl" | "hero" | "card" | "inline"
  muted?: boolean
  /** Keeps sign, whole, decimal, and suffix inheriting the parent color (e.g. green deposit / struck-through failed). */
  inheritColor?: boolean
  quietDecimals?: boolean
  className?: string
}) {
  const parts = parseMoneyParts(value)
  const softenDecimals = quietDecimals ?? (size === "xl" || size === "hero")

  const sizeClass =
    size === "xl"
      ? "type-money-xl"
      : size === "hero"
        ? "type-money-lg"
        : size === "card"
          ? "text-[15px] leading-5 tracking-[-0.015em] font-semibold tabular-nums"
          : "text-[14px] leading-5 tracking-[-0.01em] font-semibold tabular-nums"

  const toneClass = muted ? "text-text-tertiary" : inheritColor ? "" : "text-foreground"

  if (!parts) {
    return <span className={cn(sizeClass, toneClass, className)}>{value}</span>
  }

  const decimalClass =
    muted
      ? ""
      : softenDecimals
        ? size === "hero"
          ? inheritColor
            ? "text-[24px] font-medium tracking-[-0.02em] opacity-65"
            : "text-[24px] font-medium tracking-[-0.02em] text-text-tertiary"
          : inheritColor
            ? "text-[0.72em] font-medium opacity-65"
            : "text-[0.72em] font-medium text-text-tertiary"
        : ""

  const currencyScale =
    size === "xl"
      ? "text-[0.52em] tracking-[-0.01em]"
      : size === "hero"
        ? "text-[24px] tracking-[-0.02em]"
        : size === "card"
          ? "text-[0.84em] tracking-[0.01em]"
          : "text-[0.88em] tracking-[0.01em]"

  const currencyTone = muted
    ? "text-text-tertiary"
    : inheritColor
      ? "opacity-70"
      : size === "hero" || size === "xl"
        ? "text-text-tertiary"
        : "text-muted-foreground"

  return (
    <span className={cn("inline-flex items-baseline whitespace-nowrap", sizeClass, toneClass, className)}>
      {parts.sign ? <span className="mr-[0.04em]">{parts.sign}</span> : null}
      {parts.prefix ? (
        <span className={cn("mr-[0.08em] font-medium", currencyScale, currencyTone)}>
          {parts.prefix}
        </span>
      ) : null}
      <span>{parts.whole}</span>
      {parts.fraction ? <span className={decimalClass}>{parts.fraction}</span> : null}
      {parts.suffix ? (
        <span className={cn(size === "hero" ? "ml-[0.18em]" : "ml-[0.2em]", "font-medium", currencyScale, currencyTone)}>
          {parts.suffix}
        </span>
      ) : null}
    </span>
  )
}

export function AmountDisplay({
  value,
  muted = false,
  label = "Amount",
  input,
  subline,
  className,
}: {
  value: string
  muted?: boolean
  label?: string
  input?: ReactNode
  /** Glanceable secondary line under the amount, e.g. the fee-inclusive total. */
  subline?: ReactNode
  className?: string
}) {
  // Interactive displays (with an input overlay) get a padded, large-radius
  // container so the keyboard-focus ring clears the display glyphs instead
  // of cutting through them. Read-only receipt displays stay unpadded.
  return (
    <div
      className={cn(
        "relative min-w-0",
        input &&
          "rounded-control px-4 py-3 ring-1 ring-hairline focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-4 focus-within:ring-offset-background",
        className,
      )}
    >
      <p aria-live="polite" aria-atomic="true">
        <MoneyText value={value} size="xl" muted={muted} />
      </p>
      {subline ? (
        <p className="type-caption mt-1.5 text-muted-foreground">{subline}</p>
      ) : null}
      <span className="sr-only">{label}</span>
      {input}
    </div>
  )
}

export function AmountKeypad({
  onDigit,
  onDecimal,
  onBackspace,
  disabled = false,
  /** Label for the decimal key; matches the locale's decimal separator. */
  decimalLabel = ".",
  className,
}: {
  onDigit: (digit: string) => void
  onDecimal: () => void
  onBackspace: () => void
  disabled?: boolean
  decimalLabel?: string
  className?: string
}) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "backspace"] as const

  return (
    <div role="group" aria-label="Amount keypad" className={cn("grid grid-cols-3 gap-1", className)}>
      {keys.map((key) =>
        key === "backspace" ? (
          <button
            key={key}
            type="button"
            aria-label="Delete last digit"
            disabled={disabled}
            onClick={onBackspace}
            className="flex h-14 items-center justify-center rounded-control text-foreground transition-colors hover:bg-surface-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-2 disabled:pointer-events-none disabled:opacity-40"
          >
            <Delete className="size-6" aria-hidden="true" />
          </button>
        ) : (
          <button
            key={key}
            type="button"
            aria-label={key === "." ? "Decimal separator" : key}
            disabled={disabled}
            onClick={() => (key === "." ? onDecimal() : onDigit(key))}
            className="flex h-14 items-center justify-center rounded-control text-[24px] font-[var(--weight-medium)] tabular-nums text-foreground transition-colors hover:bg-surface-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-2 disabled:pointer-events-none disabled:opacity-40"
          >
            {key === "." ? decimalLabel : key}
          </button>
        ),
      )}
    </div>
  )
}

export function CurrencyAmountField({
  id,
  label,
  value,
  currency,
  locale = "pl-PL",
  error = false,
  describedBy,
  onChange,
}: {
  id: string
  label: string
  value: string
  currency: string
  locale?: string
  error?: boolean
  describedBy?: string
  onChange: (value: string) => void
}) {
  return (
    <div className="relative">
      <FloatingInput
        id={id}
        label={label}
        inputMode="decimal"
        autoComplete="off"
        error={error}
        aria-invalid={error}
        aria-describedby={describedBy}
        value={value}
        onChange={(event) =>
          onChange(normalizeAmountInput(event.target.value, locale, currencyExponent(currency)))
        }
        inputClassName="h-[60px] pr-16 pt-5 text-[22px] font-[var(--weight-semibold)] leading-7 tracking-[-0.02em] tabular-nums"
      />
      <span
        className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[13px] font-[var(--weight-medium)] tracking-[0.04em] text-muted-foreground"
        aria-hidden="true"
      >
        {currency}
      </span>
    </div>
  )
}

export function QuickAmounts({
  amounts,
  format = (value) => formatNumber(value, "pl-PL"),
  value,
  onSelect,
  surface = "default",
  className,
}: {
  amounts: number[]
  format?: (value: number) => string
  value?: number | null
  onSelect: (value: number) => void
  surface?: "default" | "card"
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label="Quick amounts"
      className={cn("grid min-w-0 gap-2", className)}
      style={{ gridTemplateColumns: `repeat(${Math.max(1, amounts.length)}, minmax(0, 1fr))` }}
    >
      {amounts.map((amount) => (
        <button
          key={amount}
          type="button"
          aria-pressed={value === amount}
          onClick={() => onSelect(amount)}
          className={cn(
            "h-11 min-w-0 flex-1 truncate rounded-[var(--radius-button,999px)] px-3 text-[14px] leading-5 tabular-nums transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
            value === amount
              ? "border border-primary bg-accent-soft font-[var(--weight-semibold)] text-primary"
              : surface === "card"
                ? "border border-[#E2E5EC] bg-white font-[var(--weight-medium)] text-foreground hover:border-[#D4D8E2] hover:bg-surface-2 dark:border-hairline-strong dark:bg-surface-1 dark:text-foreground dark:hover:bg-surface-3"
                : "border border-[#E2E5EC] bg-white font-[var(--weight-medium)] text-foreground hover:bg-surface-2 dark:border-hairline dark:bg-surface-2 dark:text-foreground dark:hover:bg-surface-3",
          )}
        >
          {format(amount)}
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Choice and methods                                                         */
/* -------------------------------------------------------------------------- */

export function OptionCard({
  icon,
  title,
  description,
  onClick,
  layout = "row",
  className,
}: {
  icon: ReactNode
  title: string
  description: string
  onClick?: () => void
  layout?: "row" | "stacked"
  className?: string
}) {
  if (layout === "stacked") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "group flex w-full flex-col items-start gap-5 rounded-card bg-surface-2 p-5 text-left ring-1 ring-hairline transition-[background-color,transform] duration-150 hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.995]",
          className,
        )}
      >
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-surface-3 ring-1 ring-hairline">
          {icon}
        </span>
        <span className="min-w-0">
          <span className="type-headline block">{title}</span>
          <span className="type-subhead mt-1 block text-muted-foreground">
            {description}
          </span>
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-4 rounded-card bg-surface-2 p-4 text-left ring-1 ring-hairline transition-[background-color,transform] duration-150 hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.995]",
        className,
      )}
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface-3 ring-1 ring-hairline">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="type-body-medium block">{title}</span>
        <span className="type-subhead mt-0.5 block text-muted-foreground">{description}</span>
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-text-tertiary transition-transform duration-150 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  )
}

export function BalanceCard({
  label,
  value,
  icon,
  action,
  onAction,
  className,
}: {
  label: string
  value: string
  icon: ReactNode
  action?: string
  onAction?: () => void
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-card bg-surface-2 p-4 ring-1 ring-hairline", className)}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3 ring-1 ring-hairline">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] leading-4 text-muted-foreground">{label}</p>
        <p className="mt-1">
          <MoneyText value={value} size="hero" className="text-[24px] leading-7" />
        </p>
      </div>
      {action && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="h-9 shrink-0 rounded-full bg-[var(--button-bg-primary)] px-4 text-[14px] font-[var(--weight-semibold)] tracking-[-0.01em] text-[var(--button-text-primary)] transition-colors hover:bg-[var(--button-bg-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2"
        >
          {action}
        </button>
      ) : null}
    </div>
  )
}

export function MethodTrigger({
  name,
  onClick,
  className,
}: {
  name: string
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-14 w-full items-center justify-between gap-3 rounded-control px-3 text-left transition-colors hover:bg-surface-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="type-body-medium">{name}</span>
      <ChevronDown className="size-5 text-text-tertiary" aria-hidden="true" />
    </button>
  )
}

export function MethodGroup({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  const moveSelection = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"]
    if (!keys.includes(event.key)) return

    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="radio"]:not([disabled])',
      ),
    )
    if (items.length === 0) return

    const currentIndex = items.findIndex((item) => item === document.activeElement)
    const lastIndex = items.length - 1
    let nextIndex: number

    if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = lastIndex
    } else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = currentIndex < lastIndex ? currentIndex + 1 : 0
    } else {
      nextIndex = currentIndex > 0 ? currentIndex - 1 : lastIndex
    }

    event.preventDefault()
    items[nextIndex].focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={moveSelection}
      className={cn(
        "method-inset-group overflow-hidden rounded-card border border-[#ECEEF2] bg-white shadow-none dark:border-hairline dark:bg-surface-2",
        className,
      )}
    >
      {children}
    </div>
  )
}

export function SelectionIndicator({
  selected = false,
  shape = "circle",
  className,
}: {
  selected?: boolean
  shape?: "circle" | "square"
  className?: string
}) {
  const radius = shape === "circle" ? "rounded-full" : "rounded-chip"
  return selected ? (
    <span
      className={cn(
        "flex size-[26px] shrink-0 items-center justify-center bg-primary text-primary-foreground transition-colors",
        radius,
        className,
      )}
      aria-hidden="true"
    >
      <Check className="size-4" strokeWidth={2.5} />
    </span>
  ) : (
    <span
      className={cn(
        "size-[26px] shrink-0 border-[1.3px] border-hairline bg-surface-3 transition-colors",
        radius,
        className,
      )}
      aria-hidden="true"
    />
  )
}

export function Checkbox({
  checked = false,
  onCheckedChange,
  onChange,
  disabled,
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  onCheckedChange?: (checked: boolean) => void
}) {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", className)}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          onCheckedChange?.(event.target.checked)
          onChange?.(event)
        }}
        className="peer sr-only"
        {...props}
      />
      <SelectionIndicator
        shape="square"
        selected={checked}
        className="peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:cursor-not-allowed peer-disabled:opacity-45"
      />
    </span>
  )
}

export function Radio({
  checked = false,
  onCheckedChange,
  onChange,
  disabled,
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  onCheckedChange?: (checked: boolean) => void
}) {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", className)}>
      <input
        type="radio"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          onCheckedChange?.(event.target.checked)
          onChange?.(event)
        }}
        className="peer sr-only"
        {...props}
      />
      <SelectionIndicator
        shape="circle"
        selected={checked}
        className="peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:cursor-not-allowed peer-disabled:opacity-45"
      />
    </span>
  )
}

export function Switch({
  checked = false,
  onCheckedChange,
  disabled,
  onClick,
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(event) => {
        onCheckedChange?.(!checked)
        onClick?.(event)
      }}
      className={cn(
        "relative h-7 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2 disabled:pointer-events-none disabled:opacity-45",
        checked ? "bg-primary" : "bg-[#E4E4E7] dark:bg-surface-3 dark:ring-1 dark:ring-hairline-strong",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-all",
          checked ? "left-[19px]" : "left-[3px]",
        )}
      />
    </button>
  )
}

export function MethodRow({
  icon,
  title,
  description,
  selected = false,
  onClick,
  variant = "select",
  className,
}: {
  icon: ReactNode
  title: string
  description?: string
  selected?: boolean
  onClick?: () => void
  /** "select" shows radio indicators (destination pickers); "navigate" shows a chevron (method lists that push a detail screen). */
  variant?: "select" | "navigate"
  className?: string
}) {
  return (
    <button
      type="button"
      role={variant === "select" ? "radio" : undefined}
      aria-checked={variant === "select" ? selected : undefined}
      tabIndex={variant === "select" ? (selected ? 0 : -1) : undefined}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-card border border-[#ECEEF2] bg-white px-4 py-3 text-left [.method-inset-group>&]:rounded-none [.method-inset-group>&]:border-0 transition-[background-color,transform] duration-150 hover:bg-[#FAF8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [.method-inset-group>&]:focus-visible:ring-inset active:scale-[0.99] active:bg-[#F3F0FF] dark:border-hairline dark:bg-surface-2 dark:hover:bg-surface-3/60 dark:active:bg-surface-3",
        variant === "select" && selected && "bg-[#FAF8FF] dark:bg-surface-3/50",
        className,
      )}
    >
      <span className="flex h-9 w-[50px] shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="type-body-medium block text-foreground">{title}</span>
        {description ? (
          <span className="type-subtitle mt-0.5 block">{description}</span>
        ) : null}
      </span>
      {variant === "select" ? (
        <SelectionIndicator selected={selected} />
      ) : (
        <ChevronRight
          className="size-4 shrink-0 text-text-tertiary transition-colors group-hover:text-primary"
          aria-hidden="true"
        />
      )}
    </button>
  )
}

export type SheetPickerOption = {
  value: string
  label: string
  subtitle?: string
  icon?: ReactNode
  iconSrc?: string
  badgeText?: string
  badgeColor?: string
}

/**
 * Shared 50×32 white brand chip with crisp 10px corners so payment and bank
 * marks never shrink inside flex rows or get pinched at the edges.
 */
export function PaymentChip({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "flex h-8 w-[50px] shrink-0 items-center justify-center overflow-hidden rounded-chip border border-[#ECEEF2] bg-white px-1.5",
        className,
      )}
      aria-hidden="true"
    >
      {children}
    </span>
  )
}

function SheetOptionVisual({ option }: { option: SheetPickerOption }) {
  if (option.icon) {
    return (
      <span
        className="flex h-9 w-[53px] shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        {option.icon}
      </span>
    )
  }
  if (option.iconSrc) {
    return (
      <PaymentChip className="px-1.5 py-1">
        <img src={option.iconSrc} alt="" className="max-h-full max-w-full object-contain" />
      </PaymentChip>
    )
  }
  if (option.badgeText) {
    return (
      <span
        className="type-micro flex size-8 shrink-0 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: option.badgeColor ?? "var(--primary)" }}
        aria-hidden="true"
      >
        {option.badgeText}
      </span>
    )
  }
  return (
    <PaymentChip>
      <Landmark className="size-4 text-[#111111]" />
    </PaymentChip>
  )
}

/**
 * iOS-native bottom-sheet selector replacing browser <select> menus inside
 * payment forms and payout destination pickers.
 */
export function SheetPickerField({
  id,
  label,
  sheetTitle,
  placeholder = "Choose an option",
  value,
  options,
  onChange,
  error = false,
  describedBy,
  className,
}: {
  id: string
  label: string
  sheetTitle?: string
  placeholder?: string
  value: string
  options: SheetPickerOption[]
  onChange: (value: string) => void
  error?: boolean
  describedBy?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  const iconOptions = options.filter((option) => option.iconSrc)
  const previewOptions = selected ? [] : iconOptions.slice(0, 3)
  const remainingCount = selected ? 0 : Math.max(0, options.length - previewOptions.length)

  return (
    <>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={error || undefined}
        aria-describedby={describedBy}
        onClick={() => setOpen(true)}
        className={cn(
          "flex min-h-14 w-full items-center justify-between gap-3 rounded-control border border-[#E2E5EC] bg-white px-4 py-3 text-left transition-[border-color,background-color,box-shadow,transform] duration-150 hover:border-[#D4D8E2] hover:bg-surface-2/60 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/20 active:scale-[0.99] dark:border-hairline-strong dark:bg-surface-1 dark:hover:bg-surface-3/60 dark:focus-visible:border-primary dark:focus-visible:ring-ring/25",
          error && "border-danger/70 focus-visible:border-danger focus-visible:ring-danger/15",
          className,
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          {selected ? <SheetOptionVisual option={selected} /> : null}
          <span className="grid min-w-0">
            {selected ? (
              <>
                <span className="type-micro text-muted-foreground">{label}</span>
                <span className="type-body-medium mt-0.5 truncate text-foreground">{selected.label}</span>
              </>
            ) : (
              <span className="type-body truncate text-muted-foreground">{placeholder}</span>
            )}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {previewOptions.length > 0 ? (
            <span className="flex items-center -space-x-1.5" aria-hidden="true">
              {previewOptions.map((option) => (
                <span
                  key={option.value}
                  className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E5EC] bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-2 ring-white dark:border-white/15 dark:ring-surface-1"
                >
                  <img src={option.iconSrc} alt="" className="max-h-full max-w-full object-contain" />
                </span>
              ))}
              {remainingCount > 0 ? (
                <span className="type-micro inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-[#E2E5EC] bg-[#F5F6FA] text-[10.5px] font-semibold text-[#5A6072] ring-2 ring-white dark:border-white/15 dark:bg-surface-3 dark:text-muted-foreground dark:ring-surface-1">
                  +{remainingCount}
                </span>
              ) : null}
            </span>
          ) : null}
          <ChevronRight className="size-4 text-text-tertiary" aria-hidden="true" />
        </span>
      </button>

      <CashierSheet open={open} title={sheetTitle ?? label} onClose={() => setOpen(false)}>
        <MethodGroup label={sheetTitle ?? label}>
          {options.map((option) => (
            <MethodRow
              key={option.value}
              icon={<SheetOptionVisual option={option} />}
              title={option.label}
              description={option.subtitle}
              variant="select"
              selected={option.value === value}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            />
          ))}
        </MethodGroup>
      </CashierSheet>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Review and feedback                                                        */
/* -------------------------------------------------------------------------- */

const SummaryVariantContext = createContext<"card" | "receipt">("card")

export function SummaryList({
  children,
  variant = "card",
  className,
}: {
  children: ReactNode
  variant?: "card" | "receipt"
  className?: string
}) {
  return (
    <SummaryVariantContext.Provider value={variant}>
      <dl
        className={cn(
          variant === "receipt"
            ? "grid rounded-[16px] border border-[#ECEEF2] bg-white px-4 py-[14px] shadow-none dark:border-hairline dark:bg-surface-2"
            : "rounded-card bg-surface-2 px-4 py-2 ring-1 ring-hairline",
          className,
        )}
      >
        {children}
      </dl>
    </SummaryVariantContext.Provider>
  )
}

export function SummaryRow({
  label,
  value,
  detail,
  emphasis = false,
  positive = false,
  valueClassName,
  className,
}: {
  label: string
  value: ReactNode
  detail?: string
  emphasis?: boolean
  positive?: boolean
  valueClassName?: string
  className?: string
}) {
  const variant = useContext(SummaryVariantContext)
  const isReceipt = variant === "receipt"

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        isReceipt
          ? emphasis
            ? "mt-[10px] border-t border-[#F1F3F5] pt-[10px] dark:border-hairline"
            : "mt-2 first:mt-0"
          : emphasis
            ? "mt-1 border-t border-hairline pb-2 pt-3"
            : "py-2",
        className,
      )}
    >
      <dt
        className={cn(
          "min-w-0",
          emphasis
            ? "type-body-medium text-foreground"
            : "type-subtitle",
        )}
      >
        {label}
        {detail ? <span className="type-caption mt-0.5 block">{detail}</span> : null}
      </dt>
      <dd
        className={cn(
          "shrink-0 text-right leading-5 tabular-nums",
          positive
            ? "font-semibold text-[var(--fee-free,var(--success))]"
            : "text-foreground",
          emphasis
            ? "text-[15px] font-semibold tracking-[-0.015em]"
            : cn("text-[14px]", !positive && "font-medium tracking-[-0.005em]"),
          valueClassName,
        )}
      >
        {value}
      </dd>
    </div>
  )
}

type StatusTone = "success" | "warning" | "error"

const statusTone: Record<StatusTone, { Icon: LucideIcon; badge: string }> = {
  success: { Icon: CircleCheck, badge: "bg-success text-background" },
  warning: { Icon: CircleAlert, badge: "bg-warning text-background" },
  error: { Icon: CircleX, badge: "bg-danger text-background" },
}

export function StatusToast({
  title,
  description,
  tone = "success",
  className,
  ...props
}: {
  title: string
  description?: string
  tone?: StatusTone
} & HTMLAttributes<HTMLDivElement>) {
  const { Icon, badge } = statusTone[tone]

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={cn(
        "flex items-center gap-3 rounded-card bg-surface-2 px-4 py-3 shadow-[0_16px_48px_rgba(0,0,0,0.55)] animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", badge)}>
        <Icon className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="type-body-medium text-foreground">{title}</p>
        {description ? (
          <p className="type-subtitle mt-0.5">{description}</p>
        ) : null}
      </div>
    </div>
  )
}

type StatusHeadingTone = StatusTone | "neutral"

const statusHeadingTone: Record<StatusHeadingTone, { Icon: LucideIcon; badge: string }> = {
  success: { Icon: CircleCheck, badge: "bg-success-surface text-success" },
  warning: { Icon: CircleAlert, badge: "bg-warning-surface text-warning" },
  error: { Icon: CircleX, badge: "bg-danger-surface text-danger" },
  neutral: { Icon: Clock, badge: "bg-surface-3 text-muted-foreground" },
}

export function StatusHeading({
  tone,
  title,
  emphasis,
  description,
  headingRef,
  className,
  icon,
}: {
  tone: StatusHeadingTone
  title: string
  emphasis?: string
  description?: string
  headingRef?: Ref<HTMLHeadingElement>
  className?: string
  /** Overrides the tone glyph (e.g. canceled vs expired share the neutral tone). */
  icon?: LucideIcon
}) {
  const { Icon: ToneIcon, badge } = statusHeadingTone[tone]
  const Icon = icon ?? ToneIcon
  const descriptionId = useId()
  const hasDescription = Boolean(emphasis || description)
  // Every tone opens the screen the same way: icon, title and
  // description are centered, matching the success layout.
  return (
    <div className={cn("flex flex-col items-center gap-3 text-center", className)}>
      <span
        className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", badge)}
        aria-hidden="true"
      >
        <Icon className="size-6" strokeWidth={2.5} />
      </span>
      <div className="min-w-0">
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={hasDescription ? descriptionId : undefined}
          className="type-title outline-none"
        >
          {title}
        </h2>
        {hasDescription ? (
          <div id={descriptionId} className="mx-auto mt-1.5 max-w-[30ch]">
            {emphasis ? (
              <p className="type-subhead-medium text-pretty text-foreground">{emphasis}</p>
            ) : null}
            {description ? (
              <p className="type-subhead text-pretty text-muted-foreground">{description}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function InlineNotice({
  title,
  children,
  icon,
  tone = "neutral",
  className,
}: {
  title: string
  children?: ReactNode
  icon?: ReactNode
  tone?: "neutral" | "warning" | "danger"
  className?: string
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "note"}
      className={cn(
        "flex gap-3 rounded-card border p-4",
        tone === "neutral" && "border-hairline bg-surface-1",
        tone === "warning" && "border-warning/20 bg-warning-surface",
        tone === "danger" && "border-danger/20 bg-danger-surface",
        className,
      )}
    >
      <span
        className={cn(
          "mt-1 shrink-0",
          tone === "warning" ? "text-warning" : tone === "danger" ? "text-danger" : "text-muted-foreground",
        )}
      >
        {icon ?? <Info className="size-5" aria-hidden="true" />}
      </span>
      <div className="min-w-0">
        <p className="type-body-medium text-foreground">{title}</p>
        {children ? <div className="type-subtitle mt-1">{children}</div> : null}
      </div>
    </div>
  )
}

/**
 * The one empty / error shell for the cashier. History empty, filtered empty,
 * history error and the withdrawal empty state all render through this so
 * they share container, icon, type scale and action weight.
 */
export function EmptyState({
  icon,
  bareIcon = false,
  title,
  description,
  detail,
  action,
  onAction,
  tone = "empty",
  actionVariant = "primary",
  className,
}: {
  icon: ReactNode
  bareIcon?: boolean
  title: string
  description: string
  /** Extra muted line under the description (e.g. min/max limits). */
  detail?: ReactNode
  action?: string
  onAction?: () => void
  tone?: "empty" | "pending" | "error"
  actionVariant?: "primary" | "secondary"
  className?: string
}) {
  const heroAmbientGlow =
    tone === "error"
      ? "radial-gradient(220px 140px at 50% 62px, rgba(255, 92, 119, 0.15) 0%, rgba(225, 45, 78, 0.07) 45%, transparent 100%)"
      : tone === "pending"
        ? "radial-gradient(220px 140px at 50% 62px, rgba(255, 170, 51, 0.16) 0%, rgba(204, 109, 0, 0.07) 45%, transparent 100%)"
        : "radial-gradient(220px 140px at 50% 62px, color-mix(in srgb, var(--primary) 16%, transparent) 0%, color-mix(in srgb, var(--primary) 6%, transparent) 48%, transparent 100%)"

  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-card bg-surface-2 px-6 py-8 text-center ring-1 ring-hairline",
        className,
      )}
    >
      {bareIcon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: heroAmbientGlow }}
        />
      ) : null}
      {bareIcon ? (
        <span className="relative z-[1] mb-3 flex items-center justify-center" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span
          className={cn(
            "mb-4 flex size-12 items-center justify-center rounded-full ring-1 [&_svg]:size-6",
            tone === "error"
              ? "bg-danger-surface text-danger ring-danger/20"
              : tone === "pending"
                ? "bg-warning-surface text-warning ring-warning/20"
                : "bg-accent-soft text-primary ring-primary/20",
          )}
        >
          {icon}
        </span>
      )}
      <p className="type-title relative z-[1]">{title}</p>
      <p className="type-subtitle relative z-[1] mt-1.5 max-w-[30ch] text-pretty">{description}</p>
      {detail ? <p className="type-caption relative z-[1] mt-1 text-text-tertiary">{detail}</p> : null}
      {action && onAction ? (
        <ActionButton
          variant={actionVariant}
          size="md"
          className="relative z-[1] mt-6"
          onClick={onAction}
        >
          {action}
        </ActionButton>
      ) : null}
    </div>
  )
}

/**
 * Compact security reassurance line placed directly below payment confirmation CTAs.
 */
export function SecureTransactionNote({
  methodName,
  className,
}: {
  methodName?: string
  className?: string
}) {
  const label = methodName
    ? `Encrypted & secure ${methodName} transaction`
    : "Encrypted & secure transaction"
  return (
    <p
      className={cn(
        "flex items-center justify-center gap-1.5 text-[12px] leading-4 text-muted-foreground",
        className,
      )}
    >
      <Lock className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

/**
 * Compact balance subtitle rendered inside `CashierHeader` on pushed sub-screens.
 */
export function HeaderBalanceSubtitle({
  label = "Balance",
  value,
  visible = true,
  onToggleVisible,
  className,
}: {
  label?: string
  value: string
  visible?: boolean
  onToggleVisible?: () => void
  className?: string
}) {
  const text = `${label}: ${visible ? value : "••••"}`
  if (!onToggleVisible) {
    return <span className={className}>{text}</span>
  }
  return (
    <button
      type="button"
      onClick={onToggleVisible}
      aria-label={visible ? "Hide balance" : "Show balance"}
      className={cn(
        "rounded px-1.5 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {text}
    </button>
  )
}

/**
 * Compact sticky compliance footer bar for cashier home screens.
 */
export function CashierComplianceFooter({
  plLicensed = true,
  onResponsiblePlay,
  className,
}: {
  plLicensed?: boolean
  onResponsiblePlay?: () => void
  className?: string
}) {
  void plLicensed
  return (
    <footer
      aria-label="Regulatory and responsible play information"
      className={cn(
        "type-caption relative flex shrink-0 items-center justify-between gap-3 bg-background px-5 py-3.5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-6 h-6 bg-gradient-to-t from-background via-background/75 to-transparent"
      />
      <span className="inline-flex items-center gap-2.5">
        <span className="inline-flex h-6 items-center justify-center rounded-badge border border-hairline bg-surface-1 px-1.5 text-[11px] font-semibold leading-none text-foreground dark:bg-surface-2">
          18+
        </span>
        {onResponsiblePlay ? (
          <button
            type="button"
            onClick={onResponsiblePlay}
            className="inline-flex items-center gap-0.5 rounded font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Play limits</span>
            <ChevronRight className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-0.5 font-medium text-muted-foreground">
            <span>Play limits</span>
            <ChevronRight className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
          </span>
        )}
      </span>
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Lock className="size-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
        <span>PCI-DSS Secured</span>
      </span>
    </footer>
  )
}
