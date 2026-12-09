import { useEffect, useMemo, useRef, useState } from "react"
import {
  PaymentApplepay,
  PaymentBlik,
  PaymentGooglePay,
  PaymentMastercard,
  PaymentPaysafecard,
  PaymentPrzelewy24,
  PaymentTrustly,
  PaymentVisa,
} from "@tabler/payments-react"
import {
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  History,
  Loader2,
  Lock,
  Sparkles,
  Wallet,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  ActionButton,
  CashierComplianceFooter,
  CashierHeader,
  CashierSheet,
  CashierSurface,
  CurrencyAmountField,
  ExpressPayButton,
  HeaderBalanceSubtitle,
  IconButton,
  MoneyText,
  QuickAmounts,
  SelectionIndicator,
  Switch,
} from "@/components/cashier-ds/primitives"
import { BonusGiftMark, CvcHintMark } from "@/components/cashier-ds/payment-icons"
import { FloatingInput } from "@/components/ui/floating-input"
import { formatReceipt, parseAmount } from "@/components/cashier-ds/money"

export type ExpressCopyStep = "hub" | "method-form" | "processing" | "success" | "declined"
export type ExpressVisitorType = "first-time" | "returning"

type MethodRail = "blik" | "wallet" | "card" | "p24" | "trustly" | "paysafecard"

interface GatewayMethod {
  id: string
  rail: MethodRail
  group: "popular" | "other"
  title: string
  subtitle: string
  badge: string
  min: number
  max: number
  logoId: string
  dualBank?: boolean
}

interface RecentDepositItem {
  id: string
  methodId: string
  rail: "blik" | "card" | "wallet"
  title: string
  subtitle: string
  amount: number
  logoId: string
  pillLabel: string
  cardSurfaceClass: string
  requiresCvv?: boolean
  requiresBlikCode?: boolean
}

const WELCOME_BONUS_MIN = 50
const WELCOME_BONUS_CAP = 500
const RELOAD_BONUS_MIN = 100
const RELOAD_BONUS_CAP = 50
const QUICK_AMOUNTS = [50, 100, 250, 500]

function onlyDigits(value: string) {
  return value.replace(/\D+/g, "")
}

function getGatewayMethods(platform: "ios" | "android"): GatewayMethod[] {
  const walletId = platform === "android" ? "googlepay" : "applepay"
  const walletTitle = platform === "android" ? "Google Pay" : "Apple Pay"

  return [
    {
      id: "blik",
      rail: "blik",
      group: "popular",
      title: "BLIK",
      subtitle: "6-digit code · Instant",
      badge: "Instant",
      min: 20,
      max: 10000,
      logoId: "blik",
    },
    {
      id: walletId,
      rail: "wallet",
      group: "popular",
      title: walletTitle,
      subtitle: "Express pay · No fee",
      badge: "0% fee",
      min: 20,
      max: 10000,
      logoId: walletId,
    },
    {
      id: "p24",
      rail: "p24",
      group: "popular",
      title: "Przelewy24",
      subtitle: "Pay by bank · Instant",
      badge: "Instant",
      min: 20,
      max: 50000,
      logoId: "p24",
      dualBank: true,
    },
    {
      id: "card",
      rail: "card",
      group: "popular",
      title: "Card",
      subtitle: "Visa or Mastercard",
      badge: "0% fee",
      min: 20,
      max: 20000,
      logoId: "visa",
    },
    {
      id: "trustly",
      rail: "trustly",
      group: "other",
      title: "Trustly",
      subtitle: "Instant bank transfer",
      badge: "Instant",
      min: 50,
      max: 25000,
      logoId: "trustly",
    },
    {
      id: "paysafecard",
      rail: "paysafecard",
      group: "other",
      title: "Paysafecard",
      subtitle: "16-digit prepaid PIN",
      badge: "Prepaid",
      min: 20,
      max: 4000,
      logoId: "paysafecard",
    },
  ]
}

function getRecentDeposits(platform: "ios" | "android"): RecentDepositItem[] {
  const walletId = platform === "android" ? "googlepay" : "applepay"
  const walletTitle = platform === "android" ? "Google Pay" : "Apple Pay"

  return [
    {
      id: "recent-blik",
      methodId: "blik",
      rail: "blik",
      title: "BLIK",
      subtitle: "250 PLN · Instant",
      amount: 250,
      logoId: "blik",
      pillLabel: "Code",
      requiresBlikCode: true,
      cardSurfaceClass:
        "bg-surface-2",
    },
    {
      id: "recent-visa",
      methodId: "card",
      rail: "card",
      title: "Visa •••• 4920",
      subtitle: "500 PLN · Saved card",
      amount: 500,
      logoId: "visa",
      pillLabel: "CVV",
      requiresCvv: true,
      cardSurfaceClass:
        "bg-surface-2",
    },
    {
      id: "recent-wallet",
      methodId: walletId,
      rail: "wallet",
      title: walletTitle,
      subtitle: "300 PLN · Express",
      amount: 300,
      logoId: walletId,
      pillLabel: "Express",
      cardSurfaceClass:
        "bg-surface-2",
    },
  ]
}

