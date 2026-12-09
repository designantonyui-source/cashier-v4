import type { Meta, StoryObj } from "@storybook/react-vite"
import { CashierSurface } from "@/components/cashier-ds/primitives"
import { WithdrawCashFlow } from "@/components/cashier-ds/withdraw-cash-flow"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Templates/Withdrawal States",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Embedded multi-step withdrawal state matrices (Destination -> Amount -> Review) for interactive flow inspection.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const WithdrawalFlow: Story = {
  render: () => (
    <StoryPage>
      <StorySection
        title="Withdrawal States"
        description="Destination -> Amount -> Review side-by-side inside embedded cashier surfaces."
      >
        <div className="flex flex-wrap gap-6">
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow initialScreen="destination" />
          </CashierSurface>
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow initialScreen="amount" initialAmount="250" />
          </CashierSurface>
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow initialScreen="review" initialAmount="250" />
          </CashierSurface>
        </div>
      </StorySection>
    </StoryPage>
  ),
}

export const WithdrawalSavedCard: Story = {
  render: () => (
    <StoryPage>
      <StorySection
        title="Withdrawal to Saved Card"
        description="Same-method payout with Visa •••• 4242 pre-selected."
      >
        <div className="flex flex-wrap justify-center gap-6">
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow
              variant="embedded"
              balance={250}
              minimum={100}
              initialScreen="destination"
              initialDestinationId="card-4242"
            />
          </CashierSurface>
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow
              variant="embedded"
              balance={250}
              minimum={100}
              initialScreen="amount"
              initialAmount="100"
              initialDestinationId="card-4242"
            />
          </CashierSurface>
          <CashierSurface className="h-[780px] w-[400px]">
            <WithdrawCashFlow
              variant="embedded"
              balance={250}
              minimum={100}
              initialScreen="review"
              initialAmount="100"
              initialDestinationId="card-4242"
            />
          </CashierSurface>
        </div>
      </StorySection>
    </StoryPage>
  ),
}
