import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react"
import {
  PaymentApplepay,
  PaymentBlik,
  PaymentGooglePay,
  PaymentMastercard,
  PaymentNeteller,
  PaymentPaysafecard,
  PaymentPrzelewy24,
  PaymentSepa,
  PaymentSkrill,
  PaymentTrustly,
  PaymentVisa,
} from "@tabler/payments-react"
import {
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  History,
  Info,
  Landmark,
  Plus,
  Trash2,
  Wallet,
  X,
  type LucideProps,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { DepositTimeline, DepositTimelineStep } from "@/components/deposit-timeline"
import { blikCopy, type CashierLocale } from "@/blik-copy"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CodeInput } from "@/components/ui/code-input"
import { FloatingInput } from "@/components/ui/floating-input"
import { toBankPickerOptions, toIdBankPickerOptions } from "@/lib/bank-options"
import { isValidIban } from "@/lib/iban"
import {
  ActionButton,
  CashierComplianceFooter,
  CashierHeader,
  CashierSheet,
  CashierSurface,
  CurrencyAmountField,
  EmptyState,
  ExpressPayButton,
  FormCard,
  HeaderBalanceSubtitle,
  IconButton,
  InlineNotice,
  MethodGroup,
  MethodRow,
  MoneyText,
  PaymentChip,
  QuickAmounts,
  RedirectPanel,
  RewardPill,
  SecureTransactionNote,
  ToggleCard,
  SelectionIndicator,
  SheetPickerField,
  StatusBadge,
  StatusToast,
  SummaryList,
  SummaryRow,
  SupportButton,
} from "@/components/cashier-ds/primitives"
import { currencyExponent, formatMoney, formatNumber, normalizeAmountInput, roundToExponent } from "@/components/cashier-ds/money"
import {
  BankTransferMark,
  CardSchemesMark,
  CvcHintMark,
  ErrorGlassMark,
  HistoryGlassMark,
  IdentityGlassMark,
  PendingGlassMark,
  WalletBadgeMark,
} from "@/components/cashier-ds/payment-icons"
import {
  WithdrawCashFlow,
  type WithdrawalConfirmation,
  type WithdrawalDestination,
  type WithdrawalMethodOption,
} from "@/components/cashier-ds/withdraw-cash-flow"
import {
  KycVerificationFlow,
  type KycStep,
  type KycSubmission,
} from "@/components/cashier-ds/kyc-verification-flow"
import { CASHIER_LOCALE, formatCurrency } from "@/lib/currency"
import { calculateBonusReward, WelcomeBonusOffer, type ActiveBonus, type BonusOffer } from "@/components/bonus-offer"
import type { Currency, TransactionDirection } from "@/types"

export type { Currency, TransactionDirection }

type Region = "PL" | "DE"
export type LicenseMode = "pl-licensed" | "international"
export type KycStatus = "verified" | "unverified" | "pending"
type PaymentStatus = "idle" | "pending" | "success" | "failed" | "canceled" | "expired" | "unknown"
type Mode = TransactionDirection
export type Transaction = { id: number; reference: string; createdAt: string; method: string; amount: number; fee: number | null; currency: Currency; status: Exclude<PaymentStatus, "idle">; direction?: TransactionDirection; destination?: string; eta?: string; delayed?: boolean; cancelable?: boolean; chargeState?: "not_charged" | "charged" | "unknown"; declineReason?: "bank" | "funds" | "technical" | "provider" | "card"; expiresAt?: string; bonusAwarded?: number; bonusLabel?: string; oneClickSaved?: boolean }
export type SupportContext = { kind: "fiat"; transaction: Transaction }
type PaymentFlow = "card" | "wallet" | "bank" | "blik"
// BLIK codes are valid for a 2-minute approval window. Used both for the live
// countdown and the `expiresAt` deadline that flips a still-pending deposit to
// "expired", so the two never drift apart.
const BLIK_APPROVAL_WINDOW_MS = 120_000
type CardDetails = {
  number: string
  expiry: string
  cvc: string
  holder: string
}

export const MAX_SAVED_CARDS = 10

export type SavedCard = {
  id: string
  brand: "Visa" | "Mastercard"
  last4: string
  expiry: string
  holder: string
  issuer?: string
  expired?: boolean
  lastUsed?: boolean
}

export const DEFAULT_SAVED_CARDS: SavedCard[] = [
  {
    id: "card-visa-4242",
    brand: "Visa",
    last4: "4242",
    expiry: "08/29",
    holder: "Anna Kowalska",
    issuer: "mBank",
    lastUsed: true,
  },
  {
    id: "card-mc-8814",
    brand: "Mastercard",
    last4: "8814",
    expiry: "11/28",
    holder: "Anna Kowalska",
    issuer: "PKO BP",
  },
]

export const TEN_SAVED_CARDS: SavedCard[] = [
  {
    id: "card-visa-4242",
    brand: "Visa",
    last4: "4242",
    expiry: "08/29",
    holder: "Anna Kowalska",
    issuer: "mBank",
    lastUsed: true,
  },
  {
    id: "card-mc-8814",
    brand: "Mastercard",
    last4: "8814",
    expiry: "11/28",
    holder: "Anna Kowalska",
    issuer: "PKO BP",
  },
  {
    id: "card-visa-4242-rev",
    brand: "Visa",
    last4: "4242",
    expiry: "03/27",
    holder: "Anna Kowalska",
    issuer: "Revolut",
  },
  {
    id: "card-mc-5501",
    brand: "Mastercard",
    last4: "5501",
    expiry: "06/29",
    holder: "Anna Kowalska",
    issuer: "Santander",
  },
  {
    id: "card-visa-9120",
    brand: "Visa",
    last4: "9120",
    expiry: "12/28",
    holder: "Anna Kowalska",
    issuer: "ING",
  },
  {
    id: "card-mc-3348",
    brand: "Mastercard",
    last4: "3348",
    expiry: "04/30",
    holder: "Anna Kowalska",
    issuer: "Millennium",
  },
  {
    id: "card-visa-6075",
    brand: "Visa",
    last4: "6075",
    expiry: "09/27",
    holder: "Anna Kowalska",
    issuer: "Alior Bank",
  },
  {
    id: "card-mc-2190",
    brand: "Mastercard",
    last4: "2190",
    expiry: "01/29",
    holder: "Anna Kowalska",
    issuer: "BNP Paribas",
  },
  {
    id: "card-mc-1903",
    brand: "Mastercard",
    last4: "1903",
    expiry: "02/26",
    holder: "Anna Kowalska",
    issuer: "Santander",
    expired: true,
  },
  {
    id: "card-visa-7731",
    brand: "Visa",
    last4: "7731",
    expiry: "09/25",
    holder: "Anna Kowalska",
    issuer: "ING",
    expired: true,
  },
]

type Method = {
  id: string
  name: string
  detail: string
  /** When the money is expected to reach the destination. Never a promise the
   *  provider contract does not back. */
  eta?: string
  /** Withdrawal fee rate. BLIK payouts are free for the player (Express Elixir
   *  cost is carried by the operator), so the withdrawal entry pins it to 0
   *  and it must not fall back to the deposit fee table. */
  feeRate?: number
  /** Per-method minimum and maximum transaction limits in PLN. */
  minAmount?: number
  maxAmount?: number
  Icon?: ComponentType<LucideProps>
  logo?: string
  logoWide?: boolean
  flow?: PaymentFlow
  regions?: Region[]
  badge?: string
}

type MethodGroup = {
  id: "popular" | "regular"
  title: string
  methods: Method[]
}

const emptyCard: CardDetails = { number: "", expiry: "", cvc: "", holder: "" }
const BASE_AMOUNT_PRESETS = [50, 100, 250, 500, 1000, 2500, 5000]
function getValidAmountPresets(min: number, max: number, maxVisible = 4) {
  return BASE_AMOUNT_PRESETS.filter((value) => value >= min && value <= max).slice(0, maxVisible)
}
const demoMin = 100
const demoMax = 50000
const regionNames: Record<Region, string> = { PL: "Poland", DE: "Germany" }
const popularMethods = ["blik", "p24", "card", "bank-transfer"]
// Revolut is intentionally excluded from PL-licensed deposits: Revolut
// accounts carry Lithuanian (LT) IBANs, so they cannot pass the PL-IBAN KYC
// step this mode enforces. It remains available in international mode.
const plLicensedDepositIds = new Set([
  "blik",
  "p24",
  "card",
  "applepay",
  "googlepay",
  "trustly",
  "paysafecard",
  "bank-transfer",
])
const plLicensedDepositLimits: Record<string, { min: number; max: number }> = {
  blik: { min: 100, max: 10000 },
  p24: { min: 100, max: 50000 },
  card: { min: 100, max: 20000 },
  applepay: { min: 100, max: 10000 },
  googlepay: { min: 100, max: 10000 },
  trustly: { min: 100, max: 50000 },
  paysafecard: { min: 100, max: 4000 },
  "bank-transfer": { min: 100, max: 50000 },
}
const plLicensedDepositDetails: Record<string, string> = {
  blik: "Pay with your bank app",
  p24: "Pay by bank",
  card: "Visa or Mastercard",
  applepay: "Express pay",
  googlepay: "Express pay",
  trustly: "Instant bank",
  paysafecard: "Prepaid voucher",
  "bank-transfer": "1–2 business days",
}
const demoFeeRates: Record<string, number> = {
  "bank-transfer": 0.02, sepa: 0.02, card: 0.03, blik: 0,
  p24: 0.02, trustly: 0.02, paysafecard: 0, applepay: 0, googlepay: 0,
  revolut: 0, skrill: 0.025, neteller: 0.025, "express-elixir": 0,
}

function getMethodLimits(method: Method | undefined, mode: Mode, licenseMode: LicenseMode) {
  if (!method) return { min: demoMin, max: demoMax }
  if (method.minAmount !== undefined && method.maxAmount !== undefined) {
    return { min: method.minAmount, max: method.maxAmount }
  }
  if (licenseMode === "pl-licensed") {
    if (mode === "deposit" && plLicensedDepositLimits[method.id]) {
      return plLicensedDepositLimits[method.id]
    }
    return { min: 100, max: method.id === "bank-transfer" ? 100000 : 50000 }
  }
  return { min: 100, max: 5000 }
}

function getMethodFeeRate(method: Method | undefined, mode: Mode, licenseMode: LicenseMode) {
  if (!method) return undefined
  if (licenseMode === "pl-licensed") return 0
  return mode === "withdrawal" && method.feeRate !== undefined ? method.feeRate : demoFeeRates[method.id]
}
const plOnlyMethods = ["blik", "bank-transfer", "p24", "trustly", "paysafecard"]
const depositBanks = ["PKO Bank Polski", "mBank", "ING", "Bank Pekao", "Santander", "Other bank"]
const p24Banks = [
  "PKO Bank Polski",
  "mBank",
  "ING Bank Śląski",
  "Bank Pekao",
  "Santander Bank Polska",
  "Millennium Bank",
  "Alior Bank",
  "BNP Paribas",
  "Credit Agricole",
  "Other bank",
]

/**
 * Same-method rule: a withdrawal can only go back to a method the player has
 * successfully deposited with.
 */
const withdrawalMethodIdByDepositName: Record<string, string> = {
  Card: "card",
  "Bank transfer": "bank-transfer",
  "SEPA transfer": "sepa",
  BLIK: "blik",
  Przelewy24: "bank-transfer",
  Trustly: "bank-transfer",
  Paysafecard: "bank-transfer",
  "Apple Pay": "card",
  "Google Pay": "card",
  Revolut: "revolut",
  Skrill: "skrill",
  Neteller: "neteller",
}

function demoAmounts(
  amount: string,
  method: Method,
  currency: Currency = "PLN",
  minAmount = demoMin,
  maxAmount = demoMax,
  feeRateOverride?: number,
) {
  const exponent = currencyExponent(currency)
  const factor = 10 ** exponent
  if (!new RegExp(`^\\d+(?:[.,]\\d{0,${exponent}})?$`).test(amount)) return null
  const minor = Math.round(Number(amount.replace(",", ".")) * factor)
  if (minor < minAmount * factor || minor > maxAmount * factor) return null
  const rate = feeRateOverride !== undefined ? feeRateOverride : demoFeeRates[method.id]
  return { deposit: minor / factor, fee: rate === undefined ? null : Math.round(minor * rate) / factor }
}

const onlyDigits = (value: string) => value.replace(/\D/g, "")
const formatCardNumber = (value: string) =>
  onlyDigits(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ")
const formatExpiry = (value: string) => {
  const digits = onlyDigits(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}
const formatTransactionDate = (value: string, locale: CashierLocale = "en-GB") => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(new Date(value))

type HistoryFilter = "all" | "pending" | "completed" | "failed"

type HistoryItem = { kind: "fiat"; transaction: Transaction; createdAt: string }

const historyGroup = (item: HistoryItem): Exclude<HistoryFilter, "all"> | null => {
  if (item.transaction.status === "success") return "completed"
  if (item.transaction.status === "pending" || item.transaction.status === "unknown") return "pending"
  const status = item.transaction.status
  return status === "failed" || status === "canceled" || status === "expired" ? "failed" : null
}

const historyWhen = (iso: string) => {
  const date = new Date(iso)
  const now = new Date()
  const sameDay = (left: Date, right: Date) => left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate()
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(date)
  if (sameDay(date, now)) return `Today, ${time}`
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (sameDay(date, yesterday)) return `Yesterday, ${time}`
  const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }
  if (date.getFullYear() !== now.getFullYear()) options.year = "numeric"
  return `${new Intl.DateTimeFormat("en-GB", options).format(date)}, ${time}`
}

const historyMonth = (iso: string) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(iso))

function renderHistoryTimeline(item: HistoryItem) {
  const txn = item.transaction
  const flow = [...methods.fiat, ...plLicensedWithdrawalMethods, ...withdrawalMethods].find(
    (candidate) => candidate.name === txn.method,
  )?.flow as "card" | "wallet" | "bank" | "blik" | undefined
  if (txn.direction === "withdrawal") {
    return (
      <WithdrawalTimeline
        status={txn.status}
        flow={flow}
        cancelable={txn.cancelable}
        destination={txn.destination}
        eta={txn.eta}
        declineReason={txn.declineReason}
      />
    )
  }
  return (
    <DepositTimeline
      kind="fiat"
      status={txn.status}
      method={txn.method}
      flow={flow}
      declineReason={txn.declineReason}
      chargeState={txn.chargeState}
      delayed={txn.delayed}
    />
  )
}

function HistoryDetails({ item }: { item: HistoryItem }) {
  const transaction = item.transaction
  const isWithdrawal = transaction.direction === "withdrawal"
  const isFailedOrCanceled =
    transaction.status === "failed" || transaction.status === "canceled" || transaction.status === "expired"
  const settledWithoutCharge =
    !isWithdrawal && isFailedOrCanceled && transaction.chargeState === "not_charged"

  return (
    <div className="grid gap-3">
      {renderHistoryTimeline(item)}
      <SummaryList variant="bare">
        {settledWithoutCharge && <SummaryRow label="Charged" value={formatCurrency(0, transaction.currency)} />}
        {transaction.destination && (
          <SummaryRow label={isWithdrawal ? "Destination" : "Details"} value={transaction.destination} />
        )}
        {transaction.fee !== null && !isFailedOrCanceled && (
          <>
            <SummaryRow
              label="Fee"
              value={transaction.fee === 0 ? "No fee" : formatCurrency(transaction.fee, transaction.currency)}
            />
            <SummaryRow
              label={
                isWithdrawal
                  ? transaction.status === "success"
                    ? "Total withdrawn"
                    : "Total deducted"
                  : transaction.status === "success"
                    ? "Total paid"
                    : "Total to pay"
              }
              value={formatCurrency(transaction.amount + transaction.fee, transaction.currency)}
              emphasis
            />
          </>
        )}
        <SummaryRow
          label="Transaction ID"
          value={<CopyReference inline reference={transaction.reference} copy={blikCopy["en-GB"]} />}
          className="border-t border-hairline pt-2 dark:border-hairline"
        />
      </SummaryList>
    </div>
  )
}

