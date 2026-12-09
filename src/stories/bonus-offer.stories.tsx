import type { Meta, StoryObj } from "@storybook/react-vite"
import { WelcomeBonusOffer, type BonusOffer } from "@/components/bonus-offer"
import { StoryPage, StorySection } from "./story-layout"

const welcomeOffer: BonusOffer = {
  id: "welcome-100",
  title: "100% welcome bonus",
  kind: "welcome",
  matchPercent: 100,
  cap: 500,
  currency: "PLN",
  wageringMultiplier: 3,
  wageringBasis: "bonus",
  minDeposit: 50,
  maxBet: 200,
  maxCashout: null,
  expiryDays: 14,
  minOdds: "1.75+",
  availabilityNote: "Available on your first qualifying deposit of 50 PLN or more.",
  gameWeightsNote: "Applies to sports bets with min. odds 1.75.",
  excludedGamesNote: "Cashed-out and void bets do not count.",
}

const flashBoostOffer: BonusOffer = {
  id: "boosted-150-spins",
  title: "150% Flash Boost",
  previousHeadline: "100%",
  kind: "welcome",
  matchPercent: 150,
  cap: 750,
  freeSpins: 50,
  countdown: "15:25",
  currency: "PLN",
  wageringMultiplier: 5,
  wageringBasis: "bonus",
  minDeposit: 100,
  maxBet: 100,
  maxCashout: 3000,
  expiryDays: 10,
  minOdds: "1.80+",
  availabilityNote: "Time-limited boost for your next qualifying deposit before the timer expires.",
  gameWeightsNote: "Sportsbook bets at 1.80+ or Slots (100% contribution). Spins credited on Book of Dead.",
  excludedGamesNote: "Cashed-out, void, and live table bets do not contribute.",
}

const weekendFreebetOffer: BonusOffer = {
  id: "weekend-freebet-50",
  title: "Weekend reload",
  kind: "freebet",
  matchPercent: 50,
  cap: 50,
  currency: "PLN",
  wageringMultiplier: 1,
  wageringBasis: "bonus",
  minDeposit: 100,
  maxBet: 200,
  maxCashout: null,
  expiryDays: 7,
  minOdds: "1.75+",
  availabilityNote: "Available Fri–Sun on any qualifying deposit of 100 PLN or more.",
  gameWeightsNote: "Use on any sports event (single or combo) with min. odds 1.75.",
  excludedGamesNote: "Winnings paid as cash; Freebet stake not returned. Cashed-out and void bets excluded.",
}

const casinoReloadOffer: BonusOffer = {
  id: "casino-reload-25x",
  title: "50% Casino Reload",
  kind: "reload",
  matchPercent: 50,
  cap: 300,
  currency: "PLN",
  wageringMultiplier: 25,
  wageringBasis: "bonus",
  minDeposit: 100,
  maxBet: 20,
  maxCashout: 1500,
  expiryDays: 7,
  availabilityNote: "Available once per week on casino deposits of 100 PLN or more.",
  gameWeightsNote: "Slots count 100% toward wagering; Live & Table games count 10%.",
  excludedGamesNote: "Jackpot slots and bonus-buy features excluded while wagering.",
}

const lockedVipOffer: BonusOffer = {
  id: "locked-vip-reload",
  title: "100% High-Roller Match",
  kind: "reload",
  matchPercent: 100,
  cap: 1000,
  currency: "PLN",
  wageringMultiplier: 10,
  wageringBasis: "bonus",
  minDeposit: 200,
  maxBet: 250,
  maxCashout: 5000,
  expiryDays: 14,
  lockedReason: "Complete 1st deposit to unlock",
  availabilityNote: "Unlocks automatically after your first settled deposit.",
  gameWeightsNote: "Applies to sportsbook (min. odds 1.75+) and slots.",
  excludedGamesNote: "Withdrawing real balance early forfeits active bonus funds.",
}

