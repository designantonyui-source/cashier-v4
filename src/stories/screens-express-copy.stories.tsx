import type { Meta, StoryObj } from "@storybook/react-vite"
import { ExpressCashierCopy } from "@/components/express-cashier-copy"

const meta = {
  title: "Flows/Express Copy",
  component: ExpressCashierCopy,
  render: (args) => <ExpressCashierCopy key={JSON.stringify(args)} {...args} />,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Standalone copy screens applying Yandex Pay UI elements (tinted 144×96 tiles, floating pill method rows, 1-row bonus switch, 2-line CTA, ambient-glow outcomes) onto real iGaming payment gateway logic: clean first-time visitor hub, returning player Recent Deposits strip with inline CVV/BLIK code confirmation, and method-specific deposit forms.",
      },
    },
  },
} satisfies Meta<typeof ExpressCashierCopy>

export default meta
type Story = StoryObj<typeof meta>

export const FirstTimeVisitorHub: Story = {
  name: "First-Time Visitor Hub",
  args: {
    visitor: "first-time",
    initialStep: "hub",
    initialBonusEnabled: true,
    platform: "ios",
  },
}

export const ReturningRecentVisaCvv: Story = {
  name: "Returning · Recent Visa (CVV)",
  args: {
    visitor: "returning",
    initialStep: "hub",
    initialExpandedRecentId: "recent-visa",
    initialBonusEnabled: true,
    platform: "ios",
  },
}

export const ReturningRecentBlikCode: Story = {
  name: "Returning · Recent BLIK (Code)",
  args: {
    visitor: "returning",
    initialStep: "hub",
    initialExpandedRecentId: "recent-blik",
    initialBonusEnabled: true,
    platform: "ios",
  },
}

export const AmbientGlowSuccess: Story = {
  name: "Calm Deposit Success",
  args: {
    visitor: "returning",
    initialStep: "success",
    initialAmount: 500,
    initialExpandedRecentId: "recent-visa",
    initialBonusEnabled: true,
    platform: "ios",
  },
}

export const AmbientGlowDeclined: Story = {
  name: "Calm Deposit Declined",
  args: {
    visitor: "returning",
    initialStep: "declined",
    initialAmount: 500,
    initialExpandedRecentId: "recent-visa",
    initialBonusEnabled: true,
    platform: "ios",
  },
}