export function HistoryRow({ item, expanded, onToggle, onViewStatus, onContactSupport, onCancel, onCheckCancel }: {
  item: HistoryItem
  expanded: boolean
  onToggle: (open: boolean) => void
  onViewStatus: (transaction: Transaction) => void
  onContactSupport?: (item: HistoryItem) => void
  onCancel?: (transaction: Transaction) => Promise<boolean>
  onCheckCancel?: (transaction: Transaction) => Promise<boolean>
}) {
  const txn = item.transaction
  const isWithdrawal = txn.direction === "withdrawal"
  const title = txn.method
  const rawAmount = formatCurrency(txn.amount, txn.currency)
  const signedAmount = isWithdrawal ? `\u2212${rawAmount}` : `+${rawAmount}`
  const status = txn.status
  const isPending = status === "pending" || status === "unknown"
  const settledWithoutAmount = status === "failed" || status === "canceled" || status === "expired"
  const settled = status === "success"
  const supportable = status === "failed" || status === "pending" || status === "unknown"
  const pendingFiat = isPending ? txn : null
  const canCancel = Boolean(pendingFiat && pendingFiat.status === "pending" && pendingFiat.cancelable === true && onCancel && onCheckCancel)
  const statusLabel = status === "failed"
    ? "Failed"
    : status === "canceled"
      ? "Canceled"
      : status === "expired"
        ? "Expired"
        : status === "unknown"
          ? "Checking"
          : isPending
            ? "Awaiting confirmation"
            : null

  const methodForTxn = [...methods.fiat, ...plLicensedWithdrawalMethods, ...withdrawalMethods].find(
    (candidate) => candidate.name === txn.method,
  )
  const flow = methodForTxn?.flow as "card" | "wallet" | "bank" | "blik" | undefined
  const isCardTxn = methodForTxn?.id === "card" || flow === "card"
  const destinationLine = txn.destination

  if (isPending) {
    const pendingLabel = isWithdrawal
      ? canCancel
        ? "In review"
        : "Processing"
      : status === "unknown"
        ? "Checking status"
        : pendingFiat?.delayed
          ? "Taking longer"
          : "Awaiting approval"
    return (
      <li>
        <ExtendableStatusBar
          mode="home"
          title={`${rawAmount} ${isWithdrawal ? "withdrawal" : "deposit"}`}
          subtitle={
            <>
              {isWithdrawal && pendingFiat?.destination ? (
                <span>To {pendingFiat.destination} · </span>
              ) : pendingFiat?.method ? (
                <span>{pendingFiat.method} · </span>
              ) : null}
              <span className="font-medium text-warning">{pendingLabel}</span>
            </>
          }
          ringTone="warning"
          expanded={expanded}
          onExpandChange={onToggle}
          reference={pendingFiat?.reference}
          cancelable={canCancel}
          direction={isWithdrawal ? "withdrawal" : "deposit"}
          amountLabel={rawAmount}
          destinationLabel={pendingFiat?.destination ?? pendingFiat?.method}
          onOpenFull={pendingFiat && !isWithdrawal ? () => onViewStatus(pendingFiat) : undefined}
          onCheckCancel={pendingFiat && onCheckCancel ? () => onCheckCancel(pendingFiat) : undefined}
          onCancel={pendingFiat && onCancel ? () => onCancel(pendingFiat) : undefined}
          onContactSupport={supportable && onContactSupport ? () => onContactSupport(item) : undefined}
          timeline={renderHistoryTimeline(item)}
        />
      </li>
    )
  }

  return (
    <li>
      <Collapsible open={expanded} onOpenChange={onToggle}>
        <CollapsibleTrigger className="group flex w-full items-center gap-3 rounded-card bg-surface-2 px-3 py-2.5 text-left transition-[background-color] duration-150 hover:bg-surface-3/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-3">
          <span className="flex h-10 w-[52px] shrink-0 items-center justify-center" aria-hidden="true">
            {methodForTxn && !isCardTxn ? (
              <MethodMark method={methodForTxn} />
            ) : (
              <PaymentChip>
                {destinationLine?.toLowerCase().includes("master") ? (
                  <PaymentMastercard variant="light" size={23} className="shrink-0" />
                ) : (
                  <PaymentVisa variant="light" size={28} className="shrink-0" />
                )}
              </PaymentChip>
            )}
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="type-body-medium truncate text-foreground">{title}</span>
            {destinationLine && (
              <span className="type-subtitle truncate">{destinationLine}</span>
            )}
            <span className="type-subtitle truncate">
              {status === "failed" ? (
                <>
                  <span className="text-danger">{historyWhen(item.createdAt)} · Failed</span>
                  {item.kind === "fiat" && item.transaction.chargeState === "not_charged" ? " · Not charged" : ""}
                </>
              ) : (
                <>
                  {historyWhen(item.createdAt)}
                  {statusLabel ? ` · ${statusLabel}` : ""}
                </>
              )}
            </span>
          </span>
          <span className={cn(
            "shrink-0 text-right",
            settledWithoutAmount
              ? "text-muted-foreground line-through"
              : settled && !isWithdrawal
                ? "text-success"
                : "text-foreground",
          )}>
            <MoneyText value={settledWithoutAmount ? rawAmount : signedAmount} size="inline" inheritColor />
          </span>
          <span className="sr-only">{expanded ? "Hide details" : "Show details"}</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mb-1 mt-1 grid gap-3 rounded-card bg-surface-2 px-4 py-3">
            <HistoryDetails item={item} />
            {supportable && onContactSupport && <SupportButton variant="secondary" size="sm" onClick={() => onContactSupport(item)} />}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

function EmptyHistory({ onChoosePaymentMethod }: { onChoosePaymentMethod: () => void }) {
  return (
    <div className="my-auto w-full py-2">
      <EmptyState
        bareIcon
        icon={<HistoryGlassMark className="size-14 shrink-0" />}
        title="No transactions yet"
        description="Your deposits and withdrawals will appear here."
        action="Choose a payment method"
        onAction={onChoosePaymentMethod}
      />
    </div>
  )
}

function TransactionHistory({ transactions, historyState, onRetry, expandedId, onExpand, onViewStatus, onContactSupport, onChoosePaymentMethod, onCancelTransaction, onCheckCancelTransaction, initialFilter = "all" }: {
  transactions: Transaction[]
  historyState: "ready" | "loading" | "error"
  onRetry: () => void
  expandedId: number | null
  onExpand: (id: number | null) => void
  onViewStatus: (transaction: Transaction) => void
  onContactSupport?: (item: HistoryItem) => void
  onChoosePaymentMethod: () => void
  onCancelTransaction?: (transaction: Transaction) => Promise<boolean>
  onCheckCancelTransaction?: (transaction: Transaction) => Promise<boolean>
  initialFilter?: HistoryFilter
}) {
  const [filter, setFilter] = useState<HistoryFilter>(initialFilter)
  const [visible, setVisible] = useState(10)
  const items: HistoryItem[] = transactions
    .map((transaction) => ({ kind: "fiat" as const, transaction, createdAt: transaction.createdAt }))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
  const filtered = items.filter((item) => filter === "all" || historyGroup(item) === filter)
  const shown = filtered.slice(0, visible)
  const pendingItems = shown.filter((item) => historyGroup(item) === "pending")
  const settledItems = shown.filter((item) => historyGroup(item) !== "pending")
  const groups: { label: string; items: HistoryItem[] }[] = []
  for (const item of settledItems) {
    const label = historyMonth(item.createdAt)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(item)
    else groups.push({ label, items: [item] })
  }
  const filters: { id: HistoryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "completed", label: "Completed" },
    { id: "failed", label: "Failed" },
  ]

  if (historyState === "loading") return (
    <section className="grid gap-3" aria-label="Transaction history">
      <p role="status" className="sr-only">Loading transactions</p>
      {[0, 1, 2].map((row) => <div key={row} className="h-[60px] animate-pulse rounded-card bg-surface-2" aria-hidden="true" />)}
    </section>
  )

  if (historyState === "error") return (
    <section aria-label="Transaction history" className="my-auto w-full py-2">
      <EmptyState
        bareIcon
        icon={<ErrorGlassMark className="size-14 shrink-0" />}
        title="We couldn't load your transactions"
        description="Check your connection and try again."
        action="Try again"
        onAction={onRetry}
        tone="error"
      />
    </section>
  )

  if (items.length === 0) return <EmptyHistory onChoosePaymentMethod={onChoosePaymentMethod} />

  const renderItem = (item: HistoryItem) => (
    <HistoryRow key={item.transaction.id} item={item} expanded={expandedId === item.transaction.id} onToggle={(open) => onExpand(open ? item.transaction.id : null)} onViewStatus={onViewStatus} onContactSupport={onContactSupport} onCancel={onCancelTransaction} onCheckCancel={onCheckCancelTransaction} />
  )

  return (
    <section className="flex min-h-full flex-col gap-5" aria-label="Transaction history">
      <div role="group" aria-label="Filter transactions" className="flex flex-wrap gap-2">
        {filters.map((option) => {
          const selected = filter === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => { setFilter(option.id); setVisible(10) }}
              className={selected ? "h-9 rounded-[var(--radius-button,999px)] bg-primary px-3 text-[13px] font-semibold tracking-[-0.005em] leading-5 tabular-nums text-primary-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : "h-9 rounded-[var(--radius-button,999px)] bg-surface-2 px-3 text-[13px] font-medium tracking-[-0.005em] leading-5 tabular-nums text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {filtered.length === 0 ? (
        <div className="my-auto w-full py-2">
          <EmptyState
            bareIcon
            icon={<HistoryGlassMark className="size-14 shrink-0" />}
            title={`No ${filters.find((option) => option.id === filter)?.label.toLowerCase() ?? ""} transactions`}
            description="Try a different filter to see more transactions."
            action="Show all transactions"
            onAction={() => setFilter("all")}
          />
        </div>
      ) : (
        <div className="grid gap-5">
          {pendingItems.length > 0 && (
            <section className="grid gap-2" aria-label="Pending transactions">
              <h3 className="type-section-label">Pending</h3>
              <ul className="grid gap-2">
                {pendingItems.map(renderItem)}
              </ul>
            </section>
          )}
          {groups.map((group) => (
            <section key={group.label} className="grid gap-2" aria-label={group.label}>
              <h3 className="type-section-label">{group.label}</h3>
              <ul className="grid gap-2">
                {group.items.map(renderItem)}
              </ul>
            </section>
          ))}
          {filtered.length > shown.length && <ActionButton variant="secondary" size="md" onClick={() => setVisible((count) => count + 10)}>Show more</ActionButton>}
        </div>
      )}
    </section>
  )
}

function passesLuhn(value: string) {
  const digits = onlyDigits(value)
  if (digits.length !== 16) return false

  let sum = 0
  let doubleDigit = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (doubleDigit) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    doubleDigit = !doubleDigit
  }
  return sum % 10 === 0
}

function hasValidExpiry(value: string) {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value)
  if (!match) return false

  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const now = new Date()
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

export const methods: { fiat: Method[] } = {
  fiat: [
    {
      id: "sepa",
      name: "SEPA transfer",
      detail: "1–2 business days · 2% fee",
      Icon: Landmark,
      flow: "bank",
      regions: ["DE"],
    },
    {
      id: "card",
      name: "Card",
      detail: "Visa or Mastercard · 3% fee",
      Icon: CreditCard,
      flow: "card",
      regions: ["PL", "DE"],
    },
    {
      id: "blik",
      name: "BLIK",
      detail: "Pay with your bank app · No fee",
      logo: "/payment-logos/blik.jpg",
      logoWide: true,
      flow: "blik",
      regions: ["PL"],
    },
    {
      id: "p24",
      name: "Przelewy24",
      detail: "Pay by bank · 2% fee",
      flow: "bank",
      regions: ["PL"],
    },
    {
      id: "trustly",
      name: "Trustly",
      detail: "Instant bank · 2% fee",
      flow: "bank",
      regions: ["PL"],
    },
    {
      id: "paysafecard",
      name: "Paysafecard",
      detail: "Prepaid voucher · No fee",
      logo: "/payment-logos/paysafecard.svg",
      logoWide: true,
      flow: "wallet",
      regions: ["PL"],
    },
    {
      id: "applepay",
      name: "Apple Pay",
      detail: "Express pay · No fee",
      flow: "wallet",
      regions: ["PL"],
    },
    {
      id: "googlepay",
      name: "Google Pay",
      detail: "Express pay · No fee",
      flow: "wallet",
      regions: ["PL"],
    },
    { id: "revolut", name: "Revolut", detail: "Revolut Pay · No fee", logo: "/payment-logos/revolut.svg", flow: "wallet", regions: ["PL"] },
    {
      id: "bank-transfer",
      name: "Bank transfer",
      detail: "Fast transfer · 2% fee",
      Icon: Landmark,
      flow: "bank",
      regions: ["PL"],
    },
    {
      id: "skrill",
      name: "Skrill",
      detail: "Digital wallet · 2.5% fee",
      logo: "/payment-logos/skrill.svg",
      logoWide: true,
      flow: "wallet",
      regions: ["PL", "DE"],
    },
    {
      id: "neteller",
      name: "Neteller",
      detail: "Digital wallet · 2.5% fee",
      logo: "/payment-logos/neteller.svg",
      logoWide: true,
      flow: "wallet",
      regions: ["PL", "DE"],
    },
  ],
}

/**
 * Withdrawal methods.
 *
 * `eta` is provider data: the time the provider commits to for that rail. The
 * values below are conservative placeholders — production must replace them
 * with the provider's own settlement times, and a method without a committed
 * time must leave `eta` empty rather than show a promise.
 *
 * The copy is deliberately on the slow side. Over-promising arrival creates
 * support tickets; under-promising only disappoints mildly.
 */
export const withdrawalMethods: Method[] = [
  {
    id: "bank-transfer",
    name: "Bank transfer",
    detail: "1–2 business days · 2% fee",
    eta: "1–2 business days",
    Icon: Landmark,
    flow: "bank",
    regions: ["PL"],
  },
  {
    id: "sepa",
    name: "SEPA transfer",
    detail: "1–3 business days · 2% fee",
    eta: "1–3 business days",
    Icon: Landmark,
    flow: "bank",
    regions: ["DE"],
  },
  {
    id: "card",
    name: "Card",
    detail: "1–2 business days · 3% fee",
    eta: "1–2 business days",
    Icon: CreditCard,
    flow: "card",
    regions: ["PL", "DE"],
  },
  {
    id: "blik",
    name: "BLIK",
    detail: "Linked bank account · No fee",
    eta: "Up to 24 hours",
    logo: "/payment-logos/blik.jpg",
    logoWide: true,
    flow: "bank",
    regions: ["PL"],
    feeRate: 0,
  },
  { id: "revolut", name: "Revolut", detail: "1–2 business days · No fee", eta: "1–2 business days", logo: "/payment-logos/revolut.svg", flow: "wallet", regions: ["PL"] },
  {
    id: "skrill",
    name: "Skrill",
    detail: "1–2 business days · 2.5% fee",
    eta: "1–2 business days",
    logo: "/payment-logos/skrill.svg",
    logoWide: true,
    flow: "wallet",
    regions: ["PL", "DE"],
  },
  {
    id: "neteller",
    name: "Neteller",
    detail: "1–2 business days · 2.5% fee",
    eta: "1–2 business days",
    logo: "/payment-logos/neteller.svg",
    logoWide: true,
    flow: "wallet",
    regions: ["PL", "DE"],
  },
]

export const plLicensedWithdrawalMethods: Method[] = [
  {
    id: "card",
    name: "Card",
    detail: "1–2 business days · No fee",
    eta: "1–2 business days",
    feeRate: 0,
    minAmount: 100,
    maxAmount: 50000,
    Icon: CreditCard,
    flow: "card",
    regions: ["PL"],
  },
  {
    id: "express-elixir",
    name: "Express Elixir",
    detail: "Up to 1 hour · No fee",
    eta: "Up to 1 hour",
    feeRate: 0,
    minAmount: 100,
    maxAmount: 50000,
    Icon: Landmark,
    flow: "bank",
    regions: ["PL"],
  },
  {
    id: "bank-transfer",
    name: "Bank transfer",
    detail: "1–2 business days · No fee",
    eta: "1–2 business days",
    feeRate: 0,
    minAmount: 100,
    maxAmount: 100000,
    Icon: Landmark,
    flow: "bank",
    regions: ["PL"],
  },
]

function getFiatGroups(
  region: Region,
  licenseMode: LicenseMode = "pl-licensed",
  platform: "ios" | "android" = "ios",
): MethodGroup[] {
  const hiddenWalletId = platform === "ios" ? "googlepay" : "applepay"
  const activeWalletId = platform === "ios" ? "applepay" : "googlepay"
  const available = methods.fiat
    .filter((method) => method.regions?.includes(region))
    .filter((method) => licenseMode !== "pl-licensed" || plLicensedDepositIds.has(method.id))
    .filter((method) => method.id !== hiddenWalletId)
    .map((method) =>
      licenseMode === "pl-licensed" && plLicensedDepositDetails[method.id]
        ? { ...method, detail: plLicensedDepositDetails[method.id], feeRate: 0 }
        : method,
    )
  const popularIds =
    region === "PL"
      ? licenseMode === "pl-licensed"
        ? ["blik", activeWalletId, "p24", "card"]
        : popularMethods
      : ["sepa", "card"]

  const groups: MethodGroup[] = [
    {
      id: "popular",
      title: "Popular methods",
      methods: popularIds.map((id) => available.find((method) => method.id === id)).filter((method): method is Method => Boolean(method)),
    },
    {
      id: "regular",
      title: "Other methods",
      methods: available.filter((method) => !popularIds.includes(method.id)),
    },
  ]
  return groups.filter((group) => group.methods.length > 0)
}

function GenericMark({ Icon }: { Icon: ComponentType<LucideProps> }) {
  return (
    <PaymentChip>
      <Icon className="size-5 text-foreground" aria-hidden="true" />
    </PaymentChip>
  )
}

export function MethodMark({ method }: { method: Method }) {
  // Brand marks sit centered inside the shared 46×28 full-round white PaymentChip.
  // Tabler plates share one 100×60 viewBox but each wordmark covers a different
  // fraction of it, so a single uniform `size` renders some logos tiny. Sizes are
  // per logo (tuned so every glyph spans up to ~30px wide / ~14px tall inside the
  // chip, leaving ≥6px breathing room to the pill edge); plates may exceed the
  // pill and clip seamlessly on the white chip bg.
  // Keep in sync with the size table in DESIGN-SYSTEM.md.
  switch (method.id) {
    case "blik":
      return (
        <PaymentChip>
          <PaymentBlik variant="light" size={30} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "p24":
      return (
        <PaymentChip>
          <PaymentPrzelewy24 variant="light" size={25} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "trustly":
      return (
        <PaymentChip>
          <PaymentTrustly variant="light" size={25} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "paysafecard":
      return (
        <PaymentChip>
          <PaymentPaysafecard variant="light" size={26} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "applepay":
      return (
        <PaymentChip>
          <PaymentApplepay variant="light" size={27} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "googlepay":
      return (
        <PaymentChip>
          <PaymentGooglePay variant="light" size={25} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "revolut":
      return (
        <PaymentChip>
          <img src="/payment-logos/revolut.svg" alt="" className="h-[17px] w-auto shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "skrill":
      return (
        <PaymentChip>
          <PaymentSkrill variant="light" size={28} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "neteller":
      return (
        <PaymentChip>
          <PaymentNeteller variant="light" size={22} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    case "card":
      return (
        <PaymentChip>
          <CardSchemesMark />
        </PaymentChip>
      )
    case "bank-transfer":
      return (
        <PaymentChip>
          <BankTransferMark />
        </PaymentChip>
      )
    case "express-elixir":
      return (
        <PaymentChip>
          <BankTransferMark instant />
        </PaymentChip>
      )
    case "sepa":
      return (
        <PaymentChip>
          <PaymentSepa variant="light" size={25} className="shrink-0" aria-hidden="true" />
        </PaymentChip>
      )
    default:
      if (method.flow === "wallet") {
        return (
          <PaymentChip>
            <WalletBadgeMark className="size-[24px] shrink-0" />
          </PaymentChip>
        )
      }
      {
        const Icon = method.Icon ?? Wallet
        return <GenericMark Icon={Icon} />
      }
  }
}

export function MethodCircleMark({ method }: { method: Method }) {
  // Compact 28px circle marks: 2/3 scale of the 46×28 PaymentChip sizes so the
  // optical weight matches the full-size MethodMark (see DESIGN-SYSTEM.md).
  switch (method.id) {
    case "blik":
      return <PaymentBlik variant="light" size={20} className="shrink-0" aria-hidden="true" />
    case "p24":
      return <PaymentPrzelewy24 variant="light" size={17} className="shrink-0" aria-hidden="true" />
    case "trustly":
      return (
        <svg viewBox="15.5 23.5 17.5 14" className="size-3 shrink-0" fill="none" aria-hidden="true">
          <path
            fill="#000"
            d="M16.77 29.86h5.18v-4.13l4.13 4.13L21.95 34v2.12h5.02v-6.25h4.6V25h-14.8z"
          />
        </svg>
      )
    case "paysafecard":
      return <PaymentPaysafecard variant="light" size={14} className="shrink-0" aria-hidden="true" />
    case "applepay":
      return <PaymentApplepay variant="light" size={18} className="shrink-0" aria-hidden="true" />
    case "googlepay":
      return <PaymentGooglePay variant="light" size={17} className="shrink-0" aria-hidden="true" />
    case "revolut":
      return <img src="/payment-logos/revolut.svg" alt="" className="h-[13px] w-auto shrink-0" aria-hidden="true" />
    case "skrill":
      return <PaymentSkrill variant="light" size={19} className="shrink-0" aria-hidden="true" />
    case "neteller":
      return <PaymentNeteller variant="light" size={15} className="shrink-0" aria-hidden="true" />
    case "card":
      return (
        <span className="scale-75">
          <CardSchemesMark />
        </span>
      )
    case "bank-transfer":
      return <BankTransferMark className="size-3.5 shrink-0" />
    case "express-elixir":
      return <BankTransferMark instant className="size-3.5 shrink-0" />
    case "sepa":
      return <PaymentSepa variant="light" size={17} className="shrink-0" aria-hidden="true" />
    default: {
      const Icon = method.Icon ?? Wallet
      return <Icon className="size-3.5 text-foreground" aria-hidden="true" />
    }
  }
}

export function CardFields({
  details,
  attempted,
  onChange,
  canUseSavedCard = false,
  onUseSavedCard,
}: {
  details: CardDetails
  attempted: boolean
  onChange: (field: keyof CardDetails, value: string) => void
  canUseSavedCard?: boolean
  onUseSavedCard?: () => void
}) {
  const cardDigits = onlyDigits(details.number)
  const cardBrand = detectCardBrand(cardDigits)
  const numberValid = passesLuhn(details.number)
  const expiryValid = hasValidExpiry(details.expiry)
  const cvcValid = details.cvc.length === 3
  const holderValid = details.holder.trim().length >= 2

  return (
    <form
      className="grid gap-2"
      aria-label="Card details"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="type-section-label">Card details</h3>
        {canUseSavedCard && onUseSavedCard ? (
          <button
            type="button"
            onClick={onUseSavedCard}
            className="rounded text-[13px] font-medium text-primary-text transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Use saved card
          </button>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-card border border-hairline bg-surface-1 dark:border-hairline-strong">
        <div className="relative border-b border-hairline dark:border-hairline">
          <FloatingInput
            id="card-number"
            label="Card number"
            surface="card"
            inputMode="numeric"
            autoComplete="off"
            maxLength={19}
            error={attempted && !numberValid}
            aria-invalid={attempted && !numberValid}
            aria-describedby={attempted && !numberValid ? "card-number-error" : undefined}
            value={details.number}
            onChange={(event) => onChange("number", formatCardNumber(event.target.value))}
            grouped
            inputClassName="rounded-t-[calc(var(--radius-control)-1px)] rounded-b-none pr-14"
          />
          {cardBrand ? (
            <span
              className="pointer-events-none absolute right-3 top-1/2 inline-flex h-[22px] -translate-y-1/2 items-center justify-center rounded-badge border border-black/10 bg-white px-1.5"
              aria-hidden="true"
            >
              {cardBrand === "Visa" ? (
                <PaymentVisa variant="light" size={16} />
              ) : (
                <PaymentMastercard variant="light" size={16} />
              )}
            </span>
          ) : (
            <button
              type="button"
              aria-label="Scan card"
              title="Scan card"
              onClick={() => {
                onChange("number", "4242 4242 4242 4242")
                onChange("expiry", "08/29")
                onChange("holder", "Anna Kowalska")
                window.requestAnimationFrame(() => document.getElementById("card-cvc")?.focus())
              }}
              className="absolute right-2.5 top-1/2 flex h-7 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Camera className="size-[18px]" aria-hidden="true" />
            </button>
          )}
          <span className="sr-only" aria-live="polite">{cardBrand ? `${cardBrand} card detected` : ""}</span>
        </div>
        <div className="grid grid-cols-2 border-b border-hairline dark:border-hairline">
          <div className="border-r border-hairline dark:border-hairline">
            <FloatingInput
              id="card-expiry"
              label="Expiry date"
              surface="card"
              inputMode="numeric"
              autoComplete="off"
              maxLength={5}
              error={attempted && !expiryValid}
              aria-invalid={attempted && !expiryValid}
              aria-describedby={attempted && !expiryValid ? "card-expiry-error" : undefined}
              value={details.expiry}
              onChange={(event) => onChange("expiry", formatExpiry(event.target.value))}
              grouped
            />
          </div>
          <div className="relative">
            <FloatingInput
              id="card-cvc"
              label="CVV / CVC"
            surface="card"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={3}
              error={attempted && !cvcValid}
              aria-invalid={attempted && !cvcValid}
              aria-describedby={attempted && !cvcValid ? "card-cvc-error" : undefined}
              value={details.cvc}
              onChange={(event) => onChange("cvc", onlyDigits(event.target.value).slice(0, 3))}
              grouped
              inputClassName="pr-13"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <Popover><PopoverTrigger render={<button type="button" aria-label="What is CVV / CVC?" className="flex h-7 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />}><CvcHintMark /></PopoverTrigger><PopoverContent side="top" align="end" className="w-56"><PopoverTitle>What is CVV / CVC?</PopoverTitle><PopoverDescription>The 3-digit security code on the back of your card.</PopoverDescription></PopoverContent></Popover>
            </span>
          </div>
        </div>
        <div>
          <FloatingInput
            id="card-holder"
            label="Name on card"
            surface="card"
            autoComplete="off"
            error={attempted && !holderValid}
            aria-invalid={attempted && !holderValid}
            aria-describedby={attempted && !holderValid ? "card-holder-error" : undefined}
            value={details.holder}
            onChange={(event) => onChange("holder", event.target.value)}
            grouped
            inputClassName="rounded-t-none rounded-b-[calc(var(--radius-control)-1px)]"
          />
        </div>
      </div>
      {((attempted && !numberValid) || (attempted && !expiryValid) || (attempted && !cvcValid) || (attempted && !holderValid)) && (
        <div className="grid gap-1 px-1">
          {attempted && !numberValid && (
            <p id="card-number-error" className="type-caption text-danger" role="alert">Check your card number.</p>
          )}
          {attempted && !expiryValid && (
            <p id="card-expiry-error" className="type-caption text-danger" role="alert">Enter a valid date (MM/YY).</p>
          )}
          {attempted && !cvcValid && (
            <p id="card-cvc-error" className="type-caption text-danger" role="alert">Enter the 3-digit code.</p>
          )}
          {attempted && !holderValid && (
            <p id="card-holder-error" className="type-caption text-danger" role="alert">Enter the name on your card.</p>
          )}
        </div>
      )}
    </form>
  )
}

export function SavedCardSection({
  card,
  cvc,
  attempted,
  onCvcChange,
  onChangeCard,
}: {
  card: SavedCard
  cvc: string
  attempted: boolean
  onCvcChange: (value: string) => void
  onChangeCard: () => void
}) {
  const cvcValid = cvc.length === 3

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <h3 className="type-section-label">Payment card</h3>
      </div>
      <button
        type="button"
        onClick={onChangeCard}
        className="flex w-full items-center gap-3 rounded-control border border-hairline bg-surface-1 px-4 py-3 text-left transition-[border-color,background-color,transform] duration-150 hover:border-hairline-strong active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-hairline-strong"
      >
        <PaymentChip>
          {card.brand === "Visa" ? (
            <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
          ) : (
            <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
          )}
        </PaymentChip>
        <div className="min-w-0 flex-1">
          <p className="type-body-medium flex min-w-0 items-baseline gap-1.5 text-foreground tabular-nums">
            <span className="truncate">{card.brand}</span>
            <span className="shrink-0">•••• {card.last4}</span>
          </p>
          <p className="type-caption mt-0.5 truncate tabular-nums">
            Exp {card.expiry}
            {card.issuer ? ` · ${card.issuer}` : ""}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-primary-text">
          <span>Change</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      </button>
      <div className="grid gap-1.5">
        <div className="relative">
          <FloatingInput
            id="saved-card-cvc"
            label="CVV / CVC"
            surface="card"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={3}
            error={attempted && !cvcValid}
            aria-invalid={attempted && !cvcValid}
            aria-describedby={attempted && !cvcValid ? "saved-card-cvc-error" : undefined}
            value={cvc}
            onChange={(event) => onCvcChange(onlyDigits(event.target.value).slice(0, 3))}
            inputClassName="pr-13"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
            <Popover>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    aria-label="What is CVV / CVC?"
                    className="flex h-7 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                }
              >
                <CvcHintMark />
              </PopoverTrigger>
              <PopoverContent side="top" align="end" className="w-56">
                <PopoverTitle>What is CVV / CVC?</PopoverTitle>
                <PopoverDescription>The 3-digit security code on the back of your card.</PopoverDescription>
              </PopoverContent>
            </Popover>
          </span>
        </div>
        {attempted && !cvcValid ? (
          <p id="saved-card-cvc-error" className="type-caption px-1 text-danger" role="alert">
            Enter the 3-digit code.
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function AmountPicker({
  amount,
  currency,
  error,
  onChange,
  direction = "deposit",
  minAmount = demoMin,
  maxAmount = demoMax,
  feeAwareMax,
  subline,
}: {
  amount: string
  currency: Currency
  error: string | null
  onChange: (value: string) => void
  direction?: TransactionDirection
  minAmount?: number
  maxAmount?: number
  feeAwareMax?: number
  subline?: ReactNode
}) {
  const numeric = Number(normalizeAmountInput(amount, CASHIER_LOCALE, currencyExponent(currency)) || "0")
  const amountId = direction === "withdrawal" ? "withdrawal-amount" : "deposit-amount"
  const label = direction === "withdrawal" ? "Withdrawal amount" : "Deposit amount"
  const effectiveMax = direction === "withdrawal" && feeAwareMax !== undefined ? Math.min(maxAmount, feeAwareMax) : maxAmount
  const presets = getValidAmountPresets(minAmount, effectiveMax)
  const hintText =
    subline ??
    (direction === "withdrawal"
      ? maxAmount > 0
        ? `Available ${formatMoney(maxAmount, currency, CASHIER_LOCALE)}, minimum ${formatMoney(minAmount, currency, CASHIER_LOCALE)}`
        : "No balance available to withdraw"
      : `Min ${formatMoney(minAmount, currency, CASHIER_LOCALE)}, max ${formatMoney(maxAmount, currency, CASHIER_LOCALE)}`)

  return (
    <div className="grid gap-3">
      <div className="grid gap-1.5">
        <CurrencyAmountField
          id={amountId}
          label={label}
          value={amount}
          currency={currency}
          error={Boolean(error)}
          variant="plain"
          describedBy={error ? `${amountId}-error` : `${amountId}-hint`}
          onChange={onChange}
        />
        {error ? (
          <p id={`${amountId}-error`} className="type-caption px-0.5 text-center text-danger" role="alert">
            {error}
          </p>
        ) : (
          <div id={`${amountId}-hint`} className="type-caption px-0.5 text-center tabular-nums">
            {hintText}
          </div>
        )}
      </div>
      {direction === "withdrawal" && feeAwareMax !== undefined && (feeAwareMax >= minAmount ? <button type="button" onClick={() => onChange(String(Number(feeAwareMax.toFixed(currencyExponent(currency)))))} className="justify-self-start rounded text-[12px] font-medium leading-4 text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Use maximum {formatMoney(feeAwareMax, currency, CASHIER_LOCALE)}</button> : <p className="text-[12px] leading-4 text-muted-foreground">Your balance does not cover the minimum withdrawal and fee. Add funds to continue.</p>)}
      {presets.length > 0 && (
        <QuickAmounts
          amounts={presets}
          format={(value) => formatNumber(value, CASHIER_LOCALE)}
          value={presets.includes(numeric) ? numeric : null}
          surface="card"
          onSelect={(value) => onChange(String(value))}
        />
      )}
    </div>
  )
}

/**
 * The single "You pay" disclosure above every deposit CTA — identical in the
 * main flow (all methods) and the repeat sheet. Fee reads "No fee" at zero.
 */
export function PayDisclosureLine({
  amountValue,
  feeAmount,
  currency,
  bonusReward,
  bonusKind,
}: {
  amountValue: number
  feeAmount: number
  currency: Currency
  bonusReward?: number
  bonusKind?: string
}) {
  const hasFee = feeAmount > 0
  const bonus = bonusReward ?? 0
  const hasBonus = bonus > 0
  /* The CTA label already carries the amount — this line renders only when it
     adds information: a fee that changes the total, or an active bonus. */
  if (!hasFee && !hasBonus) return null
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-[12px] font-medium leading-4 text-muted-foreground tabular-nums">
      {hasFee ? (
        <span>
          You pay <span className="font-semibold text-foreground">{formatCurrency(amountValue + feeAmount, currency)}</span>
          <span className="px-1 text-text-tertiary" aria-hidden="true">·</span>
          Fee {formatCurrency(feeAmount, currency)}
        </span>
      ) : null}
      {hasBonus ? (
        <span className="font-semibold text-[var(--primary-text)]">
          +{formatCurrency(bonus, currency)} {bonusKind === "freebet" ? "Freebet" : "Bonus"}
        </span>
      ) : null}
    </div>
  )
}

const withdrawalBanks = [
  { id: "mbank", name: "mBank" },
  { id: "ing", name: "ING Bank Śląski" },
  { id: "pkobp", name: "PKO Bank Polski" },
]

function detectCardBrand(digits: string) {
  if (digits.startsWith("4")) return "Visa"
  if (/^5[1-5]/.test(digits)) return "Mastercard"
  if (digits.length >= 4) {
    const prefix = Number(digits.slice(0, 4))
    if (prefix >= 2221 && prefix <= 2720) return "Mastercard"
  }
  return null
}

function maskIban(iban: string) {
  const clean = iban.replace(/\s/g, "").toUpperCase()
  if (clean.length < 8) return clean
  return `${clean.slice(0, 4)} •••• •••• ${clean.slice(-4)}`
}

/**
 * Payout card capture — only the number is needed to tokenize a destination.
 * CVC, expiry as auth and holder are deposit-only and are never collected
 * for an outgoing payout in iGaming.
 */
function PayoutCardFields({
  details,
  attempted,
  onChange,
}: {
  details: CardDetails
  attempted: boolean
  onChange: (field: keyof CardDetails, value: string) => void
}) {
  const numberValid = passesLuhn(details.number)
  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <FloatingInput
          id="payout-card-number"
          label="Card number"
          surface="card"
          inputMode="numeric"
          autoComplete="off"
          maxLength={19}
          error={attempted && !numberValid}
          aria-invalid={attempted && !numberValid}
          aria-describedby={attempted && !numberValid ? "payout-card-number-error" : "payout-card-hint"}
          value={details.number}
          onChange={(event) => onChange("number", formatCardNumber(event.target.value))}
        />
        <p id="payout-card-hint" className="type-caption text-muted-foreground">The card must be in your name and verified. We store only the last 4 digits.</p>
        {attempted && !numberValid && (
          <p id="payout-card-number-error" className="type-caption text-danger" role="alert">Check your card number.</p>
        )}
      </div>
    </div>
  )
}

/**
 * Adds a payout destination. A withdrawal must name the account the money
 * leaves, so a saved card or account is picked first and the full details are
 * only typed once.
 */
function AddWithdrawalDestination({
  kind,
  cardDetails,
  onCardChange,
  attempted,
  bank,
  onBankChange,
  iban,
  onIbanChange,
  walletEmail,
  onWalletEmailChange,
  error,
}: {
  kind: "card" | "bank" | "wallet"
  cardDetails: CardDetails
  onCardChange: (field: keyof CardDetails, value: string) => void
  attempted: boolean
  bank: string
  onBankChange: (value: string) => void
  iban: string
  onIbanChange: (value: string) => void
  walletEmail: string
  onWalletEmailChange: (value: string) => void
  error: string | null
}) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-2.5">
        {kind === "card" ? (
          <PayoutCardFields details={cardDetails} attempted={attempted} onChange={onCardChange} />
        ) : kind === "wallet" ? (
          <div className="grid gap-1.5">
            <FloatingInput
              id="withdrawal-wallet"
              label="Wallet email"
              surface="card"
              type="email"
              autoComplete="off"
              value={walletEmail}
              onChange={(event) => onWalletEmailChange(event.target.value)}
            />
            <p className="type-caption px-0.5 text-muted-foreground">Must match the email you used to deposit.</p>
          </div>
        ) : (
          <>
            <SheetPickerField
              id="withdrawal-bank"
              label="Bank"
              sheetTitle="Choose your bank"
              placeholder="Choose your bank"
              value={bank}
              options={toIdBankPickerOptions(withdrawalBanks)}
              onChange={onBankChange}
            />
            <FloatingInput
              id="withdrawal-iban"
              label="Account number (IBAN)"
              surface="card"
              autoComplete="off"
              value={iban}
              onChange={(event) => onIbanChange(event.target.value)}
              inputClassName="font-mono text-[15px] uppercase"
            />
          </>
        )}
        {error ? (
          <p className="px-0.5 text-[12px] leading-4 text-danger" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function QuickDepositSection({
  recentDeposits,
  region,
  selectedId,
  bonusOffer,
  activeBonus,
  bonusOptedIn = false,
  onOpenAll,
  onSelectRepeat,
}: {
  recentDeposits: Transaction[]
  region: Region
  selectedId?: number | null
  bonusOffer?: BonusOffer | null
  activeBonus?: ActiveBonus
  bonusOptedIn?: boolean
  onOpenAll: () => void
  onSelectRepeat: (transaction: Transaction) => void
}) {
  if (recentDeposits.length === 0) return null
  return (
    <section aria-labelledby="recent-deposits-title" className="grid min-w-0 gap-2">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-deposits-title" className="type-section-label">Quick deposit</h2>
        {recentDeposits.length > 1 ? (
          <button
            type="button"
            onClick={onOpenAll}
            className="inline-flex min-h-6 shrink-0 items-center gap-0.5 rounded text-[12px] font-medium leading-4 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            All {recentDeposits.length}
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div
        className="-mx-5 mb-[-12px] flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-5 px-5 pb-3 [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent_100%)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {recentDeposits.map((transaction, tileIndex) => {
          const method = methods.fiat.find(
            (candidate) => candidate.name === transaction.method && (candidate.regions?.includes(region) ?? true),
          )
          if (!method) return null
          const selected = selectedId === transaction.id
          const tileReward =
            bonusOffer && !activeBonus && bonusOptedIn && !bonusOffer.lockedReason
              ? calculateBonusReward(bonusOffer, transaction.amount)
              : 0
          const tileTag =
            method.id === "card"
              ? (transaction.destination ?? "•••• 4242").replace(/^(Visa|Mastercard)\s+/i, "")
              : tileIndex === 0
                ? "Last used"
                : "Instant"
          return (
            <button
              key={transaction.id}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={selected}
              onClick={() => onSelectRepeat(transaction)}
              className={cn(
                "flex w-[176px] shrink-0 snap-start flex-col justify-between gap-3 rounded-card bg-surface-2 p-3 text-left transition-[transform] duration-150 hover:bg-surface-3/60 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                selected && "ring-2 ring-inset ring-primary",
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                {method.id === "card" ? (
                  <PaymentChip>
                    {transaction.destination?.toLowerCase().includes("master") ? (
                      <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
                    ) : (
                      <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                    )}
                  </PaymentChip>
                ) : (
                  <MethodMark method={method} />
                )}
                <span className="truncate text-[12px] font-medium leading-4 text-muted-foreground tabular-nums">
                  {tileTag}
                </span>
              </span>
              <span className="flex w-full items-center justify-between gap-1.5 tabular-nums">
                <span className="truncate text-[15px] font-[var(--weight-semibold)] leading-5 tracking-[-0.006em] text-foreground">
                  {formatMoney(transaction.amount, transaction.currency, CASHIER_LOCALE)}
                </span>
                {tileReward > 0 && (
                  <RewardPill label={`+${formatMoney(tileReward, transaction.currency, CASHIER_LOCALE)}`} />
                )}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function MethodList({ methods: options, label, onSelect }: { methods: Method[]; label: string; onSelect: (id: string) => void }) {  return (
    <MethodGroup label={label}>
      {options.map((method) => (
        <MethodRow
          key={method.id}
          icon={<MethodMark method={method} />}
          title={method.name}
          description={method.detail}
          badge={
            method.badge ? (
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-primary/14 px-2.5 py-1 text-[12px] font-semibold leading-3.5 text-primary tabular-nums dark:bg-primary/20">
                {method.badge}
              </span>
            ) : undefined
          }
          variant="navigate"
          onClick={() => onSelect(method.id)}
        />
      ))}
    </MethodGroup>
  )
}

function formatDepositCta(method: Method, formattedTotal: string | null) {
  if (method.flow === "wallet") {
    return `Continue to ${method.name}`
  }
  if (method.flow === "bank") {
    return "Continue"
  }
  return formattedTotal ? `Deposit ${formattedTotal}` : "Deposit"
}

export function BlikOneClickActiveCard({
  surface = "bg-surface-2",
  onUseCodeInstead,
}: {
  surface?: string
  onUseCodeInstead?: () => void
}) {
  return (
    <div className={cn("flex items-start gap-3 rounded-card px-4 py-3 ring-1 ring-primary/50", surface)}>
      <SelectionIndicator selected className="mt-0.5" />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="type-body-medium text-foreground">BLIK 1-Click active</p>
        <p className="type-caption">Approve the prompt in your bank app — no code needed.</p>
        {onUseCodeInstead && (
          <button
            type="button"
            onClick={onUseCodeInstead}
            className="mt-1.5 inline-flex min-h-6 items-center justify-self-start rounded text-[12px] font-medium leading-4 text-primary-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Use a 6-digit code instead
          </button>
        )}
      </div>
    </div>
  )
}

export function MethodDetails({
  method,
  amount,
  currency,
  amountError,
  cardDetails,
  cardAttempted,
  saveCard,
  onSaveCardChange,
  activeSavedCard,
  savedCardsCount = 0,
  useNewCard = false,
  savedCardCvc = "",
  onSavedCardCvcChange,
  onOpenSavedCards,
  onUseSavedCard,
  onAmountChange,
  onCardChange,
  blikCode, setBlikCode, bank, setBank,
  blikOneClick = false,
  onBlikOneClickChange,
  blikOneClickActive = false,
  onUseBlikCodeInstead,
  bonusPlacement = "before-auth",
  direction = "deposit",
  minAmount = demoMin,
  maxAmount = demoMax,
  methodMaxAmount = demoMax,
  feeRate,
  feeAwareMax,
  dailyLimitInfo,
  dailyDepositLimit,
  remainingDailyLimit,
  bonusSlot,
  bonusRewardAmount,
  bonusRewardLabel,
}: {
  method: Method
  amount: string
  currency: Currency
  amountError: string | null
  cardDetails: CardDetails
  cardAttempted: boolean
  saveCard?: boolean
  onSaveCardChange?: (save: boolean) => void
  activeSavedCard?: SavedCard | null
  savedCardsCount?: number
  useNewCard?: boolean
  savedCardCvc?: string
  onSavedCardCvcChange?: (value: string) => void
  onOpenSavedCards?: () => void
  onUseSavedCard?: () => void
  onAmountChange: (value: string) => void
  onCardChange: (field: keyof CardDetails, value: string) => void
  blikCode: string
  setBlikCode: (value: string) => void
  bank: string
  setBank: (value: string) => void
  blikOneClick?: boolean
  onBlikOneClickChange?: (value: boolean) => void
  blikOneClickActive?: boolean
  onUseBlikCodeInstead?: () => void
  /** BLIK keeps the amount → code → approval group together, so its promo sits after auth. */
  bonusPlacement?: "before-auth" | "after-auth"
  direction?: TransactionDirection
  minAmount?: number
  maxAmount?: number
  methodMaxAmount?: number
  feeRate?: number
  feeAwareMax?: number
  dailyLimitInfo?: ReactNode
  dailyDepositLimit?: number
  remainingDailyLimit?: number
  bonusSlot?: ReactNode
  bonusRewardAmount?: number
  bonusRewardLabel?: string
}) {
  void dailyLimitInfo
  const amounts = demoAmounts(amount, method, currency, minAmount, methodMaxAmount, feeRate)
  const isWithdrawal = direction === "withdrawal"
  const effectiveDepositMax = isWithdrawal ? maxAmount : Math.min(methodMaxAmount, maxAmount)
  const totalLine = amounts && amounts.fee !== null
    ? `Total deducted ${formatCurrency(amounts.deposit + amounts.fee, currency)}`
    : undefined
  const limitLine: ReactNode =
    !isWithdrawal && dailyDepositLimit !== undefined && remainingDailyLimit !== undefined ? (
      <span className="inline-flex flex-wrap items-center gap-x-1">
        <span>
          Min {formatMoney(minAmount, currency, CASHIER_LOCALE)} · Max {formatMoney(effectiveDepositMax, currency, CASHIER_LOCALE)}
        </span>
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label="Daily deposit limit details"
                className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            }
          >
            <Info className="size-3" aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent side="bottom" className="w-60">
            <PopoverTitle>Daily deposit limit</PopoverTitle>
            <PopoverDescription>
              Your daily responsible play limit resets at midnight. You have {formatMoney(remainingDailyLimit, currency, CASHIER_LOCALE)} remaining out of {formatMoney(dailyDepositLimit, currency, CASHIER_LOCALE)} today.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </span>
    ) : effectiveDepositMax >= minAmount ? (
      `Min ${formatMoney(minAmount, currency, CASHIER_LOCALE)} · Max ${formatMoney(effectiveDepositMax, currency, CASHIER_LOCALE)}`
    ) : (
      `Daily limit reached (${formatMoney(effectiveDepositMax, currency, CASHIER_LOCALE)} left today)`
    )

  const hasAuthSection =
    method.flow === "blik" ||
    method.flow === "card" ||
    method.flow === "bank" ||
    method.flow === "wallet"
  const showReceiptSummary = Boolean(amounts && (isWithdrawal || amounts.fee === null || amounts.fee > 0))

  const showSavedCardForm =
    method.flow === "card" &&
    Boolean(activeSavedCard && !useNewCard && onSavedCardCvcChange && onOpenSavedCards)
  const showNewCardSaveToggle = method.flow === "card" && !showSavedCardForm
  const saveCardDisabled = savedCardsCount >= MAX_SAVED_CARDS

  return (
    <div className="grid gap-3">
      {/* 1. Amount card */}
      <FormCard>
        <AmountPicker
          amount={amount}
          currency={currency}
          error={amountError}
          onChange={onAmountChange}
          direction={direction}
          minAmount={minAmount}
          maxAmount={effectiveDepositMax}
          feeAwareMax={feeAwareMax}
          subline={isWithdrawal ? totalLine : limitLine}
        />
        {method.flow === "blik" && amounts && amounts.deposit > 3000 && (
          <InlineNotice tone="neutral" title="Your bank may limit this payment">
            BLIK limits are set by your bank. If the payment is declined, check your BLIK limit in your bank app or pay with Przelewy24.
          </InlineNotice>
        )}
      </FormCard>

      {/* 2. Bonus card — right below Amount so reward & min-deposit rules sit with amount selection. */}
      {bonusSlot && bonusPlacement === "before-auth" ? bonusSlot : null}

      {/* 3. Authorization card */}
      {hasAuthSection ? (
        <FormCard>
          {method.flow === "card" && (
            showSavedCardForm && activeSavedCard && onSavedCardCvcChange && onOpenSavedCards ? (
              <SavedCardSection
                card={activeSavedCard}
                cvc={savedCardCvc}
                attempted={cardAttempted}
                onCvcChange={onSavedCardCvcChange}
                onChangeCard={onOpenSavedCards}
              />
            ) : (
              <CardFields
                details={cardDetails}
                attempted={cardAttempted}
                onChange={onCardChange}
                canUseSavedCard={Boolean(activeSavedCard)}
                onUseSavedCard={onUseSavedCard}
              />
            )
          )}
          {method.flow === "wallet" && (
            <p className="type-caption px-0.5">
              {method.id === "applepay"
                ? "Confirm with Face ID, Touch ID, or device passcode on the next step."
                : method.id === "googlepay"
                  ? "Confirm with your saved Google Pay card on the next step."
                  : `You’ll continue to ${method.name} to complete your ${isWithdrawal ? "withdrawal" : "payment"}.`}
            </p>
          )}
          {method.flow === "bank" && (
            <div className="grid gap-1.5">
              <SheetPickerField
                id="bank-choice"
                label="Bank"
                sheetTitle="Choose your bank"
                placeholder="Choose your bank"
                value={bank}
                options={toBankPickerOptions(method.id === "p24" ? p24Banks : depositBanks)}
                surface="card"
                onChange={setBank}
              />
              <p className="type-caption">
                {method.id === "p24" ? `You’ll continue to Przelewy24${bank ? ` with ${bank}` : ""} to confirm your ${isWithdrawal ? "withdrawal" : "payment"}.` : `Continue to your bank to confirm your ${isWithdrawal ? "withdrawal" : "payment"}.`}
              </p>
            </div>
          )}
          {method.flow === "blik" && (
            blikOneClickActive ? (
              <BlikOneClickActiveCard surface="bg-surface-1 dark:bg-surface-3" onUseCodeInstead={onUseBlikCodeInstead} />
            ) : (
              <div className="grid gap-1.5">
                <CodeInput
                  id="blik-code"
                  label="6-digit BLIK code"
                  placeholder="6-digit BLIK code"
                  aria-describedby="blik-code-hint"
                  value={blikCode}
                  onChange={setBlikCode}
                  surface="card"
                />
                {blikCode.length === 6 ? (
                  <p id="blik-code-hint" className="type-caption px-0.5 font-medium text-foreground">
                    Code added. Tap Deposit, then approve in your bank app.
                  </p>
                ) : (
                  <p id="blik-code-hint" className="type-caption px-0.5 text-muted-foreground">
                    Enter the code from your bank app. Codes expire after 2 minutes.
                  </p>
                )}
              </div>
            )
          )}
        </FormCard>
      ) : null}

      {/* 4. Save preference card */}
      {showNewCardSaveToggle && (
        <ToggleCard
          id="save-card-toggle"
          label="Save card for later"
          description={
            saveCardDisabled
              ? "10 saved cards limit reached. Remove a card in Saved cards to save this one."
              : "Faster deposits next time. CVV still required."
          }
          checked={Boolean(saveCard)}
          disabled={saveCardDisabled}
          onCheckedChange={onSaveCardChange}
        />
      )}
      {method.flow === "blik" && !blikOneClickActive && onBlikOneClickChange && (
        <ToggleCard
          id="blik-one-click-toggle"
          label="Save BLIK 1-Click"
          description="One tap next time. Your bank confirms."
          checked={blikOneClick}
          onCheckedChange={onBlikOneClickChange}
        />
      )}

      {bonusSlot && bonusPlacement === "after-auth" ? bonusSlot : null}

      {/* 4. Receipt summary (shown only when fee applies or on withdrawals) */}
      {showReceiptSummary && amounts && (
        <SummaryList variant="receipt">
          <SummaryRow label={isWithdrawal ? "You withdraw" : "You receive"} value={formatCurrency(amounts.deposit, currency)} />
          {!isWithdrawal && bonusRewardAmount && bonusRewardAmount > 0 ? (
            <SummaryRow
              label={bonusRewardLabel ?? "Bonus"}
              value={`+${formatCurrency(bonusRewardAmount, currency)}`}
            />
          ) : null}
          {isWithdrawal && <SummaryRow label="Destination" value={method.name} />}
          <SummaryRow
            label="Fee"
            value={amounts.fee === null ? "Determined by provider" : formatCurrency(amounts.fee, currency)}
          />
          <SummaryRow label={isWithdrawal ? "Total deducted" : "Total to pay"} value={amounts.fee === null ? "Determined by provider" : formatCurrency(amounts.deposit + amounts.fee, currency)} emphasis />
        </SummaryList>
      )}
    </div>
  )
}

export function SegmentedTabs<T extends string>({
  value,
  options,
  ariaLabel,
  onChange,
  size = "md",
  variant = "primary",
  className,
}: {
  value: T
  options: readonly [{ value: T; label: string }, { value: T; label: string }]
  ariaLabel: string
  onChange: (value: T) => void
  /** "sm" = compact in-card pair (transaction card Status/Details tabs). */
  size?: "md" | "sm"
  /** "neutral" = ink active pill instead of primary blue — for surfaces that
   *  already carry semantic color (status screens: one color per signal). */
  variant?: "primary" | "neutral"
  className?: string
}) {
  const onKey = (e: React.KeyboardEvent) => {
    const idx = options.findIndex((option) => option.value === value)
    if (idx === -1) return
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      onChange(options[(idx + 1) % 2].value)
    }
  }
  const activeSecond = options[1].value === value
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={onKey}
      className={cn(
        "relative grid grid-cols-2 rounded-[var(--radius-button,999px)] bg-well p-1",
        size === "sm" ? "h-9" : "h-11 w-[240px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[calc(var(--radius-button,999px)-2px)] shadow-none transition-transform duration-150 ease-out",
          variant === "neutral" ? "bg-background" : "bg-[var(--button-bg-primary)]",
          activeSecond ? "translate-x-full" : "translate-x-0",
        )}
      />
      {options.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 h-full min-w-0 truncate rounded-[calc(var(--radius-button,999px)-2px)] bg-transparent px-4 text-[13px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? cn("font-semibold", variant === "neutral" ? "text-foreground" : "text-[var(--button-text-primary)]")
                : "font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function DirectionTabs({ mode, onChange, className }: { mode: Mode; onChange: (mode: Mode) => void; className?: string }) {
  return (
    <SegmentedTabs
      value={mode}
      ariaLabel="Cashier direction"
      options={[
        { value: "deposit", label: "Deposit" },
        { value: "withdrawal", label: "Withdraw" },
      ]}
      onChange={onChange}
      className={className}
    />
  )
}

function CancelDepositAction({
  onCheck,
  onConfirm,
  locale = "en-GB",
  visible = true,
  direction = "deposit",
  amountLabel,
  destinationLabel,
  compact = false,
  variant = "secondary",
  size = "md",
  fullWidth,
  className,
}: {
  onCheck: () => Promise<boolean>
  onConfirm: () => Promise<boolean>
  locale?: CashierLocale
  visible?: boolean
  direction?: TransactionDirection
  amountLabel?: string
  destinationLabel?: string
  compact?: boolean
  variant?: "primary" | "secondary" | "danger" | "ghost"
  size?: "sm" | "md" | "lg"
  fullWidth?: boolean
  className?: string
}) {
  const copy = blikCopy[locale]
  const isWithdrawal = direction === "withdrawal"
  const [open, setOpen] = useState(false)
  const [checking, setChecking] = useState(false)
  const [canCancel, setCanCancel] = useState(false)
  const [canceling, setCanceling] = useState(false)
  const [error, setError] = useState(false)
  const start = async () => {
    setChecking(true)
    setCanCancel(false)
    setError(false)
    setOpen(true)
    try { setCanCancel(await onCheck()) } catch { setCanCancel(false) }
    finally { setChecking(false) }
  }
  const close = () => {
    if (canceling) return
    setOpen(false)
  }
  const confirm = async () => {
    setCanceling(true)
    setError(false)
    try {
      if (await onConfirm()) setOpen(false)
      else setError(true)
    } catch { setError(true) }
    finally { setCanceling(false) }
  }
  const openLabel = isWithdrawal ? "Cancel withdrawal" : copy.cancelOpen
  const checkingTitle = isWithdrawal ? "Checking withdrawal status" : copy.cancelChecking
  const checkingBody = isWithdrawal
    ? "Confirming whether this payout is still in review."
    : copy.cancelCheckingBody
  const title = checking
    ? checkingTitle
    : canCancel
      ? isWithdrawal
        ? "Cancel this withdrawal?"
        : copy.cancelTitle
      : isWithdrawal
        ? "Already sent for payout"
        : copy.cancelBlocked
  const body = checking
    ? checkingBody
    : canCancel
      ? isWithdrawal
        ? `${amountLabel ?? "This withdrawal"} hasn't been sent to ${destinationLabel ?? "your account"} yet. Canceling returns the full amount to your balance immediately.`
        : copy.cancelBody
      : isWithdrawal
        ? `This withdrawal has already been sent to ${destinationLabel ?? "your account"} and can't be canceled.`
        : copy.cancelBlockedBody
  const confirmLabel = isWithdrawal ? "Cancel & return funds" : copy.cancelOpen
  const keepLabel = isWithdrawal ? "Keep waiting" : copy.cancelKeep
  const errorLabel = isWithdrawal
    ? "Couldn't cancel this withdrawal. Refresh its status or contact support."
    : copy.cancelError

  return <>
    {visible && (
      <ActionButton
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        className={cn(compact && "px-3 text-[13px]", className)}
        onClick={start}
      >
        {openLabel}
      </ActionButton>
    )}
    <CashierSheet
      open={open}
      title={title}
      onClose={close}
      compact
      footer={
        <div className="grid gap-2">
          {isWithdrawal && canCancel ? (
            <>
              <ActionButton variant="primary" loading={canceling} loadingLabel={copy.cancelProgress} disabled={checking || canceling} onClick={confirm}>{confirmLabel}</ActionButton>
              <ActionButton variant="secondary" disabled={checking || canceling} onClick={close}>{keepLabel}</ActionButton>
            </>
          ) : (
            <>
              <ActionButton loading={checking} loadingLabel={checkingTitle} disabled={checking || canceling} onClick={close}>{checking || canCancel ? keepLabel : copy.cancelGotIt}</ActionButton>
              {canCancel && <ActionButton variant="danger" loading={canceling} loadingLabel={copy.cancelProgress} disabled={checking || canceling} onClick={confirm}>{confirmLabel}</ActionButton>}
            </>
          )}
        </div>
      }
    >
      <p className="type-subhead text-muted-foreground">{body}</p>
      {error && <InlineNotice tone="danger" title={errorLabel} className="mt-3" />}
    </CashierSheet>
  </>
}

type StatusRingTone = "warning" | "success" | "error" | "neutral"

/** 24px tone ring leading status rows: green check, orange clock, red x,
 *  neutral x on surface-3. Shared by the activity rows and the transaction card. */
function StatusRingGlyph({ tone }: { tone: StatusRingTone }) {
  const Icon = tone === "success" ? Check : tone === "warning" ? Clock : X
  const badge =
    tone === "success"
      ? "bg-success-solid text-white"
      : tone === "warning"
        ? "bg-warning-solid text-white"
        : tone === "error"
          ? "bg-danger-solid text-white"
          : "bg-neutral-solid text-white"
  return (
    <span
      className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", badge)}
      aria-hidden="true"
    >
      <Icon className="size-3.5 stroke-[2.5]" />
    </span>
  )
}

/** MoonPay-style transaction card for the payment-status screen: one surface
 *  with an always-visible progress line (tone ring + step copy), then
 *  Status/Details segmented tabs — the live timeline on Status, the receipt
 *  rows on Details. Replaces the stacked timeline card + receipt card. */
export function TransactionTabsCard({
  statusTab,
  detailsTab,
}: {
  statusTab: ReactNode
  detailsTab: ReactNode
}) {
  const [tab, setTab] = useState<"status" | "details">("status")
  return (
    <div className="overflow-hidden rounded-card bg-surface-2 p-4">
      {/* MoonPay anatomy: the card opens straight onto the tabs — no header
          line. The timeline already says which step we're on, and the hero
          already says what to do next; a "Step 2 of 3" title would duplicate
          both. */}
      <SegmentedTabs
        value={tab}
        size="sm"
        variant="neutral"
        ariaLabel="Transaction views"
        options={[
          { value: "status", label: "Status" },
          { value: "details", label: "Details" },
        ]}
        onChange={setTab}
        className="w-full"
      />
      <div className="mt-4">{tab === "status" ? statusTab : detailsTab}</div>
    </div>
  )
}

export function ExtendableStatusBar({
  title,
  subtitle,
  ringTone,
  timeline,
  cancelable,
  direction = "deposit",
  amountLabel,
  destinationLabel,
  expanded: controlledExpanded,
  onExpandChange,
  onOpenFull,
  onCancel,
  onCheckCancel,
  onContactSupport,
  mode = "home",
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  ringTone: "warning" | "success" | "error" | "neutral"
  timeline: ReactNode
  reference?: string
  cancelable?: boolean
  direction?: TransactionDirection
  amountLabel?: string
  destinationLabel?: string
  expanded?: boolean
  onExpandChange?: (open: boolean) => void
  onOpenFull?: () => void
  onCancel?: () => Promise<boolean>
  onCheckCancel?: () => Promise<boolean>
  onContactSupport?: () => void
  mode?: "home" | "status"
  className?: string
}) {
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(false)
  const expanded = controlledExpanded ?? uncontrolledExpanded
  const toggleExpanded = () => {
    const next = !expanded
    if (controlledExpanded === undefined) setUncontrolledExpanded(next)
    onExpandChange?.(next)
  }

  const statusGlyph = <StatusRingGlyph tone={ringTone} />

  return (
    <div
      className={cn(
        "overflow-hidden rounded-card bg-surface-2 transition-[background-color] duration-150",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={toggleExpanded}
        className={cn(
          "w-full bg-transparent px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          expanded ? "dark:bg-surface-3/45" : "dark:hover:bg-surface-3/30",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-3">
            {statusGlyph}
            <span className="min-w-0">
              <span className="type-body-medium block truncate text-foreground tabular-nums">{title}</span>
              {subtitle ? (
                <span className="type-subtitle mt-0.5 block truncate">{subtitle}</span>
              ) : null}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-[var(--weight-medium)] text-primary">
            <span>{expanded ? "Hide" : "View"}</span>
            <ChevronDown
              className={cn("size-4 transition-transform duration-150", expanded && "rotate-180")}
              aria-hidden="true"
            />
          </span>
        </div>
      </button>

      {expanded ? (
        <>
          <div className="mx-4 h-px bg-foreground/[0.045] dark:bg-hairline" aria-hidden="true" />
          <div className="p-4">
            {timeline}
            {mode === "home" && ((cancelable && onCancel && onCheckCancel) || Boolean(onContactSupport) || (Boolean(onOpenFull) && direction !== "withdrawal")) ? (
              <div className="mt-4 grid gap-2">
                {cancelable && onCancel && onCheckCancel ? (
                  <CancelDepositAction
                    visible
                    variant="danger"
                    size="md"
                    fullWidth
                    direction={direction}
                    amountLabel={amountLabel}
                    destinationLabel={destinationLabel}
                    onCheck={onCheckCancel}
                    onConfirm={onCancel}
                  />
                ) : null}
                {onContactSupport ? (
                  <SupportButton variant="secondary" size="md" onClick={onContactSupport} />
                ) : null}
                {onOpenFull && direction !== "withdrawal" ? (
                  <ActionButton variant="secondary" size="md" onClick={onOpenFull}>
                    View full status
                  </ActionButton>
                ) : null}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}

type CopyReferenceCopy = {
  reference: string
  copyReference: string
  copiedReference: string
  copyFailed: string
}

export function CopyReference({ reference, copy, className, inline = false }: { reference: string; copy: CopyReferenceCopy; className?: string; inline?: boolean }) {
  const [copyStatus, setCopyStatus] = useState("")
  const copied = copyStatus === copy.copiedReference
  const button = <button type="button" aria-label={copy.copyReference} onClick={async () => {
    try {
      await navigator.clipboard.writeText(reference)
      setCopyStatus(copy.copiedReference)
      window.setTimeout(() => setCopyStatus(""), 2000)
    } catch { setCopyStatus(copy.copyFailed) }
  }} className={cn("flex shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95", inline ? "size-8" : "size-11")}>
    {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
  </button>
  if (inline) return <span className={cn("flex min-w-0 items-center gap-1", className)}>
    <span className="type-mono text-foreground">{reference}</span>
    {button}
    <span role="status" className="sr-only">{copyStatus}</span>
  </span>
  return <div className={cn("grid gap-1", className)}>
    <span className="text-[12px] leading-4 text-muted-foreground">{copy.reference}</span>
    <span className="flex min-w-0 items-center gap-2">
      <span className="type-mono min-w-0 flex-1 break-all text-foreground">{reference}</span>
      {button}
    </span>
    <span role="status" className="sr-only">{copyStatus}</span>
  </div>
}

type WithdrawalStepState = "complete" | "current" | "failed" | "canceled" | "expired" | "unreached" | "upcoming"

function WithdrawalTimeline({
  status,
  flow,
  cancelable,
  destination,
  eta,
  declineReason,
}: {
  status: Exclude<PaymentStatus, "idle">
  flow?: PaymentFlow
  cancelable?: boolean
  destination?: string
  eta?: string
  declineReason?: Transaction["declineReason"]
}) {
  const completed = status === "success"
  const failed = status === "failed"
  const canceled = status === "canceled"
  const expired = status === "expired"
  const terminal = failed || canceled || expired
  const currentIndex = completed ? 2 : 1
  const confirmedDetail =
    flow === "card"
      ? "Released to your card issuer."
      : flow === "wallet"
        ? "Delivered to your wallet."
        : "Transferred to your bank."
  const step2Title = completed
    ? "Payout sent"
    : canceled
      ? "Withdrawal canceled"
      : failed
        ? declineReason === "card"
          ? "Payout declined"
          : "Payout not completed"
        : expired
          ? "Request expired"
          : status === "unknown"
            ? "Checking payout status"
            : cancelable
              ? "Reviewing payout"
              : flow === "card"
                ? "Sending to card"
                : flow === "wallet"
                  ? "Sending to wallet"
                  : "Sending to bank"
  const step2Detail = completed
    ? confirmedDetail
    : canceled
      ? "Stopped before the payout was sent."
      : failed
        ? declineReason === "card"
          ? "This card doesn't support payouts."
          : declineReason === "provider"
            ? "The payment provider couldn't complete this transfer."
            : "The payout couldn't be completed."
        : expired
          ? "No confirmation received in time."
          : status === "unknown"
            ? "Waiting for a status update from the provider."
            : cancelable
              ? "You can still cancel before it's sent."
              : flow === "card"
                ? "Waiting for your card issuer to post the funds."
                : flow === "wallet"
                  ? `Transferring${destination ? ` to ${destination}` : " to your wallet"}.`
                  : `Transferring${destination ? ` to ${destination}` : " to your bank"}.`
  const step3Title = completed
    ? destination
      ? `Sent to ${destination}`
      : "Payout complete"
    : terminal
      ? "Returned to your balance"
      : destination
        ? `Arrives at ${destination}`
        : flow === "card"
          ? "Arrives on your card"
          : flow === "wallet"
            ? "Arrives in your wallet"
            : "Arrives in your bank"
  const step3Detail = completed
    ? "Your withdrawal is complete."
    : terminal
      ? "Available to play or withdraw."
      : eta
        ? formatArrivalLine(eta)
        : flow === "bank"
          ? "Usually 1–2 business days."
          : "Timing depends on your provider."
  const steps = [
    {
      title: "Withdrawal requested",
      detail: completed
        ? "Submitted and approved."
        : terminal
          ? "Request received."
          : cancelable
            ? "Reserved from your playable balance."
            : "Approved and reserved from your balance.",
    },
    {
      title: step2Title,
      detail: step2Detail,
    },
    {
      title: step3Title,
      detail: step3Detail,
    },
  ]
  return <ol className="grid" aria-label="Withdrawal status">{steps.map((step, index) => {
    const state: WithdrawalStepState = completed
      ? "complete"
      : index < currentIndex
        ? "complete"
        : index === currentIndex
          ? failed
            ? "failed"
            : canceled
              ? "canceled"
              : expired
                ? "expired"
                : "current"
          : terminal
            ? "unreached"
            : "upcoming"
    return <DepositTimelineStep key={`${index}-${step.title}`} title={step.title} detail={step.detail} state={state} current={state === "current"} connector={index < steps.length - 1} />
  })}</ol>
}

function formatArrivalLine(eta: string) {
  const lower = eta.toLowerCase()
  if (lower.startsWith("up to")) return `Expected within ${lower.slice(6)}.`
  if (lower.startsWith("after")) return `Arrives ${lower}.`
  return `Arrives in ${lower}.`
}

export function PaymentStatusPanel({
  status,
  method,
  amount,
  currency,
  onChooseAnother,
  delayed = false,
  onViewTransactions,
  onContactSupport,
  transaction,
  onCancel,
  onCheckCancel,
  locale = "en-GB",
  showActions = true,
  direction = "deposit",
}: {
  status: Exclude<PaymentStatus, "idle">
  method: Method | undefined
  amount: number
  currency: Currency
  onChooseAnother: () => void
  delayed?: boolean
  onViewTransactions?: () => void
  onContactSupport?: () => void
  transaction?: Transaction
  onCancel?: () => Promise<boolean>
  onCheckCancel?: () => Promise<boolean>
  locale?: CashierLocale
  showActions?: boolean
  direction?: TransactionDirection
}) {
  const copy = blikCopy[locale]
  const isWithdrawal = direction === "withdrawal"
  const headingRef = useRef<HTMLHeadingElement>(null)
  const charged = transaction?.chargeState === "charged"
  const notCharged = transaction?.chargeState === "not_charged"
  const isBlikMethod = method?.flow === "blik" || (!method?.flow && transaction?.method === "BLIK")
  const providerName = method?.name ?? transaction?.method ?? "your provider"

  // Specific decline titles keep the hero scannable while freeing the single
  // description line to reassure the player that no funds were taken.
  const failedTitle =
    transaction?.declineReason === "bank"
      ? copy.declinedBankTitle
      : transaction?.declineReason === "funds"
        ? copy.declinedFundsTitle
        : transaction?.declineReason === "card"
          ? copy.declinedCardTitle
          : transaction?.declineReason === "provider"
            ? copy.declinedProviderTitle
            : transaction?.declineReason === "technical"
              ? copy.declinedTechnicalTitle
              : copy.failedTitle
  const failedBody =
    transaction?.declineReason === "bank"
      ? copy.declinedBankBody
      : transaction?.declineReason === "funds"
        ? copy.declinedFundsBody
        : transaction?.declineReason === "card"
          ? copy.declinedCardBody
          : transaction?.declineReason === "provider"
            ? copy.declinedProviderBody
            : transaction?.declineReason === "technical"
              ? copy.declinedTechnicalBody
              : copy.failedGenericBody
  const checkingDepositBody =
    method?.flow === "card"
      ? "Confirming with your card issuer. Please don't pay again yet."
      : method?.flow === "wallet"
        ? `Confirming with ${providerName}. Please don't pay again yet.`
        : copy.checkingBody

  const headingTone = status === "success" ? "success" : status === "failed" ? "error" : status === "canceled" || status === "expired" ? "neutral" : "warning"
  // The fee row is always shown when the transaction is known: the fee was
  // quoted before commit, so hiding it afterwards reads as if the fee
  // disappeared. Label and value only — no detail line, so the receipt
  // stays compact and every state renders the same shape.


  const isBlikCountdown = !isWithdrawal && method?.flow === "blik" && status === "pending" && !delayed
  const [blikSecondsLeft, setBlikSecondsLeft] = useState(120)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [status])

  // Anchor the countdown to the transaction's own deadline, not to when this
  // panel mounted, so reopening a pending deposit from History shows the real
  // remaining time instead of a fresh 02:00.
  useEffect(() => {
    if (!isBlikCountdown) return
    const created = transaction?.createdAt ? Date.parse(transaction.createdAt) : NaN
    const deadline = transaction?.expiresAt
      ? Date.parse(transaction.expiresAt)
      : Number.isFinite(created)
        ? created + BLIK_APPROVAL_WINDOW_MS
        : Date.now() + BLIK_APPROVAL_WINDOW_MS
    const tick = () => setBlikSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [isBlikCountdown, transaction?.id, transaction?.expiresAt, transaction?.createdAt])

  const blikCountdownFormatted = `${String(Math.floor(blikSecondsLeft / 60)).padStart(2, "0")}:${String(blikSecondsLeft % 60).padStart(2, "0")}`
  const formattedHero = formatCurrency(amount, currency)
  const destinationDisplay = isWithdrawal
    ? transaction?.destination ?? method?.name ?? "—"
    : method?.name ?? "—"
  const isFailedOrCanceled = status === "failed" || status === "canceled" || status === "expired"
  const heroTitle = isWithdrawal
    ? `${formattedHero} withdrawal`
    : `${status === "success" ? "+" : ""}${formattedHero} deposit`

  const heroDescription = isWithdrawal
    ? {
        pending: transaction?.cancelable
          ? `In review. ${transaction?.eta ? formatArrivalLine(transaction.eta) : "You can still cancel it."}`
          : `Sent to ${destinationDisplay}. ${transaction?.eta ? formatArrivalLine(transaction.eta) : "Processing settlement."}`,
        success: `Sent to ${destinationDisplay}. ${transaction?.eta ? formatArrivalLine(transaction.eta) : "Funds should appear shortly."}`,
        failed:
          transaction?.declineReason === "card"
            ? "Card can't receive payouts. Full amount returned to your balance."
            : transaction?.declineReason === "provider"
              ? "Payout couldn't be processed. Full amount returned to your balance."
              : "Withdrawal unsuccessful. Full amount returned to your balance.",
        canceled: "Withdrawal canceled. Full amount returned to your balance.",
        expired: "Withdrawal expired. Full amount returned to your balance.",
        unknown: "Checking payout status. Your funds are safe.",
      }[status]
    : {
        pending: delayed
          ? "Taking longer than usual. Please don't try again yet."
          : method?.flow === "card"
            ? "Complete 3D Secure in your banking app."
            : method?.flow === "bank"
              ? "Confirm the transfer in your bank to finish."
              : method?.flow === "wallet"
                ? `Waiting for ${providerName} to confirm.`
                : undefined,
        success: "Added to your balance.",
        failed: charged
          ? "Deposit not credited."
          : notCharged
            ? `${failedTitle}. You weren't charged.`
            : `${failedTitle}. ${failedBody}`,
        canceled: notCharged
          ? "Deposit canceled. You weren't charged."
          : "Deposit canceled before completion.",
        expired: notCharged
          ? isBlikMethod
            ? "BLIK code expired. You weren't charged."
            : "Confirmation timed out. You weren't charged."
          : isBlikMethod
            ? "Your BLIK code expired before approval."
            : "Confirmation wasn't completed in time.",
        unknown: checkingDepositBody,
      }[status]

  return (
    <div className="grid gap-4">
      {/* Announce state changes (including the pending→delayed flip, which keeps
          the same `status`) without reading the ticking countdown every second. */}
      <p role="status" className="sr-only">
        {heroTitle}
        {heroDescription ? `. ${heroDescription}` : ""}
      </p>
      <div className="flex flex-col items-center pt-2 text-center">
        {/* MoonPay-style 2-level hero: clean single-glyph badge → high-contrast
            Title ("50 PLN deposit" / "50 PLN withdrawal") → one muted
            description line directly underneath. */}
        <StatusBadge
          tone={headingTone}
          icon={status === "pending" || status === "unknown" ? Clock : status === "canceled" ? X : undefined}
        />
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={isBlikCountdown ? "blik-approval-countdown" : undefined}
          className="mt-3 text-[22px] font-[var(--weight-semibold)] leading-7 tracking-[-0.015em] text-foreground tabular-nums outline-none"
        >
          {heroTitle}
        </h2>
        <div className="mt-1.5 flex min-h-[40px] items-start justify-center">
          {isBlikCountdown ? (
            <p id="blik-approval-countdown" className="max-w-[32ch] text-[15px] leading-5 text-muted-foreground">
              Approve in your bank app ·{" "}
              <span className="font-[var(--weight-semibold)] text-foreground tabular-nums">{blikCountdownFormatted}</span>
            </p>
          ) : heroDescription ? (
            <p className="max-w-[32ch] text-[15px] leading-5 text-pretty text-muted-foreground">
              {heroDescription}
            </p>
          ) : null}
        </div>
      </div>

      {!isWithdrawal && charged && status !== "success" && <InlineNotice tone="warning" title={copy.chargedWarningTitle}>{copy.chargedWarningBody}</InlineNotice>}

      <TransactionTabsCard
        key={status}
        statusTab={
          <>
            {isWithdrawal ? (
              <WithdrawalTimeline
                status={status}
                flow={method?.flow}
                cancelable={transaction?.cancelable}
                destination={transaction?.destination}
                eta={transaction?.eta}
                declineReason={transaction?.declineReason}
              />
            ) : (
              <DepositTimeline kind="fiat" status={status} method={method?.name} flow={method?.flow as "card" | "wallet" | "bank" | "blik" | undefined} declineReason={transaction?.declineReason} chargeState={transaction?.chargeState} locale={locale} delayed={delayed} />
            )}
            {!isWithdrawal && status === "pending" && notCharged ? (
              <p className="type-subtitle mt-4 text-center text-pretty">
                {delayed
                  ? "No charge confirmed yet — we'll keep checking automatically."
                  : "You haven't been charged yet — we'll update this automatically."}
              </p>
            ) : null}
          </>
        }
        detailsTab={
          <SummaryList variant="bare">
            {isFailedOrCanceled && (isWithdrawal || charged || notCharged) && (
              <SummaryRow
                label={isWithdrawal ? "Balance" : "Charged"}
                value={
                  isWithdrawal
                    ? "Returned to balance"
                    : charged
                      ? formattedHero
                      : formatCurrency(0, currency)
                }
                emphasis
              />
            )}
            <SummaryRow
              label={isWithdrawal ? "Destination" : copy.method}
              value={destinationDisplay}
            />
            {status === "success" && transaction?.bonusAwarded ? (
              <SummaryRow
                label={`${transaction.bonusLabel ?? "Bonus"} added`}
                value={`+${formatCurrency(transaction.bonusAwarded, currency)}`}
              />
            ) : null}
            {status === "success" && transaction?.oneClickSaved ? (
              <SummaryRow label="BLIK 1-Click" value="Saved" />
            ) : null}
            {isWithdrawal && !isFailedOrCanceled && transaction?.eta && <SummaryRow label="Arrives" value={transaction.eta} />}
            {transaction && !isFailedOrCanceled && (
              <SummaryRow
                label="Fee"
                value={
                  transaction.fee === null || transaction.fee === undefined
                    ? "Calculated by provider"
                    : transaction.fee === 0
                      ? "No fee"
                      : formatCurrency(transaction.fee, currency)
                }
              />
            )}
            {transaction && <SummaryRow label={copy.date} value={formatTransactionDate(transaction.createdAt, locale)} />}
            {/* The live countdown already carries the deadline; a second
                "Expires" receipt row would duplicate it. */}
            {!isWithdrawal && status === "pending" && transaction?.expiresAt && !isBlikCountdown && <SummaryRow label="Expires" value={formatTransactionDate(transaction.expiresAt, locale)} />}
            {transaction && <SummaryRow label={copy.reference} value={<CopyReference inline reference={transaction.reference} copy={copy} />} />}
          </SummaryList>
        }
      />

      {showActions && status === "pending" && (
        <div className="grid gap-2">
          {((isWithdrawal && status === "pending") || transaction?.cancelable) && onCancel && onCheckCancel ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <CancelDepositAction
                visible
                variant={isWithdrawal ? "primary" : "danger"}
                size="sm"
                direction={direction}
                amountLabel={formattedHero}
                destinationLabel={destinationDisplay}
                onCheck={onCheckCancel}
                onConfirm={onCancel}
                locale={locale}
              />
              {onContactSupport && (
                <SupportButton
                  label={copy.contactSupport}
                  variant="secondary"
                  size="sm"
                  onClick={onContactSupport}
                />
              )}
            </div>
          ) : (
            onContactSupport && (
              <SupportButton
                label={copy.contactSupport}
                variant="secondary"
                onClick={onContactSupport}
              />
            )
          )}
          {!isWithdrawal && delayed && transaction && onViewTransactions && (
            <ActionButton variant="secondary" onClick={onViewTransactions}>{copy.viewTransaction}</ActionButton>
          )}
        </div>
      )}
      {showActions && (status === "success" || status === "unknown") && transaction && onViewTransactions && <ActionButton variant="secondary" onClick={onViewTransactions}>{copy.viewTransaction}</ActionButton>}
      {showActions && status === "success" && <ActionButton variant="secondary" onClick={onChooseAnother}>{isWithdrawal ? "Make another withdrawal" : copy.anotherDeposit}</ActionButton>}
      {showActions && isFailedOrCanceled && <ActionButton variant="secondary" onClick={onChooseAnother}>{copy.chooseMethod}</ActionButton>}
      {showActions && (status === "failed" || status === "expired") && onContactSupport && <SupportButton label={copy.contactSupport} variant="secondary" onClick={onContactSupport} />}
    </div>
  )
}

export default function App({ initialMethod = null, initialStatus = "idle", initialDelayed = false, initialChargeState, initialDeclineReason, initialTransactions, initialBalance, initialView = "deposit", initialHistoryState = "ready", initialDetailTransaction = null, initialMode = "deposit", initialSavedCards = DEFAULT_SAVED_CARDS, initialHistoryFilter, initialRedirecting = false, bonusOffer, initialBonusOptedIn = false, activeBonus, licenseMode, platform, kycStatus = "verified", initialKycStep, dailyDepositLimit, onBonusOptInChange, onBonusTerms, onReturnToGame, onContactSupport, onCancelDeposit, onCheckCancelDeposit, hideComplianceFooter = false }: { initialMethod?: string | null; initialStatus?: PaymentStatus; initialDelayed?: boolean; initialChargeState?: Transaction["chargeState"]; initialDeclineReason?: Transaction["declineReason"]; initialTransactions?: Transaction[]; initialBalance?: number; initialView?: "deposit" | "transactions"; initialHistoryState?: "ready" | "loading" | "error"; initialDetailTransaction?: number | null; initialMode?: Mode; initialSavedCards?: SavedCard[]; initialHistoryFilter?: HistoryFilter; initialRedirecting?: boolean; bonusOffer?: BonusOffer | null; initialBonusOptedIn?: boolean; activeBonus?: ActiveBonus; licenseMode?: LicenseMode; platform?: "ios" | "android"; kycStatus?: KycStatus; initialKycStep?: KycStep; dailyDepositLimit?: number; onBonusOptInChange?: (optedIn: boolean) => void; onBonusTerms?: () => void; onReturnToGame?: () => void; onContactSupport?: (context: SupportContext) => void; onCancelDeposit?: (transaction: Transaction) => Promise<boolean>; onCheckCancelDeposit?: (transaction: Transaction) => Promise<Transaction>; hideComplianceFooter?: boolean } = {}) {
  const effectivePlatform: "ios" | "android" = platform ?? (initialMethod === "googlepay" ? "android" : "ios")
  const effectiveLicenseMode: LicenseMode = licenseMode ?? (
    initialMethod === "paysafecard" ||
    initialMethod === "trustly" ||
    initialMethod === "skrill" ||
    initialMethod === "neteller" ||
    ((initialMode === "withdrawal" || initialStatus !== "idle") && initialMethod === "card")
      ? "international"
      : "pl-licensed"
  )
  const [kycState, setKycState] = useState<KycStatus>(kycStatus)
  const [bonusOptedIn, setBonusOptedIn] = useState(initialBonusOptedIn)
  const handleBonusOptInChange = (next: boolean) => {
    setBonusOptedIn(next)
    onBonusOptInChange?.(next)
  }
  const [kycFlowOpen, setKycFlowOpen] = useState(Boolean(initialKycStep))
  const [responsiblePlayOpen, setResponsiblePlayOpen] = useState(false)
  const [playerProtectionOpen, setPlayerProtectionOpen] = useState(false)
  const [kycSubmission, setKycSubmission] = useState<KycSubmission | null>(null)
  const [blikOneClick, setBlikOneClick] = useState(false)
  const [blikOneClickSaved, setBlikOneClickSaved] = useState(false)
  const [useBlikCodeOnce, setUseBlikCodeOnce] = useState(false)
  const blikOneClickReady = blikOneClickSaved && !useBlikCodeOnce
  const [mode, setMode] = useState<Mode>(initialMethod?.startsWith("withdraw-") ? "withdrawal" : initialMode)
  const [headerScrolled, setHeaderScrolled] = useState(false)
  const [heroBalanceScrolled, setHeroBalanceScrolled] = useState(false)
  const resetScrollFlags = () => {
    setHeaderScrolled(false)
    setHeroBalanceScrolled(false)
  }
  const onContentScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const top = event.currentTarget.scrollTop
    setHeaderScrolled(top > 4)
    setHeroBalanceScrolled(top > 40)
  }
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [savedCards, setSavedCards] = useState<SavedCard[]>(initialSavedCards)
  const [selectedSavedCardId, setSelectedSavedCardId] = useState<string | null>(() => {
    const valid = initialSavedCards.filter((card) => !card.expired)
    return (valid.find((card) => card.lastUsed) ?? valid[0])?.id ?? null
  })
  const [useNewCard, setUseNewCard] = useState(false)
  const [savedCardCvc, setSavedCardCvc] = useState("")
  const [savedCardsSheetOpen, setSavedCardsSheetOpen] = useState(false)
  const [otherMethodsSheetOpen, setOtherMethodsSheetOpen] = useState(false)
  const [quickDepositSheetOpen, setQuickDepositSheetOpen] = useState(false)
  const [editingSavedCards, setEditingSavedCards] = useState(false)
  const [pendingRemoveCardId, setPendingRemoveCardId] = useState<string | null>(null)
  const [savedDestinations, setSavedDestinations] = useState<WithdrawalDestination[]>(() => [
    ...initialSavedCards.map((card) => ({
      id: `dest-${card.id}`,
      methodId: "card",
      title: `${card.brand} •••• ${card.last4}`,
      subtitle: `Exp ${card.expiry}${card.issuer ? ` · ${card.issuer}` : ` · ${card.holder}`}`,
      disabled: Boolean(card.expired),
      statusLabel: card.expired ? "Expired" : undefined,
    })),
    { id: "dest-elixir-1", methodId: "express-elixir", title: "mBank", subtitle: "PL61 •••• •••• 2874" },
    { id: "dest-bank-1", methodId: "bank-transfer", title: "mBank", subtitle: "PL61 •••• •••• 2874" },
  ])
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null)
  const [addingDestination, setAddingDestination] = useState(false)
  const [destinationError, setDestinationError] = useState<string | null>(null)
  const [iban, setIban] = useState("")
  const [walletEmail, setWalletEmail] = useState("")
  const [failingCard, setFailingCard] = useState(false)
  const region: Region = "PL"
  const [currency, setCurrency] = useState<Currency>("PLN")
  const [blikCode, setBlikCode] = useState("")
  const [bank, setBank] = useState("")
  const [selected, setSelected] = useState<string | null>(initialMethod)
  const [isOpen, setIsOpen] = useState(true)
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(initialStatus)
  // Redirect interstitial phase for redirect-based flows (bank transfer / P24).
  const [bankRedirectPhase, setBankRedirectPhase] = useState<"idle" | "active" | "done">("idle")
  const [view, setView] = useState<"deposit" | "transactions">(initialView)
  const [historyState, setHistoryState] = useState<"ready" | "loading" | "error">(initialHistoryState)
  const hasInitialTransaction = initialStatus !== "idle"
  const [transactions, setTransactions] = useState<Transaction[]>(() => initialTransactions ?? (hasInitialTransaction ? [{ id: 1, reference: "TXN-4F82B1C9", createdAt: new Date().toISOString(), method: initialMethod === "card" ? "Card" : "BLIK", amount: 50, fee: 0, currency: "PLN", status: initialStatus as Exclude<PaymentStatus, "idle">, delayed: initialDelayed, chargeState: initialStatus === "success" ? "charged" : initialChargeState, declineReason: initialDeclineReason, cancelable: initialStatus === "pending" && Boolean(onCancelDeposit && onCheckCancelDeposit), expiresAt: initialMethod === "blik" && initialStatus === "pending" ? new Date(Date.now() + BLIK_APPROVAL_WINDOW_MS).toISOString() : undefined }] : []))
  const transactionsRef = useRef(transactions)
  useEffect(() => { transactionsRef.current = transactions }, [transactions])
  // `initialBalance` is the player's balance when the widget opened. The
  // transaction list is scoped to this session, so adding the two keeps the
  // header honest in the outcome fixtures and lets an integration pass the
  // real account balance instead of relying on the visible history.
  const balance = (initialBalance ?? 0) + transactions
    .filter((transaction) => transaction.currency === currency)
    .reduce((total, transaction) => {
      // iGaming: pending withdrawals lock the funds immediately.
      const locked = transaction.direction === "withdrawal" && (transaction.status === "pending" || transaction.status === "unknown")
      const settled = transaction.status === "success"
      if (transaction.direction === "withdrawal") {
        if (settled || locked) return total - transaction.amount - (transaction.fee ?? 0)
        return total
      }
      return settled ? total + transaction.amount : total
    }, 0)
  const [activeTransaction, setActiveTransaction] = useState<number | null>(hasInitialTransaction ? 1 : null)
  const [detailTransaction, setDetailTransaction] = useState<number | null>(initialDetailTransaction)
  const activeTransactionRef = useRef<number | null>(hasInitialTransaction ? 1 : null)
  // The ref mirrors the state so the provider callbacks always read the
  // transaction that is actually running, never a stale closure.
  useEffect(() => { activeTransactionRef.current = activeTransaction }, [activeTransaction])
  const nextTransactionId = useRef(Math.max(hasInitialTransaction ? 1 : 0, ...(initialTransactions ?? []).map((transaction) => transaction.id)))
  const paymentTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())
  useEffect(() => {
    const timers = paymentTimers.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])
  const [supportContext, setSupportContext] = useState<SupportContext | null>(null)
  const [supportSent, setSupportSent] = useState(false)
  const [homeToast, setHomeToast] = useState<string | null>(null)
  const showToast = (message: string) => {
    setHomeToast(message)
    window.setTimeout(() => {
      setHomeToast((current) => (current === message ? null : current))
    }, 3000)
  }
  const triggerSupport = (context: SupportContext) => {
    if (onContactSupport) {
      onContactSupport(context)
      return
    }
    setSupportSent(false)
    setSupportContext(context)
  }
  // Provider deadlines: pending deposits with `expiresAt` flip to "expired"
  // on their own when the deadline passes; the live countdown UI lives in PaymentStatusPanel.
  // BLIK always has a deadline, even if the provider hydrates a pending
  // transaction without `expiresAt`; fall back to its 2-minute window.
  const blikDeadline = (transaction: Transaction) => {
    if (transaction.expiresAt) return Date.parse(transaction.expiresAt)
    return transaction.method === "BLIK" ? Date.parse(transaction.createdAt) + BLIK_APPROVAL_WINDOW_MS : NaN
  }
  const hasExpiring = transactions.some((transaction) => transaction.status === "pending" && Number.isFinite(blikDeadline(transaction)))
  useEffect(() => {
    if (!hasExpiring) return
    const interval = window.setInterval(() => {
      const now = Date.now()
      const due = transactionsRef.current.filter((transaction) => transaction.status === "pending" && Number.isFinite(blikDeadline(transaction)) && blikDeadline(transaction) <= now)
      if (due.length === 0) return
      const dueIds = due.map((transaction) => transaction.id)
      setTransactions((current) => current.map((transaction) => dueIds.includes(transaction.id) && transaction.status === "pending" ? { ...transaction, status: "expired", cancelable: false } : transaction))
      if (activeTransactionRef.current !== null && dueIds.includes(activeTransactionRef.current)) setPaymentStatus("expired")
    }, 1000)
    return () => window.clearInterval(interval)
  }, [hasExpiring])
  const [amount, setAmount] = useState(initialMode === "withdrawal" || initialMethod?.startsWith("withdraw-") ? "" : "100")
  const [cardDetails, setCardDetails] = useState<CardDetails>(emptyCard)
  const [cardAttempted, setCardAttempted] = useState(false)
  const [saveCard, setSaveCard] = useState(false)
  // Repeat deposit: opens a compact CashierSheet with the preset amount
  // summary, collapsible amount editor, and fresh secret confirmation field.
  const [repeatForm, setRepeatForm] = useState<{ id: number; cvc: string; code: string; bank: string; amount: string; attempted: boolean } | null>(null)
  const successfulDeposits = transactions.filter(
    (transaction) => transaction.direction !== "withdrawal" && transaction.status === "success",
  )
  /** Same-method rule: only methods the player actually deposited with are eligible. */
  const usedWithdrawalMethods = new Set(
    successfulDeposits
      .map((transaction) => withdrawalMethodIdByDepositName[transaction.method])
      .filter((id): id is string => Boolean(id)),
  )
  const hasSuccessfulDeposit = successfulDeposits.length > 0
  const hasEligibleWithdrawalCard = savedCards.some((card) => !card.expired)
  const availableMethods =
    mode === "withdrawal"
      ? effectiveLicenseMode === "pl-licensed"
        ? plLicensedWithdrawalMethods.filter(
            (method) => method.id !== "card" || hasEligibleWithdrawalCard || initialMethod === "card",
          )
        : withdrawalMethods.filter(
            (method) =>
              method.regions?.includes(region) &&
              (usedWithdrawalMethods.has(method.id) || (method.id === "card" && (hasEligibleWithdrawalCard || initialMethod === "card"))),
          )
      : methods.fiat
          .filter((method) => method.regions?.includes(region))
          .filter((method) => effectiveLicenseMode !== "pl-licensed" || plLicensedDepositIds.has(method.id))
          .map((method) =>
            effectiveLicenseMode === "pl-licensed" && plLicensedDepositDetails[method.id]
              ? { ...method, detail: plLicensedDepositDetails[method.id], feeRate: 0 }
              : method,
          )
  const selectedMethod = availableMethods.find((method) => method.id === selected)
  // Show the redirect interstitial for redirect-based flows while the provider
  // hands off to the bank; auto-resolves so the pending status takes over.
  // initialRedirecting holds it statically for previews (stories, scenarios).
  useEffect(() => {
    const redirectFlow = selectedMethod?.flow === "bank" || (initialRedirecting && paymentStatus !== "idle")
    if (paymentStatus === "idle" || !redirectFlow) {
      setBankRedirectPhase("idle")
      return
    }
    if (paymentStatus === "pending" && bankRedirectPhase === "idle") {
      setBankRedirectPhase("active")
      if (initialRedirecting) return
      const timer = setTimeout(() => setBankRedirectPhase("done"), 2200)
      return () => clearTimeout(timer)
    }
  }, [paymentStatus, selectedMethod?.flow, bankRedirectPhase, initialRedirecting])
  const fiatGroups = getFiatGroups(region, effectiveLicenseMode, effectivePlatform)
  // Repeat deposit candidates: the 3 most recent settled fiat deposits
  // whose method is still offered in this region.
  const recentDeposits = transactions
    .filter((transaction) => transaction.direction !== "withdrawal" && transaction.status === "success" && methods.fiat.some((candidate) => candidate.name === transaction.method && (candidate.regions?.includes(region) ?? true) && (effectiveLicenseMode !== "pl-licensed" || plLicensedDepositIds.has(candidate.id))))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const todayKey = new Date().toISOString().slice(0, 10)
  const todayDeposited = transactions
    .filter((transaction) => transaction.direction !== "withdrawal" && transaction.status === "success" && transaction.currency === currency && transaction.createdAt.slice(0, 10) === todayKey)
    .reduce((sum, transaction) => sum + transaction.amount, 0)
  const remainingDailyLimit = dailyDepositLimit !== undefined ? Math.max(0, dailyDepositLimit - todayDeposited) : undefined
  const openRepeatTransaction = recentDeposits.find((transaction) => transaction.id === repeatForm?.id)
  const openRepeatMethod = openRepeatTransaction ? methods.fiat.find((candidate) => candidate.name === openRepeatTransaction.method && (candidate.regions?.includes(region) ?? true)) : undefined
  const isPlTempAccount = effectiveLicenseMode === "pl-licensed" && kycState !== "verified"
  const rawOpenRepeatLimits = getMethodLimits(openRepeatMethod, "deposit", effectiveLicenseMode)
  const openRepeatLimits = isPlTempAccount
    ? { ...rawOpenRepeatLimits, max: Math.min(rawOpenRepeatLimits.max, 5000) }
    : rawOpenRepeatLimits
  const openRepeatParsed = repeatForm && openRepeatTransaction
    ? Number(normalizeAmountInput(repeatForm.amount, CASHIER_LOCALE, currencyExponent(openRepeatTransaction.currency)) || "0")
    : 0
  const openRepeatAmountSyntaxValid = repeatForm && openRepeatTransaction
    ? new RegExp(`^\\d+(?:\\.\\d{0,${currencyExponent(openRepeatTransaction.currency)}})?$`).test(
        normalizeAmountInput(repeatForm.amount, CASHIER_LOCALE, currencyExponent(openRepeatTransaction.currency)),
      )
    : false
  const openRepeatExceedsDailyLimit = remainingDailyLimit !== undefined && openRepeatParsed > remainingDailyLimit + 0.0001
  const openRepeatEffectiveMax = remainingDailyLimit !== undefined ? Math.min(openRepeatLimits.max, remainingDailyLimit) : openRepeatLimits.max
  const openRepeatOutOfRange = openRepeatParsed < openRepeatLimits.min || openRepeatParsed > openRepeatLimits.max || openRepeatExceedsDailyLimit
  const openRepeatAmountValid = openRepeatAmountSyntaxValid && !openRepeatOutOfRange && openRepeatParsed > 0
  const openRepeatFeeRate = getMethodFeeRate(openRepeatMethod, "deposit", effectiveLicenseMode)
  const openRepeatFeeAmount =
    openRepeatTransaction && openRepeatAmountValid && openRepeatFeeRate !== undefined
      ? roundToExponent(openRepeatParsed * openRepeatFeeRate, currencyExponent(openRepeatTransaction.currency))
      : 0
  const openRepeatFormattedTotal =
    openRepeatTransaction && openRepeatMethod && openRepeatAmountValid && openRepeatFeeRate !== undefined
      ? formatMoney(openRepeatParsed + openRepeatFeeAmount, openRepeatTransaction.currency, CASHIER_LOCALE)
      : null
  const openRepeatConfirmationReady = Boolean(
    repeatForm &&
      openRepeatMethod &&
      (openRepeatMethod.flow === "card"
        ? repeatForm.cvc.length === 3
        : openRepeatMethod.flow === "blik"
          ? blikOneClickReady || repeatForm.code.length === 6
          : openRepeatMethod.flow === "bank"
            ? Boolean(repeatForm.bank)
            : true),
  )
  const openRepeatSubmitDisabled = !openRepeatAmountValid || !openRepeatConfirmationReady
  const openRepeatBonusReward =
    openRepeatAmountValid && bonusOffer && !activeBonus && bonusOptedIn && !bonusOffer.lockedReason
      ? calculateBonusReward(bonusOffer, openRepeatParsed)
      : 0
  const openRepeatCtaLabel = openRepeatMethod
    ? formatDepositCta(openRepeatMethod, openRepeatFormattedTotal)
    : "Deposit"
  const canonicalAmount = normalizeAmountInput(amount, CASHIER_LOCALE, currencyExponent(currency))
  const parsedAmount = Number(canonicalAmount || "0")
  const amountSyntaxValid = new RegExp(`^\\d+(?:\\.\\d{0,${currencyExponent(currency)}})?$`).test(canonicalAmount)
  const { min: methodMin, max: rawMethodMax } = getMethodLimits(selectedMethod, mode, effectiveLicenseMode)
  const methodMax = mode === "deposit" && isPlTempAccount ? Math.min(rawMethodMax, 5000) : rawMethodMax
  const feeRate = getMethodFeeRate(selectedMethod, mode, effectiveLicenseMode)
  const estimatedFee = selectedMethod && feeRate !== undefined ? roundToExponent(parsedAmount * feeRate, currencyExponent(currency)) : 0
  const withdrawalTotal = parsedAmount + estimatedFee
  const feeAwareMax = Math.min(
    methodMax,
    roundToExponent(feeRate === undefined || feeRate >= 1 ? 0 : Math.max(0, balance) / (1 + feeRate), currencyExponent(currency)),
  )
  const activeBonusRequired = activeBonus
    ? activeBonus.offer.wageringBasis === "bonus"
      ? activeBonus.bonusAmount * activeBonus.offer.wageringMultiplier
      : (activeBonus.bonusAmount + activeBonus.depositAmount) * activeBonus.offer.wageringMultiplier
    : 0
  const activeBonusRemaining = activeBonus ? Math.max(0, activeBonusRequired - activeBonus.contributed) : 0
  const openRepeatPresets = getValidAmountPresets(
    openRepeatLimits.min,
    openRepeatEffectiveMax,
  )
  const emptyWithdrawal =
    mode === "withdrawal" &&
    paymentStatus === "idle" &&
    ((!hasSuccessfulDeposit && !(initialBalance && initialBalance > 0)) || balance <= 0)
  const amountValid =
    amountSyntaxValid &&
    parsedAmount >= methodMin &&
    parsedAmount <= methodMax &&
    (mode !== "deposit" || remainingDailyLimit === undefined || parsedAmount <= remainingDailyLimit + 0.0001) &&
    (mode !== "withdrawal" || withdrawalTotal <= balance + 0.0001)
  const amountError = (() => {
    if (amount.length === 0) return null
    if (!amountSyntaxValid) return `Enter an amount with up to ${currencyExponent(currency)} decimal places.`
    if (parsedAmount < methodMin) return `The minimum is ${formatMoney(methodMin, currency, CASHIER_LOCALE)}.`
    if (parsedAmount > methodMax) return `The maximum is ${formatMoney(methodMax, currency, CASHIER_LOCALE)}.`
    if (mode === "deposit" && remainingDailyLimit !== undefined && parsedAmount > remainingDailyLimit + 0.0001) {
      return `Exceeds your daily deposit limit (${formatMoney(remainingDailyLimit, currency, CASHIER_LOCALE)} remaining today).`
    }
    if (mode === "withdrawal" && withdrawalTotal > balance + 0.0001) {
      return "Amount and fee exceed your available balance."
    }
    return null
  })()
  const activeValidSavedCards = [
    ...savedCards.filter((card) => !card.expired && card.lastUsed),
    ...savedCards.filter((card) => !card.expired && !card.lastUsed),
  ]
  const expiredSavedCards = savedCards.filter((card) => card.expired)
  const activeSavedCard =
    activeValidSavedCards.find((card) => card.id === selectedSavedCardId) ??
    activeValidSavedCards[0] ??
    null
  const usingSavedCard = Boolean(activeSavedCard) && !useNewCard

  const cardReady = usingSavedCard
    ? savedCardCvc.length === 3
    : passesLuhn(cardDetails.number) &&
      hasValidExpiry(cardDetails.expiry) &&
      cardDetails.cvc.length === 3 &&
      cardDetails.holder.trim().length >= 2

  const payoutCardReady = passesLuhn(cardDetails.number)

  const resetSelection = () => {
    resetScrollFlags()
    setSelected(null)
    setPaymentStatus("idle")
    setCardDetails(emptyCard)
    setCardAttempted(false)
    setSavedCardCvc("")
    setUseNewCard(false)
    setSavedCardsSheetOpen(false)
    setOtherMethodsSheetOpen(false)
    setEditingSavedCards(false)
    setPendingRemoveCardId(null)
    setRepeatForm(null)
    setBlikCode("")
    setUseBlikCodeOnce(false)
    setBank("")
    setActiveTransaction(null)
  }

  const selectMethod = (id: string) => {
    resetScrollFlags()
    setSelected(id)
    if (mode === "withdrawal") {
      setAmount("")
      setAddingDestination(false)
      setDestinationError(null)
      setSelectedDestinationId(null)
      setIban("")
    }
    if (id === "blik" || id === "bank-transfer" || id === "p24" || id === "trustly" || id === "paysafecard") setCurrency("PLN")
    setBlikCode("")
    setUseBlikCodeOnce(false)
    setBank("")
    setPaymentStatus("idle")
    setCardAttempted(false)
    setCardDetails(emptyCard)
    setSavedCardCvc("")
    setUseNewCard(false)
    setSavedCardsSheetOpen(false)
    setOtherMethodsSheetOpen(false)
    setEditingSavedCards(false)
    setPendingRemoveCardId(null)
    setRepeatForm(null)
  }

  const startPayment = () => {
    if (!selectedMethod || !amountValid) return

    // Withdrawals are committed from the withdrawal flow, which owns the
    // destination, the amount and the review step.
    if (mode === "withdrawal") return

    if (selectedMethod.flow === "blik" && !blikOneClickReady && blikCode.length !== 6) return
    if (selectedMethod.flow === "bank" && !bank) return
    if (selectedMethod.flow === "card" && !cardReady) {
      setCardAttempted(true)
      const firstInvalid = usingSavedCard
        ? "saved-card-cvc"
        : !passesLuhn(cardDetails.number)
          ? "card-number"
          : !hasValidExpiry(cardDetails.expiry)
            ? "card-expiry"
            : cardDetails.cvc.length !== 3
              ? "card-cvc"
              : "card-holder"
      document.getElementById(firstInvalid)?.focus()
      return
    }
    setPaymentStatus("pending")
    const id = ++nextTransactionId.current
    const amounts = demoAmounts(amount, selectedMethod, currency, methodMin, methodMax, feeRate)
    const submittedDigits = onlyDigits(cardDetails.number)
    const submittedCardBrand: SavedCard["brand"] = detectCardBrand(submittedDigits) === "Mastercard" ? "Mastercard" : "Visa"
    const submittedCardLast4 = submittedDigits.slice(-4)
    const cardDestinationLabel =
      usingSavedCard && activeSavedCard
        ? `${activeSavedCard.brand} •••• ${activeSavedCard.last4}`
        : `${submittedCardBrand} •••• ${submittedCardLast4}`
    const usedSavedCardId = usingSavedCard && activeSavedCard ? activeSavedCard.id : null
    const shouldSaveNewCard =
      selectedMethod.flow === "card" &&
      !usingSavedCard &&
      saveCard &&
      savedCards.length < MAX_SAVED_CARDS
    const newSavedCardSnapshot: SavedCard | null = shouldSaveNewCard
      ? {
          id: `card-${crypto.randomUUID().slice(0, 8)}`,
          brand: submittedCardBrand,
          last4: submittedCardLast4,
          expiry: cardDetails.expiry,
          holder: cardDetails.holder.trim(),
          lastUsed: true,
        }
      : null
    const shouldSaveOneClick = selectedMethod.flow === "blik" && !blikOneClickReady && blikOneClick
    const bonusAwarded = bonusOffer && !activeBonus && bonusOptedIn && !bonusOffer.lockedReason
      ? calculateBonusReward(bonusOffer, parsedAmount)
      : 0
    setTransactions((current) => [
      {
        id,
        reference: `TXN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        method: selectedMethod.name,
        amount: parsedAmount,
        fee: amounts?.fee ?? null,
        currency,
        status: "pending",
        destination: selectedMethod.flow === "card" ? cardDestinationLabel : undefined,
        chargeState: "unknown",
        cancelable: true,
        expiresAt: selectedMethod.flow === "blik" ? new Date(Date.now() + BLIK_APPROVAL_WINDOW_MS).toISOString() : undefined,
        bonusAwarded: bonusAwarded > 0 ? bonusAwarded : undefined,
        bonusLabel: bonusOffer?.kind === "freebet" ? "Freebet" : "Bonus",
        oneClickSaved: shouldSaveOneClick || undefined,
      },
      ...current,
    ])
    setActiveTransaction(id)
    activeTransactionRef.current = id
    if (selectedMethod.flow === "blik" || selectedMethod.flow === "card" || selectedMethod.flow === "bank" || selectedMethod.flow === "wallet") {
      const delayed = selectedMethod.flow === "blik" && !blikOneClickReady && blikCode === "111111"
      const result: "success" | "failed" = selectedMethod.flow === "blik"
        ? (!blikOneClickReady && blikCode === "000000" ? "failed" : "success")
        : selectedMethod.flow === "card"
          ? (!usingSavedCard && submittedDigits === "4000000000000002" ? "failed" : "success")
          : "success"
      const timer = setTimeout(() => {
        if (!delayed && activeTransactionRef.current === id) setPaymentStatus(result)
        if (!delayed && result === "success" && shouldSaveOneClick) setBlikOneClickSaved(true)
        if (!delayed && result === "success") {
          if (newSavedCardSnapshot) {
            setSavedCards((current) => [
              newSavedCardSnapshot,
              ...current.map((card) => ({ ...card, lastUsed: false })),
            ])
            setSelectedSavedCardId(newSavedCardSnapshot.id)
            setUseNewCard(false)
            setSavedDestinations((current) => [
              {
                id: `dest-${newSavedCardSnapshot.id}`,
                methodId: "card",
                title: `${newSavedCardSnapshot.brand} •••• ${newSavedCardSnapshot.last4}`,
                subtitle: `Exp ${newSavedCardSnapshot.expiry} · ${newSavedCardSnapshot.holder}`,
              },
              ...current,
            ])
          } else if (usedSavedCardId) {
            setSavedCards((current) =>
              current.map((card) => ({ ...card, lastUsed: card.id === usedSavedCardId })),
            )
          }
        }
        setTransactions((current) => current.map((transaction) => transaction.id === id && transaction.status === "pending" ? delayed ? { ...transaction, delayed: true } : { ...transaction, status: result, cancelable: false, chargeState: result === "success" ? "charged" : "not_charged" } : transaction))
        paymentTimers.current.delete(id)
      }, delayed ? 5000 : 4000)
      paymentTimers.current.set(id, timer)
    }
    setBlikCode("")
    setCardDetails(emptyCard)
    setSavedCardCvc("")
    setCardAttempted(false)
  }

  const withdrawalFlowMethods: WithdrawalMethodOption[] =
    selectedMethod && mode === "withdrawal"
      ? [
          {
            id: selectedMethod.id,
            name: selectedMethod.name,
            description: selectedMethod.detail,
            eta: selectedMethod.eta ?? "",
            feeRate: effectiveLicenseMode === "pl-licensed" ? 0 : (selectedMethod.feeRate ?? demoFeeRates[selectedMethod.id] ?? 0),
            icon: (selectedMethod.Icon ?? Wallet) as typeof Wallet,
            brand:
              selectedMethod.id === "blik"
                ? ("blik" as const)
                : selectedMethod.id === "revolut"
                  ? ("revolut" as const)
                  : selectedMethod.flow === "card"
                    ? ("card" as const)
                    : undefined,
            flow:
              selectedMethod.flow === "card"
                ? "card"
                : selectedMethod.flow === "wallet"
                  ? "wallet"
                  : "bank",
          },
        ]
      : []

  const saveWithdrawalDestination = () => {
    if (!selectedMethod) return

    if (selectedMethod.flow === "card") {
      if (!payoutCardReady) {
        setCardAttempted(true)
        setDestinationError("Check the card number before saving.")
        return
      }
      const digits = onlyDigits(cardDetails.number)
      const brand = detectCardBrand(digits) ?? "Card"
      const id = `dest-card-${crypto.randomUUID().slice(0, 8)}`
      setSavedDestinations((current) => [
        ...current,
        {
          id,
          methodId: selectedMethod.id,
          title: `${brand} •••• ${digits.slice(-4)}`,
          subtitle: "Verified payout card",
        },
      ])
      setSelectedDestinationId(id)
      setFailingCard(false)
    } else if (selectedMethod.flow === "wallet") {
      const email = walletEmail.trim()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setDestinationError("Enter the wallet email you used to deposit.")
        return
      }
      const id = `dest-wallet-${crypto.randomUUID().slice(0, 8)}`
      setSavedDestinations((current) => [
        ...current,
        { id, methodId: selectedMethod.id, title: selectedMethod.name, subtitle: email },
      ])
      setSelectedDestinationId(id)
    } else {
      if (!bank) {
        setDestinationError("Choose your bank.")
        return
      }
      if (!isValidIban(iban, effectiveLicenseMode === "pl-licensed")) {
        setDestinationError(
          effectiveLicenseMode === "pl-licensed"
            ? "Enter a valid Polish IBAN (PL followed by 26 digits)."
            : "Enter a valid IBAN (PL 28 chars or DE 22 chars).",
        )
        return
      }
      const id = `dest-bank-${crypto.randomUUID().slice(0, 8)}`
      const bankName = withdrawalBanks.find((option) => option.id === bank)?.name ?? "Bank account"
      setSavedDestinations((current) => [
        ...current,
        { id, methodId: selectedMethod.id, title: bankName, subtitle: maskIban(iban) },
      ])
      setSelectedDestinationId(id)
    }

    setAddingDestination(false)
    setDestinationError(null)
    setCardAttempted(false)
    setCardDetails(emptyCard)
    setIban("")
    setWalletEmail("")
  }

  const openAddingDestination = () => {
    setDestinationError(null)
    setCardAttempted(false)
    setCardDetails(emptyCard)
    setIban("")
    setWalletEmail("")
    setBank("")
    // The sheet derives open from the slot, so the form must be reset before it mounts.
    setAddingDestination(true)
  }

  const cancelAddingDestination = () => {
    setAddingDestination(false)
    setDestinationError(null)
    setCardAttempted(false)
    setCardDetails(emptyCard)
    setIban("")
    setWalletEmail("")
    setBank("")
  }

  const startWithdrawal = (details: WithdrawalConfirmation) => {
    setPaymentStatus("pending")
    const id = ++nextTransactionId.current
    const pendingMs = selectedMethod?.id === "bank-transfer" ? 18000 : 8000
    setTransactions((current) => [
      {
        id,
        reference: `TXN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        method: details.methodName,
        amount: details.amount,
        fee: details.fee,
        currency,
        status: "pending",
        direction: "withdrawal",
        destination: details.destinationTitle,
        eta: selectedMethod?.eta,
        chargeState: "not_charged",
        cancelable: true,
      },
      ...current,
    ])
    setActiveTransaction(id)
    activeTransactionRef.current = id
    const timer = setTimeout(() => {
      const result = failingCard ? "failed" : "success"
      if (activeTransactionRef.current === id) setPaymentStatus(result)
      setTransactions((current) =>
        current.map((transaction) =>
          transaction.id === id && transaction.status === "pending"
            ? {
                ...transaction,
                status: result,
                declineReason: result === "failed" ? (failingCard ? "card" : "provider") : undefined,
                cancelable: false,
              }
            : transaction,
        ),
      )
      paymentTimers.current.delete(id)
    }, pendingMs)
    paymentTimers.current.set(id, timer)
  }

  const cancelPayment = async (id: number): Promise<boolean> => {
    const transaction = transactionsRef.current.find((item) => item.id === id)
    if (transaction?.status !== "pending" || !transaction.cancelable) return false
    if (onCancelDeposit) {
      const canceled = await onCancelDeposit(transaction)
      if (!canceled || transactionsRef.current.find((item) => item.id === id)?.status !== "pending") return false
    }
    const existingTimer = paymentTimers.current.get(id)
    if (existingTimer) {
      clearTimeout(existingTimer)
      paymentTimers.current.delete(id)
    }
    if (activeTransactionRef.current === id) {
      setPaymentStatus("canceled")
    }
    setTransactions((current) => current.map((item) => item.id === id && item.status === "pending" ? { ...item, status: "canceled", cancelable: false } : item))
    showToast(
      transaction.direction === "withdrawal"
        ? `${formatCurrency(transaction.amount + (transaction.fee ?? 0), transaction.currency)} returned to your balance.`
        : "Deposit canceled. You weren't charged.",
    )
    return true
  }

  const checkCancellation = async (id: number): Promise<boolean> => {
    const transaction = transactionsRef.current.find((item) => item.id === id)
    if (!transaction) return false
    if (onCheckCancelDeposit) {
      const refreshed = await onCheckCancelDeposit(transaction)
      if (refreshed.id !== id) return false
      transactionsRef.current = transactionsRef.current.map((item) => item.id === id ? refreshed : item)
      setTransactions(transactionsRef.current)
      if (activeTransactionRef.current === id && refreshed.status !== "pending") setPaymentStatus(refreshed.status)
      return refreshed.status === "pending" && refreshed.cancelable === true && refreshed.chargeState === "not_charged"
    }
    return transaction.status === "pending" && transaction.cancelable === true
  }

  const returnToGame = () => { onReturnToGame?.(); setIsOpen(false) }

  const openStatus = (transaction: Transaction) => {
    const method = [...methods.fiat, ...plLicensedWithdrawalMethods, ...withdrawalMethods].find((candidate) => candidate.name === transaction.method && (candidate.regions?.includes(region) ?? true))
    if (!method) return
    setMode(transaction.direction === "withdrawal" ? "withdrawal" : "deposit")
    setSelected(method.id)
    setPaymentStatus(transaction.status)
    setActiveTransaction(transaction.id)
    activeTransactionRef.current = transaction.id
    setAmount(String(transaction.amount))
    setCurrency(transaction.currency)
    setDetailTransaction(null)
    setView("deposit")
  }

  const toggleRepeat = (transaction: Transaction) => {
    setUseBlikCodeOnce(false)
    setRepeatForm((current) =>
      current?.id === transaction.id
        ? null
        : { id: transaction.id, cvc: "", code: "", bank: "", amount: String(transaction.amount), attempted: false },
    )
  }

  // Repeat deposit, committed from the expanded card: the past method
  // is reused with a user-editable amount (so 75 can become 500),
  // secrets are always entered fresh unless BLIK 1-Click is saved.
  const commitRepeat = (transaction: Transaction, method: Method) => {
    if (!repeatForm) return
    const repeatUsesBlik1Click = method.flow === "blik" && blikOneClickReady
    const repeatValid = method.flow === "card"
      ? repeatForm.cvc.length === 3
      : method.flow === "blik"
        ? repeatUsesBlik1Click || repeatForm.code.length === 6
        : method.flow === "bank"
          ? Boolean(repeatForm.bank)
          : true
    const rawRepeatLimits = getMethodLimits(method, "deposit", effectiveLicenseMode)
    const repeatLimits = isPlTempAccount
      ? { ...rawRepeatLimits, max: Math.min(rawRepeatLimits.max, 5000) }
      : rawRepeatLimits
    const repeatFeeRate = getMethodFeeRate(method, "deposit", effectiveLicenseMode)
    const repeatAmount = Number(normalizeAmountInput(repeatForm.amount, CASHIER_LOCALE, currencyExponent(transaction.currency)) || "0")
    const repeatAmountSyntaxValid = new RegExp(`^\\d+(?:\\.\\d{0,${currencyExponent(transaction.currency)}})?$`).test(normalizeAmountInput(repeatForm.amount, CASHIER_LOCALE, currencyExponent(transaction.currency)))
    const repeatAmountValid =
      repeatAmountSyntaxValid &&
      repeatAmount >= repeatLimits.min &&
      repeatAmount <= repeatLimits.max &&
      (remainingDailyLimit === undefined || repeatAmount <= remainingDailyLimit + 0.0001)
    if (!repeatValid || !repeatAmountValid) {
      setRepeatForm({ ...repeatForm, attempted: true })
      document.getElementById(!repeatAmountValid ? `repeat-amount-${transaction.id}` : method.flow === "card" ? `repeat-cvc-${transaction.id}` : method.flow === "blik" ? `repeat-code-${transaction.id}` : `repeat-bank-${transaction.id}`)?.focus()
      return
    }
    setMode("deposit")
    setSelected(method.id)
    setAmount(String(repeatAmount))
    setCurrency(transaction.currency)
    setBlikCode(repeatUsesBlik1Click ? "" : repeatForm.code)
    setBank(repeatForm.bank)
    setPaymentStatus("pending")
    const id = ++nextTransactionId.current
    const amounts = demoAmounts(String(repeatAmount), method, transaction.currency, repeatLimits.min, repeatLimits.max, repeatFeeRate)
    const bonusAwarded = bonusOffer && !activeBonus && bonusOptedIn && !bonusOffer.lockedReason
      ? calculateBonusReward(bonusOffer, repeatAmount)
      : 0
    const repeatDestination = method.flow === "card" ? transaction.destination : undefined
    setTransactions((current) => [
      {
        id,
        reference: `TXN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        method: method.name,
        amount: repeatAmount,
        fee: amounts?.fee ?? null,
        currency: transaction.currency,
        status: "pending",
        destination: repeatDestination,
        chargeState: "unknown",
        cancelable: true,
        expiresAt: method.flow === "blik" ? new Date(Date.now() + BLIK_APPROVAL_WINDOW_MS).toISOString() : undefined,
        bonusAwarded: bonusAwarded > 0 ? bonusAwarded : undefined,
        bonusLabel: bonusOffer?.kind === "freebet" ? "Freebet" : "Bonus",
      },
      ...current,
    ])
    setActiveTransaction(id)
    activeTransactionRef.current = id
    const delayed = method.flow === "blik" && !repeatUsesBlik1Click && repeatForm.code === "111111"
    const result: "success" | "failed" = method.flow === "blik" && !repeatUsesBlik1Click && repeatForm.code === "000000" ? "failed" : "success"
    const timer = setTimeout(() => {
      if (!delayed && activeTransactionRef.current === id) setPaymentStatus(result)
      if (!delayed && result === "success" && repeatDestination) {
        setSavedCards((current) =>
          current.map((card) => ({
            ...card,
            lastUsed: `${card.brand} •••• ${card.last4}` === repeatDestination,
          })),
        )
      }
      setTransactions((current) => current.map((item) => item.id === id && item.status === "pending" ? delayed ? { ...item, delayed: true } : { ...item, status: result, cancelable: false, chargeState: result === "success" ? "charged" : "not_charged" } : item))
      paymentTimers.current.delete(id)
    }, delayed ? 5000 : 4000)
    paymentTimers.current.set(id, timer)
    setRepeatForm(null)
    setDetailTransaction(null)
    setView("deposit")
  }

  const retryHistory = () => {
    setHistoryState("loading")
    window.setTimeout(() => setHistoryState("ready"), 900)
  }
  const activeTxn = transactions.find((transaction) => transaction.id === activeTransaction)
  const isDelayedPending = paymentStatus === "pending" && Boolean(activeTxn?.delayed)
  const copy = blikCopy["en-GB"]

  const retryPayment = () => {
    setPaymentStatus("idle")
    setCardAttempted(false)
    if (selectedMethod?.flow === "blik") {
      setBlikCode("")
      window.requestAnimationFrame(() => document.getElementById("blik-code")?.focus())
    }
  }

  const retryMethodLabel =
    selectedMethod?.flow === "blik"
      ? copy.retry
      : selectedMethod?.name
        ? `Try ${selectedMethod.name} again`
        : "Try again"

  const resolveAction: { label: string; support?: boolean; run: () => void } | null = (() => {
    // Pending withdrawal status screens carry the Cancel + Support pair,
    // while settled/failed withdrawal screens resolve like every other rail.
    if (mode === "withdrawal" && paymentStatus === "pending") return null
    if (
      paymentStatus === "unknown" ||
      paymentStatus === "success"
    ) {
      // iGaming: never trap the player on a completed/unknown flow.
      return { label: copy.backToGame, run: returnToGame }
    }
    if (paymentStatus === "canceled") {
      return { label: copy.chooseMethod, run: resetSelection }
    }
    if (paymentStatus === "expired") {
      return { label: mode === "withdrawal" ? "Try again" : retryMethodLabel, run: retryPayment }
    }
    if (paymentStatus === "failed") {
      if (mode === "withdrawal") {
        if (activeTxn?.declineReason === "provider" && activeTxn) {
          return { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) }
        }
        return { label: copy.chooseMethod, run: resetSelection }
      }
      if (activeTxn?.chargeState === "charged" && activeTxn) {
        return { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) }
      }
      // iGaming: after a failed deposit, route to another method first rather than looping on the failing rail.
      return { label: copy.chooseMethod, run: resetSelection }
    }
    return null
  })()

  const statusScreen = Boolean(selectedMethod) && paymentStatus !== "idle"
  const pendingWithdrawals = transactions.filter(
    (transaction) =>
      transaction.direction === "withdrawal" &&
      (transaction.status === "pending" || transaction.status === "unknown"),
  )
  /** The fiat withdrawal flow owns its own action buttons. */
  const embeddedWithdrawal =
    mode === "withdrawal" &&
    paymentStatus === "idle" &&
    Boolean(selectedMethod)
  const activeKycFlow =
    view === "deposit" &&
    mode === "withdrawal" &&
    effectiveLicenseMode === "pl-licensed" &&
    kycState !== "verified" &&
    kycFlowOpen
  const headerTitle =
    view === "transactions"
      ? "History"
      : statusScreen
        ? mode === "withdrawal"
          ? "Withdrawal"
          : selectedMethod?.flow === "blik"
            ? "BLIK deposit"
            : "Deposit"
        : selectedMethod && paymentStatus === "idle"
          ? mode === "withdrawal"
            ? `Withdraw to ${selectedMethod.name}`
            : selectedMethod.name
          : "Cashier"
  const statusSecondary: { label: string; support?: boolean; run: () => void } | null = (() => {
    if (!statusScreen) return null
    if (paymentStatus === "success") return { label: mode === "withdrawal" ? "Make another withdrawal" : copy.anotherDeposit, run: resetSelection }
    if (paymentStatus === "unknown") {
      return activeTxn ? { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) } : null
    }
    if (paymentStatus === "canceled") {
      return mode === "withdrawal"
        ? { label: copy.backToGame, run: returnToGame }
        : { label: retryMethodLabel, run: retryPayment }
    }
    if (paymentStatus === "expired") return { label: copy.chooseMethod, run: resetSelection }
    if (paymentStatus === "failed") {
      if (mode === "withdrawal") {
        if (activeTxn?.declineReason === "provider") return { label: copy.chooseMethod, run: resetSelection }
        return activeTxn ? { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) } : null
      }
      if (activeTxn?.chargeState === "charged") return { label: copy.chooseMethod, run: resetSelection }
      if (activeTxn?.declineReason === "bank") {
        return activeTxn ? { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) } : null
      }
      return { label: retryMethodLabel, run: retryPayment }
    }
    return null
  })()

  const statusTertiary: { label: string; support?: boolean; run: () => void } | null = (() => {
    if (!statusScreen) return null
    if (
      (paymentStatus === "failed" || paymentStatus === "expired") &&
      mode === "deposit" &&
      activeTxn?.chargeState !== "charged" &&
      activeTxn?.declineReason !== "bank" &&
      activeTxn
    ) {
      return { label: copy.contactSupport, support: true, run: () => triggerSupport({ kind: "fiat", transaction: activeTxn }) }
    }
    if (paymentStatus === "expired" && mode === "withdrawal") {
      return { label: copy.backToGame, run: returnToGame }
    }
    return null
  })()

  const pendingWithdrawalsTotal = pendingWithdrawals.reduce((sum, txn) => sum + txn.amount, 0)
  const pendingWithdrawalsCompactBar = pendingWithdrawals.length > 0 ? (
    <button
      type="button"
      onClick={() => {
        resetScrollFlags()
        setMode("withdrawal")
        resetSelection()
      }}
      className="flex w-full min-w-0 items-center justify-between gap-2 rounded-card bg-surface-2 px-3 py-2.5 text-left transition-[transform,background-color] duration-150 hover:bg-surface-3/80 active:scale-[0.99] active:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-surface-3/70 dark:active:bg-surface-3"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-warning-solid text-white"
          aria-hidden="true"
        >
          <Clock className="size-3.5 stroke-[2.5]" />
        </span>
        <span className="min-w-0 truncate text-[12px] leading-5 text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground">
            {pendingWithdrawals.length === 1
              ? "1 pending withdrawal"
              : `${pendingWithdrawals.length} pending withdrawals`}
          </span>
          {" · "}
          {formatMoney(pendingWithdrawalsTotal, currency, CASHIER_LOCALE)}
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-primary">
        <span>View</span>
        <ChevronRight className="size-4" aria-hidden="true" />
      </span>
    </button>
  ) : null

  const step2BonusReward =
    mode === "deposit" && bonusOffer && !activeBonus && bonusOptedIn && !bonusOffer.lockedReason
      ? calculateBonusReward(bonusOffer, parsedAmount)
      : 0

  const inProgressSection = pendingWithdrawals.length > 0 ? (
    <section aria-label="Pending withdrawals" className="grid gap-2">
      <h2 className="type-section-label">Pending withdrawals</h2>
      <div className="grid gap-2">
        {pendingWithdrawals.map((txn) => {
          const amt = formatCurrency(txn.amount, txn.currency)
          const flow = [...methods.fiat, ...plLicensedWithdrawalMethods, ...withdrawalMethods].find((c) => c.name === txn.method)?.flow as "card" | "wallet" | "bank" | "blik" | undefined
          const statusLabel = txn.cancelable ? "In review" : "Processing"
          const destLabel = txn.destination ?? txn.method
          return (
            <ExtendableStatusBar
              key={txn.id}
              mode="home"
              title={<MoneyText value={amt} size="card" />}
              subtitle={
                <>
                  {destLabel ? <span>To {destLabel} · </span> : null}
                  <span className="font-medium text-warning">
                    {statusLabel}
                  </span>
                </>
              }
              ringTone="warning"
              reference={txn.reference}
              cancelable={txn.status === "pending" && Boolean(txn.cancelable)}
              direction="withdrawal"
              amountLabel={amt}
              destinationLabel={txn.destination ?? txn.method}
              onCheckCancel={() => checkCancellation(txn.id)}
              onCancel={() => cancelPayment(txn.id)}
              onContactSupport={() => triggerSupport({ kind: "fiat", transaction: txn })}
              timeline={
                <WithdrawalTimeline
                  status={txn.status}
                  flow={flow}
                  cancelable={txn.cancelable}
                  destination={txn.destination}
                  eta={txn.eta}
                />
              }
            />
          )
        })}
      </div>
    </section>
  ) : null

  const dailyLimitBlocked = remainingDailyLimit !== undefined && remainingDailyLimit < methodMin

  const dailyLimitBlockedAlert = dailyLimitBlocked ? (
    <div
      role="status"
      className="type-caption flex items-center gap-2 rounded-control border border-warning/20 bg-warning-surface px-3 py-2 text-warning"
    >
      <Info className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
      <span className="min-w-0 tabular-nums">
        {remainingDailyLimit === 0
          ? `Daily deposit limit reached (${formatMoney(0, currency, CASHIER_LOCALE)} left today).`
          : `Only ${formatMoney(remainingDailyLimit!, currency, CASHIER_LOCALE)} left on your daily limit (below the ${formatMoney(methodMin, currency, CASHIER_LOCALE)} minimum).`}
      </span>
    </div>
  ) : null

  const formattedPayTotal = selectedMethod && amountValid && feeRate !== undefined ? formatMoney(parsedAmount + estimatedFee, currency, CASHIER_LOCALE) : null

  const idleLabel =
    mode === "withdrawal"
      ? !selectedMethod
        ? "Choose a withdrawal method"
        : "Withdraw"
      : !selectedMethod
        ? "Choose a payment method"
        : formatDepositCta(selectedMethod, formattedPayTotal)

  const primaryDisabled =
    mode === "withdrawal"
      ? !selectedMethod || !amountValid || (selectedMethod.flow === "card" && !payoutCardReady) || (selectedMethod.flow === "bank" && !bank)
      : (paymentStatus === "pending" && !isDelayedPending) || (paymentStatus === "idle" && (!selectedMethod || dailyLimitBlocked || !amountValid || (selectedMethod.flow === "card" && !cardReady) || (selectedMethod.flow === "blik" && !blikOneClickReady && blikCode.length !== 6) || (selectedMethod.flow === "bank" && !bank)))

  if (!isOpen) {
    return (
      <main lang="en-GB" className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted/40 px-4 text-foreground">
        <h1 className="text-lg font-semibold">Game</h1>
        <Button type="button" onClick={() => setIsOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">Open payment methods</Button>
      </main>
    )
  }

  const isHomeHub = view === "deposit" && !embeddedWithdrawal && !activeKycFlow && !selectedMethod && paymentStatus === "idle"
  const showComplianceFooter = !hideComplianceFooter && (isHomeHub || view === "transactions" || bankRedirectPhase === "active")
  const heroSection = isHomeHub ? (
    <div aria-label="Cashier sections" className="flex flex-col items-center gap-3">
      <div
        aria-hidden={heroBalanceScrolled || undefined}
        inert={heroBalanceScrolled || undefined}
        className={cn(
          "flex w-full min-w-0 flex-col items-center text-center transition-opacity duration-150",
          heroBalanceScrolled ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <button
          type="button"
          onClick={() => setBalanceVisible((visible) => !visible)}
          aria-label={balanceVisible ? "Hide balance" : "Show balance"}
          aria-pressed={!balanceVisible}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium leading-4 text-muted-foreground transition-colors hover:bg-foreground/[0.04] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span>Balance</span>
          {balanceVisible ? (
            <Eye className="size-3.5 opacity-75" aria-hidden="true" />
          ) : (
            <EyeOff className="size-3.5 opacity-75" aria-hidden="true" />
          )}
        </button>
        {balanceVisible ? (
          <MoneyText value={formatCurrency(balance, currency)} size="hero" className="max-w-full" />
        ) : (
          <span className="type-money-lg tracking-[0.06em] text-money-secondary" aria-label="Balance hidden">
            ••••
          </span>
        )}
      </div>
      <DirectionTabs mode={mode} onChange={(next) => { setMode(next); setAmount(next === "withdrawal" ? "" : "100"); resetSelection() }} />
    </div>
  ) : null

  return (
    <main lang="en-GB" className="flex min-h-svh items-center justify-center bg-background p-0 text-foreground sm:p-6">
      <CashierSurface showGlow={isHomeHub} className="h-svh rounded-none ring-0 sm:h-[780px] sm:max-h-[calc(100svh-48px)] sm:rounded-sheet dark:sm:ring-1 dark:sm:ring-hairline">
        {!embeddedWithdrawal && !activeKycFlow && (
        <CashierHeader
          title={headerTitle}
          titleVisual={
            view === "deposit" &&
            mode === "deposit" &&
            selectedMethod &&
            paymentStatus === "idle" &&
            selectedMethod.id !== "card" &&
            selectedMethod.id !== "bank-transfer" ? (
              <MethodMark method={selectedMethod} />
            ) : undefined
          }
          seamless={isHomeHub && !headerScrolled}
          subtitle={
            <HeaderBalanceSubtitle
              value={formatCurrency(balance, currency)}
              visible={balanceVisible}
              onToggleVisible={() => setBalanceVisible((visible) => !visible)}
            />
          }
          subtitleHidden={isHomeHub && !heroBalanceScrolled}
          onBack={view === "transactions" ? () => { resetScrollFlags(); setView("deposit") } : selectedMethod && paymentStatus !== "success" ? resetSelection : undefined}
          onClose={returnToGame}
          className={headerScrolled ? "shadow-[var(--shadow-scrim)]" : undefined}
          leading={
            view === "deposit" && !selectedMethod && paymentStatus === "idle" ? (
              <IconButton label="Transaction history" onClick={() => { resetScrollFlags(); setDetailTransaction(null); setView("transactions") }}>
                <History className="size-[15px]" aria-hidden="true" />
              </IconButton>
            ) : undefined
          }
        />
        )}

        {homeToast && (
          <div className="pointer-events-none absolute inset-x-4 top-16 z-30 flex justify-center">
            <StatusToast tone="success" title={homeToast} className="pointer-events-auto w-full" />
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col">
          {view === "transactions" ? (
            <div onScroll={onContentScroll} className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 py-4">
              <TransactionHistory
                transactions={transactions}
                historyState={historyState}
                initialFilter={initialHistoryFilter}
                onRetry={retryHistory}
                expandedId={detailTransaction}
                onExpand={setDetailTransaction}
                onCancelTransaction={(transaction) => cancelPayment(transaction.id)}
                onCheckCancelTransaction={(transaction) => checkCancellation(transaction.id)}
                onViewStatus={openStatus}
                onContactSupport={(item) => triggerSupport({ kind: "fiat", transaction: item.transaction })}
                onChoosePaymentMethod={() => { resetScrollFlags(); setView("deposit") }}
              />
            </div>
          ) : emptyWithdrawal ? (
            <div onScroll={onContentScroll} className={cn("flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5", isHomeHub ? "pb-5 pt-5" : "py-4")}>
              <div className="mx-auto flex min-h-full w-full max-w-[440px] flex-col gap-8">
                {heroSection}
                {inProgressSection}
                <div className="my-auto w-full pb-4">
                  <EmptyState
                    bareIcon
                    icon={<WalletBadgeMark className="size-14 shrink-0" />}
                    title="Nothing to withdraw yet"
                    description={`Your available balance is ${balanceVisible ? formatCurrency(Math.max(0, balance), currency) : "hidden"}. Once funds are available, you can withdraw them.`}
                    action="Deposit"
                    actionVariant="primary"
                    onAction={() => { setMode("deposit"); setAmount("100"); resetSelection() }}
                  />
                </div>
              </div>
            </div>
          ) : selectedMethod ? (
            paymentStatus !== "idle" ? (
              <div onScroll={onContentScroll} className="cashier-push flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 pb-4">
                  {bankRedirectPhase === "active" ? (
                    /* Transient handoff — auto margins center it without relying on percentage heights. */
                    <div className="m-auto w-full max-w-[440px]">
                      <RedirectPanel
                        title={selectedMethod?.flow === "card" ? "Opening 3D Secure" : undefined}
                        description={
                          selectedMethod?.flow === "card"
                            ? "Verify with your bank — we'll bring you right back."
                            : undefined
                        }
                      />
                    </div>
                  ) : (
                    <div className="mx-auto w-full max-w-[440px]">
                      <PaymentStatusPanel status={paymentStatus} method={selectedMethod} amount={activeTxn?.amount ?? parsedAmount} currency={currency} onChooseAnother={resetSelection} transaction={transactions.find((transaction) => transaction.id === activeTransaction)} delayed={transactions.find((transaction) => transaction.id === activeTransaction)?.delayed} onViewTransactions={() => { setDetailTransaction(activeTransaction); setView("transactions") }} onContactSupport={activeTransaction !== null ? () => { const transaction = transactions.find((item) => item.id === activeTransaction); if (transaction) triggerSupport({ kind: "fiat", transaction }) } : undefined} onCancel={activeTransaction !== null ? () => cancelPayment(activeTransaction) : undefined} onCheckCancel={activeTransaction !== null ? () => checkCancellation(activeTransaction) : undefined} showActions={false} direction={mode} />
                    </div>
                  )}
                  </div>
            ) : mode === "withdrawal" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <WithdrawCashFlow
                  variant="embedded"
                  currency={currency}
                  locale={CASHIER_LOCALE}
                  balance={balance}
                  balanceVisible={balanceVisible}
                  onToggleBalanceVisible={() => setBalanceVisible((visible) => !visible)}
                  methods={withdrawalFlowMethods}
                  destinations={savedDestinations}
                  minimum={methodMin}
                  maximum={methodMax}
                  selectedDestinationId={selectedDestinationId}
                  onSelectDestination={setSelectedDestinationId}
                  winningsTaxThreshold={effectiveLicenseMode === "pl-licensed" ? 2280 : undefined}
                  winningsTaxRate={effectiveLicenseMode === "pl-licensed" ? 0.1 : undefined}
                  onAddDestination={selectedMethod.flow === "card" ? undefined : openAddingDestination}
                  onCancelAddDestination={cancelAddingDestination}
                  addDestinationSlot={addingDestination ? (
                    <AddWithdrawalDestination
                      kind={selectedMethod.flow === "wallet" ? "wallet" : selectedMethod.flow === "bank" ? "bank" : "card"}
                      cardDetails={cardDetails}
                      onCardChange={(field, value) => setCardDetails((current) => ({ ...current, [field]: value }))}
                      attempted={cardAttempted}
                      bank={bank}
                      onBankChange={setBank}
                      iban={iban}
                      onIbanChange={setIban}
                      walletEmail={walletEmail}
                      onWalletEmailChange={setWalletEmail}
                      error={destinationError}
                    />
                  ) : null}
                  addDestinationFooter={addingDestination ? (() => {
                    const destKind = selectedMethod.flow === "wallet" ? "wallet" : selectedMethod.flow === "bank" ? "bank" : "card"
                    const canSaveDestination =
                      destKind === "bank"
                        ? Boolean(bank) && iban.trim().length > 0
                        : destKind === "wallet"
                          ? walletEmail.trim().length > 0
                          : cardDetails.number.replace(/\D/g, "").length >= 12
                    return (
                      <ActionButton disabled={!canSaveDestination} onClick={saveWithdrawalDestination}>
                        Save {destKind === "card" ? "card" : destKind === "wallet" ? "wallet" : "account"}
                      </ActionButton>
                    )
                  })() : null}
                  onConfirm={startWithdrawal}
                  onCancel={resetSelection}
                  onExit={returnToGame}
                />
              </div>
            ) : (
              <div onScroll={onContentScroll} className="cashier-push flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 pb-4">
                <div className="mx-auto grid w-full max-w-[440px] gap-4">
                  {dailyLimitBlockedAlert}
                  {isPlTempAccount && (
                    <InlineNotice tone="neutral" title="Unverified account limit">
                      Our operator policy caps unverified accounts at {formatMoney(5000, currency, CASHIER_LOCALE)} deposited in total. Verify your ID to unlock higher limits and withdrawals.
                    </InlineNotice>
                  )}
                  <MethodDetails
                    method={selectedMethod}
                    amount={amount}
                    currency={currency}
                    amountError={amountError}
                    cardDetails={cardDetails}
                    cardAttempted={cardAttempted}
                    saveCard={saveCard}
                    onSaveCardChange={setSaveCard}
                    activeSavedCard={activeSavedCard}
                    savedCardsCount={savedCards.length}
                    useNewCard={useNewCard}
                    savedCardCvc={savedCardCvc}
                    onSavedCardCvcChange={setSavedCardCvc}
                    onOpenSavedCards={() => {
                      setEditingSavedCards(false)
                      setPendingRemoveCardId(null)
                      setSavedCardsSheetOpen(true)
                    }}
                    onUseSavedCard={() => {
                      setUseNewCard(false)
                      setCardAttempted(false)
                    }}
                    blikCode={blikCode}
                    setBlikCode={setBlikCode}
                    bank={bank}
                    setBank={setBank}
                    blikOneClick={blikOneClick}
                    onBlikOneClickChange={setBlikOneClick}
                    blikOneClickActive={blikOneClickReady}
                    onUseBlikCodeInstead={() => {
                      setUseBlikCodeOnce(true)
                      window.requestAnimationFrame(() => document.getElementById("blik-code")?.focus())
                    }}
                    onAmountChange={setAmount}
                    onCardChange={(field, value) => setCardDetails((current) => ({ ...current, [field]: value }))}
                    direction="deposit"
                    minAmount={methodMin}
                    maxAmount={remainingDailyLimit !== undefined ? Math.min(methodMax, remainingDailyLimit) : methodMax}
                    methodMaxAmount={methodMax}
                    feeRate={feeRate}
                    feeAwareMax={feeAwareMax}
                    dailyDepositLimit={dailyDepositLimit}
                    remainingDailyLimit={remainingDailyLimit}
                    bonusSlot={
                      bonusOffer && !activeBonus ? (
                        <WelcomeBonusOffer
                          variant="compact"
                          offer={bonusOffer}
                          optedIn={bonusOptedIn}
                          depositAmount={parsedAmount}
                          onApplyAmount={(nextAmount) => setAmount(String(nextAmount))}
                          onOptInChange={handleBonusOptInChange}
                          onTerms={onBonusTerms}
                        />
                      ) : undefined
                    }
                    bonusRewardAmount={step2BonusReward}
                    bonusRewardLabel={bonusOffer?.kind === "freebet" ? "Freebet" : "Bonus"}
                    bonusPlacement="before-auth"
                  />
                </div>
              </div>
            )
          ) : activeKycFlow ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <KycVerificationFlow
                initialStep={initialKycStep ?? (kycState === "pending" ? "submitted" : "checklist")}
                initialData={kycSubmission ?? undefined}
                onBack={() => setKycFlowOpen(false)}
                onClose={returnToGame}
                onSubmit={(submission) => {
                  setKycSubmission(submission)
                  setKycState("pending")
                  const masked = `${submission.iban.slice(0, 4)} •••• •••• ${submission.iban.slice(-4)}`
                  const ts = Date.now()
                  setSavedDestinations((current) => [
                    {
                      id: `dest-kyc-elixir-${ts}`,
                      methodId: "express-elixir",
                      title: submission.bankName,
                      subtitle: masked,
                    },
                    {
                      id: `dest-kyc-${ts}`,
                      methodId: "bank-transfer",
                      title: submission.bankName,
                      subtitle: masked,
                    },
                    ...current,
                  ])
                }}
                onComplete={() => {
                  setKycState("verified")
                  setKycFlowOpen(false)
                  setHomeToast("Identity verified. Withdrawals unlocked.")
                }}
              />
            </div>
          ) : (
            <div
              onScroll={onContentScroll}
              className={cn(
                "flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5",
                isHomeHub ? "pt-5" : "py-4",
              )}
            >
              <div className="mx-auto flex w-full min-w-0 max-w-[440px] flex-1 flex-col gap-8">
                {heroSection}
                {mode === "withdrawal" ? (
                  effectiveLicenseMode === "pl-licensed" && kycState !== "verified" ? (
                    activeKycFlow ? null : (
                      <div className="my-auto grid w-full gap-4 pb-5">
                        <EmptyState
                          bareIcon
                          icon={kycState === "pending" ? <PendingGlassMark className="size-14 shrink-0" /> : <IdentityGlassMark className="size-14 shrink-0" />}
                          tone={kycState === "pending" ? "pending" : "empty"}
                          title={kycState === "pending" ? "Verification in review" : "Verify your account to withdraw"}
                          description={
                            kycState === "pending"
                              ? "We're checking your ID, PESEL, and Polish bank account. Withdrawals unlock automatically as soon as you're approved."
                              : "Polish regulations require a verified photo ID, PESEL, and your own Polish bank account (PL IBAN) before your first payout."
                          }
                          action={kycState === "pending" ? "Check status" : "Verify identity"}
                          onAction={() => setKycFlowOpen(true)}
                        />
                      </div>
                    )
                  ) : (
                    <div className="flex min-w-0 flex-1 flex-col gap-5">
                      {inProgressSection}
                      {activeBonus && activeBonusRemaining > 0 && (
                        <InlineNotice tone="warning" title="Active bonus wagering in progress">
                          You have {formatCurrency(activeBonusRemaining, currency)} left to wager. Withdrawing your real balance now will forfeit your active bonus ({formatCurrency(activeBonus.bonusAmount, currency)}) and bonus winnings.
                        </InlineNotice>
                      )}
                      <div className="min-w-0 pb-5">
                        {(() => {
                          const cardWithdrawalMethod = availableMethods.find((method) => method.flow === "card")
                          const bankWithdrawalMethods = availableMethods.filter((method) => method.flow === "bank")
                          const otherWithdrawalMethods = availableMethods.filter(
                            (method) => method.flow !== "card" && method.flow !== "bank",
                          )
                          const eligibleCardDestinations = savedDestinations.filter(
                            (item) => item.methodId === "card" && !item.disabled,
                          )
                          const primaryCardDestination = eligibleCardDestinations[0]

                          const formatCompactEta = (eta?: string, detail?: string) => {
                            const rawEta = eta ?? (detail ?? "").split(" · ")[0]
                            return rawEta.replace(/\s+business\s+days$/i, " days")
                          }

                          const formatWithdrawalMethod = (method: Method): Method => {
                            const destinationsForMethod = savedDestinations.filter(
                              (item) => item.methodId === method.id && !item.disabled,
                            )
                            const destination = destinationsForMethod[0]
                            if (!destination) return method
                            const compactEta = formatCompactEta(method.eta, method.detail)
                            const acctTail = destination.subtitle?.match(/(\d{4})\s*$/)?.[1]
                            const destLabel = acctTail ? `${destination.title} •••• ${acctTail}` : destination.title
                            return {
                              ...method,
                              detail: compactEta ? `${destLabel} · ${compactEta}` : destLabel,
                              badge:
                                destinationsForMethod.length > 1
                                  ? `+${destinationsForMethod.length - 1}`
                                  : undefined,
                            }
                          }

                          const nonCardWithdrawalMethods = [
                            ...bankWithdrawalMethods,
                            ...otherWithdrawalMethods,
                          ].map(formatWithdrawalMethod)

                          return (
                            <section aria-labelledby="withdrawal-to-title" className="grid gap-2">
                              <h2 id="withdrawal-to-title" className="type-section-label">
                                Withdraw to
                              </h2>
                              <div className="grid gap-2">
                                {cardWithdrawalMethod ? (
                                  <MethodRow
                                    variant="navigate"
                                    icon={
                                      <PaymentChip>
                                        {primaryCardDestination?.title.toLowerCase().includes("master") ? (
                                          <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
                                        ) : primaryCardDestination?.title.toLowerCase().includes("visa") ? (
                                          <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                                        ) : (
                                          <CardSchemesMark />
                                        )}
                                      </PaymentChip>
                                    }
                                    title={primaryCardDestination ? primaryCardDestination.title : cardWithdrawalMethod.name}
                                    description={formatCompactEta(cardWithdrawalMethod.eta, cardWithdrawalMethod.detail) || "1–2 days"}
                                    badge={
                                      eligibleCardDestinations.length > 1 ? (
                                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-primary/14 px-2.5 py-1 text-[12px] font-semibold leading-3.5 text-primary tabular-nums dark:bg-primary/20">
                                          {eligibleCardDestinations.length} saved cards
                                        </span>
                                      ) : undefined
                                    }
                                    onClick={() => selectMethod(cardWithdrawalMethod.id)}
                                  />
                                ) : null}

                                {nonCardWithdrawalMethods.length > 0 ? (
                                  <MethodList
                                    methods={nonCardWithdrawalMethods}
                                    label="Withdraw to"
                                    onSelect={selectMethod}
                                  />
                                ) : null}

                                {!cardWithdrawalMethod && nonCardWithdrawalMethods.length === 0 ? (
                                  <EmptyState
                                    icon={<Landmark className="size-5" aria-hidden="true" />}
                                    title="No payout methods yet"
                                    description="New withdrawal options for your region will appear here."
                                  />
                                ) : null}
                              </div>
                            </section>
                          )
                        })()}
                      </div>
                    </div>
                  )
                ) : (
                  <div className="flex min-w-0 flex-1 flex-col gap-5">
                    {(pendingWithdrawalsCompactBar || (bonusOffer !== null && bonusOffer !== undefined)) && (
                      <div className="grid min-w-0 gap-2">
                        {pendingWithdrawalsCompactBar}
                        {bonusOffer !== null && bonusOffer !== undefined && (
                          <WelcomeBonusOffer
                            offer={bonusOffer ?? undefined}
                            optedIn={bonusOptedIn}
                            active={activeBonus}
                            onOptInChange={handleBonusOptInChange}
                            onTerms={onBonusTerms}
                          />
                        )}
                      </div>
                    )}
                    <QuickDepositSection
                      recentDeposits={recentDeposits}
                      region={region}
                      selectedId={repeatForm?.id}
                      bonusOffer={bonusOffer}
                      activeBonus={activeBonus}
                      bonusOptedIn={bonusOptedIn}
                      onOpenAll={() => setQuickDepositSheetOpen(true)}
                      onSelectRepeat={toggleRepeat}
                    />
                    <div className="min-w-0 pb-5">
                      {(() => {
                        const enrichDepositMethod = (method: Method): Method => {
                          if (method.id !== "card" || !activeSavedCard) return method
                          const baseSummary = `${activeSavedCard.brand} •••• ${activeSavedCard.last4}`
                          const feePart = method.detail
                            .split(" · ")
                            .find((part) => /\bfee\b/i.test(part) && !/^no fee$/i.test(part))
                          return {
                            ...method,
                            detail: feePart ? `${baseSummary} · ${feePart}` : baseSummary,
                            badge:
                              activeValidSavedCards.length > 1
                                ? `${activeValidSavedCards.length} saved cards`
                                : undefined,
                          }
                        }

                        const visibleFiatGroups = fiatGroups
                          .map((group) => ({
                            ...group,
                            methods: group.methods
                              .filter((method) => currency === "PLN" || !plOnlyMethods.includes(method.id))
                              .map(enrichDepositMethod),
                          }))
                          .filter((group) => group.methods.length > 0)

                        const popularGroup = visibleFiatGroups.find((group) => group.id === "popular")
                        const regularGroup = visibleFiatGroups.find((group) => group.id === "regular")
                        const otherMethodsDescription = regularGroup
                          ? regularGroup.methods.length <= 2
                            ? regularGroup.methods.map((method) => method.name).join(", ")
                            : `${regularGroup.methods
                                .slice(0, 2)
                                .map((method) => method.name)
                                .join(", ")} +${regularGroup.methods.length - 2} more`
                          : ""

                        return (
                          <div className="grid min-w-0 grid-cols-1 gap-2">
                            {dailyLimitBlockedAlert}
                            {popularGroup ? (
                              <section key={popularGroup.id} aria-labelledby={`fiat-group-${popularGroup.id}`} className="grid gap-2">
                                <h2 id={`fiat-group-${popularGroup.id}`} className="type-section-label">
                                  {`Popular in ${regionNames[region]}`}
                                </h2>
                                <MethodList
                                  methods={popularGroup.methods}
                                  label={`${popularGroup.title} · ${regionNames[region]}`}
                                  onSelect={selectMethod}
                                />
                              </section>
                            ) : null}

                            {regularGroup ? (
                              <MethodRow
                                variant="navigate"
                                icon={
                                  <span className="flex items-center -space-x-2.5" aria-hidden="true">
                                    {regularGroup.methods.slice(0, 3).map((method) => (
                                      <span
                                        key={method.id}
                                        className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-hairline bg-white p-0.5 dark:border-white/15"
                                      >
                                        <MethodCircleMark method={method} />
                                      </span>
                                    ))}
                                  </span>
                                }
                                title="Other methods"
                                description={otherMethodsDescription}
                                onClick={() => setOtherMethodsSheetOpen(true)}
                              />
                            ) : null}
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {showComplianceFooter && (
          <CashierComplianceFooter
            plLicensed={effectiveLicenseMode === "pl-licensed"}
            onResponsiblePlay={() => setResponsiblePlayOpen(true)}
          />
        )}

        {view === "deposit" &&
          !emptyWithdrawal &&
          !embeddedWithdrawal &&
          bankRedirectPhase !== "active" &&
          (paymentStatus === "idle" ||
            resolveAction !== null ||
            (statusScreen && Boolean(activeTxn) && paymentStatus === "pending")) &&
          (selected !== null || paymentStatus !== "idle") && (
          <div className={cn("relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pt-3 backdrop-blur-xl", paymentStatus === "idle" && selectedMethod ? "pb-5" : "pb-6")}>
            <div className="mx-auto grid w-full max-w-[440px] gap-2.5">
              {paymentStatus === "idle" && mode === "deposit" && selectedMethod && amountValid && (
                <PayDisclosureLine
                  amountValue={parsedAmount}
                  feeAmount={estimatedFee}
                  currency={currency}
                  bonusReward={step2BonusReward}
                  bonusKind={bonusOffer?.kind}
                />
              )}
              {paymentStatus !== "idle" && resolveAction?.support ? (
                <SupportButton variant="primary" label={resolveAction.label} onClick={resolveAction.run} />
              ) : paymentStatus === "idle" && mode === "deposit" && (selectedMethod?.id === "applepay" || selectedMethod?.id === "googlepay") ? (
                <ExpressPayButton
                  provider={selectedMethod.id}
                  disabled={primaryDisabled}
                  onClick={startPayment}
                />
              ) : (paymentStatus === "idle" || resolveAction !== null) ? (
                <ActionButton
                  variant="primary"
                  disabled={paymentStatus === "idle" ? primaryDisabled : false}
                  onClick={() => {
                    if (paymentStatus === "idle") startPayment()
                    else resolveAction?.run()
                  }}
                >
                  {paymentStatus === "idle" ? idleLabel : resolveAction?.label}
                </ActionButton>
              ) : null}
              {paymentStatus === "idle" && selectedMethod && !(selectedMethod.flow === "blik" && blikOneClickReady) && (
                <SecureTransactionNote
                  methodName={selectedMethod.id === "card" ? "card" : selectedMethod.name}
                  label={selectedMethod.flow === "blik" ? "You’ll approve this in your bank app" : undefined}
                />
              )}
              {statusScreen && mode === "withdrawal" && paymentStatus === "pending" && activeTxn ? (
                /* Pending withdrawal status screens carry the same footer pair
                   — Cancel first, Contact support second. The cancel sheet
                   reports when a transfer can no longer be stopped. */
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <CancelDepositAction
                    visible
                    variant="danger"
                    size="sm"
                    direction="withdrawal"
                    amountLabel={formatCurrency(activeTxn.amount, activeTxn.currency)}
                    destinationLabel={activeTxn.destination ?? selectedMethod?.name}
                    onCheck={() => checkCancellation(activeTxn.id)}
                    onConfirm={() => cancelPayment(activeTxn.id)}
                  />
                  <SupportButton
                    label={copy.contactSupport}
                    variant="secondary"
                    size="sm"
                    onClick={() => triggerSupport({ kind: "fiat", transaction: activeTxn })}
                  />
                </div>
              ) : statusScreen && paymentStatus === "pending" && activeTxn ? (
                activeTxn.cancelable ? (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <CancelDepositAction
                      visible
                      variant="danger"
                      size="sm"
                      direction={mode}
                      amountLabel={formatCurrency(activeTxn.amount, activeTxn.currency)}
                      destinationLabel={activeTxn.destination ?? selectedMethod?.name}
                      onCheck={() => checkCancellation(activeTxn.id)}
                      onConfirm={() => cancelPayment(activeTxn.id)}
                    />
                    <SupportButton
                      label={copy.contactSupport}
                      variant="secondary"
                      size="sm"
                      onClick={() => triggerSupport({ kind: "fiat", transaction: activeTxn })}
                    />
                  </div>
                ) : (
                  <SupportButton
                    label={copy.contactSupport}
                    variant="secondary"
                    onClick={() => triggerSupport({ kind: "fiat", transaction: activeTxn })}
                  />
                )
              ) : (
                statusScreen && (statusSecondary || statusTertiary) && (
                  <>
                    {statusSecondary && (
                      statusSecondary.support ? (
                        <SupportButton variant="secondary" label={statusSecondary.label} onClick={statusSecondary.run} />
                      ) : (
                        <ActionButton variant="secondary" onClick={statusSecondary.run}>
                          {statusSecondary.label}
                        </ActionButton>
                      )
                    )}
                    {statusTertiary && (
                      statusTertiary.support ? (
                        <SupportButton variant="secondary" label={statusTertiary.label} onClick={statusTertiary.run} />
                      ) : (
                        <ActionButton variant="secondary" onClick={statusTertiary.run}>
                          {statusTertiary.label}
                        </ActionButton>
                      )
                    )}
                  </>
                )
              )}
            </div>
          </div>
        )}

        <CashierSheet
          open={Boolean(openRepeatTransaction && openRepeatMethod && repeatForm)}
          title={
            openRepeatMethod
              ? openRepeatMethod.id === "card" && openRepeatTransaction?.destination
                ? openRepeatTransaction.destination
                : openRepeatMethod.name
              : "Quick deposit"
          }
          titleAlign="center"
          headerBackground={
            openRepeatTransaction && openRepeatMethod
              ? "radial-gradient(62% 100% at 50% 0%, color-mix(in srgb, var(--primary) 16%, transparent) 0%, color-mix(in srgb, var(--primary) 5%, transparent) 55%, transparent 100%)"
              : undefined
          }
          headerContent={
            openRepeatTransaction && openRepeatMethod ? (
              <div className="flex min-w-0 flex-col items-center gap-1">
                {openRepeatMethod.id === "card" ? (
                  <PaymentChip>
                    {openRepeatTransaction.destination?.toLowerCase().includes("master") ? (
                      <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
                    ) : (
                      <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                    )}
                  </PaymentChip>
                ) : (
                  <MethodMark method={openRepeatMethod} />
                )}
                <span className="truncate text-[13px] font-medium leading-4 tabular-nums text-muted-foreground">
                  {openRepeatMethod.id === "card" && openRepeatTransaction.destination
                    ? openRepeatTransaction.destination.replace(/^(Visa|Mastercard)\s+/i, "")
                    : openRepeatMethod.name}
                </span>
              </div>
            ) : undefined
          }
          onClose={() => setRepeatForm(null)}
          footer={
            openRepeatTransaction && openRepeatMethod ? (
              <div className="grid gap-2">
                <PayDisclosureLine
                  amountValue={openRepeatParsed > 0 ? openRepeatParsed : openRepeatTransaction.amount}
                  feeAmount={openRepeatFeeAmount}
                  currency={openRepeatTransaction.currency}
                  bonusReward={openRepeatBonusReward}
                  bonusKind={bonusOffer?.kind}
                />
                {openRepeatMethod.id === "applepay" || openRepeatMethod.id === "googlepay" ? (
                  <ExpressPayButton
                    provider={openRepeatMethod.id}
                    disabled={openRepeatSubmitDisabled}
                    onClick={() => commitRepeat(openRepeatTransaction, openRepeatMethod)}
                  />
                ) : (
                  <ActionButton
                    disabled={openRepeatSubmitDisabled}
                    onClick={() => commitRepeat(openRepeatTransaction, openRepeatMethod)}
                  >
                    {openRepeatCtaLabel}
                  </ActionButton>
                )}
                <SecureTransactionNote
                  methodName={openRepeatMethod.id === "card" ? "card" : openRepeatMethod.name}
                  label={openRepeatMethod.flow === "blik" ? "You’ll approve this in your bank app" : undefined}
                />
              </div>
            ) : undefined
          }
        >
          {openRepeatTransaction && openRepeatMethod && repeatForm ? (
            <div className="overflow-hidden rounded-card bg-surface-2">
              {/* Zone 1: Amount — always editable, same pattern as the main flow */}
              <div className="grid gap-3 p-4">
                <div className="grid gap-1.5">
                    <CurrencyAmountField
                      id={`repeat-amount-${openRepeatTransaction.id}`}
                      label="Deposit amount"
                      value={repeatForm.amount}
                      currency={openRepeatTransaction.currency}
                      error={openRepeatOutOfRange || (repeatForm.attempted && !openRepeatAmountValid)}
                      variant="plain"
                      describedBy={`repeat-amount-hint-${openRepeatTransaction.id}`}
                      onChange={(nextAmount) => setRepeatForm({ ...repeatForm, amount: nextAmount })}
                    />
                    {openRepeatOutOfRange ? (
                      <p id={`repeat-amount-hint-${openRepeatTransaction.id}`} className="type-caption px-0.5 text-center text-danger" role="alert">
                        {openRepeatExceedsDailyLimit
                          ? `Exceeds your daily deposit limit (${formatMoney(remainingDailyLimit!, openRepeatTransaction.currency, CASHIER_LOCALE)} remaining today).`
                          : `Enter an amount between ${formatMoney(openRepeatLimits.min, openRepeatTransaction.currency, CASHIER_LOCALE)} and ${formatMoney(openRepeatEffectiveMax, openRepeatTransaction.currency, CASHIER_LOCALE)}.`}
                      </p>
                    ) : (
                      <p id={`repeat-amount-hint-${openRepeatTransaction.id}`} className="type-caption px-0.5 text-center tabular-nums">
                        {dailyDepositLimit !== undefined && remainingDailyLimit !== undefined ? (
                          <span className="inline-flex flex-wrap items-center gap-x-1">
                            <span>
                              Min {formatMoney(openRepeatLimits.min, openRepeatTransaction.currency, CASHIER_LOCALE)} · Max {formatMoney(openRepeatEffectiveMax, openRepeatTransaction.currency, CASHIER_LOCALE)}
                            </span>
                            <Popover>
                              <PopoverTrigger
                                render={
                                  <button
                                    type="button"
                                    aria-label="Daily deposit limit details"
                                    className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                }
                              >
                                <Info className="size-3" aria-hidden="true" />
                              </PopoverTrigger>
                              <PopoverContent side="bottom" className="w-60">
                                <PopoverTitle>Daily deposit limit</PopoverTitle>
                                <PopoverDescription>
                                  Your daily responsible play limit resets at midnight. You have {formatMoney(remainingDailyLimit, openRepeatTransaction.currency, CASHIER_LOCALE)} remaining out of {formatMoney(dailyDepositLimit, openRepeatTransaction.currency, CASHIER_LOCALE)} today.
                                </PopoverDescription>
                              </PopoverContent>
                            </Popover>
                          </span>
                        ) : openRepeatEffectiveMax >= openRepeatLimits.min ? (
                          `Min ${formatMoney(openRepeatLimits.min, openRepeatTransaction.currency, CASHIER_LOCALE)} · Max ${formatMoney(openRepeatEffectiveMax, openRepeatTransaction.currency, CASHIER_LOCALE)}`
                        ) : (
                          `Daily limit reached (${formatMoney(openRepeatEffectiveMax, openRepeatTransaction.currency, CASHIER_LOCALE)} left today)`
                        )}
                      </p>
                    )}
                  </div>
                {openRepeatPresets.length > 0 && (
                  <QuickAmounts
                    amounts={openRepeatPresets}
                    format={(value) => formatNumber(value, CASHIER_LOCALE)}
                    value={openRepeatPresets.includes(openRepeatParsed) ? openRepeatParsed : null}
                    surface="card"
                    onSelect={(value) => setRepeatForm({ ...repeatForm, amount: String(value) })}
                  />
                )}
              </div>

              {/* Zone 2: Method confirmation */}
              {openRepeatMethod.flow === "blik" ||
              openRepeatMethod.flow === "card" ||
              openRepeatMethod.flow === "bank" ? (
                <div className="grid gap-3 border-t border-hairline p-4">
              {openRepeatMethod.flow === "blik" && (
                blikOneClickReady ? (
                  <BlikOneClickActiveCard
                    surface="bg-surface-1 dark:bg-surface-3"
                    onUseCodeInstead={() => {
                      setUseBlikCodeOnce(true)
                      window.requestAnimationFrame(() => document.getElementById(`repeat-code-${openRepeatTransaction.id}`)?.focus())
                    }}
                  />
                ) : (
                  <div className="grid gap-1.5">
                    <CodeInput
                      id={`repeat-code-${openRepeatTransaction.id}`}
                      label="6-digit BLIK code"
                      placeholder="6-digit BLIK code"
                      autoFocus
                      error={repeatForm.attempted && repeatForm.code.length !== 6}
                      aria-describedby={`repeat-code-hint-${openRepeatTransaction.id}`}
                      value={repeatForm.code}
                      surface="card"
                      onChange={(code) => setRepeatForm({ ...repeatForm, code })}
                    />
                    {repeatForm.attempted && repeatForm.code.length !== 6 ? (
                      <p id={`repeat-code-hint-${openRepeatTransaction.id}`} className="type-caption px-0.5 text-danger" role="alert">
                        Enter the 6-digit code.
                      </p>
                    ) : repeatForm.code.length === 6 ? (
                      <p id={`repeat-code-hint-${openRepeatTransaction.id}`} className="type-caption px-0.5 font-medium text-foreground">
                        Code added. Tap Deposit, then approve in your bank app.
                      </p>
                    ) : (
                      <p id={`repeat-code-hint-${openRepeatTransaction.id}`} className="type-caption px-0.5 text-muted-foreground">
                        Enter the code from your bank app.
                      </p>
                    )}
                  </div>
                )
              )}

              {openRepeatMethod.flow === "card" && (
                <div className="grid gap-1.5">
                  <div className="relative">
                    <FloatingInput
                      id={`repeat-cvc-${openRepeatTransaction.id}`}
                      label="CVV / CVC"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={3}
                      data-autofocus=""
                      surface="card"
                      error={repeatForm.attempted && repeatForm.cvc.length !== 3}
                      aria-invalid={repeatForm.attempted && repeatForm.cvc.length !== 3}
                      aria-describedby={repeatForm.attempted && repeatForm.cvc.length !== 3 ? `repeat-cvc-error-${openRepeatTransaction.id}` : undefined}
                      value={repeatForm.cvc}
                      onChange={(event) => setRepeatForm({ ...repeatForm, cvc: onlyDigits(event.target.value).slice(0, 3) })}
                      inputClassName="pr-13"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                      <Popover>
                        <PopoverTrigger render={<button type="button" aria-label="What is CVV / CVC?" className="flex h-7 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />}>
                          <CvcHintMark />
                        </PopoverTrigger>
                        <PopoverContent side="top" align="end" className="w-56">
                          <PopoverTitle>What is CVV / CVC?</PopoverTitle>
                          <PopoverDescription>The 3-digit security code on the back of your card.</PopoverDescription>
                        </PopoverContent>
                      </Popover>
                    </span>
                  </div>
                  {repeatForm.attempted && repeatForm.cvc.length !== 3 && (
                    <p id={`repeat-cvc-error-${openRepeatTransaction.id}`} className="type-caption px-1 text-danger" role="alert">
                      Enter the 3-digit code.
                    </p>
                  )}
                </div>
              )}

              {openRepeatMethod.flow === "bank" && (
                <div className="grid gap-1.5">
                  <SheetPickerField
                    id={`repeat-bank-${openRepeatTransaction.id}`}
                    label="Bank"
                    sheetTitle="Choose your bank"
                    placeholder="Choose your bank"
                    value={repeatForm.bank}
                    options={toBankPickerOptions(openRepeatMethod.id === "p24" ? p24Banks : depositBanks)}
                    onChange={(nextBank) => setRepeatForm({ ...repeatForm, bank: nextBank })}
                    surface="card"
                    error={repeatForm.attempted && !repeatForm.bank}
                  />
                  {repeatForm.attempted && !repeatForm.bank && (
                    <p className="type-caption text-danger" role="alert">Choose your bank.</p>
                  )}
                </div>
              )}
                </div>
              ) : null}
            </div>
          ) : null}
        </CashierSheet>

        <CashierSheet
          open={Boolean(supportContext)}
          title="Contact support"
          description={
            supportSent
              ? undefined
              : "Our payments team will receive these transaction details automatically."
          }
          onClose={() => setSupportContext(null)}
          footer={
            supportSent ? (
              <ActionButton onClick={() => setSupportContext(null)}>Done</ActionButton>
            ) : (
              <ActionButton onClick={() => setSupportSent(true)}>Start live chat</ActionButton>
            )
          }
        >
          {supportSent ? (
            <div className="grid place-items-center gap-2 rounded-card bg-surface-2 p-5 text-center">
              <StatusBadge compact tone="success" />
              <p className="type-body-medium text-foreground">Live chat opened</p>
              {supportContext?.kind === "fiat" && (
                <p className="type-caption text-muted-foreground">
                  Transaction ID <span className="type-mono text-foreground">{supportContext.transaction.reference}</span> is attached for our payments team.
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {supportContext?.kind === "fiat" ? (
                <SummaryList>
                  <SummaryRow label="Transaction ID" value={<span className="type-mono">{supportContext.transaction.reference}</span>} />
                  <SummaryRow label="Amount" value={formatCurrency(supportContext.transaction.amount, supportContext.transaction.currency)} />
                  <SummaryRow label="Method" value={supportContext.transaction.method} />
                  <SummaryRow
                    label="Status"
                    value={
                      {
                        pending: "Pending",
                        success: "Completed",
                        failed: "Failed",
                        canceled: "Canceled",
                        expired: "Expired",
                        unknown: "Checking",
                      }[supportContext.transaction.status]
                    }
                  />
                </SummaryList>
              ) : null}
            </div>
          )}
        </CashierSheet>

        <CashierSheet
          open={responsiblePlayOpen}
          title="Responsible play"
          description="Gambling involves risk and is strictly for players aged 18 and over. Only deposit with payment methods registered in your own name."
          onClose={() => setResponsiblePlayOpen(false)}
          footer={<ActionButton onClick={() => setResponsiblePlayOpen(false)}>Got it</ActionButton>}
        >
          <div className="grid gap-4">
            <SummaryList>
              <SummaryRow
                label="Account status"
                value={kycState === "verified" ? "Verified" : `Unverified · operator cap ${formatMoney(5000, currency, CASHIER_LOCALE)}`}
              />
              <SummaryRow
                label="Daily deposit limit"
                value={dailyDepositLimit ? formatMoney(dailyDepositLimit, currency, CASHIER_LOCALE) : "Not set"}
              />
              <SummaryRow
                label="License"
                value={effectiveLicenseMode === "pl-licensed" ? "Polish Ministry of Finance (MF)" : "Licensed & regulated"}
              />
            </SummaryList>
            <ActionButton
              variant="secondary"
              fullWidth
              onClick={() => {
                setResponsiblePlayOpen(false)
                setPlayerProtectionOpen(true)
              }}
            >
              Set limits or self-exclude
            </ActionButton>
          </div>
        </CashierSheet>

        <CashierSheet
          open={playerProtectionOpen}
          title="Player protection"
          description="Set your own safeguards at any time. Lowering a limit, taking a time-out, or self-excluding takes effect immediately; raising a limit takes effect after a cooling-off period."
          onClose={() => setPlayerProtectionOpen(false)}
          footer={<ActionButton onClick={() => setPlayerProtectionOpen(false)}>Done</ActionButton>}
        >
          <div className="grid gap-4">
            <SummaryList>
              <SummaryRow
                label="Daily deposit limit"
                value={dailyDepositLimit ? formatMoney(dailyDepositLimit, currency, CASHIER_LOCALE) : "Not set"}
              />
              <SummaryRow
                label="Time-out"
                value="Pause your account for a chosen period"
              />
              <SummaryRow
                label="Self-exclusion"
                value="Exclude from play for a set period or permanently"
              />
              <SummaryRow
                label="Reality check"
                value="Optional session-time reminders while you play"
              />
            </SummaryList>
            <InlineNotice tone="neutral" title="Need support?">
              Free, confidential help for gambling problems is available. Contact our support team and they will connect you with a national helpline.
            </InlineNotice>
          </div>
        </CashierSheet>

        <CashierSheet
          open={quickDepositSheetOpen}
          title={`All ${recentDeposits.length} deposits`}
          description="Tap a deposit to use the same method and amount again."
          onClose={() => setQuickDepositSheetOpen(false)}
        >
          <div className="grid gap-2">
              {recentDeposits.map((transaction, index) => {
                const method = methods.fiat.find(
                  (candidate) =>
                    candidate.name === transaction.method &&
                    (candidate.regions?.includes(region) ?? true),
                )
                if (!method) return null
                const isCard = method.id === "card"
                const title = isCard ? (transaction.destination ?? method.name) : method.name
                const dateLabel = new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                }).format(new Date(transaction.createdAt))
                return (
                  <button
                    key={transaction.id}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => {
                      setQuickDepositSheetOpen(false)
                      toggleRepeat(transaction)
                    }}
                    className="flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-colors hover:bg-surface-3/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-surface-3/70"
                  >
                    {isCard ? (
                      <PaymentChip>
                        {transaction.destination?.toLowerCase().includes("master") ? (
                          <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
                        ) : (
                          <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                        )}
                      </PaymentChip>
                    ) : (
                      <MethodMark method={method} />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="type-body-medium block truncate text-foreground">
                        {title}
                      </span>
                      <span className="type-caption mt-0.5 block tabular-nums">
                        {index === 0 ? `Last used · ${dateLabel}` : dateLabel}
                      </span>
                    </span>
                    <span className="type-body-medium shrink-0 font-semibold tabular-nums text-foreground">
                      {formatMoney(transaction.amount, transaction.currency, CASHIER_LOCALE)}
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
        </CashierSheet>

        <CashierSheet
          open={savedCardsSheetOpen}
          title={editingSavedCards ? "Manage cards" : "Saved cards"}
          headerContent={
            editingSavedCards ? (
              <div className="flex min-w-0 items-center gap-2.5">
                <IconButton
                  label="Back to saved cards"
                  onClick={() => {
                    setEditingSavedCards(false)
                    setPendingRemoveCardId(null)
                  }}
                >
                  <ChevronLeft className="size-[15px]" aria-hidden="true" />
                </IconButton>
                <h2 className="type-title truncate">Manage cards</h2>
              </div>
            ) : undefined
          }
          onClose={() => {
            setSavedCardsSheetOpen(false)
            setEditingSavedCards(false)
            setPendingRemoveCardId(null)
          }}
          footer={
            !editingSavedCards ? (
              <div className="grid gap-1.5">
                <ActionButton
                  variant="secondary"
                  onClick={() => {
                    setUseNewCard(true)
                    setCardAttempted(false)
                    setSavedCardsSheetOpen(false)
                  }}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Pay with a new card
                </ActionButton>
                {savedCards.length > 0 ? (
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingSavedCards(true)
                      setPendingRemoveCardId(null)
                    }}
                  >
                    Manage cards
                  </ActionButton>
                ) : null}
              </div>
            ) : (
              <ActionButton
                variant="secondary"
                onClick={() => {
                  setEditingSavedCards(false)
                  setPendingRemoveCardId(null)
                }}
              >
                Done
              </ActionButton>
            )
          }
        >
          {(() => {
            const renderCardChip = (brand: SavedCard["brand"]) => (
              <PaymentChip>
                {brand === "Visa" ? (
                  <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                ) : (
                  <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
                )}
              </PaymentChip>
            )

            const getCardDescription = (card: SavedCard) => {
              const details = [
                `Exp ${card.expiry}`,
                card.issuer ?? card.holder,
                !card.expired && card.lastUsed ? "Last used" : null,
              ].filter(Boolean)
              return details.join(" · ")
            }

            const removeSavedCard = (cardId: string) => {
              const nextCards = savedCards.filter((item) => item.id !== cardId)
              setSavedCards(nextCards)
              setSavedDestinations((current) =>
                current.filter((item) => item.id !== `dest-${cardId}`),
              )
              setPendingRemoveCardId(null)
              if (selectedSavedCardId === cardId) {
                const nextValid = nextCards.filter((item) => !item.expired)
                setSelectedSavedCardId((nextValid.find((item) => item.lastUsed) ?? nextValid[0])?.id ?? null)
                setSavedCardCvc("")
              }
              if (nextCards.length === 0) {
                setEditingSavedCards(false)
                setSavedCardsSheetOpen(false)
                setUseNewCard(true)
              }
            }

            const renderManageCardRow = (card: SavedCard) => {
              const isPendingRemove = pendingRemoveCardId === card.id
              return (
                <div
                  key={card.id}
                  className={cn(
                    "w-full min-w-0 rounded-card px-4 py-3 transition-colors",
                    isPendingRemove ? "bg-surface-2 ring-1 ring-danger/30" : "bg-surface-2",
                  )}
                >
                  <div className="flex w-full min-w-0 items-center gap-3">
                    <span className="flex h-8 w-[52px] shrink-0 items-center justify-center">
                      {renderCardChip(card.brand)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-body-medium block truncate text-foreground tabular-nums">
                        {isPendingRemove ? `Remove ${card.brand} •••• ${card.last4}?` : `${card.brand} •••• ${card.last4}`}
                      </span>
                      <span className="type-subtitle mt-0.5 block truncate tabular-nums">
                        {getCardDescription(card)}
                      </span>
                    </span>
                    {!isPendingRemove ? (
                      <IconButton
                        label={`Remove ${card.brand} ending in ${card.last4}`}
                        onClick={() => setPendingRemoveCardId(card.id)}
                        className="hover:border-danger/30 hover:bg-danger-surface hover:text-danger"
                      >
                        <Trash2 className="size-[15px]" aria-hidden="true" />
                      </IconButton>
                    ) : null}
                  </div>
                  {isPendingRemove ? (
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <ActionButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setPendingRemoveCardId(null)}
                        className="bg-surface-3 hover:bg-surface-3/80"
                      >
                        Cancel
                      </ActionButton>
                      <ActionButton
                        variant="danger"
                        size="sm"
                        onClick={() => removeSavedCard(card.id)}
                      >
                        Remove card
                      </ActionButton>
                    </div>
                  ) : null}
                </div>
              )
            }

            return (
              <div className="grid gap-3">
                {activeValidSavedCards.length > 0 ? (
                  editingSavedCards ? (
                    <div className="grid gap-2">
                      {activeValidSavedCards.map(renderManageCardRow)}
                    </div>
                  ) : (
                    <MethodGroup label="Saved cards">
                      {activeValidSavedCards.map((card) => (
                        <MethodRow
                          key={card.id}
                          icon={renderCardChip(card.brand)}
                          title={`${card.brand} •••• ${card.last4}`}
                          description={getCardDescription(card)}
                          variant="select"
                          selected={activeSavedCard?.id === card.id}
                          onClick={() => {
                            if (activeSavedCard?.id !== card.id) {
                              setSavedCardCvc("")
                            }
                            setSelectedSavedCardId(card.id)
                            setUseNewCard(false)
                            setCardAttempted(false)
                            setSavedCardsSheetOpen(false)
                          }}
                        />
                      ))}
                    </MethodGroup>
                  )
                ) : null}

                {expiredSavedCards.length > 0 ? (
                  <div className={cn("grid gap-2", activeValidSavedCards.length > 0 && "mt-1")}>
                    <p className="type-section-label">Expired</p>
                    {expiredSavedCards.map((card) =>
                      editingSavedCards ? (
                        renderManageCardRow(card)
                      ) : (
                        <div
                          key={card.id}
                          aria-disabled="true"
                          className="flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 opacity-60"
                        >
                          <span className="flex h-8 w-[52px] shrink-0 items-center justify-center">
                            {renderCardChip(card.brand)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="type-body-medium block text-foreground tabular-nums">
                              {card.brand} •••• {card.last4}
                            </span>
                            <span className="type-subtitle mt-0.5 block truncate tabular-nums">
                              {getCardDescription(card)}
                            </span>
                          </span>
                          <span className="shrink-0 text-[12px] font-medium text-danger">
                            Expired
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                ) : null}
              </div>
            )
          })()}
        </CashierSheet>
        <CashierSheet
          open={otherMethodsSheetOpen}
          title="Other methods"
          onClose={() => setOtherMethodsSheetOpen(false)}
        >
          {(() => {
            const regularGroup = fiatGroups.find((group) => group.id === "regular")
            const otherMethods = (regularGroup?.methods ?? []).filter(
              (method) => currency === "PLN" || !plOnlyMethods.includes(method.id),
            )
            return otherMethods.length > 0 ? (
              <MethodList
                methods={otherMethods}
                label="Other methods"
                onSelect={(id) => {
                  setOtherMethodsSheetOpen(false)
                  selectMethod(id)
                }}
              />
            ) : null
          })()}
        </CashierSheet>
      </CashierSurface>
    </main>
  )
}