const meta: Meta<typeof WelcomeBonusOffer> = {
  title: "Organisms/Bonus Offer",
  component: WelcomeBonusOffer,
  parameters: {
    docs: {
      description: {
        component:
          "Deposit bonus card system covering Welcome Match, Flash Boost with live countdown, Freebet, Casino Reload (25× wagering), Below-Minimum upsell, Locked gate, and Active Rollover progress.",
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

export const AllStates: Story = {
  name: "All Bonus States",
  parameters: { layout: "fullscreen" },
  render: () => (
    <StoryPage>
      <StorySection
        title="Bonus Offer States"
        description="Complete matrix of opt-in, opt-out, flash boost countdown, Freebet, high-wagering casino reload, below-minimum upsell, locked gate, and active rollover progress."
      >
        <div className="grid max-w-4xl gap-5 md:grid-cols-2">
          <div className="grid gap-1.5">
            <span className="type-section-label">Flash Boost · On</span>
            <WelcomeBonusOffer offer={flashBoostOffer} variant="compact" initialOptedIn depositAmount={100} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Flash Boost · Off (Timer Hidden)</span>
            <WelcomeBonusOffer offer={flashBoostOffer} variant="compact" initialOptedIn={false} depositAmount={100} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Welcome Match · 3× Wagering</span>
            <WelcomeBonusOffer offer={welcomeOffer} initialOptedIn depositAmount={200} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Below Minimum Deposit Upsell</span>
            <WelcomeBonusOffer
              offer={weekendFreebetOffer}
              variant="compact"
              initialOptedIn
              depositAmount={50}
              onApplyAmount={() => {}}
            />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Weekend Freebet · On</span>
            <WelcomeBonusOffer offer={weekendFreebetOffer} variant="compact" initialOptedIn depositAmount={100} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Casino Reload · 25× Wagering</span>
            <WelcomeBonusOffer offer={casinoReloadOffer} variant="compact" initialOptedIn depositAmount={200} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Locked Offer (Gate)</span>
            <WelcomeBonusOffer offer={lockedVipOffer} initialOptedIn={false} />
          </div>
          <div className="grid gap-1.5">
            <span className="type-section-label">Active Rollover Progress</span>
            <WelcomeBonusOffer
              offer={welcomeOffer}
              initialOptedIn
              active={{
                offer: welcomeOffer,
                bonusAmount: 500,
                depositAmount: 500,
                contributed: 640,
                expiresAt: "18 Dec",
              }}
            />
          </div>
        </div>
      </StorySection>
    </StoryPage>
  ),
}

export const FlashBoostOn: Story = {
  name: "Flash Boost (On)",
  args: {
    offer: flashBoostOffer,
    variant: "compact",
    initialOptedIn: true,
    depositAmount: 100,
  },
}

export const FlashBoostOff: Story = {
  name: "Flash Boost (Off)",
  args: {
    offer: flashBoostOffer,
    variant: "compact",
    initialOptedIn: false,
    depositAmount: 100,
  },
}

export const OptedIn: Story = {
  name: "Welcome Match (On)",
  args: {
    offer: welcomeOffer,
    initialOptedIn: true,
  },
}

export const OptedOut: Story = {
  name: "Welcome Match (Off)",
  args: {
    offer: welcomeOffer,
    initialOptedIn: false,
  },
}

export const WeekendFreebet: Story = {
  name: "Weekend Freebet",
  args: {
    offer: weekendFreebetOffer,
    variant: "compact",
    initialOptedIn: true,
    depositAmount: 100,
  },
}

export const CasinoReload: Story = {
  name: "Casino Reload (25×)",
  args: {
    offer: casinoReloadOffer,
    variant: "compact",
    initialOptedIn: true,
    depositAmount: 200,
  },
}

export const BelowMinimumUpsell: Story = {
  name: "Below Minimum Upsell",
  args: {
    offer: weekendFreebetOffer,
    variant: "compact",
    initialOptedIn: true,
    depositAmount: 50,
    onApplyAmount: () => {},
  },
}

export const LockedOffer: Story = {
  name: "Locked Offer",
  args: {
    offer: lockedVipOffer,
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
  name: "Active Wagering Progress",
  args: {
    offer: welcomeOffer,
    initialOptedIn: true,
    active: {
      offer: welcomeOffer,
      bonusAmount: 500,
      depositAmount: 500,
      contributed: 640,
      expiresAt: "18 Dec",
    },
  },
}
