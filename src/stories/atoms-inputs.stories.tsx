import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import {
  CurrencyAmountField,
  QuickAmounts,
  SelectionIndicator,
  Switch,
} from "@/components/cashier-ds/primitives"
import { CodeInput } from "@/components/ui/code-input"
import { FloatingInput } from "@/components/ui/floating-input"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Atoms/Inputs & Controls",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bare atomic input and selection primitives used across the cashier: CurrencyAmountField, FloatingInput, 6-digit CodeInput, QuickAmounts pills, Switch, and SelectionIndicator.",
      },
    },
  },
}
export default meta
type Story = StoryObj

function BareInputsSpecimen() {
  const [amount, setAmount] = useState("100")
  const [iban, setIban] = useState("PL61 1090 1014 0000")
  const [code, setCode] = useState("428")
  const [preset, setPreset] = useState<number | null>(100)

  return (
    <StoryPage>
      <StorySection
        title="Bare Input Atoms"
        description="Single primitives without card wrappers — composed into Molecules such as AmountPicker and Payment Forms."
      >
        <div className="grid max-w-md gap-5">
          <StorySpecimen className="grid gap-4">
            <CurrencyAmountField
              id="atom-amount-plain"
              label="CurrencyAmountField (plain)"
              value={amount}
              currency="PLN"
              variant="plain"
              onChange={setAmount}
            />
            <QuickAmounts
              amounts={[100, 250, 500]}
              value={preset}
              surface="card"
              onSelect={setPreset}
            />
          </StorySpecimen>
          <StorySpecimen className="grid gap-3">
            <FloatingInput
              id="atom-iban"
              label="Account number (IBAN)"
              surface="card"
              value={iban}
              onChange={(e) => setIban(e.target.value)}
            />
            <FloatingInput
              id="atom-error"
              label="CVV / CVC (error)"
              surface="card"
              value=""
              error
              onChange={() => {}}
            />
          </StorySpecimen>
          <StorySpecimen>
            <CodeInput
              id="atom-blik-code"
              label="6-digit BLIK code"
              surface="card"
              value={code}
              onChange={setCode}
            />
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const BareInputs: Story = {
  name: "Inputs & Quick Pills",
  render: () => <BareInputsSpecimen />,
}

function SelectionSpecimen() {
  const [switchOn, setSwitchOn] = useState(true)
  const [selected, setSelected] = useState(true)
  return (
    <StoryPage>
      <StorySection
        title="Selection Controls"
        description="Switch and SelectionIndicator primitives used inside ToggleCard, BonusOffer, and MethodRow."
      >
        <StorySpecimen className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Switch checked={switchOn} onCheckedChange={setSwitchOn} aria-label="Toggle switch" />
            <span className="type-caption">Switch</span>
          </div>
          <button
            type="button"
            onClick={() => setSelected((v) => !v)}
            className="flex items-center gap-2"
          >
            <SelectionIndicator selected={selected} />
            <span className="type-caption">
              Selection indicator ({selected ? "selected" : "unselected"})
            </span>
          </button>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  )
}

export const SelectionPrimitives: Story = {
  name: "Switch & Selection Indicator",
  render: () => <SelectionSpecimen />,
}
