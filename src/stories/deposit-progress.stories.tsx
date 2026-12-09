import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { DepositTimeline, DepositTimelineStep } from '@/components/deposit-timeline'

const meta: Meta = { title: 'Organisms/Deposit Timeline' }
export default meta
type Story = StoryObj

/* In the widget the timeline only ever lives inside the status card
   (`TransactionTabsCard`: bg-surface-2, rounded-card, p-4). Preview it framed
   the same way — never bare on the canvas, which reads as broken. */
function Card({ children }: { children: ReactNode }) {
  return <div className="max-w-sm overflow-hidden rounded-card bg-surface-2 p-4">{children}</div>
}

export const StepAnatomy: Story = {
  name: 'Step anatomy',
  render: () => (
    <Card>
      <ol className="grid" aria-label="Timeline step states">
        <DepositTimelineStep title="Complete" detail="Solid emerald badge + check — matches the hero and status rows." state="complete" connector />
        <DepositTimelineStep title="Current" detail="Solid warning badge + Clock — matches the hero and status rows." state="current" current connector />
        <DepositTimelineStep title="Failed" detail="Solid danger badge + X marks where it stopped." state="failed" connector />
        <DepositTimelineStep title="Canceled" detail="Solid neutral badge + X — clearly stopped without error alarm." state="canceled" connector />
        <DepositTimelineStep title="Expired" detail="Solid neutral badge + Clock." state="expired" connector />
        <DepositTimelineStep title="Upcoming" detail="Neutral outline circle." state="upcoming" />
      </ol>
    </Card>
  ),
}

export const Pending: Story = {
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="pending" method="BLIK" />
    </Card>
  ),
}

export const PendingCard: Story = {
  name: 'Pending (card)',
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="pending" method="Card" flow="card" />
    </Card>
  ),
}

export const Credited: Story = {
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="success" method="BLIK" />
    </Card>
  ),
}

export const PaymentFailed: Story = {
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="failed" method="BLIK" declineReason="bank" />
    </Card>
  ),
}

export const Canceled: Story = {
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="canceled" method="BLIK" />
    </Card>
  ),
}

export const Expired: Story = {
  render: () => (
    <Card>
      <DepositTimeline kind="fiat" status="expired" method="BLIK" />
    </Card>
  ),
}
