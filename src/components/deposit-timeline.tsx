import { Check, Clock, X } from "lucide-react"
import { blikCopy, type CashierLocale } from "@/blik-copy"

type FiatStatus = "pending" | "success" | "failed" | "canceled" | "expired" | "unknown"
type StepState = "complete" | "current" | "failed" | "canceled" | "expired" | "unreached" | "upcoming"

export function DepositTimelineStep({ title, detail, state, connector = false, current = false }: {
  title: string
  detail?: string
  state: StepState
  connector?: boolean
  current?: boolean
}) {
  const mutedTitle = state === "upcoming" || state === "unreached"
  return <li aria-current={current ? "step" : undefined} className="relative flex gap-3 pb-3 last:pb-0">
    {/* Unified status language: every active, completed, failed, or stopped
        timeline step uses its solid status badge + crisp white glyph, matching
        StatusBadge and StatusRingGlyph. */}
    {connector && <span className="absolute bottom-[2px] left-[12px] top-[24px] w-[1.5px] -translate-x-1/2 rounded-full bg-hairline-strong" aria-hidden="true" />}
    <span className="relative z-10 flex h-[22px] w-6 shrink-0 items-center justify-center" aria-hidden="true">
      {state === "complete" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-success-solid text-white">
          <Check className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "failed" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-danger-solid text-white">
          <X className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "canceled" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-neutral-solid text-white">
          <X className="size-3.5 stroke-[2.5]" />
        </span>
      ) : state === "current" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-warning-solid text-white">
          <Clock className="size-3.5 stroke-[2.25]" />
        </span>
      ) : state === "expired" ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-neutral-solid text-white">
          <Clock className="size-3.5 stroke-[2.25]" />
        </span>
      ) : (
        <span className="size-5 rounded-full border-[1.5px] border-hairline-strong bg-surface-1 dark:bg-surface-2" />
      )}
    </span>
    <span className="grid min-w-0 pt-0.5"><span className={`text-[13px] font-medium leading-[18px] tracking-[-0.005em] ${mutedTitle ? "text-muted-foreground" : "text-foreground"}`}>{title}</span>{detail ? <span className="type-caption mt-0.5">{detail}</span> : null}</span>
  </li>
}

export function DepositTimeline(props: { kind?: "fiat"; status: FiatStatus; method?: string; flow?: "card" | "wallet" | "bank" | "blik"; declineReason?: "bank" | "funds" | "technical" | "provider" | "card"; chargeState?: "not_charged" | "charged" | "unknown"; locale?: CashierLocale; delayed?: boolean }) {
  const copy = blikCopy[props.locale ?? "en-GB"]

  const completed = props.status === "success"
  const failed = props.status === "failed"
  const canceled = props.status === "canceled"
  const expired = props.status === "expired"
  const unknown = props.status === "unknown"
  const terminal = Boolean(failed || canceled || expired)
  const currentIndex = props.status === "success" ? 2 : 1
  const providerLabel = props.method || "your provider"
  const isBlik = props.flow === "blik" || (!props.flow && props.method === "BLIK")

  const startedDetail =
    props.flow === "card"
      ? "Sent to your card issuer for approval."
      : props.flow === "bank"
        ? "Transfer request sent to your bank."
        : props.flow === "wallet"
          ? `Sent to ${providerLabel} for confirmation.`
          : copy.startedDetail

  const confirmedDetail =
    props.flow === "card"
      ? "Approved by your card issuer."
      : props.flow === "bank"
        ? "Transfer confirmed by your bank."
        : props.flow === "wallet"
          ? `Approved by ${providerLabel}.`
          : copy.confirmedDetail

  const pendingTitle =
    props.flow === "card"
      ? "Awaiting 3D Secure"
      : props.flow === "bank"
        ? "Awaiting bank confirmation"
        : props.flow === "wallet"
          ? "Awaiting confirmation"
          : copy.pendingStep

  const pendingDetail =
    props.flow === "card"
      ? "Approve the security check if your bank prompts you."
      : props.flow === "bank"
        ? "Waiting for your bank to confirm the transfer."
        : props.flow === "wallet"
          ? `Waiting for ${providerLabel} to confirm.`
          : copy.pendingDetail

  const checkingTitle =
    props.flow === "card"
      ? "Confirming with card issuer"
      : props.flow === "wallet"
        ? `Confirming with ${providerLabel}`
        : copy.checkingStep

  const checkingDetail =
    props.flow === "card"
      ? "Waiting for a final update from your card issuer."
      : props.flow === "wallet"
        ? `Waiting for a final update from ${providerLabel}.`
        : copy.checkingDetail

  const failedTitle =
    props.declineReason === "bank" || props.declineReason === "funds" || props.declineReason === "card"
      ? "Payment declined"
      : copy.failedStep

  const failedDetail =
    props.declineReason === "bank"
      ? "Declined by your bank."
      : props.declineReason === "funds"
        ? "Not enough funds in your account."
        : props.declineReason === "card"
          ? "Declined by your card issuer."
          : props.declineReason === "provider"
            ? "The payment provider couldn't process this."
            : props.declineReason === "technical"
              ? "Lost connection before confirmation."
              : copy.failedDetail

  const expiredTitle = isBlik ? copy.expiredStep : "Request expired"
  const expiredDetail = isBlik ? copy.expiredDetail : "No confirmation received before timeout."

  const balanceFuture =
    props.flow === "bank"
      ? "Credited as soon as the transfer arrives."
      : copy.balanceFuture

  const steps = [
    { title: copy.startedStep, detail: startedDetail },
    {
      title: completed
        ? copy.confirmedStep
        : canceled
          ? copy.canceledStep
          : failed
            ? failedTitle
            : expired
              ? expiredTitle
              : unknown || props.delayed
                ? checkingTitle
                : pendingTitle,
      detail: completed
        ? confirmedDetail
        : canceled
          ? copy.canceledDetail
          : failed
            ? failedDetail
            : expired
              ? expiredDetail
              : unknown || props.delayed
                ? checkingDetail
                : pendingDetail,
    },
    { title: copy.balanceStep, detail: completed ? copy.balanceDone : terminal ? undefined : balanceFuture },
  ]

  return <ol className="grid" aria-label="Deposit status">{steps.map((step, index) => {
    const state: StepState = completed
      ? "complete"
      : index < currentIndex
        ? "complete"
        : index === currentIndex
          ? failed ? "failed" : canceled ? "canceled" : expired ? "expired" : "current"
          : terminal ? "unreached" : "upcoming"
    const isBalanceStep = index === steps.length - 1
    const title = isBalanceStep ? (completed ? copy.balanceStep : terminal ? copy.balanceNotAdded : copy.balanceWillAdd) : step.title
    const detail = isBalanceStep && !completed && !terminal ? balanceFuture : step.detail
    return <DepositTimelineStep key={`${index}-${title}`} title={title} detail={detail} state={state} current={state === "current"} connector={index < steps.length - 1} />
  })}</ol>
}
