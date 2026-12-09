import type { Meta, StoryObj } from "@storybook/react-vite"
import { CopyReference, TransactionTabsCard } from "@/App"
import { blikCopy } from "@/blik-copy"
import { SummaryList, SummaryRow } from "@/components/cashier-ds/primitives"
import { DepositTimeline } from "@/components/deposit-timeline"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Organisms/Transaction Status Card",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Tabbed status & receipt card used inside PaymentStatusPanel: Status tab displays DepositTimeline; Details tab displays SummaryList + CopyReference.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const StatusAndDetailsTabs: Story = {
  name: "Status & Details Tabs",
  render: () => (
    <StoryPage>
      <StorySection
        title="Transaction Tabs Card"
        description="MoonPay-style unified card separating live Status progression from Transaction Details."
      >
        <div className="max-w-md">
          <TransactionTabsCard
            statusTab={<DepositTimeline kind="fiat" status="pending" method="BLIK" />}
            detailsTab={
              <SummaryList variant="bare">
                <SummaryRow label="Amount" value="250 PLN" />
                <SummaryRow label="Payment method" value="BLIK" />
                <SummaryRow label="Fee" value="0 PLN" positive />
                <SummaryRow label="Total to pay" value="250 PLN" emphasis />
                <SummaryRow
                  label="Transaction ID"
                  value={<CopyReference inline reference="TXN-4F82B1C9" copy={blikCopy["en-GB"]} />}
                  className="border-t border-hairline pt-2"
                />
              </SummaryList>
            }
          />
        </div>
      </StorySection>
    </StoryPage>
  ),
}