function BrandMark({ logoId, size }: { logoId?: string; size: number }) {
  switch (logoId) {
    case "blik":
      return <PaymentBlik size={size} />
    case "applepay":
      return <PaymentApplepay size={size} />
    case "googlepay":
      return <PaymentGooglePay size={size} />
    case "visa":
      return <PaymentVisa size={size} />
    case "mastercard":
      return <PaymentMastercard size={size} />
    case "p24":
      return <PaymentPrzelewy24 size={size} />
    case "trustly":
      return <PaymentTrustly size={size} />
    case "paysafecard":
      return <PaymentPaysafecard size={size} />
    default:
      return <Wallet className="size-4 text-foreground" />
  }
}

// Per-logo Tabler plate sizes (plate height; plates are size × 1.667 wide) tuned
// so every wordmark carries the same optical weight as the main widget's 46×28
// PaymentChip marks. Keep in sync with MethodMark in App.tsx and the size table
// in DESIGN-SYSTEM.md. Pill variants scale from this base by a factor.
const BASE_MARK_SIZE: Record<string, number> = {
  blik: 30,
  applepay: 27,
  googlepay: 25,
  visa: 28,
  mastercard: 23,
  p24: 25,
  trustly: 27,
  paysafecard: 26,
}

function markSizeFor(logoId: string | undefined, factor: number) {
  return Math.round((BASE_MARK_SIZE[logoId ?? ""] ?? 30) * factor)
}

function MethodLogoPill({
  logoId,
  dualBank = false,
  size = "sm",
}: {
  logoId?: string
  dualBank?: boolean
  size?: "sm" | "md" | "lg"
}) {
  // md matches the main widget's chip marks 1:1; sm/lg scale proportionally.
  // The pill boxes clip overflowing plates centred (overflow-hidden), and the
  // light plates are white, so larger plates blend into the white pill body.
  const factor = size === "lg" ? 1.17 : size === "md" ? 1 : 0.72
  const markSize = markSizeFor(logoId, dualBank ? factor * 0.72 : factor)
  const boxClass =
    size === "lg"
      ? "size-[72px] rounded-full p-2.5"
      : size === "md"
        ? "h-10 w-12 rounded-chip"
        : "h-7 min-w-10 rounded-chip"

  if (dualBank && size !== "lg") {
    return (
      <span className="inline-flex shrink-0 items-center -space-x-1.5" aria-hidden="true">
        <span
          className={cn(
            "inline-flex items-center justify-center overflow-hidden rounded-full bg-white border border-hairline dark:border-hairline",
            size === "md" ? "size-9 p-1" : "size-7 p-0.5",
          )}
        >
          <BrandMark logoId={logoId} size={markSize} />
        </span>
        <span
          className={cn(
            "inline-flex items-center justify-center overflow-hidden rounded-full bg-white border border-hairline dark:border-hairline",
            size === "md" ? "size-8 p-1" : "size-7 p-1",
          )}
        >
          <img src="/bank-logos/mbank.svg" alt="" className="max-h-full max-w-full object-contain" />
        </span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-white border border-hairline dark:border-hairline",
        boxClass,
      )}
      aria-hidden="true"
    >
      <BrandMark logoId={logoId} size={markSize} />
    </span>
  )
}

export interface ExpressCashierCopyProps {
  visitor?: ExpressVisitorType
  initialStep?: ExpressCopyStep
  initialExpandedRecentId?: string | null
  initialMethodId?: string
  initialAmount?: number
  initialBonusEnabled?: boolean
  platform?: "ios" | "android"
}

