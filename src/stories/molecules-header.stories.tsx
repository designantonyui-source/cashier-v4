import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import {
  PaymentApplepay,
  PaymentBlik,
  PaymentMastercard,
  PaymentPrzelewy24,
  PaymentVisa,
} from "@tabler/payments-react"
import {
  CashierHeader,
  HeaderBalanceSubtitle,
  PaymentChip,
} from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Molecules/Widget Header",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Single source of truth for the cashier top bar across Home Hub, every deposit method (logo-only titleVisual with sr-only accessible text), and pushed sub-screens.",
      },
    },
  },
}
export default meta
type Story = StoryObj

function HeaderMatrix() {
  const [visible, setVisible] = useState(true)
  const balanceSubtitle = (
    <HeaderBalanceSubtitle
      value="700 PLN"
      visible={visible}
      onToggleVisible={() => setVisible((v) => !v)}
    />
  )

  return (
    <StoryPage>
      <StorySection
        title="Widget Header"
        description="Home Hub uses a text title; every payment method deposit screen shows only the centered brand logo pill (with an sr-only method title) above the balance subtitle."
      >
        <div className="grid max-w-md gap-4">
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader title="Cashier" subtitle={balanceSubtitle} onClose={() => {}} />
          </div>
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader
              title="BLIK"
              titleVisual={
                <PaymentChip>
                  <PaymentBlik variant="light" size={30} className="shrink-0" aria-hidden="true" />
                </PaymentChip>
              }
              subtitle={balanceSubtitle}
              onBack={() => {}}
              onClose={() => {}}
            />
          </div>
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader
              title="Card"
              titleVisual={
                <PaymentChip>
                  <span className="inline-flex items-center gap-0.5">
                    <PaymentVisa variant="light" size={18} className="shrink-0" aria-hidden="true" />
                    <PaymentMastercard variant="light" size={16} className="shrink-0" aria-hidden="true" />
                  </span>
                </PaymentChip>
              }
              subtitle={balanceSubtitle}
              onBack={() => {}}
              onClose={() => {}}
            />
          </div>
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader
              title="Apple Pay"
              titleVisual={
                <PaymentChip>
                  <PaymentApplepay variant="light" size={28} className="shrink-0" aria-hidden="true" />
                </PaymentChip>
              }
              subtitle={balanceSubtitle}
              onBack={() => {}}
              onClose={() => {}}
            />
          </div>
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader
              title="Przelewy24"
              titleVisual={
                <PaymentChip>
                  <PaymentPrzelewy24 variant="light" size={25} className="shrink-0" aria-hidden="true" />
                </PaymentChip>
              }
              subtitle={balanceSubtitle}
              onBack={() => {}}
              onClose={() => {}}
            />
          </div>
          <div className="overflow-hidden rounded-card border border-hairline bg-surface-1">
            <CashierHeader title="History" onBack={() => {}} onClose={() => {}} />
          </div>
        </div>
      </StorySection>
    </StoryPage>
  )
}

export const AllHeaders: Story = {
  render: () => <HeaderMatrix />,
}
