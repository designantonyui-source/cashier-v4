import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { DirectionTabs, SegmentedTabs } from "@/App"
import { CashierSurface, SheetPickerField } from "@/components/cashier-ds/primitives"
import { POLISH_BANKS, toBankPickerOptions } from "@/lib/bank-options"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Molecules/Navigation & Pickers",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Navigation switchers and selector fields used in the cashier: DirectionTabs, SegmentedTabs, and SheetPickerField.",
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

function DirectionExample() {
  const [mode, setMode] = useState<"deposit" | "withdrawal">("deposit")
  const [tab, setTab] = useState<"status" | "details">("status")
  return (
    <StoryPage>
      <StorySection
        title="Navigation & In-Card Tabs"
        description="DirectionTabs (Home Hub) and SegmentedTabs (Transaction Status / Details)."
      >
        <div className="grid max-w-xs gap-5">
          <DirectionTabs mode={mode} onChange={setMode} />
          <div className="rounded-card bg-surface-2 p-4">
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
          </div>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const Direction: Story = {
  name: "Direction & Segmented Tabs",
  render: () => <DirectionExample />,
}

function BankSheetPickerExample() {
  const [bank, setBank] = useState("")
  return (
    <StoryPage>
      <StorySection
        title="Sheet Picker Field"
        description="Tap to open the selector sheet inside the widget surface (shows overlapping bank icons when empty)."
      >
        <CashierSurface className="h-[520px] max-w-md">
          <div className="grid gap-3 p-5">
            <SheetPickerField
              id="story-bank-picker"
              label="Bank"
              sheetTitle="Choose your bank"
              placeholder="Choose your bank"
              value={bank}
              options={polishBankOptions}
              onChange={setBank}
            />
          </div>
        </CashierSurface>
      </StorySection>
    </StoryPage>
  )
}

export const BankSheetPicker: Story = {
  render: () => <BankSheetPickerExample />,
}
