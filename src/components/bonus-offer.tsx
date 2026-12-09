import { useState } from "react"
import { ChevronDown, Clock, Info } from "lucide-react"
import { Bonus3DMark, BonusGiftMark } from "@/components/cashier-ds/payment-icons"
import { Switch } from "@/components/cashier-ds/primitives"
import { formatCurrency } from "@/lib/currency"
import { cn } from "@/lib/utils"
import type { Currency } from "@/types"

export type BonusOffer = {
  id: string
  /** Optional custom card headline, e.g. "100% welcome bonus" or "Weekend reload". */
  title?: string
  /** Offer archetype controlling badge copy and Step 2 calculation. */
  kind?: "welcome" | "reload" | "freebet"
  matchPercent: number
  cap: number
  currency: Currency
  wageringMultiplier: number
  /** How the requirement is computed. Must be stated to the player. */
  wageringBasis: "bonus" | "bonus_plus_deposit"
  minDeposit: number
  maxBet: number
  maxCashout: number | null
  expiryDays: number
  /** Optional minimum odds requirement for sportsbook offers (e.g. "1.75+"). */
  minOdds?: string
  /** Qualifying bet / game contribution note. */
  gameWeightsNote?: string
  excludedGamesNote?: string
}

export type ActiveBonus = {
  offer: BonusOffer
  bonusAmount: number
  depositAmount: number
  contributed: number
  expiresAt: string
}

const welcomeOffer: BonusOffer = {
  id: "welcome-100",
  title: "100% welcome bonus",
  kind: "welcome",
  matchPercent: 100,
  cap: 500,
  currency: "PLN",
  wageringMultiplier: 3,
  wageringBasis: "bonus",
  minDeposit: 50,
  maxBet: 200,
  maxCashout: null,
  expiryDays: 14,
  minOdds: "1.75+",
  gameWeightsNote: "Applies to sports bets with min. odds 1.75.",
  excludedGamesNote: "Cashed-out and void bets do not count.",
}

function requirement(offer: BonusOffer, bonus: number, deposit: number) {
  return offer.wageringBasis === "bonus" ? bonus * offer.wageringMultiplier : (bonus + deposit) * offer.wageringMultiplier
}

function wholeCurrency(value: number, currency: Currency) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function calculateBonusReward(offer: BonusOffer, depositAmount: number) {
  if (!Number.isFinite(depositAmount) || depositAmount < offer.minDeposit) return 0
  if (offer.kind === "freebet") return offer.cap
  return Math.min(offer.cap, Math.floor((depositAmount * offer.matchPercent) / 100))
}

