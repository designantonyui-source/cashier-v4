import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { CreditCard, Landmark } from "lucide-react"
import { PaymentBlik, PaymentVisa } from "@tabler/payments-react"
import {
  AmountPicker,
  BlikOneClickActiveCard,
  DEFAULT_SAVED_CARDS,
  SavedCardSection,
} from "@/App"
import {
  FormCard,
  MethodGroup,
  MethodRow,
  PaymentChip,
  ToggleCard,
} from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Molecules/Cards & Rows",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Real molecular modules used inside the cashier widget: AmountPicker, SavedCardSection, BlikOneClickActiveCard, ToggleCard, and MethodRow.",
      },
    },
  },
}
export default meta
type Story = StoryObj

function AmountPickerExample() {
  const [depositAmount, setDepositAmount] = useState("100")
  const [withdrawAmount, setWithdrawAmount] = useState("250")
  const parsedDeposit = Number(depositAmount)
  const depositError =
    depositAmount && (!Number.isFinite(parsedDeposit) || parsedDeposit < 100 || parsedDeposit > 750)
      ? "Enter between 100 PLN and 750 PLN."
      : null

  return (
    <StoryPage>
      <StorySection
        title="AmountPicker"
        description="The actual widget AmountPicker used in both Deposit and Withdrawal forms (amount input + valid quick presets + limits hint)."
      >
        <div className="grid max-w-md gap-4">
          <FormCard>
            <AmountPicker
              amount={depositAmount}
              currency="PLN"
              error={depositError}
              direction="deposit"
              minAmount={100}
              maxAmount={750}
              onChange={setDepositAmount}
            />
          </FormCard>
          <FormCard>
            <AmountPicker
              amount={withdrawAmount}
              currency="PLN"
              error={null}
              direction="withdrawal"
              minAmount={100}
              maxAmount={700}
              feeAwareMax={700}
              onChange={setWithdrawAmount}
            />
          </FormCard>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const AmountPickers: Story = {
  name: "Amount Picker (Deposit & Withdrawal)",
  render: () => <AmountPickerExample />,
}

function SavedAndOneClickExample() {
  const [cvc, setCvc] = useState("")
  const [useCode, setUseCode] = useState(false)
  return (
    <StoryPage>
      <StorySection
        title="Saved Instrument Molecules"
        description="SavedCardSection (Card with CVV check & switcher) and BlikOneClickActiveCard (pre-authorized 1-Click prompt)."
      >
        <div className="grid max-w-md gap-4">
          <FormCard>
            <SavedCardSection
              card={DEFAULT_SAVED_CARDS[0]}
              cvc={cvc}
              attempted={false}
              onCvcChange={setCvc}
              onChangeCard={() => {}}
            />
          </FormCard>
          <FormCard>
            <BlikOneClickActiveCard
              surface="bg-surface-1 dark:bg-surface-3"
              onUseCodeInstead={() => setUseCode((v) => !v)}
            />
            {useCode ? (
              <p className="type-caption px-0.5 text-muted-foreground">
                Switched to 6-digit code entry in widget.
              </p>
            ) : null}
          </FormCard>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const SavedInstruments: Story = {
  name: "Saved Card & BLIK 1-Click",
  render: () => <SavedAndOneClickExample />,
}

function ToggleCardsExample() {
  const [saveCard, setSaveCard] = useState(false)
  const [saveBlik, setSaveBlik] = useState(true)
  return (
    <StoryPage>
      <StorySection
        title="ToggleCard"
        description="Single source of truth for preference switch cards (type-body-medium title + type-caption description)."
      >
        <div className="grid max-w-md gap-3">
          <ToggleCard
            id="mol-save-card"
            label="Save card for later"
            description="Faster deposits next time. CVV still required."
            checked={saveCard}
            onCheckedChange={setSaveCard}
          />
          <ToggleCard
            id="mol-save-blik"
            label="Save BLIK 1-Click"
            description="One tap next time. Your bank confirms."
            checked={saveBlik}
            onCheckedChange={setSaveBlik}
          />
          <ToggleCard
            id="mol-save-limit"
            label="Save card for later"
            description="10 saved cards limit reached. Remove a card in Saved cards to save this one."
            checked={false}
            disabled
          />
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const ToggleCards: Story = {
  render: () => <ToggleCardsExample />,
}

function MethodRowsExample() {
  const [selected, setSelected] = useState<"card" | "bank">("card")
  return (
    <StoryPage>
      <StorySection
        title="Method Rows"
        description="Home Hub navigation rows (variant='navigate' with chevron) and Sheet selection rows (variant='select' with checkmark ring)."
      >
        <div className="grid max-w-md gap-5">
          <div className="grid gap-2">
            <p className="type-section-label">Home Hub (navigate)</p>
            <MethodRow
              variant="navigate"
              icon={
                <PaymentChip>
                  <PaymentBlik variant="light" size={30} className="shrink-0" aria-hidden="true" />
                </PaymentChip>
              }
              title="BLIK"
              description="Instant · No fee"
              onClick={() => {}}
            />
            <MethodRow
              variant="navigate"
              icon={
                <PaymentChip>
                  <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
                </PaymentChip>
              }
              title="Card"
              description="Visa •••• 4242 · Instant"
              onClick={() => {}}
            />
          </div>
          <MethodGroup label="Picker Sheet (select)">
            <MethodRow
              icon={
                <PaymentChip>
                  <CreditCard className="size-5 text-[#111111]" aria-hidden="true" />
                </PaymentChip>
              }
              title="Card"
              description="Visa or Mastercard"
              selected={selected === "card"}
              onClick={() => setSelected("card")}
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
              onClick={() => setSelected("bank")}
            />
          </MethodGroup>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const MethodRows: Story = {
  render: () => <MethodRowsExample />,
}
