import { Check, Clock, X } from "lucide-react"
import { blikCopy, type CashierLocale } from "@/blik-copy"
import { isCryptoCreditPending } from "@/lib/crypto-progress"

type CryptoTransfer = { status: "detected" | "confirming" | "credited"; confirmations: number; requiredConfirmations: number }
type FiatStatus = "pending" | "success" | "failed" | "canceled" | "expired" | "unknown"
type StepState = "complete" | "current" | "failed" | "canceled" | "expired" | "unreached" | "upcoming"

export function DepositTimelineStep({ title, detail, state, connector = false, connectorComplete = false, mutedComplete = false, current = false }: {
  title: string
  detail?: string
  state: StepState
  connector?: boolean
  connectorComplete?: boolean
  mutedComplete?: boolean
  current?: boolean
}) {
  const mutedTitle = state === "upcoming" || state === "unreached"
  return <li aria-current={current ? "step" : undefined} className="relative flex gap-3 pb-3 last:pb-0">
    {connector && <span className={`absolute bottom-[2px] left-[12px] top-[24px] w-[1.5px] -translate-x-1/2 rounded-full ${connectorComplete ? "bg-success/45" : "bg-[#E5E7EB] dark:bg-hairline-strong"}`} aria-hidden="true" />}
    <span className="relative z-10 flex h-[22px] w-6 shrink-0 items-center justify-center" aria-hidden="true">
      {state === "complete" ? (
        <span className={`flex size-[22px] items-center justify-center rounded-full ${mutedComplete ? "bg-surface-3 text-muted-foreground" : "bg-success-surface text-success"}`}>
          <Check className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "failed" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-danger-surface text-danger">
          <X className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "canceled" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-surface-3 text-muted-foreground">
          <X className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "current" ? (
        <span className="relative flex size-[22px] items-center justify-center rounded-full bg-[#FEF3C7] dark:bg-warning-surface">
          <span className="absolute size-2 rounded-full bg-[#D97706]/45 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] dark:bg-warning/40" />
          <span className="relative size-2 rounded-full bg-[#D97706] dark:bg-warning" />
        </span>
      ) : state === "expired" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-surface-3 text-muted-foreground">
          <Clock className="size-3.5" />
        </span>
      ) : (
        <span className="size-5 rounded-full border-[1.5px] border-[#D1D5DB] bg-white dark:border-hairline-strong dark:bg-surface-2" />
      )}
    </span>
    <span className="grid min-w-0 pt-0.5"><span className={`text-[14px] font-semibold leading-5 tracking-[-0.01em] ${mutedTitle ? "text-muted-foreground" : "text-foreground"}`}>{title}</span>{detail ? <span className="type-subtitle mt-0.5">{detail}</span> : null}</span>
  </li>
}

export function DepositTimeline(props: { kind: "crypto"; transfer: CryptoTransfer } | { kind: "fiat"; status: FiatStatus; method?: string; flow?: "card" | "wallet" | "bank" | "blik"; declineReason?: "bank" | "funds" | "technical" | "provider" | "card"; chargeState?: "not_charged" | "charged" | "unknown"; locale?: CashierLocale; delayed?: boolean }) {
  const transfer = props.kind === "crypto" ? props.transfer : null
  const fiat = props.kind === "fiat" ? props : null
  const copy = blikCopy[fiat?.locale ?? "en-GB"]

  const completed = transfer ? transfer.status === "credited" : fiat?.status === "success"
  const creditPending = transfer ? isCryptoCreditPending(transfer) : false
  const failed = fiat?.status === "failed"
  const canceled = fiat?.status === "canceled"
  const expired = fiat?.status === "expired"
  const unknown = fiat?.status === "unknown"
  const terminal = Boolean(failed || canceled || expired)
  const currentIndex = transfer ? creditPending ? 2 : { detected: 0, confirming: 1, credited: 2 }[transfer.status] : fiat?.status === "success" ? 2 : 1
  const failedDetail = fiat?.declineReason === "bank" ? "Your bank declined it."
    : fiat?.declineReason === "funds" ? "Your bank declined it for insufficient funds."
    : copy.failedDetail
  const startedDetail = fiat?.flow === "card" ? "We sent the payment to your card provider."
    : fiat?.flow === "bank" ? "We sent the transfer request to your bank."
    : fiat?.flow === "wallet" ? "We sent the payment to your provider."
    : copy.startedDetail
  const confirmedDetail = fiat?.flow === "bank" ? "The transfer arrived."
    : fiat?.flow === "wallet" ? "Confirmed by your provider."
    : copy.confirmedDetail
  const pendingDetail = fiat?.flow === "bank" ? "Waiting for the transfer to arrive."
    : fiat?.flow === "wallet" ? "Waiting for your provider to confirm."
    : copy.pendingDetail
  const balanceFuture = fiat?.flow === "bank" ? "After the transfer arrives." : copy.balanceFuture

  const steps = transfer ? [
    { title: "Detected", detail: "Transfer found on the network." },
    { title: "Confirming", detail: transfer.status === "detected" ? "Waiting for network confirmations." : `${Math.min(transfer.confirmations, transfer.requiredConfirmations)} of ${transfer.requiredConfirmations} network confirmations.` },
    { title: completed ? "Added to your balance" : "Waiting to be added", detail: completed ? "Your deposit is available." : creditPending ? "Network confirmations complete. Waiting for balance credit." : "After the required confirmations." },
  ] : [
    { title: copy.startedStep, detail: startedDetail },
    {
      title: completed ? copy.confirmedStep : canceled ? copy.canceledStep : failed ? copy.failedStep : expired ? copy.expiredStep : unknown || fiat?.delayed ? copy.checkingStep : copy.pendingStep,
      detail: completed ? confirmedDetail
        : canceled ? copy.canceledDetail
        : failed ? failedDetail
        : expired ? copy.expiredDetail
        : unknown || fiat?.delayed ? copy.checkingDetail
        : fiat?.flow === "blik" ? undefined
        : fiat?.method === "Card" ? "Confirm the payment if your bank asks."
        : pendingDetail,
    },
    { title: copy.balanceStep, detail: completed ? copy.balanceDone : terminal ? undefined : balanceFuture },
  ]

  return <ol className="grid" aria-label={transfer ? "Deposit progress" : "Deposit status"}>{steps.map((step, index) => {
    const state: StepState = completed
      ? "complete"
      : index < currentIndex
        ? "complete"
        : index === currentIndex
          ? failed ? "failed" : canceled ? "canceled" : expired ? "expired" : "current"
          : terminal ? "unreached" : "upcoming"
    const isBalanceStep = index === steps.length - 1
    const title = isBalanceStep && !transfer ? (completed ? copy.balanceStep : terminal ? copy.balanceNotAdded : copy.balanceWillAdd) : step.title
    const detail = isBalanceStep && !transfer && !completed && !terminal ? balanceFuture : step.detail
    return <DepositTimelineStep key={title} title={title} detail={detail} state={state} current={state === "current"} connector={index < steps.length - 1} connectorComplete={completed || (!terminal && index < currentIndex)} mutedComplete={!transfer && terminal && index < currentIndex} />
  })}</ol>
}