export function ExpressCashierCopy({
  visitor = "returning",
  initialStep = "hub",
  initialExpandedRecentId = null,
  initialMethodId = "blik",
  initialAmount = 200,
  initialBonusEnabled = true,
  platform = "ios",
}: ExpressCashierCopyProps) {
  const isFirstTime = visitor === "first-time"
  const methods = useMemo(() => getGatewayMethods(platform), [platform])
  const recentDeposits = useMemo(
    () => (isFirstTime ? [] : getRecentDeposits(platform)),
    [isFirstTime, platform],
  )

  const [step, setStep] = useState<ExpressCopyStep>(initialStep)
  const [mode, setMode] = useState<"deposit" | "withdraw">("deposit")
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [currentBalance, setCurrentBalance] = useState(isFirstTime ? 0 : 700)
  const [bonusEnabled, setBonusEnabled] = useState(initialBonusEnabled)

  // Expanded recent deposit repeat state (iGaming inline secret: CVV for Visa, 6-digit code for BLIK)
  const [expandedRecentId, setExpandedRecentId] = useState<string | null>(
    isFirstTime ? null : initialExpandedRecentId,
  )
  const initialRecent = recentDeposits.find((r) => r.id === initialExpandedRecentId)
  const [repeatAmount, setRepeatAmount] = useState<string>(
    String(initialRecent?.amount ?? 250),
  )
  const [repeatCvv, setRepeatCvv] = useState<string>("")
  const [repeatBlikCode, setRepeatBlikCode] = useState<string>("")
  const [repeatAttempted, setRepeatAttempted] = useState<boolean>(false)

  // Pushed method form state (when picking a rail from the method list)
  const [activeMethodId, setActiveMethodId] = useState<string>(initialMethodId)
  const [formAmount, setFormAmount] = useState<string>(String(initialAmount))
  const [formBlikCode, setFormBlikCode] = useState<string>("")
  const [formCardNumber, setFormCardNumber] = useState<string>("")
  const [formCardExpiry, setFormCardExpiry] = useState<string>("")
  const [formCardCvv, setFormCardCvv] = useState<string>("")
  const [formAttempted, setFormAttempted] = useState<boolean>(false)

  // Outcome & grouped picker sheet state
  const [sheetOpen, setSheetOpen] = useState(false)
  const [lastAmount, setLastAmount] = useState<number>(initialRecent?.amount ?? initialAmount)
  const [lastBonus, setLastBonus] = useState<number>(
    initialBonusEnabled ? (isFirstTime ? Math.min(initialAmount, WELCOME_BONUS_CAP) : RELOAD_BONUS_CAP) : 0,
  )
  const [lastMethodTitle, setLastMethodTitle] = useState<string>(
    initialRecent?.title ?? methods.find((m) => m.id === initialMethodId)?.title ?? "BLIK",
  )
  const [lastMethodLogo, setLastMethodLogo] = useState<string>(
    initialRecent?.logoId ?? methods.find((m) => m.id === initialMethodId)?.logoId ?? "blik",
  )
  const [showReceiptDetails, setShowReceiptDetails] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const formatPln = (value: number) => formatReceipt(value, "PLN", "pl-PL")

  const bonusMin = isFirstTime ? WELCOME_BONUS_MIN : RELOAD_BONUS_MIN
  const bonusCap = isFirstTime ? WELCOME_BONUS_CAP : RELOAD_BONUS_CAP
  const bonusPercent = isFirstTime ? 100 : 50

  const calcBonus = (amount: number) => {
    if (!bonusEnabled || amount < bonusMin) return 0
    return Math.min(Math.round((amount * bonusPercent) / 100), bonusCap)
  }

  const expandedRecent = recentDeposits.find((r) => r.id === expandedRecentId) ?? null
  const activeMethod = methods.find((m) => m.id === activeMethodId) ?? methods[0]

  const parsedRepeatAmount = parseAmount(repeatAmount, "pl-PL", 2)
  const repeatValidAmount =
    Number.isFinite(parsedRepeatAmount) && parsedRepeatAmount >= 20 && parsedRepeatAmount <= 10000
  const repeatBonus = calcBonus(repeatValidAmount ? parsedRepeatAmount : 0)

  const parsedFormAmount = parseAmount(formAmount, "pl-PL", 2)
  const formValidAmount =
    Number.isFinite(parsedFormAmount) &&
    parsedFormAmount >= activeMethod.min &&
    parsedFormAmount <= activeMethod.max
  const formBonus = calcBonus(formValidAmount ? parsedFormAmount : 0)

  const selectRecentTile = (item: RecentDepositItem) => {
    if (expandedRecentId === item.id) {
      setExpandedRecentId(null)
      return
    }
    setExpandedRecentId(item.id)
    setRepeatAmount(String(item.amount))
    setRepeatCvv("")
    setRepeatBlikCode("")
    setRepeatAttempted(false)
  }

  const openMethodForm = (method: GatewayMethod) => {
    setActiveMethodId(method.id)
    setFormAmount(String(Math.max(method.min, isFirstTime ? 100 : 200)))
    setFormBlikCode("")
    setFormCardNumber("")
    setFormCardExpiry("")
    setFormCardCvv("")
    setFormAttempted(false)
    setSheetOpen(false)
    setStep("method-form")
  }

  const runDeposit = ({
    amount,
    bonus,
    title,
    logoId,
    outcome = "success",
  }: {
    amount: number
    bonus: number
    title: string
    logoId: string
    outcome?: "success" | "declined"
  }) => {
    setLastAmount(amount)
    setLastBonus(bonus)
    setLastMethodTitle(title)
    setLastMethodLogo(logoId)
    setShowReceiptDetails(false)
    setStep("processing")
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      if (outcome === "success") {
        setCurrentBalance((prev) => prev + amount)
      }
      setStep(outcome)
    }, 1050)
  }

  const handleCommitRepeat = () => {
    if (!expandedRecent) return
    setRepeatAttempted(true)
    if (!repeatValidAmount) return
    if (expandedRecent.requiresCvv && repeatCvv.length !== 3) return
    if (expandedRecent.requiresBlikCode && repeatBlikCode.length !== 6) return

    runDeposit({
      amount: parsedRepeatAmount,
      bonus: repeatBonus,
      title: expandedRecent.title,
      logoId: expandedRecent.logoId,
      outcome: "success",
    })
  }

  const handleCommitMethodForm = () => {
    setFormAttempted(true)
    if (!formValidAmount) return
    if (activeMethod.rail === "blik" && formBlikCode.length !== 6) return
    if (
      activeMethod.rail === "card" &&
      (onlyDigits(formCardNumber).length < 16 || formCardExpiry.length < 4 || formCardCvv.length !== 3)
    ) {
      return
    }

    runDeposit({
      amount: parsedFormAmount,
      bonus: formBonus,
      title: activeMethod.title,
      logoId: activeMethod.logoId,
      outcome: "success",
    })
  }

  const popularMethods = methods.filter((m) => m.group === "popular")
  const otherMethods = methods.filter((m) => m.group === "other")

  const renderOutcomeView = () => {
    const isProcessing = step === "processing"
    const isSuccess = step === "success"
    const isDeclined = step === "declined"

    const topGlow = isSuccess
      ? "radial-gradient(85% 42% at 50% 0%, color-mix(in srgb, var(--success) 24%, transparent) 0%, transparent 100%)"
      : isDeclined
        ? "radial-gradient(85% 42% at 50% 0%, color-mix(in srgb, var(--danger) 24%, transparent) 0%, transparent 100%)"
        : "radial-gradient(85% 42% at 50% 0%, color-mix(in srgb, var(--primary) 24%, transparent) 0%, transparent 100%)"

    return (
      <div
        className="relative flex flex-1 flex-col overflow-hidden"
        style={{ backgroundImage: topGlow }}
      >
        <CashierHeader
          title="Deposit"
          seamless
          onBack={isDeclined ? () => setStep("hub") : undefined}
          onClose={() => setStep("hub")}
        />

        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="relative mb-5">
            <MethodLogoPill logoId={lastMethodLogo} size="lg" />
            <span
              className={cn(
                "absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-[2.5px] border-background shadow-sm",
                isSuccess && "bg-[var(--success-solid)] text-white",
                isDeclined && "bg-danger-solid text-white",
                isProcessing && "bg-surface-2 text-primary ring-1 ring-hairline",
              )}
              aria-hidden="true"
            >
              {isSuccess ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : isDeclined ? (
                <X className="size-3.5" strokeWidth={3} />
              ) : (
                <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
              )}
            </span>
          </div>

          {isProcessing ? (
            <>
              <p className="text-[34px] font-semibold leading-10 tracking-[-0.015em] tabular-nums text-foreground">
                {formatPln(lastAmount)}
              </p>
              <p className="type-subhead mt-2 text-muted-foreground">
                Confirming with {lastMethodTitle}…
              </p>
            </>
          ) : null}

          {isSuccess ? (
            <>
              <p className="text-[34px] font-semibold leading-10 tracking-[-0.015em] tabular-nums text-success">
                +{formatPln(lastAmount)}
              </p>
              <p className="type-subhead mt-2 text-muted-foreground">
                Added to balance via {lastMethodTitle}
                {lastBonus > 0 ? ` · +${formatPln(lastBonus)} bonus` : ""}
              </p>

              <button
                type="button"
                onClick={() => setShowReceiptDetails((v) => !v)}
                className="mt-3 inline-flex items-center gap-1 rounded-full bg-surface-2 px-3 py-1 text-[12px] font-medium text-muted-foreground ring-1 ring-hairline transition-colors hover:bg-surface-3 hover:text-foreground"
              >
                <span>{showReceiptDetails ? "Hide receipt" : "Receipt · TXN-84920"}</span>
                <ChevronRight
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    showReceiptDetails && "rotate-90",
                  )}
                />
              </button>

              {showReceiptDetails ? (
                <div className="mt-3 w-full max-w-[300px] space-y-1.5 rounded-card bg-surface-2/90 p-3 text-left text-[13px] ring-1 ring-hairline">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Method</span>
                    <span className="font-medium text-foreground">{lastMethodTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fee</span>
                    <span className="font-medium text-[var(--fee-free)]">No fee</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">New balance</span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatPln(currentBalance)}
                    </span>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {isDeclined ? (
            <>
              <h2 className="type-headline text-foreground">
                Deposit declined
              </h2>
              <p className="type-subhead mt-2 max-w-[280px] text-muted-foreground">
                {lastMethodTitle} couldn’t approve {formatPln(lastAmount)}. You weren’t charged — try again or use another method.
              </p>
            </>
          ) : null}
        </div>

        <div className="shrink-0 space-y-3 px-4 pb-5 pt-2">
          {isSuccess && lastBonus > 0 ? (
            <div className="flex items-center gap-3 rounded-card bg-surface-2 p-4 ring-1 ring-primary/15 dark:ring-primary/25">
              <BonusGiftMark active className="size-11" />
              <div className="min-w-0 flex-1">
                <p className="type-body-medium text-foreground">
                  {formatPln(lastBonus)} {isFirstTime ? "welcome bonus" : "reload bonus"} active
                </p>
                <p className="mt-1 text-[12px] leading-4 text-muted-foreground">
                  {isFirstTime ? "3× rollover · Odds 1.75+ · 14 days" : "1× rollover · Odds 1.75+ · 7 days"}
                </p>
              </div>
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                Active
              </span>
            </div>
          ) : null}

          {isSuccess ? (
            <ActionButton onClick={() => setStep("hub")}>Back to cashier</ActionButton>
          ) : null}

          {isDeclined ? (
            <div className="space-y-2">
              <ActionButton
                onClick={() =>
                  runDeposit({
                    amount: lastAmount,
                    bonus: lastBonus,
                    title: lastMethodTitle,
                    logoId: lastMethodLogo,
                    outcome: "success",
                  })
                }
              >
                Try again · {formatPln(lastAmount)}
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => setSheetOpen(true)}>
                Choose another method
              </ActionButton>
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  const renderMethodForm = () => {
    const bonusLocked = parsedFormAmount < bonusMin

    return (
      <>
        <CashierHeader
          title={activeMethod.title}
          titleVisual={activeMethod.logoId === "blik" ? <MethodLogoPill logoId="blik" size="md" /> : undefined}
          subtitle={<HeaderBalanceSubtitle value={formatPln(currentBalance)} label="Balance" />}
          onBack={() => setStep("hub")}
          onClose={() => setStep("hub")}
        />

        <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-4">
          <section className="space-y-2.5">
            <CurrencyAmountField
              id="express-form-amount"
              label="Amount"
              value={formAmount}
              currency="PLN"
              locale="pl-PL"
              error={formAmount.length > 0 && !formValidAmount}
              onChange={setFormAmount}
            />
            <QuickAmounts
              amounts={QUICK_AMOUNTS}
              value={parsedFormAmount}
              onSelect={(val) => setFormAmount(String(val))}
            />
            <p className="px-0.5 text-[12px] text-muted-foreground tabular-nums">
              Limit: {formatPln(activeMethod.min)}–{formatPln(activeMethod.max)} · 0% fee
            </p>
          </section>

          {/* Method-specific payment gateway fields */}
          {activeMethod.rail === "blik" ? (
            <section className="space-y-1.5">
              <FloatingInput
                id="express-form-blik"
                label="6-digit BLIK code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                error={formAttempted && formBlikCode.length !== 6}
                value={formBlikCode}
                onChange={(e) => setFormBlikCode(onlyDigits(e.target.value).slice(0, 6))}
                inputClassName="font-mono tracking-[0.22em]"
              />
              {formAttempted && formBlikCode.length !== 6 ? (
                <p className="text-[12px] text-danger" role="alert">
                  Enter the 6-digit code from your banking app.
                </p>
              ) : (
                <p className="text-[12px] text-muted-foreground">
                  Open your Polish banking app and copy the 6-digit BLIK code.
                </p>
              )}
            </section>
          ) : null}

          {activeMethod.rail === "card" ? (
            <section className="space-y-2.5">
              <FloatingInput
                id="express-form-card-number"
                label="Card number"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={19}
                error={formAttempted && onlyDigits(formCardNumber).length < 16}
                value={formCardNumber}
                onChange={(e) => {
                  const digits = onlyDigits(e.target.value).slice(0, 16)
                  setFormCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "))
                }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <FloatingInput
                  id="express-form-card-exp"
                  label="Expiry (MM/YY)"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  maxLength={5}
                  error={formAttempted && formCardExpiry.length < 4}
                  value={formCardExpiry}
                  onChange={(e) => {
                    const digits = onlyDigits(e.target.value).slice(0, 4)
                    setFormCardExpiry(
                      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits,
                    )
                  }}
                />
                <div className="relative">
                  <FloatingInput
                    id="express-form-card-cvv"
                    label="CVV / CVC"
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={3}
                    error={formAttempted && formCardCvv.length !== 3}
                    value={formCardCvv}
                    onChange={(e) => setFormCardCvv(onlyDigits(e.target.value).slice(0, 3))}
                    inputClassName="pr-12"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                    <CvcHintMark />
                  </span>
                </div>
              </div>
              {formAttempted &&
              (onlyDigits(formCardNumber).length < 16 ||
                formCardExpiry.length < 4 ||
                formCardCvv.length !== 3) ? (
                <p className="text-[12px] text-danger" role="alert">
                  Enter a valid card number, expiry date, and 3-digit CVV.
                </p>
              ) : null}
            </section>
          ) : null}

          {/* Single-row inline bonus toggle with auto-lock below minimum */}
          <section
            className={cn(
              "flex items-center gap-3 rounded-card border px-4 py-3 transition-colors",
              !bonusLocked && bonusEnabled
                ? "border-primary/25 bg-accent-soft/60 dark:border-primary/30 dark:bg-primary/12"
                : "border-hairline bg-surface-2/85",
              bonusLocked && "opacity-80",
            )}
          >
            <BonusGiftMark active={!bonusLocked && bonusEnabled} className="size-9" />
            <div className="min-w-0 flex-1">
              <p className="type-body-medium truncate text-foreground">
                {!bonusLocked
                  ? `${isFirstTime ? "Welcome 100%" : "Reload 50%"} (+${formatPln(calcBonus(parsedFormAmount))})`
                  : isFirstTime
                    ? "100% welcome bonus"
                    : "50% weekend reload"}
              </p>
              <p className="mt-0.5 truncate text-[12px] leading-4 text-muted-foreground">
                {bonusLocked
                  ? `Deposit at least ${bonusMin} PLN to unlock`
                  : isFirstTime
                    ? "3× rollover · Odds 1.75+ · Max 500 zł"
                    : "1× rollover · Odds 1.75+ · Max 50 zł"}
              </p>
            </div>
            {bonusLocked ? (
              <button
                type="button"
                onClick={() => setFormAmount(String(bonusMin))}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-3 px-2.5 py-1 text-[12px] font-medium text-muted-foreground hover:text-foreground"
              >
                <Lock className="size-3" aria-hidden="true" />
                <span>{bonusMin} PLN</span>
              </button>
            ) : (
              <Switch
                checked={bonusEnabled}
                onCheckedChange={setBonusEnabled}
                aria-label="Apply deposit bonus"
              />
            )}
          </section>
        </div>

        {/* Sticky 2-line Action-Value CTA */}
        <div className="shrink-0 border-t border-hairline bg-background/95 px-4 pb-3 pt-3 backdrop-blur-md">
          {activeMethod.rail === "wallet" ? (
            <ExpressPayButton
              provider={platform === "android" ? "googlepay" : "applepay"}
              disabled={!formValidAmount}
              onClick={handleCommitMethodForm}
            />
          ) : (
            <ActionButton
              disabled={!formValidAmount}
              onClick={handleCommitMethodForm}
              className="flex-col gap-0.5 py-2"
            >
              <span className="text-[15px] font-semibold leading-5 tabular-nums">
                Deposit {formatPln(formValidAmount ? parsedFormAmount : 0)}
              </span>
              <span className="text-[12px] font-normal leading-4 opacity-85">
                {formBonus > 0
                  ? `+${formatPln(formBonus)} bonus · Instant via ${activeMethod.title}`
                  : `No fee · Instant via ${activeMethod.title}`}
              </span>
            </ActionButton>
          )}
          <CashierComplianceFooter className="mt-2" />
        </div>
      </>
    )
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-0 text-foreground sm:p-6">
      <CashierSurface className="h-svh rounded-none ring-0 sm:h-[760px] sm:max-h-[calc(100svh-48px)] sm:rounded-sheet dark:sm:ring-1 dark:sm:ring-hairline">
        {step === "processing" || step === "success" || step === "declined" ? (
          renderOutcomeView()
        ) : step === "method-form" ? (
          renderMethodForm()
        ) : (
          <>
            <CashierHeader
              title="Cashier"
              seamless
              leading={
                <IconButton label="Transaction history" onClick={() => setStep("hub")}>
                  <History className="size-[17px]" aria-hidden="true" />
                </IconButton>
              }
              onClose={() => setStep("hub")}
            />

            <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4 pt-1">
              {/* Real iGaming Cashier Home Hub Hero: Balance + Deposit / Withdraw tabs */}
              <section className="flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() => setBalanceVisible((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>Balance</span>
                  {balanceVisible ? (
                    <Eye className="size-3.5 opacity-75" aria-hidden="true" />
                  ) : (
                    <EyeOff className="size-3.5 opacity-75" aria-hidden="true" />
                  )}
                </button>
                <div className="mt-1">
                  {balanceVisible ? (
                    <MoneyText value={formatPln(currentBalance)} size="hero" />
                  ) : (
                    <span className="type-money-lg tracking-[0.06em] text-money-secondary" aria-label="Balance hidden">
                      ••••
                    </span>
                  )}
                </div>

                {/* Deposit / Withdraw segmented pill */}
                <div
                  role="tablist"
                  aria-label="Cashier mode"
                  className="mt-4 inline-grid h-11 w-[240px] grid-cols-2 rounded-[var(--radius-button,999px)] bg-well p-1"
                >
                  {(["deposit", "withdraw"] as const).map((tab) => {
                    const active = mode === tab
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setMode(tab)}
                        className={cn(
                          "h-full min-w-0 truncate rounded-[calc(var(--radius-button,999px)-2px)] bg-transparent px-4 text-[13px] leading-5 capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-[var(--button-bg-primary)] font-semibold text-[var(--button-text-primary)]"
                            : "font-medium text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {tab}
                      </button>
                    )
                  })}
                </div>
              </section>

              {mode === "withdraw" ? (
                <section className="rounded-card border border-hairline bg-surface-2/80 p-5 text-center">
                  <p className="type-body-medium text-foreground">
                    {currentBalance > 0
                      ? `Available to withdraw: ${formatPln(currentBalance)}`
                      : "Nothing to withdraw yet"}
                  </p>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {currentBalance > 0
                      ? "Withdrawals settle to your verified Polish bank account."
                      : "Make your first deposit to unlock bank payouts."}
                  </p>
                  <div className="mt-4">
                    <ActionButton
                      size="sm"
                      fullWidth={false}
                      onClick={() => setMode("deposit")}
                    >
                      Go to Deposit
                    </ActionButton>
                  </div>
                </section>
              ) : (
                <>
                  {/* Compact 1-row Bonus Opt-In Switch (Yandex points toggle UI adapted to iGaming bonus) */}
                  <section
                    aria-label="Deposit bonus"
                    className={cn(
                      "flex items-center gap-3 rounded-card px-4 py-3 transition-colors",
                      bonusEnabled
                        ? "bg-accent-soft/60 dark:bg-primary/14"
                        : "bg-surface-2",
                    )}
                  >
                    <BonusGiftMark active={bonusEnabled} className="size-9" />
                    <div className="min-w-0 flex-1">
                      <p className="type-body-medium truncate text-foreground">
                        {isFirstTime
                          ? "100% welcome bonus · up to 500 zł"
                          : "Weekend reload · 50% up to 50 zł"}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] leading-4 text-muted-foreground">
                        {isFirstTime
                          ? "Min. 50 PLN · 3× rollover · Odds 1.75+"
                          : "Min. 100 PLN · 1× rollover · Odds 1.75+"}
                      </p>
                    </div>
                    <Switch
                      checked={bonusEnabled}
                      onCheckedChange={setBonusEnabled}
                      aria-label={isFirstTime ? "Apply welcome bonus" : "Apply weekend reload bonus"}
                    />
                  </section>

                  {/* RETURNING VISITOR ONLY: Recent Deposits horizontal tinted tile carousel + inline secret (CVV / BLIK code) */}
                  {recentDeposits.length > 0 ? (
                    <section aria-label="Recent deposits" className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h2 className="type-section-label">
                          Recent deposits
                        </h2>
                        <span className="text-[12px] text-muted-foreground">
                          Tap to repeat
                        </span>
                      </div>

                      <div className="relative -mx-4">
                        <div className="flex gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {recentDeposits.map((item) => {
                            const selected = expandedRecentId === item.id
                            return (
                              <button
                                key={item.id}
                                type="button"
                                aria-expanded={selected}
                                onClick={() => selectRecentTile(item)}
                                className={cn(
                                  "flex h-[96px] w-[144px] shrink-0 flex-col justify-between rounded-card p-3 text-left transition-[transform,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99]",
                                  item.cardSurfaceClass,
                                  selected &&
                                    "ring-2 ring-foreground/85 ring-offset-2 ring-offset-background dark:ring-primary",
                                )}
                              >
                                <div className="flex items-start justify-between gap-1.5">
                                  <MethodLogoPill logoId={item.logoId} size="sm" />
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-black/[0.06] px-1.5 py-0.5 text-[11px] font-semibold leading-3.5 text-foreground/80 dark:bg-white/[0.12] dark:text-foreground/85">
                                    {item.pillLabel}
                                  </span>
                                </div>

                                <div className="min-w-0">
                                  <p className="type-body-medium truncate text-foreground">
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 truncate text-[12px] leading-4 tabular-nums text-muted-foreground">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-background to-transparent"
                          aria-hidden="true"
                        />
                      </div>

                      {/* Inline repeat confirmation panel with real gateway security input (CVV / BLIK code) */}
                      {expandedRecent ? (
                        <div className="space-y-3 rounded-card bg-surface-2 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <MethodLogoPill logoId={expandedRecent.logoId} size="sm" />
                              <div className="min-w-0">
                                <p className="type-body-medium truncate text-foreground">
                                  Repeat via {expandedRecent.title}
                                </p>
                                <p className="text-[12px] text-muted-foreground">
                                  {expandedRecent.requiresCvv
                                    ? "Enter 3-digit CVV to confirm saved card"
                                    : expandedRecent.requiresBlikCode
                                      ? "Enter fresh 6-digit BLIK code"
                                      : "Confirm with Express Pay"}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setExpandedRecentId(null)}
                              aria-label="Close quick repeat"
                              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-3 hover:text-foreground"
                            >
                              <X className="size-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <CurrencyAmountField
                              id="repeat-copy-amount"
                              label="Amount"
                              value={repeatAmount}
                              currency="PLN"
                              locale="pl-PL"
                              error={repeatAmount.length > 0 && !repeatValidAmount}
                              onChange={setRepeatAmount}
                            />

                            {expandedRecent.requiresCvv ? (
                              <div className="relative">
                                <FloatingInput
                                  id="repeat-copy-cvv"
                                  label="CVV / CVC"
                                  type="password"
                                  inputMode="numeric"
                                  autoComplete="cc-csc"
                                  maxLength={3}
                                  error={repeatAttempted && repeatCvv.length !== 3}
                                  value={repeatCvv}
                                  onChange={(e) =>
                                    setRepeatCvv(onlyDigits(e.target.value).slice(0, 3))
                                  }
                                  inputClassName="h-14 pr-12 pt-5 text-[20px] font-semibold tracking-[0.18em]"
                                />
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                                  <CvcHintMark />
                                </span>
                              </div>
                            ) : null}

                            {expandedRecent.requiresBlikCode ? (
                              <FloatingInput
                                id="repeat-copy-blik"
                                label="BLIK code"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                error={repeatAttempted && repeatBlikCode.length !== 6}
                                value={repeatBlikCode}
                                onChange={(e) =>
                                  setRepeatBlikCode(onlyDigits(e.target.value).slice(0, 6))
                                }
                                inputClassName="h-14 pt-5 font-mono text-[20px] font-semibold tracking-[0.2em]"
                              />
                            ) : null}
                          </div>

                          {repeatAttempted && expandedRecent.requiresCvv && repeatCvv.length !== 3 ? (
                            <p className="text-[12px] text-danger" role="alert">
                              Enter the 3-digit CVV/CVC on the back of your card.
                            </p>
                          ) : null}
                          {repeatAttempted &&
                          expandedRecent.requiresBlikCode &&
                          repeatBlikCode.length !== 6 ? (
                            <p className="text-[12px] text-danger" role="alert">
                              Enter the 6-digit BLIK code from your banking app.
                            </p>
                          ) : null}

                          {expandedRecent.rail === "wallet" ? (
                            <ExpressPayButton
                              provider={platform === "android" ? "googlepay" : "applepay"}
                              disabled={!repeatValidAmount}
                              onClick={handleCommitRepeat}
                            />
                          ) : (
                            <ActionButton
                              disabled={!repeatValidAmount}
                              onClick={handleCommitRepeat}
                              className="flex-col gap-0.5 py-2"
                            >
                              <span className="text-[15px] font-semibold leading-5 tabular-nums">
                                Deposit {formatPln(repeatValidAmount ? parsedRepeatAmount : 0)}
                              </span>
                              <span className="text-[12px] font-normal leading-4 opacity-85">
                                {repeatBonus > 0
                                  ? `+${formatPln(repeatBonus)} reload bonus · 0% fee`
                                  : `No fee · ${expandedRecent.title}`}
                              </span>
                            </ActionButton>
                          )}
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* Payment methods list — Yandex grouped floating pill-row aesthetic */}
                  <section aria-label="Payment methods" className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h2 className="type-section-label">
                        {isFirstTime ? "Choose payment method" : "All payment methods"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        className="inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <span>All {methods.length}</span>
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {popularMethods.map((method) => (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => openMethodForm(method)}
                          className="group flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-surface-3/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]"
                        >
                          <MethodLogoPill
                            logoId={method.logoId}
                            dualBank={method.dualBank}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate type-body-medium text-foreground">
                              {method.title}
                            </p>
                            <p className="truncate text-[12px] leading-4 text-muted-foreground">
                              {method.subtitle}
                            </p>
                          </div>
                          {bonusEnabled ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary dark:bg-primary/20 dark:text-[var(--primary-text)]">
                              <Sparkles className="size-2.5" aria-hidden="true" />
                              <span>+{bonusPercent}%</span>
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-medium text-muted-foreground dark:bg-white/[0.08]">
                              {method.badge}
                            </span>
                          )}
                          <ChevronRight
                            className="size-4 shrink-0 text-text-tertiary transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>

            <CashierComplianceFooter />
          </>
        )}

        {/* Grouped Payment Methods Bottom Sheet (Yandex sheet pattern) */}
        <CashierSheet
          open={sheetOpen}
          title="Payment methods"
          onClose={() => setSheetOpen(false)}
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="type-section-label px-1">
                Popular in Poland
              </p>
              <div className="space-y-2">
                {popularMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => openMethodForm(method)}
                    className="flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-colors hover:bg-surface-3/85"
                  >
                    <MethodLogoPill
                      logoId={method.logoId}
                      dualBank={method.dualBank}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate type-body-medium text-foreground">
                        {method.title}
                      </p>
                      <p className="truncate text-[12px] leading-4 text-muted-foreground">
                        {method.subtitle}
                      </p>
                    </div>
                    <SelectionIndicator selected={activeMethod.id === method.id} shape="circle" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="type-section-label px-1">
                Other methods
              </p>
              <div className="space-y-2">
                {otherMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => openMethodForm(method)}
                    className="flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-colors hover:bg-surface-3/85"
                  >
                    <MethodLogoPill logoId={method.logoId} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate type-body-medium text-foreground">
                        {method.title}
                      </p>
                      <p className="truncate text-[12px] leading-4 text-muted-foreground">
                        {method.subtitle}
                      </p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CashierSheet>
      </CashierSurface>
    </main>
  )
}
