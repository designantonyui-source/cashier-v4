import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { CreditCard, Landmark } from "lucide-react"
import {
  ActionButton,
  CashierHeader,
  CashierSheet,
  CashierSurface,
  MethodGroup,
  MethodRow,
  PaymentChip,
  SheetPickerField,
} from "@/components/cashier-ds/primitives"
import { FloatingInput } from "@/components/ui/floating-input"
import { POLISH_BANKS, toBankPickerOptions } from "@/lib/bank-options"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Organisms/Bottom Sheets",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Modal bottom sheet organisms used in the cashier: method/saved-card picker sheets and form sheets with header descriptions (Add a payout account / card / wallet).",
      },
    },
  },
}
export default meta
type Story = StoryObj

const polishBankOptions = toBankPickerOptions([
  ...POLISH_BANKS.map((bank) => bank.name),
  "Other bank",
])

function SheetSpecimen() {
  const [open, setOpen] = useState(true)
  const [selected, setSelected] = useState<"card" | "bank">("card")

  return (
    <CashierSurface className="h-[600px]">
      <CashierHeader title="Add cash" onClose={() => {}} />
      <div className="px-5 pt-4">
        <ActionButton variant="secondary" onClick={() => setOpen(true)}>
          Choose payment method ({selected === "card" ? "Card" : "Bank transfer"})
        </ActionButton>
      </div>
      <CashierSheet
        open={open}
        title="Payment methods"
        description="Choose how you want to add funds to your account."
        onClose={() => setOpen(false)}
      >
        <MethodGroup label="Payment methods">
          <MethodRow
            icon={
              <PaymentChip>
                <CreditCard className="size-5 text-[#111111]" aria-hidden="true" />
              </PaymentChip>
            }
            title="Card"
            description="Visa or Mastercard"
            selected={selected === "card"}
            onClick={() => {
              setSelected("card")
              setOpen(false)
            }}
          />
          <MethodRow
            icon={
              <PaymentChip>
                <Landmark className="size-5 text-[#111111]" aria-hidden="true" />
              </PaymentChip>
            }
            title="Bank transfer"
            description="Instant bank transfer"
            selected={selected === "bank"}
            onClick={() => {
              setSelected("bank")
              setOpen(false)
            }}
          />
        </MethodGroup>
      </CashierSheet>
    </CashierSurface>
  )
}

export const MethodPickerSheet: Story = {
  name: "Method Picker Sheet",
  render: () => (
    <StoryPage>
      <StorySection
        title="Bottom Sheet with Description"
        description="Header holds both title (20px type-title) and optional helper description (13px type-subtitle) above the hairline divider — never floating inside the body."
      >
        <div className="flex flex-wrap items-start gap-8">
          <SheetSpecimen />
          <StorySpecimen className="grid max-w-sm gap-3">
            <p className="type-body-medium">Anatomy</p>
            <ul className="grid gap-2 text-[13px] leading-5 text-muted-foreground">
              <li>Title: 20px semibold (type-title), left aligned.</li>
              <li>Description: optional 13px muted (type-subtitle) tucked under the title inside the header, above the divider.</li>
              <li>Close: 36px circle on surface 2, top-right aligned.</li>
              <li>Sheet body: 20px side gutters, 16px top inset, 24px bottom inset.</li>
              <li>Maximum height: 86% of the widget.</li>
            </ul>
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}

function PayoutAccountSheetExample() {
  const [open, setOpen] = useState(true)
  const [bank, setBank] = useState("")
  const [iban, setIban] = useState("")
  return (
    <StoryPage>
      <StorySection
        title="Form Sheet (Add Payout Account)"
        description="Consistent header description + clean form fields + docked footer CTA."
      >
        <CashierSurface className="h-[520px] max-w-md">
          <CashierHeader title="Withdraw" onClose={() => setOpen(true)} />
          <div className="p-5">
            <ActionButton variant="secondary" onClick={() => setOpen(true)}>
              Open sheet
            </ActionButton>
          </div>
          <CashierSheet
            open={open}
            title="Add a payout account"
            description="Withdrawals go to this account. It must be in your name."
            onClose={() => setOpen(false)}
            footer={<ActionButton disabled={!bank || !iban}>Save account</ActionButton>}
          >
            <div className="grid gap-2.5">
              <SheetPickerField
                id="org-payout-bank"
                label="Bank"
                sheetTitle="Choose your bank"
                placeholder="Choose your bank"
                value={bank}
                options={polishBankOptions}
                onChange={setBank}
              />
              <FloatingInput
                id="org-payout-iban"
                label="Account number (IBAN)"
                surface="card"
                value={iban}
                onChange={(e) => setIban(e.target.value)}
              />
            </div>
          </CashierSheet>
        </CashierSurface>
      </StorySection>
    </StoryPage>
  )
}

export const FormSheetWithFooter: Story = {
  name: "Form Sheet (Payout Account)",
  render: () => <PayoutAccountSheetExample />,
}
