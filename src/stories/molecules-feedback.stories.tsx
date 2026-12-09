import type { Meta, StoryObj } from "@storybook/react-vite"
import { PayDisclosureLine } from "@/App"
import { HistoryGlassMark, WalletBadgeMark } from "@/components/cashier-ds/payment-icons"
import {
  CashierComplianceFooter,
  EmptyState,
  InlineNotice,
  SecureTransactionNote,
  StatusToast,
  SummaryList,
  SummaryRow,
} from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Molecules/Feedback & Summaries",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Calm contextual feedback, status toasts, receipt summaries, empty states, and security/compliance footers.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const Notices: Story = {
  name: "Inline Notices",
  render: () => (
    <StoryPage>
      <StorySection
        title="Inline Notices"
        description="Calm inline contextual callouts across neutral, warning, and danger states."
      >
        <StorySpecimen className="grid max-w-md gap-4">
          <InlineNotice title="Fees are set by the payment provider">
            The amount you see on the review screen is the amount you pay.
          </InlineNotice>
          <InlineNotice title="Your bank may limit this payment" tone="neutral">
            BLIK limits are set by your bank. Check your limit or pay with Przelewy24.
          </InlineNotice>
          <InlineNotice title="Bank BLIK daily limit" tone="warning">
            Most Polish banks default to 1 000–3 000 PLN per day for BLIK.
          </InlineNotice>
          <InlineNotice title="This withdrawal can’t be canceled here" tone="danger">
            The bank transfer is already in transit and cannot be canceled from the cashier.
          </InlineNotice>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const Toasts: Story = {
  name: "Status Toasts",
  render: () => (
    <StoryPage>
      <StorySection
        title="Status Toasts"
        description="Floating notifications lifted above the widget surface."
      >
        <StorySpecimen className="grid max-w-md gap-4">
          <StatusToast title="Withdrawal requested" description="250 PLN reserved. Available balance 450 PLN." />
          <StatusToast
            tone="warning"
            title="Payment pending"
            description="We’re waiting for confirmation from your bank."
          />
          <StatusToast
            tone="error"
            title="Payment declined"
            description="Nothing was charged. Try another method."
          />
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const SummariesAndFooters: Story = {
  name: "Summary Lists & Disclosures",
  render: () => (
    <StoryPage>
      <StorySection
        title="Summary Lists & Disclosures"
        description="Key-value receipt tables, PayDisclosureLine, and bottom compliance/security chrome."
      >
        <div className="grid max-w-md gap-4">
          <SummaryList>
            <SummaryRow label="You withdraw" value="250 PLN" />
            <SummaryRow label="Destination" value="Visa •••• 4242" />
            <SummaryRow label="Fee" value="0 PLN" positive />
            <SummaryRow label="Total deducted" value="250 PLN" emphasis />
          </SummaryList>
          <PayDisclosureLine amountValue={250} feeAmount={7.5} currency="PLN" bonusReward={100} />
          <SecureTransactionNote methodName="BLIK" />
          <CashierComplianceFooter />
        </div>
      </StorySection>
    </StoryPage>
  ),
}

export const EmptyStates: Story = {
  name: "Empty States",
  render: () => (
    <StoryPage>
      <StorySection
        title="Empty States"
        description="Quiet empty states with frosted glass 3D illustrations, clear copy, and a next step."
      >
        <div className="grid max-w-3xl gap-6 lg:grid-cols-2">
          <StorySpecimen>
            <EmptyState
              bareIcon
              icon={<HistoryGlassMark className="size-16 shrink-0" />}
              title="No transactions yet"
              description="Your deposits and withdrawals will appear here."
              action="Choose a payment method"
              onAction={() => {}}
            />
          </StorySpecimen>
          <StorySpecimen>
            <EmptyState
              bareIcon
              icon={<WalletBadgeMark className="size-16 shrink-0" />}
              title="No eligible cards yet"
              description="Withdrawals can only return to a card you’ve used for a deposit."
              action="Choose another method"
              onAction={() => {}}
            />
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}
