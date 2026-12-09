import type { Meta, StoryObj } from "@storybook/react-vite"
import { WelcomeBonusOffer, type BonusOffer } from "@/components/bonus-offer"

const welcomeOffer: BonusOffer = {
  id: "welcome-100",
  matchPercent: 100,
  cap: 100,
  currency: "PLN",
  wageringMultiplier: 35,
  wageringBasis: "bonus",
  minDeposit: 100,
  maxBet: 5,
  maxCashout: 500,
  expiryDays: 30,
  gameWeightsNote: "Slots count 100%, table games 10%, live casino 10%.",
  excludedGamesNote: "Excluded games do not count.",
}

const meta: Meta<typeof WelcomeBonusOffer> = {
  title: "Organisms/Bonus Offer",
  component: WelcomeBonusOffer,
  parameters: {
    docs: {
      description: {
        component:
          "First deposit bonus card featuring Frosted Glass 3D icon, gradient border, ambient left bloom, and overhanging reward cap badge.",
      },
    },
  },
  render: (args) => (
    <div className="max-w-md">
      <WelcomeBonusOffer {...args} />
    </div>
  ),
}
export default meta
type Story = StoryObj<typeof meta>

export const OptedIn: Story = {
  args: {
    offer: welcomeOffer,
    initialOptedIn: true,
  },
}

export const OptedOut: Story = {
  args: {
    offer: welcomeOffer,
    initialOptedIn: false,
  },
}

export const PlusVariant: Story = {
  name: "Plus (+) icon",
  args: {
    offer: welcomeOffer,
    initialOptedIn: true,
    icon: "plus",
  },
}

export const CompactDepositStep: Story = {
  name: "Compact (Deposit Step 2)",
  args: {
    offer: welcomeOffer,
    variant: "compact",
    initialOptedIn: true,
    depositAmount: 250,
  },
}

export const ActiveWagering: Story = {
  args: {
    offer: welcomeOffer,
    initialOptedIn: true,
    active: {
      offer: welcomeOffer,
      bonusAmount: 50,
      depositAmount: 50,
      contributed: 525,
      expiresAt: "in 12 days",
    },
  },
}
