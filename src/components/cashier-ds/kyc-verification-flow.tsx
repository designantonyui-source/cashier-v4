import {
  BookUser,
  Camera,
  Check,
  ChevronRight,
  Clock,
  FileText,
  IdCard,
  Landmark,
  ScanText,
  Smartphone,
  Upload,
  User,
} from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"

import { POLISH_BANKS, toBankPickerOptions } from "@/lib/bank-options"
import { isValidIban } from "@/lib/iban"
import { cn } from "@/lib/utils"
import { FloatingInput } from "@/components/ui/floating-input"

import {
  ActionButton,
  CashierHeader,
  SheetPickerField,
  StatusBadge,
  SummaryList,
  SummaryRow,
} from "./primitives"

export type KycStep = "checklist" | "personal" | "document" | "bank" | "submitted" | "verified"
export type KycDocType = "id-card" | "passport" | "residence-card" | "mobywatel"

const DOC_LABELS: Record<KycDocType, string> = {
  "id-card": "Polish ID card",
  passport: "Passport",
  "residence-card": "Residence card (Karta pobytu)",
  mobywatel: "mObywatel (mDowód)",
}

export type KycSubmission = {
  fullName: string
  pesel: string
  docType: KycDocType
  bankName: string
  iban: string
}

const DOC_OPTIONS = [
  {
    value: "id-card",
    label: "Polish ID card",
    subtitle: "Dowód osobisty · Front and back",
    icon: (
      <img
        src="/kyc-icons/polish-id-card.png"
        alt=""
        className="h-[27px] w-10 rounded-badge object-contain"
      />
    ),
  },
  {
    value: "mobywatel",
    label: "mObywatel app",
    subtitle: "Scan QR code in mObywatel · Recommended",
    icon: (
      <img
        src="/kyc-icons/mobywatel.png"
        alt=""
        className="size-8 rounded-chip object-contain"
      />
    ),
  },
  {
    value: "residence-card",
    label: "Residence card",
    subtitle: "Karta pobytu · Front and back",
    icon: (
      <img
        src="/kyc-icons/polish-residence-card.png"
        alt=""
        className="h-[27px] w-10 rounded-badge object-contain"
      />
    ),
  },
  {
    value: "passport",
    label: "Passport",
    subtitle: "Photo page only",
    icon: (
      <img
        src="/kyc-icons/polish-passport.png"
        alt=""
        className="h-9 w-7 rounded-badge object-contain"
      />
    ),
  },
]

const KYC_BANK_OPTIONS = toBankPickerOptions([
  ...POLISH_BANKS.map((bank) => bank.name),
  "Other bank",
])

function onlyDigits(value: string) {
  return value.replace(/\D/g, "")
}

function formatPlIbanInput(value: string) {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "")
  if (!cleaned) return ""
  const withPrefix = cleaned.startsWith("PL") ? cleaned : `PL${cleaned.replace(/^P?L?/, "")}`
  return withPrefix.slice(0, 28)
}

function maskPesel(value: string) {
  const digits = onlyDigits(value)
  if (digits.length < 4) return digits
  return `•••••••${digits.slice(-4)}`
}

function maskIban(value: string) {
  const clean = value.replace(/\s+/g, "").toUpperCase()
  if (clean.length < 8) return clean
  return `${clean.slice(0, 4)} •••• •••• ${clean.slice(-4)}`
}

function StepIconCircle({ done, Icon }: { done: boolean; Icon: typeof User }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full",
        done
          ? "bg-success-solid text-white"
          : "bg-surface-3 text-foreground",
      )}
      aria-hidden="true"
    >
      {done ? <Check className="size-5" strokeWidth={2.5} /> : <Icon className="size-5" />}
    </span>
  )
}

