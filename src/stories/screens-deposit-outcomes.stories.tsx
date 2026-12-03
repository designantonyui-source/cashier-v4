import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState, type ComponentProps } from "react"
import App, { type SupportContext } from "@/App"

function SupportDestinationStory(props: ComponentProps<typeof App>) {
  const [context, setContext] = useState<SupportContext | null>(null)
  return (
    <>
      <div className={context ? "hidden" : undefined}>
        <App {...props} onContactSupport={setContext} />
      </div>
      {context && (
        <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4 text-foreground">
          <div className="grid w-full max-w-sm gap-3 rounded-xl border border-border bg-card p-5">
            <h1 className="text-base font-semibold">Support destination</h1>
            <p className="text-sm text-muted-foreground">
              {context.kind === "fiat"
                ? `${context.transaction.method} · ${context.transaction.reference}`
                : `${context.asset} · ${context.network}`}
            </p>
            <button
              type="button"
              className="min-h-11 rounded-md border border-border px-4 text-sm"
              onClick={() => setContext(null)}
            >
              Back to cashier
            </button>
          </div>
        </main>
      )}
    </>
  )
}

const meta = {
  title: "Flows/Deposit Outcomes",
  component: App,
  render: (args) => <App key={JSON.stringify(args)} {...args} />,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof App>
export default meta
type Story = StoryObj<typeof meta>

export const BlikAwaitingConfirmation: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialChargeState: "not_charged" },
  parameters: {
    docs: {
      description: {
        story: "Fixture supplies a not-charged state. A real integration must obtain this from the payment provider.",
      },
    },
  },
}
export const BlikDelayed: Story = {
  args: {
    initialCategory: "fiat",
    initialMethod: "blik",
    initialStatus: "pending",
    initialDelayed: true,
    initialChargeState: "not_charged",
  },
  render: (args) => (
    <App
      {...args}
      onCheckCancelDeposit={async (transaction) => transaction}
      onCancelDeposit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 300))
        return true
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Delayed BLIK payment that is still cancellable: offers Cancel and View transaction; Back to game remains the exit.",
      },
    },
  },
}
export const BlikDelayedWithSupport: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialDelayed: true },
  render: (args) => <SupportDestinationStory {...args} />,
  parameters: {
    docs: {
      description: {
        story: "Contact support opens a Storybook destination with this transaction reference.",
      },
    },
  },
}
export const BlikCancellation: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialChargeState: "not_charged" },
  render: (args) => (
    <App
      {...args}
      onCheckCancelDeposit={async (transaction) => transaction}
      onCancelDeposit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 500))
        return true
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "A simulated status check allows cancellation; a simulated provider confirms it.",
      },
    },
  },
}
export const BlikCancellationRejected: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialChargeState: "not_charged" },
  render: (args) => (
    <App
      {...args}
      onCheckCancelDeposit={async (transaction) => transaction}
      onCancelDeposit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 500))
        return false
      }}
    />
  ),
}
export const BlikCancellationUnavailable: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialChargeState: "not_charged" },
  render: (args) => (
    <App
      {...args}
      onCheckCancelDeposit={async (transaction) => ({ ...transaction, cancelable: false })}
      onCancelDeposit={async () => false}
    />
  ),
}
export const BlikConfirmedDuringCancellationCheck: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "pending", initialChargeState: "not_charged" },
  render: (args) => (
    <App
      {...args}
      onCheckCancelDeposit={async (transaction) => ({
        ...transaction,
        status: "success",
        chargeState: "charged",
        cancelable: false,
      })}
      onCancelDeposit={async () => false}
    />
  ),
}
export const BlikSuccessful: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "success" },
}
export const BlikFailed: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialChargeState: "not_charged", initialStatus: "failed" },
}
export const BlikFailedBank: Story = {
  args: {
    initialCategory: "fiat",
    initialMethod: "blik",
    initialChargeState: "not_charged",
    initialStatus: "failed",
    initialDeclineReason: "bank",
  },
}
export const BlikFailedFunds: Story = {
  args: {
    initialCategory: "fiat",
    initialMethod: "blik",
    initialChargeState: "not_charged",
    initialStatus: "failed",
    initialDeclineReason: "funds",
  },
}
export const BlikExpired: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialChargeState: "not_charged", initialStatus: "expired" },
}
export const BlikCanceled: Story = {
  args: {
    initialCategory: "fiat",
    initialMethod: "blik",
    initialChargeState: "not_charged",
    initialStatus: "canceled",
  },
}
export const BlikUnknown: Story = {
  args: { initialCategory: "fiat", initialMethod: "blik", initialStatus: "unknown" },
}
export const CardAwaitingConfirmation: Story = {
  args: { initialCategory: "fiat", initialMethod: "card", initialStatus: "pending" },
}
export const CardSuccessful: Story = {
  args: { initialCategory: "fiat", initialMethod: "card", initialStatus: "success" },
}
export const CardFailed: Story = {
  args: { initialCategory: "fiat", initialMethod: "card", initialStatus: "failed" },
}
