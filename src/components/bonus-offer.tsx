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
  initialOptedIn = true,
  active,
  depositAmount,
  onApplyAmount,
  icon = "present",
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

  const pillContent = (() => {
    if (isStep2) {
      if (earnedBonus > 0) {
        return {
          showPlus: true,
          text: isFreebet
            ? `${wholeCurrency(earnedBonus, offer.currency)} Freebet`
            : wholeCurrency(earnedBonus, offer.currency),
        }
      }
      return {
        showPlus: false,
        text: `Min. ${wholeCurrency(offer.minDeposit, offer.currency)}`,
      }
    }
    if (isFreebet) {
      return {
        showPlus: true,
        text: `${wholeCurrency(offer.cap, offer.currency)} Freebet`,
      }
    }
    return {
      showPlus: false,
      text: `Up to ${wholeCurrency(offer.cap, offer.currency)}`,
    }
  })()

  const summaryMeta = (() => {
    if (isStep2 && enabled) {
      if (earnedBonus > 0) {
        return isFreebet
          ? `Includes ${wholeCurrency(earnedBonus, offer.currency)} Freebet`
          : `Play with ${wholeCurrency(depositAmount + earnedBonus, offer.currency)}`
      }
      return `Add ${wholeCurrency(shortfall, offer.currency)} to unlock`
    }
    if (isFreebet) {
      return `Deposit ${wholeCurrency(offer.minDeposit, offer.currency)}+`
    }
    return `Min. ${wholeCurrency(offer.minDeposit, offer.currency)} · ${offer.wageringMultiplier}×`
  })()

  return (
    <section aria-labelledby={`bonus-title-${offer.id}`} className="relative">
      <div
        className="relative rounded-card p-[1px] transition-[background] duration-200"
        style={{
          background: enabled
            ? "var(--brand-promo-border, linear-gradient(135deg, rgba(251, 91, 76, 0.52) 0%, rgba(236, 72, 153, 0.44) 48%, rgba(124, 58, 237, 0.56) 100%))"
            : "var(--hairline)",
        }}
      >
        {/* Floating reward pill: cap on Step 1, live earned reward on Step 2 */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-2.5 right-4 z-10 inline-flex items-center gap-1.5 rounded-full py-0.5 text-[12px] font-[var(--weight-semibold)] leading-5 tracking-[0.01em] text-[var(--brand-promo-text,#ffffff)] shadow-sm tabular-nums transition-opacity duration-200",
            pillContent.showPlus ? "pl-1.5 pr-2.5" : "px-2.5",
            (!enabled || (isStep2 && earnedBonus === 0)) && "opacity-55 grayscale-[45%]",
          )}
          style={{
            background: "var(--brand-promo-gradient, linear-gradient(90deg, #FB5B4C 0%, #EC4899 54%, #7C3AED 100%))",
          }}
        >
          {pillContent.showPlus ? (
            <span className="flex size-4 items-center justify-center rounded-full bg-white text-[var(--brand-promo-plus,#EC4899)]">
              <svg viewBox="0 0 12 12" className="size-3" fill="none">
                <rect x="5.1" y="2.2" width="1.8" height="7.6" rx="0.9" fill="currentColor" />
                <rect x="2.2" y="5.1" width="7.6" height="1.8" rx="0.9" fill="currentColor" />
              </svg>
            </span>
          ) : null}
          <span>{pillContent.text}</span>
        </span>

        <div
          className={cn(
            "relative overflow-hidden rounded-[calc(var(--brand-radius-card,16px)-1px)] transition-colors duration-200",
            enabled ? "bg-surface-1" : "bg-surface-2",
          )}
        >
          {enabled ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: "var(--surface-glow)",
              }}
            />
          ) : null}

          <div className="relative z-[1] grid gap-3 px-4 py-3">
            {/* Main row matching cashier card geometry */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {icon === "present" ? <BonusGiftMark active={enabled} /> : <Bonus3DMark active={enabled} />}

                <div className="min-w-0">
                  <h2
                    id={`bonus-title-${offer.id}`}
                    className="type-body-medium truncate text-foreground tabular-nums"
                  >
                    {headline}
                  </h2>

                  <div className="type-subtitle mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                    <span>{summaryMeta}</span>
                    {isStep2 && enabled && shortfall > 0 && onApplyAmount ? (
                      <button
                        type="button"
                        onClick={() => onApplyAmount(offer.minDeposit)}
                        className="inline-flex items-center rounded-full bg-primary/12 px-2 py-0.5 text-[11.5px] font-semibold leading-4 text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        +{wholeCurrency(shortfall, offer.currency)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-expanded={termsOpen}
                        onClick={() => setTermsOpen((v) => !v)}
                        className="inline-flex items-center gap-0.5 rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>Terms</span>
                        <ChevronDown
                          className={cn("size-3 transition-transform duration-150", termsOpen && "rotate-180")}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {!active && (
                <Switch
                  checked={optedIn}
                  onCheckedChange={toggle}
                  aria-label={`Include ${headline}`}
                  className="shrink-0"
                />
              )}
            </div>

            {/* Active bonus progress */}
            {active && (
              <div className="grid gap-2 rounded-control bg-surface-1 p-3 ring-1 ring-hairline">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="flex items-center gap-1.5 text-[12px] leading-4 text-muted-foreground">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                    Ends {active.expiresAt}
                  </p>
                  <p className="text-[12px] font-semibold leading-4 text-foreground tabular-nums">{Math.round(pct)}%</p>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={Math.round(pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 overflow-hidden rounded-full bg-surface-3"
                >
                  <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[12px] leading-4 text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">{formatCurrency(remaining, offer.currency)}</span> left of{" "}
                  {formatCurrency(req, offer.currency)} ({offer.wageringBasis === "bonus" ? "bonus" : "bonus + deposit"} ×{" "}
                  {offer.wageringMultiplier})
                </p>
              </div>
            )}

            {/* Expandable terms */}
            {termsOpen && (
              <div className="type-caption grid gap-2 border-t border-hairline pt-3 text-muted-foreground">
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
        </div>
      </div>
    </section>
  )
}