export function WelcomeBonusOffer({
  offer = welcomeOffer,
  optedIn: controlledOptedIn,
  initialOptedIn = false,
  active,
  depositAmount,
  onApplyAmount,
  icon = "present",
  variant = "default",
  onOptInChange,
  onTerms,
}: {
  offer?: BonusOffer
  /** Controlled opt-in state so Step 1 and Step 2 stay in sync. */
  optedIn?: boolean
  initialOptedIn?: boolean
  active?: ActiveBonus
  /** When provided (Step 2 amount screen), calculates the live bonus amount and below-minimum upsell. */
  depositAmount?: number
  /** Optional 1-tap callback to raise the amount to meet offer.minDeposit. */
  onApplyAmount?: (nextAmount: number) => void
  icon?: "plus" | "present"
  variant?: "default" | "compact"
  onOptInChange?: (optedIn: boolean) => void
  onTerms?: () => void
}) {
  const [uncontrolledOptedIn, setUncontrolledOptedIn] = useState(initialOptedIn)
  const [termsOpen, setTermsOpen] = useState(false)
  const optedIn = controlledOptedIn ?? uncontrolledOptedIn
  const toggle = (value: boolean) => {
    if (controlledOptedIn === undefined) setUncontrolledOptedIn(value)
    onOptInChange?.(value)
  }

  const isStep2 = depositAmount !== undefined && !active
  const earnedBonus = isStep2 ? calculateBonusReward(offer, depositAmount) : 0
  const shortfall = isStep2 && depositAmount < offer.minDeposit ? Math.ceil(offer.minDeposit - depositAmount) : 0
  const isFreebet = offer.kind === "freebet"
  const headline = offer.title ?? `${offer.matchPercent}% first deposit bonus`

  const req = active ? requirement(offer, active.bonusAmount, active.depositAmount) : 0
  const remaining = active ? Math.max(0, req - active.contributed) : 0
  const pct = active && req > 0 ? Math.min(100, (active.contributed / req) * 100) : 0

  const enabled = optedIn || Boolean(active)

  const rewardHighlight = (() => {
    if (active) return formatCurrency(active.bonusAmount, offer.currency)
    if (enabled && earnedBonus > 0) {
      return isFreebet
        ? `+${wholeCurrency(earnedBonus, offer.currency)} Freebet`
        : `+${wholeCurrency(earnedBonus, offer.currency)}`
    }
    if (isStep2 && enabled && shortfall > 0) return null
    return isFreebet
      ? `+${wholeCurrency(offer.cap, offer.currency)} Freebet`
      : `Up to ${wholeCurrency(offer.cap, offer.currency)}`
  })()

  const badgeClass = cn(
    "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold leading-4 tabular-nums transition-colors",
    enabled
      ? "bg-primary/14 text-primary-text"
      : "bg-surface-3 text-muted-foreground",
  )

  const descriptionNode = (() => {
    if (active) {
      return (
        <span className="inline-flex items-center gap-1.5">
          <span>Active</span>
          {rewardHighlight ? <span className={badgeClass}>{rewardHighlight}</span> : null}
        </span>
      )
    }
    if (enabled && earnedBonus > 0) {
      return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          {!isFreebet && (
            <span>Play with {wholeCurrency(depositAmount! + earnedBonus, offer.currency)}</span>
          )}
          {rewardHighlight ? <span className={badgeClass}>{rewardHighlight}</span> : null}
        </span>
      )
    }
    if (isStep2 && enabled && shortfall > 0) {
      return `Add ${wholeCurrency(shortfall, offer.currency)} more to unlock`
    }
    return rewardHighlight ? <span className={badgeClass}>{rewardHighlight}</span> : null
  })()

  return (
    <section aria-labelledby={`bonus-title-${offer.id}`} className="relative">
      <div
        className={cn(
          "overflow-hidden rounded-card transition-colors duration-150",
          enabled
            ? "bg-accent-soft/60 dark:bg-primary/14"
            : "bg-surface-2",
        )}
      >
        {/* Top section: icon + title/description + toggle */}
        <div className={cn("flex items-center justify-between gap-2.5 px-4", variant === "compact" ? "py-2" : "py-2.5")}>
          <div className="flex min-w-0 items-center gap-2.5">
            {icon === "present" ? (
              <BonusGiftMark active={enabled} className={variant === "compact" ? "size-9 shrink-0" : "size-11 shrink-0"} />
            ) : (
              <Bonus3DMark active={enabled} className={variant === "compact" ? "size-9 shrink-0" : "size-11 shrink-0"} />
            )}
            <div className="grid min-w-0 gap-1">
              <h2
                id={`bonus-title-${offer.id}`}
                className="type-body-medium truncate text-foreground"
              >
                {headline}
              </h2>
              <div className="text-[13px] leading-[18px] text-muted-foreground tabular-nums">
                {descriptionNode}
              </div>
            </div>
          </div>

          {active ? (
            <span className="inline-flex shrink-0 items-center rounded-md bg-success-surface px-2 py-0.5 text-[12px] font-semibold leading-4 text-success tabular-nums">
              {Math.round(pct)}%
            </span>
          ) : (
            <Switch
              checked={optedIn}
              onCheckedChange={toggle}
              aria-label={`Include ${headline}`}
              className="shrink-0"
            />
          )}
        </div>

        {/* Active bonus wagering progress */}
        {active && (
          <div className="grid gap-2 border-t border-hairline px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[12px] leading-4 text-muted-foreground">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                Ends {active.expiresAt}
              </p>
              <p className="text-[12px] leading-4 text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">{formatCurrency(remaining, offer.currency)}</span> left
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-white dark:bg-white/15"
            >
              <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-[12px] leading-4 text-muted-foreground tabular-nums">
              Total requirement: {formatCurrency(req, offer.currency)} ({offer.wageringBasis === "bonus" ? "bonus" : "bonus + deposit"} ×{" "}
              {offer.wageringMultiplier})
            </p>
          </div>
        )}

        {/* Bottom meta footer: full-width divider, min deposit left, Terms right */}
        <div
          className={cn(
            "flex items-center justify-between gap-3 border-t px-4 py-2 text-[12px] leading-4 tabular-nums transition-colors",
            enabled
              ? "border-primary/12 text-primary/80 dark:border-hairline dark:text-foreground/75"
              : "border-hairline text-muted-foreground",
          )}
        >
          <span className="truncate font-medium">
            {active
              ? `Wagering ${offer.wageringMultiplier}× ${offer.wageringBasis === "bonus" ? "bonus" : "bonus + deposit"}`
              : `Min ${wholeCurrency(offer.minDeposit, offer.currency)} · ${offer.wageringMultiplier}× · ${offer.expiryDays} days`}
          </span>
          <div className="flex shrink-0 items-center gap-3">
            {isStep2 && enabled && shortfall > 0 && onApplyAmount ? (
              <button
                type="button"
                onClick={() => onApplyAmount(offer.minDeposit)}
                className="font-semibold text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                +{wholeCurrency(shortfall, offer.currency)}
              </button>
            ) : null}
            <button
              type="button"
              aria-expanded={termsOpen}
              onClick={() => setTermsOpen((v) => !v)}
              className={cn(
                "inline-flex min-h-6 items-center gap-0.5 rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                enabled
                  ? "text-primary-text hover:text-primary dark:text-foreground/80 dark:hover:text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>Terms</span>
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-150", termsOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Expandable terms */}
        {termsOpen && (
          <div className="type-caption grid gap-2 border-t border-hairline bg-surface-2/50 px-4 py-3 text-muted-foreground">
            <p>
              {isFreebet
                ? `Applies to a qualifying deposit of ${formatCurrency(offer.minDeposit, offer.currency)} or more. Awards a ${formatCurrency(offer.cap, offer.currency)} Freebet.`
                : `Applies to your ${offer.kind === "reload" ? "qualifying" : "first"} deposit of ${formatCurrency(offer.minDeposit, offer.currency)} or more. Bonus is ${offer.matchPercent}% of the deposit, capped at ${formatCurrency(offer.cap, offer.currency)}.`}
            </p>
            <p>
              Wagering: {offer.wageringMultiplier}× the {offer.wageringBasis === "bonus" ? "bonus" : "bonus + deposit"}
              {offer.minOdds ? ` at min. odds ${offer.minOdds}` : ""}.{" "}
              {offer.gameWeightsNote} {offer.excludedGamesNote}
            </p>
            <p>
              Max stake while wagering {formatCurrency(offer.maxBet, offer.currency)}
              {offer.maxCashout !== null ? `, max cashout ${formatCurrency(offer.maxCashout, offer.currency)}` : ""}. Expires in{" "}
              {offer.expiryDays} days.
            </p>
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Bonus funds are not cash.{" "}
                <button type="button" onClick={onTerms} className="font-semibold text-primary underline underline-offset-2 hover:text-accent-hover">
                  Read the full bonus terms
                </button>
              </span>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
