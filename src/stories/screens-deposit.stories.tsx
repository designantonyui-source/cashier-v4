import type { Meta, StoryObj } from "@storybook/react-vite"
import App from "@/App"

const welcomeOffer = {
  id: "welcome-100",
  matchPercent: 100,
  cap: 100,
  currency: "PLN" as const,
  wageringMultiplier: 35,
  wageringBasis: "bonus" as const,
  minDeposit: 100,
  maxBet: 5,
  maxCashout: 500,
  expiryDays: 30,
}

const meta = {
  title: "Flows/Deposit",
  component: App,
  render: (args) => <App key={JSON.stringify(args)} {...args} />,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof App>
export default meta
type Story = StoryObj<typeof meta>

export const HomeHub: Story = { name: "Home Hub" }
export const AllElementsHome: Story = {
  name: "Home Hub (All Elements)",
  args: {
    initialCategory: "fiat",
    bonusOffer: welcomeOffer,
    initialBonusOptedIn: true,
    dailyDepositLimit: 1000,
    initialTransactions: [
      { id: 101, reference: "TXN-RECENT-1", createdAt: new Date().toISOString(), method: "BLIK", amount: 250, fee: 0, currency: "PLN", status: "success" },
      { id: 102, reference: "TXN-RECENT-2", createdAt: "2026-11-06T12:00:00Z", method: "Card", amount: 500, fee: 15, currency: "PLN", status: "success" },
      { id: 103, reference: "TXN-RECENT-3", createdAt: "2026-11-05T16:00:00Z", method: "Apple Pay", amount: 300, fee: 0, currency: "PLN", status: "success" },
      {
        id: 201,
        reference: "TXN-WD-CANCEL",
        createdAt: "2026-11-07T18:15:00Z",
        method: "Standard Elixir",
        destination: "mBank",
        amount: 200,
        fee: 0,
        currency: "PLN",
        status: "pending",
        direction: "withdrawal",
        cancelable: true,
      },
    ],
  },
}
export const BlikDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "blik" } }
export const CardDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "card" } }
export const P24Deposit: Story = { args: { initialCategory: "fiat", initialMethod: "p24" } }
export const TrustlyDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "trustly" } }
export const PaysafecardDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "paysafecard" } }
export const ApplePayDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "applepay" } }
export const GooglePayDeposit: Story = { args: { initialCategory: "fiat", initialMethod: "googlepay" } }
export const RecentDeposits: Story = {
  args: {
    initialCategory: "fiat",
    initialTransactions: [
      { id: 11, reference: "TXN-RECENT-1", createdAt: "2026-11-07T18:00:00Z", method: "BLIK", amount: 75, fee: 0, currency: "PLN", status: "success" },
      { id: 12, reference: "TXN-RECENT-2", createdAt: "2026-11-06T12:00:00Z", method: "Card", amount: 50, fee: 1.5, currency: "PLN", status: "success" },
      { id: 14, reference: "TXN-RECENT-4", createdAt: "2026-11-05T16:00:00Z", method: "Bank transfer", amount: 100, fee: 2, currency: "PLN", status: "success" },
      { id: 13, reference: "TXN-RECENT-3", createdAt: "2026-11-05T09:00:00Z", method: "BLIK", amount: 20, fee: 0, currency: "PLN", status: "pending" },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Settled past deposits appear as expandable cards in a swipeable strip above the method list; the pending one is excluded from repeats.",
      },
    },
  },
}
export const WelcomeBonus: Story = {
  args: { initialCategory: "fiat", bonusOffer: welcomeOffer, initialBonusOptedIn: false },
  parameters: {
    docs: {
      description: {
        story: "Welcome 100% up to 100 PLN. Starts switched off.",
      },
    },
  },
}
export const WelcomeBonusOptedIn: Story = {
  args: { initialCategory: "fiat", bonusOffer: welcomeOffer, initialBonusOptedIn: true },
}
export const WelcomeBonusActive: Story = {
  args: {
    initialCategory: "fiat",
    bonusOffer: welcomeOffer,
    initialBonusOptedIn: true,
    activeBonus: {
      offer: welcomeOffer,
      bonusAmount: 50,
      depositAmount: 50,
      contributed: 525,
      expiresAt: "in 12 days",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Active bonus shows wagering progress: requirement = bonus × 35.",
      },
    },
  },
}
export const DailyDepositLimit: Story = {
  args: {
    initialCategory: "fiat",
    initialMethod: "blik",
    dailyDepositLimit: 500,
    initialTransactions: [
      {
        id: 101,
        reference: "TXN-DAILY-1",
        createdAt: new Date().toISOString(),
        method: "BLIK",
        amount: 450,
        fee: 0,
        currency: "PLN",
        status: "success",
        direction: "deposit",
      },
    ],
  },
}
