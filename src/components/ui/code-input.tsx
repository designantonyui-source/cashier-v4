import { useRef, useState } from "react"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

export type CodeInputProps = {
  id: string
  label?: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  length?: number
  groupSize?: number
  size?: "default" | "sm"
  autoFocus?: boolean
  error?: boolean
  disabled?: boolean
  surface?: "default" | "card"
  "aria-describedby"?: string
  className?: string
}

export function CodeInput({
  id,
  label,
  placeholder,
  value,
  onChange,
  length = 6,
  groupSize = 3,
  autoFocus = false,
  error = false,
  disabled = false,
  surface = "default",
  "aria-describedby": ariaDescribedBy,
  className,
}: CodeInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const digits = value.replace(/\D/g, "").slice(0, length)
  const resolvedLabel = label ?? placeholder ?? `${length}-digit code`
  const hasDigits = digits.length > 0

  /* Cells chunked into groups (BLIK reads as two groups of three). */
  const group = Math.max(1, groupSize)
  const groups: number[][] = []
  for (let i = 0; i < length; i += group) {
    groups.push(Array.from({ length: Math.min(group, length - i) }, (_, k) => i + k))
  }
  /* The caret sits on the first empty cell; when full, the last cell. */
  const caretIndex = Math.min(digits.length, length - 1)

  const handlePasteClick = async () => {
    if (disabled) return
    try {
      if (!navigator.clipboard?.readText) {
        inputRef.current?.focus()
        return
      }
      const text = await navigator.clipboard.readText()
      const extracted = text.replace(/\D/g, "").slice(0, length)
      if (!extracted) {
        inputRef.current?.focus()
        return
      }
      onChange(extracted)
      inputRef.current?.focus()
    } catch {
      inputRef.current?.focus()
    }
  }

  const handleClear = () => {
    if (disabled) return
    onChange("")
    inputRef.current?.focus()
  }

  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      {/* Label row — quiet label left, paste/clear affordance right */}
      <div className="flex h-5 items-center justify-between gap-3">
        <label
          htmlFor={id}
          className={cn(
            "type-section-label transition-colors",
            error && "text-danger",
          )}
        >
          {resolvedLabel}
        </label>
        {!disabled &&
          (hasDigits ? (
            <button
              type="button"
              aria-label="Clear code"
              onClick={handleClear}
              className="-mr-1 flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePasteClick}
              className="-mr-1 rounded px-1.5 py-1 text-[13px] font-[var(--weight-medium)] leading-4 text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Paste
            </button>
          ))}
      </div>

      {/* Segmented digit cells with an invisible input capturing keys, paste, and autofill */}
      <div
        className={cn("relative", disabled && "pointer-events-none opacity-50")}
        onClick={() => inputRef.current?.focus()}
      >
        <div className="flex w-full gap-3.5">
          {groups.map((cellIndices, groupIndex) => (
            <div key={groupIndex} className="flex min-w-0 flex-1 gap-2">
              {cellIndices.map((index) => {
                const isCaret = index === caretIndex && focused && !disabled
                return (
                  <div
                    key={index}
                    aria-hidden="true"
                    className={cn(
                      "flex h-11 min-w-0 flex-1 items-center justify-center rounded-control border border-hairline text-center text-[22px] font-[var(--weight-semibold)] leading-none tabular-nums text-foreground transition-[border-color,background-color,box-shadow] dark:border-hairline-strong",
                      surface === "card" ? "bg-surface-1 dark:bg-surface-1" : "bg-well",
                      isCaret && !error && "border-primary bg-surface-1 ring-[3px] ring-ring/20 dark:bg-surface-1",
                      isCaret && error && "border-danger",
                      error && "border-danger/60 bg-danger-surface",
                    )}
                  >
                    {digits[index] ?? ""}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          data-autofocus={autoFocus ? "" : undefined}
          placeholder=" "
          value={digits}
          disabled={disabled}
          aria-label={resolvedLabel}
          aria-invalid={error || undefined}
          aria-describedby={ariaDescribedBy}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length)
            if (pasted) {
              event.preventDefault()
              onChange(pasted)
            }
          }}
          onChange={(event) => {
            onChange(event.target.value.replace(/\D/g, "").slice(0, length))
          }}
          className="absolute inset-0 h-full w-full cursor-text bg-transparent p-0 text-[16px] text-transparent caret-transparent opacity-0 outline-none"
        />
      </div>
    </div>
  )
}
