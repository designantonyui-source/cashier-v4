import type { Meta, StoryObj } from "@storybook/react-vite"
import { PaymentBlik, PaymentMastercard, PaymentPrzelewy24, PaymentVisa } from "@tabler/payments-react"
import { CopyReference, MethodCircleMark, methods as cashierMethods } from "@/App"
import { blikCopy } from "@/blik-copy"
import { StatusBadge as PaymentStatusPill } from "@/components/status-badge"
import {
  AmountDisplay,
  MoneyText,
  PaymentChip,
  RewardPill,
  StatusBadge,
} from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Atoms/Badges & Display",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Atomic visual display indicators used in the cashier: status pills, solid hero status badges, MoneyText numerals, RewardPill, CopyReference, and brand marks.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const PaymentStatuses: Story = {
  name: "Payment Status Pills",
  render: () => (
    <StoryPage>
      <StorySection
        title="Payment Status Pills"
        description="State-only pills for deposit and withdrawal rows, sharing the unified emerald/amber/rose-coral palette."
      >
        <StorySpecimen className="flex flex-wrap gap-3">
          <PaymentStatusPill status="pending" />
          <PaymentStatusPill status="success" />
          <PaymentStatusPill status="failed" />
          <PaymentStatusPill status="canceled" />
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const StatusBadges: Story = {
  name: "Status Hero Badges",
  render: () => (
    <StoryPage>
      <StorySection
        title="Status Hero & Compact Badges"
        description="Rounded solid-fill hero status glyphs used inside PaymentStatusPanel, timeline milestones, and confirmation sheets."
      >
        <StorySpecimen className="grid gap-6">
          <div className="flex flex-wrap items-center gap-6">
            <StatusBadge tone="warning" />
            <StatusBadge tone="success" />
            <StatusBadge tone="error" />
            <StatusBadge tone="neutral" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <StatusBadge compact tone="warning" />
            <StatusBadge compact tone="success" />
            <StatusBadge compact tone="error" />
            <StatusBadge compact tone="neutral" />
          </div>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const MoneyAndRewards: Story = {
  name: "Money, Copy & Reward Pills",
  render: () => (
    <StoryPage>
      <StorySection
        title="Money Display, Reward Pills & Reference Copy"
        description="Tabular lining numerals, reward pills, and monospace TXN reference copy buttons."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <StorySpecimen className="grid gap-4">
            <MoneyText value="1 250,50 PLN" size="xl" />
            <MoneyText value="700,50 PLN" size="hero" />
            <AmountDisplay value="250 PLN" label="Withdrawal amount" />
          </StorySpecimen>
          <StorySpecimen className="grid content-start gap-4">
            <div className="flex flex-wrap gap-3">
              <RewardPill label="+100 PLN" />
              <RewardPill label="+500 PLN" />
            </div>
            <CopyReference inline reference="TXN-4F82B1C9" copy={blikCopy["en-GB"]} />
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}

const circleMethods = ["blik", "card", "applepay", "p24", "trustly"]
  .map((id) => cashierMethods.fiat.find((m) => m.id === id)!)
  .filter(Boolean)

export const PaymentChips: Story = {
  name: "Payment Brand Chips & Circle Marks",
  render: () => (
    <StoryPage>
      <StorySection
        title="PaymentChips & Circle Marks"
        description="46×28 PaymentChips (used in method rows & headers) and 28px MethodCircleMarks."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <StorySpecimen className="flex flex-wrap items-center gap-3">
            <PaymentChip>
              <PaymentBlik variant="light" size={30} className="shrink-0" aria-hidden="true" />
            </PaymentChip>
            <PaymentChip>
              <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" />
            </PaymentChip>
            <PaymentChip>
              <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" />
            </PaymentChip>
            <PaymentChip>
              <PaymentPrzelewy24 variant="light" size={25} className="shrink-0" aria-hidden="true" />
            </PaymentChip>
          </StorySpecimen>
          <StorySpecimen className="flex flex-wrap items-center gap-3">
            {circleMethods.map((method) => (
              <MethodCircleMark key={method.id} method={method} />
            ))}
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}