function DocumentUploadSlot({
  icon: Icon = FileText,
  label,
  hint,
  fileName,
  onSelectFile,
  onCapture,
  onClear,
}: {
  icon?: typeof FileText
  label: string
  hint: string
  fileName: string | null
  onSelectFile: (name: string) => void
  onCapture: () => void
  onClear: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className={cn(
        "grid gap-3 rounded-card p-4 transition-colors",
        fileName ? "bg-surface-2 ring-1 ring-success/30" : "bg-surface-2",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              fileName
                ? "bg-success-surface text-success"
                : "bg-surface-3 text-muted-foreground",
            )}
            aria-hidden="true"
          >
            {fileName ? <Check className="size-5" strokeWidth={2.5} /> : <Icon className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="type-body-medium text-foreground">{label}</p>
            <p className="type-caption mt-0.5 truncate">
              {fileName ? `${fileName} · Ready` : hint}
            </p>
          </div>
        </div>
        {fileName ? (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 rounded px-1.5 py-1 text-[13px] font-medium leading-4 text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Retake
          </button>
        ) : null}
      </div>

      {!fileName ? (
        <div className="grid grid-cols-2 gap-2">
          <ActionButton
            variant="support"
            size="sm"
            onClick={onCapture}
            leadingIcon={<Camera className="size-4 shrink-0" aria-hidden="true" />}
          >
            Take photo
          </ActionButton>
          <ActionButton
            variant="support"
            size="sm"
            onClick={() => inputRef.current?.click()}
            leadingIcon={<Upload className="size-4 shrink-0" aria-hidden="true" />}
          >
            Upload file
          </ActionButton>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.pdf"
            className="sr-only"
            aria-label={`Upload ${label}`}
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) onSelectFile(file.name)
              event.target.value = ""
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

/**
 * Multi-step iOS KYC verification flow matching Polish regulatory requirements
 * (legal name + PESEL, photo ID, and own PL IBAN bank account).
 * Patterns drawn from Phantom iOS, Zopa Bank, Wise, and Cash App verification flows.
 */
export function KycVerificationFlow({
  initialStep = "checklist",
  initialData,
  onBack,
  onClose,
  onSubmit,
  onComplete,
}: {
  initialStep?: KycStep
  initialData?: Partial<KycSubmission>
  onBack: () => void
  onClose?: () => void
  onSubmit: (submission: KycSubmission) => void
  onComplete: () => void
}) {
  const idPrefix = useId()
  const [step, setStep] = useState<KycStep>(initialStep)
  // Move focus to the new screen's title on every step change, matching the
  // deposit status panel: keyboard users are never dropped to the document root.
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  const [fullName, setFullName] = useState(initialData?.fullName ?? "")
  const [pesel, setPesel] = useState(initialData?.pesel ?? "")
  const [personalAttempted, setPersonalAttempted] = useState(false)
  const [personalDone, setPersonalDone] = useState(
    Boolean(initialData?.fullName && onlyDigits(initialData?.pesel ?? "").length === 11),
  )

  const [docType, setDocType] = useState<KycDocType>(initialData?.docType ?? "id-card")
  const [frontFile, setFrontFile] = useState<string | null>(
    initialStep === "bank" || initialStep === "submitted" || initialStep === "verified"
      ? "Document front photo"
      : null,
  )
  const [backFile, setBackFile] = useState<string | null>(
    initialStep === "bank" || initialStep === "submitted" || initialStep === "verified"
      ? "Document back photo"
      : null,
  )
  const [documentDone, setDocumentDone] = useState(
    initialStep === "bank" || initialStep === "submitted" || initialStep === "verified",
  )

  const [bankName, setBankName] = useState(initialData?.bankName ?? "")
  const [iban, setIban] = useState(initialData?.iban ?? "")
  const [bankAttempted, setBankAttempted] = useState(false)
  const [bankDone, setBankDone] = useState(
    Boolean(initialData?.bankName && isValidIban(initialData?.iban ?? "", true)),
  )

  const [checkingStatus, setCheckingStatus] = useState(false)

  const completedCount = Number(personalDone) + Number(documentDone) + Number(bankDone)
  const allStepsDone = completedCount === 3

  const normalizedName = fullName.trim()
  const peselDigits = onlyDigits(pesel)
  const nameValid = normalizedName.split(/\s+/).filter(Boolean).length >= 2
  const peselValid = peselDigits.length === 11

  const needsBackPhoto = docType === "id-card" || docType === "residence-card"
  const docsReady =
    docType === "mobywatel"
      ? Boolean(frontFile)
      : Boolean(frontFile) && (!needsBackPhoto || Boolean(backFile))

  const ibanValid = isValidIban(iban, true)
  const bankValid = Boolean(bankName) && ibanValid

  const savePersonal = () => {
    setPersonalAttempted(true)
    if (!nameValid || !peselValid) return
    setPersonalDone(true)
    setStep(documentDone ? "checklist" : "document")
  }

  const saveDocument = () => {
    if (!docsReady) return
    setDocumentDone(true)
    setStep(bankDone ? "checklist" : "bank")
  }

  const saveBank = () => {
    setBankAttempted(true)
    if (!bankValid) return
    setBankDone(true)
    setStep("checklist")
  }

  const submitAll = () => {
    if (!allStepsDone) {
      if (!personalDone) setStep("personal")
      else if (!documentDone) setStep("document")
      else setStep("bank")
      return
    }
    onSubmit({
      fullName: normalizedName,
      pesel: peselDigits,
      docType,
      bankName,
      iban: formatPlIbanInput(iban),
    })
    setStep("submitted")
  }

  const refreshVerification = () => {
    if (checkingStatus) return
    setCheckingStatus(true)
    window.setTimeout(() => {
      setCheckingStatus(false)
      setStep("verified")
    }, 450)
  }

  const headerBack = () => {
    if (step === "checklist" || step === "submitted" || step === "verified") {
      onBack()
      return
    }
    setStep("checklist")
  }

  if (step === "submitted") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <CashierHeader title="Identity verification" titleRef={headingRef} onBack={onBack} onClose={onClose} />
        <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-6">
          <div className="grid gap-5">
            <div className="flex flex-col items-center text-center">
              <StatusBadge tone="warning" icon={Clock} />
              <h2 className="type-title mt-4">
                Verification in review
              </h2>
              <p className="type-subhead mt-1.5 max-w-[32ch] text-pretty text-muted-foreground">
                We’re checking your ID and Polish bank details. Most checks take a few minutes, and withdrawals unlock automatically.
              </p>
            </div>

            <SummaryList>
              <SummaryRow label="Legal name" value={normalizedName || "Submitted"} />
              <SummaryRow label="PESEL" value={peselDigits ? maskPesel(peselDigits) : "Submitted"} />
              <SummaryRow
                label="Photo ID"
                value={DOC_LABELS[docType]}
              />
              <SummaryRow
                label="Bank account"
                value={bankName ? `${bankName} · ${maskIban(iban)}` : "Submitted"}
              />
            </SummaryList>
          </div>
        </div>
        <div className="relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pb-6 pt-3 backdrop-blur-xl">
          <ActionButton loading={checkingStatus} onClick={refreshVerification}>
            Check status
          </ActionButton>
        </div>
      </div>
    )
  }

  if (step === "verified") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <CashierHeader title="Identity verification" titleRef={headingRef} onClose={onClose ?? onBack} />
        <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-6">
          <div className="grid gap-5">
            <div className="flex flex-col items-center text-center">
              <StatusBadge tone="success" />
              <h2 className="type-title mt-4">
                Identity verified
              </h2>
              <p className="type-subhead mt-1.5 max-w-[32ch] text-pretty text-muted-foreground">
                Your identity and Polish bank account are confirmed. You’re all set to withdraw.
              </p>
            </div>

            <SummaryList>
              <SummaryRow label="Personal details & PESEL" value="Verified" valueClassName="text-success" />
              <SummaryRow label="Photo ID" value="Verified" valueClassName="text-success" />
              <SummaryRow label="Polish bank account" value="Verified" valueClassName="text-success" />
            </SummaryList>
          </div>
        </div>
        <div className="relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pb-6 pt-3 backdrop-blur-xl">
          <ActionButton onClick={onComplete}>Continue to withdraw</ActionButton>
        </div>
      </div>
    )
  }

  if (step === "personal") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <CashierHeader title="Personal details" titleRef={headingRef} onBack={headerBack} onClose={onClose} />
        <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-4">
          <section className="grid gap-2" aria-label="Personal details">
            <h2 className="type-section-label">
              Legal name & PESEL
            </h2>

            <div className="overflow-hidden rounded-card border border-hairline bg-surface-1 dark:border-hairline-strong">
              <div className="border-b border-hairline dark:border-hairline">
                <FloatingInput
                  id={`${idPrefix}-name`}
                  label="Full legal name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  error={personalAttempted && !nameValid}
                  aria-invalid={personalAttempted && !nameValid}
                  grouped
                  inputClassName="h-14 rounded-t-[calc(var(--radius-control)-1px)] rounded-b-none"
                />
              </div>
              <FloatingInput
                id={`${idPrefix}-pesel`}
                label="PESEL (11 digits)"
                inputMode="numeric"
                maxLength={11}
                value={pesel}
                onChange={(event) => setPesel(onlyDigits(event.target.value).slice(0, 11))}
                error={personalAttempted && !peselValid}
                aria-invalid={personalAttempted && !peselValid}
                grouped
                inputClassName="h-14 rounded-b-[calc(var(--radius-control)-1px)] rounded-t-none font-mono tabular-nums"
              />
            </div>

            {personalAttempted && (!nameValid || !peselValid) ? (
              <p role="alert" className="px-1 text-[12px] leading-4 text-danger">
                {!nameValid
                  ? "Enter your first and last legal name."
                  : "Enter a valid 11-digit PESEL number."}
              </p>
            ) : (
              <p className="px-1 text-[12px] leading-4 text-muted-foreground">
                Enter your full legal name and 11-digit PESEL as shown on your ID. Required by Polish gambling law.
              </p>
            )}
          </section>
        </div>
        <div className="relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pb-6 pt-3 backdrop-blur-xl">
          <ActionButton onClick={savePersonal}>Save and continue</ActionButton>
        </div>
      </div>
    )
  }

  if (step === "document") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <CashierHeader title="Photo ID" titleRef={headingRef} onBack={headerBack} onClose={onClose} />
        <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-4">
          <div className="grid gap-4">
            <div className="grid gap-1">
              <h2 className="type-headline">Add a photo of your ID</h2>
              <p className="type-subhead text-pretty text-muted-foreground">
                Make sure all corners are visible and the text is sharp and glare-free.
              </p>
            </div>

            <SheetPickerField
              id={`${idPrefix}-doc-type`}
              label="Document type"
              sheetTitle="Select document type"
              placeholder="Select document type"
              value={docType}
              options={DOC_OPTIONS}
              onChange={(value) => {
                setDocType(value as KycDocType)
                setFrontFile(null)
                setBackFile(null)
              }}
            />

            {docType === "mobywatel" ? (
              <div
                className={cn(
                  "grid gap-4 rounded-card p-4 transition-colors",
                  frontFile ? "bg-surface-2 ring-1 ring-success/30" : "bg-surface-2",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full",
                      frontFile
                        ? "bg-success-surface text-success"
                        : "bg-surface-3 text-foreground",
                    )}
                    aria-hidden="true"
                  >
                    {frontFile ? <Check className="size-5" strokeWidth={2.5} /> : <Smartphone className="size-5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="type-body-medium text-foreground">
                      {frontFile ? "mDowód confirmed" : "Verify with mObywatel"}
                    </p>
                    <p className="type-subtitle mt-0.5">
                      {frontFile
                        ? "Digital ID verified via mObywatel app · Ready to continue."
                        : "Scan the QR code in the mObywatel app to share your mDowód instantly — no document photos required."}
                    </p>
                  </div>
                </div>
                {!frontFile ? (
                  <ActionButton
                    variant="support"
                    size="sm"
                    onClick={() => setFrontFile("mDowód verified")}
                    leadingIcon={<Smartphone className="size-4 shrink-0" aria-hidden="true" />}
                  >
                    Open mObywatel app
                  </ActionButton>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-3">
                <DocumentUploadSlot
                  icon={docType === "passport" ? BookUser : IdCard}
                  label={
                    docType === "passport"
                      ? "Photo page"
                      : docType === "residence-card"
                        ? "Front of residence card"
                        : "Front of ID"
                  }
                  hint="Clear photo showing your face and details"
                  fileName={frontFile}
                  onSelectFile={setFrontFile}
                  onCapture={() =>
                    setFrontFile(
                      docType === "passport"
                        ? "passport-photo.jpg"
                        : docType === "residence-card"
                          ? "karta-pobytu-front.jpg"
                          : "id-front.jpg",
                    )
                  }
                  onClear={() => setFrontFile(null)}
                />
                {needsBackPhoto ? (
                  <DocumentUploadSlot
                    icon={ScanText}
                    label={docType === "residence-card" ? "Back of residence card" : "Back of ID"}
                    hint="Include the full MRZ code at the bottom"
                    fileName={backFile}
                    onSelectFile={setBackFile}
                    onCapture={() =>
                      setBackFile(docType === "residence-card" ? "karta-pobytu-back.jpg" : "id-back.jpg")
                    }
                    onClear={() => setBackFile(null)}
                  />
                ) : null}
              </div>
            )}
          </div>
        </div>
        <div className="relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pb-6 pt-3 backdrop-blur-xl">
          <ActionButton disabled={!docsReady} onClick={saveDocument}>
            Save and continue
          </ActionButton>
        </div>
      </div>
    )
  }

  if (step === "bank") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <CashierHeader title="Bank account" titleRef={headingRef} onBack={headerBack} onClose={onClose} />
        <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-4">
          <section className="grid gap-2" aria-label="Bank account">
            <h2 className="type-section-label">
              Polish bank account
            </h2>

            <SheetPickerField
              id={`${idPrefix}-bank`}
              label="Polish bank"
              sheetTitle="Choose your bank"
              placeholder="Choose your bank"
              value={bankName}
              options={KYC_BANK_OPTIONS}
              error={bankAttempted && !bankName}
              onChange={setBankName}
            />

            <FloatingInput
              id={`${idPrefix}-iban`}
              surface="inset"
              label="Polish IBAN (PL + 26 digits)"
              value={iban}
              maxLength={28}
              onChange={(event) => setIban(formatPlIbanInput(event.target.value))}
              error={bankAttempted && !ibanValid}
              aria-invalid={bankAttempted && !ibanValid}
              inputClassName="font-mono uppercase tabular-nums"
            />

            {bankAttempted && !bankValid ? (
              <p role="alert" className="px-1 text-[12px] leading-4 text-danger">
                {!bankName
                  ? "Select your Polish bank."
                  : "Enter a valid 28-character Polish IBAN starting with PL."}
              </p>
            ) : (
              <p className="px-1 text-[12px] leading-4 text-muted-foreground">
                Must be held in your legal name. Withdrawals are paid out only to this IBAN.
              </p>
            )}
          </section>
        </div>
        <div className="relative z-10 shrink-0 border-t border-hairline bg-background/85 px-5 pb-6 pt-3 backdrop-blur-xl">
          <ActionButton onClick={saveBank}>Save and continue</ActionButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <CashierHeader title="Verify your identity" titleRef={headingRef} onBack={headerBack} onClose={onClose} />
      <div className="cashier-push min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-4">
        <div className="grid gap-4">
          <div className="grid gap-2 px-1">
            <div className="flex items-center justify-between gap-2 text-[13px] leading-[18px]">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Clock className="size-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
                <span>Takes about 2 minutes</span>
              </span>
              <span className="font-medium text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">{completedCount}</span> of 3 completed
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Verification progress"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={3}
              className="grid grid-cols-3 gap-1.5"
            >
              {[0, 1, 2].map((index) => {
                const isDone = index < completedCount
                return (
                  <span
                    key={index}
                    className={cn(
                      "h-1.5 rounded-full transition-colors duration-300",
                      isDone ? "bg-primary" : "bg-surface-3",
                    )}
                  />
                )
              })}
            </div>
          </div>

          <section aria-labelledby={`${idPrefix}-steps-title`} className="grid gap-2">
            <h2 id={`${idPrefix}-steps-title`} className="type-section-label">
              Verification steps
            </h2>
            <div
              role="group"
              aria-labelledby={`${idPrefix}-steps-title`}
              className="grid gap-2"
            >
            <button
              type="button"
              onClick={() => setStep("personal")}
              className="group flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-surface-3/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] active:bg-surface-3"
            >
              <StepIconCircle done={personalDone} Icon={User} />
              <span className="min-w-0 flex-1">
                <span className="type-body-medium block text-foreground">Personal details & PESEL</span>
                <span className="type-subtitle mt-0.5 block truncate">
                  {personalDone ? `${normalizedName} · ${maskPesel(peselDigits)}` : "Legal name and 11-digit PESEL"}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-text-tertiary transition-colors group-hover:text-primary" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setStep("document")}
              className="group flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-surface-3/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] active:bg-surface-3"
            >
              <StepIconCircle done={documentDone} Icon={IdCard} />
              <span className="min-w-0 flex-1">
                <span className="type-body-medium block text-foreground">Photo ID</span>
                <span className="type-subtitle mt-0.5 block truncate">
                  {documentDone
                    ? docType === "mobywatel"
                      ? "mObywatel (mDowód) · Verified"
                      : docType === "passport"
                        ? "Passport · Photo added"
                        : `${DOC_LABELS[docType]} · Front & back added`
                    : "Polish ID, mObywatel, or passport"}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-text-tertiary transition-colors group-hover:text-primary" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setStep("bank")}
              className="group flex w-full items-center gap-3 rounded-card bg-surface-2 px-4 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-surface-3/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] active:bg-surface-3"
            >
              <StepIconCircle done={bankDone} Icon={Landmark} />
              <span className="min-w-0 flex-1">
                <span className="type-body-medium block text-foreground">Polish bank account</span>
                <span className="type-subtitle mt-0.5 block truncate">
                  {bankDone ? `${bankName} · ${maskIban(iban)}` : "Your own PL IBAN for payouts"}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-text-tertiary transition-colors group-hover:text-primary" aria-hidden="true" />
            </button>
          </div>
          <p className="px-1 text-[12px] leading-4 text-muted-foreground">
            Polish regulations require these checks before your first withdrawal. Your details are encrypted and used only for verification.
          </p>
        </section>
        </div>
      </div>
      <div className="shrink-0 border-t border-hairline bg-background/80 px-5 pb-6 pt-3 backdrop-blur-xl">
        <ActionButton onClick={submitAll}>
          {allStepsDone ? "Submit verification" : "Continue"}
        </ActionButton>
      </div>
    </div>
  )
}
