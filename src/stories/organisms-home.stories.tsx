import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import {
  ExtendableStatusBar,
  HistoryRow,
  QuickDepositSection,
  type Transaction,
} from "@/App"
import { DepositTimeline } from "@/components/deposit-timeline"
import { StoryPage, StorySection } from "./story-layout"

const meta: Meta = {
  title: "Organisms/Home Hub Modules",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Home Hub & History organisms from the live widget: QuickDepositSection horizontal repeat strip, ExtendableStatusBar in-progress bar, and expandable HistoryRow.",
      },
    },
  },
}
export default meta
type Story = StoryObj

const recentDeposits: Transaction[] = [
  { id: 101, reference: "TXN-RECENT-1", createdAt: new Date().toISOString(), method: "BLIK", amount: 250, fee: 0, currency: "PLN", status: "success" },
  { id: 102, reference: "TXN-RECENT-2", createdAt: "2026-11-06T12:00:00Z", method: "Card", destination: "Visa •••• 4242", amount: 500, fee: 0, currency: "PLN", status: "success" },
  { id: 103, reference: "TXN-RECENT-3", createdAt: "2026-11-05T16:00:00Z", method: "Apple Pay", amount: 300, fee: 0, currency: "PLN", status: "success" },
]

export const QuickDepositStrip: Story = {
  name: "Quick Deposit Strip",
  render: () => {
    const Demo = () => {
      const [selectedId, setSelectedId] = useState<number | null>(101)
      return (
        <StoryPage>
          <StorySection
            title="Quick Deposit Strip"
            description="Horizontal snap-scrolling recent deposit tiles with last-used tag and bonus reward pills."
          >
            <div className="max-w-md overflow-hidden rounded-card border border-hairline bg-surface-1 p-5">
              <QuickDepositSection
                recentDeposits={recentDeposits}
                region="PL"
                selectedId={selectedId}
                onOpenAll={() => {}}
                onSelectRepeat={(txn) => setSelectedId(txn.id)}
              />
            </div>
          </StorySection>
        </StoryPage>
      )
    }
    return <Demo />
  },
}

export const InProgressBar: Story = {
  name: "In-Progress Status Bar",
  render: () => (
    <StoryPage>
      <StorySection
        title="In-Progress Status Bar"
        description="Collapsible ExtendableStatusBar used on Home Hub for active pending deposits and withdrawals."
      >
        <div className="grid max-w-md gap-4">
          <ExtendableStatusBar
            title="Pending deposit · 250 PLN"
            subtitle="BLIK · Approve in your bank app"
            ringTone="warning"
            expanded
            cancelable
            direction="deposit"
            amountLabel="250 PLN"
            timeline={<DepositTimeline kind="fiat" status="pending" method="BLIK" />}
            onOpenFull={() => {}}
            onContactSupport={() => {}}
            onCheckCancel={async () => true}
            onCancel={async () => true}
          />
          <ExtendableStatusBar
            title="Pending withdrawal · 200 PLN"
            subtitle="Standard Elixir · mBank"
            ringTone="warning"
            cancelable
            direction="withdrawal"
            amountLabel="200 PLN"
            destinationLabel="mBank"
            timeline={<DepositTimeline kind="fiat" status="pending" method="Standard Elixir" flow="bank" />}
            onContactSupport={() => {}}
            onCheckCancel={async () => true}
            onCancel={async () => true}
          />
        </div>
      </StorySection>
    </StoryPage>
  ),
}

export const ExpandableHistoryRows: Story = {
  name: "Expandable History Rows",
  render: () => {
    const Demo = () => {
      const [expandedId, setExpandedId] = useState<number | null>(1)
      const rows: Transaction[] = [
        { id: 1, reference: "TXN-4F82B1C9", createdAt: "2026-12-06T12:00:00Z", method: "BLIK", amount: 250, fee: 0, currency: "PLN", status: "pending", cancelable: true },
        { id: 2, reference: "TXN-38A91F02", createdAt: "2026-12-05T14:30:00Z", method: "Card", destination: "Visa •••• 4242", amount: 500, fee: 0, currency: "PLN", status: "success" },
        { id: 3, reference: "TXN-7B42D301", createdAt: "2026-12-04T09:15:00Z", method: "Card", amount: 150, fee: 0, currency: "PLN", status: "failed", declineReason: "funds", chargeState: "not_charged" },
      ]
      return (
        <StoryPage>
          <StorySection
            title="Expandable History Rows"
            description="Accordion rows showing status, signed amount, timeline details, and receipt reference."
          >
            <div className="grid max-w-md gap-2">
              {rows.map((txn) => (
                <HistoryRow
                  key={txn.id}
                  item={{ kind: "fiat", transaction: txn, createdAt: txn.createdAt }}
                  expanded={expandedId === txn.id}
                  onToggle={(open) => setExpandedId(open ? txn.id : null)}
                  onViewStatus={() => {}}
                  onContactSupport={() => {}}
                />
              ))}
            </div>
          </StorySection>
        </StoryPage>
      )
    }
    return <Demo />
  },
}
