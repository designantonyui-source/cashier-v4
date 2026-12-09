import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronLeft, History, Info, X } from "lucide-react"
import {
  ActionButton,
  ExpressPayButton,
  IconButton,
  SupportButton,
} from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Atoms/Actions",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Smallest interactive action primitives: ActionButton across variants (primary, secondary, ghost, danger) and sizes (lg 17px, md 15px, sm 13px), SupportButton, ExpressPayButton, and circular IconButton.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const ButtonVariants: Story = {
  name: "Button Variants",
  render: () => (
    <StoryPage>
      <StorySection
        title="Action Buttons"
        description="One primary blue action per screen, backed by a unified 17px / 15px / 13px (lg / md / sm) type scale. Secondary, support, and ghost actions keep clean pill boundaries."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <StorySpecimen className="grid gap-3">
            <ActionButton>Confirm</ActionButton>
            <ActionButton variant="secondary">Back</ActionButton>
            <ActionButton variant="ghost">Cancel</ActionButton>
            <ActionButton variant="danger">Try again</ActionButton>
          </StorySpecimen>
          <StorySpecimen className="grid gap-3">
            <ActionButton loading loadingLabel="Processing…">
              Confirm
            </ActionButton>
            <ActionButton disabled>Review</ActionButton>
            <ActionButton variant="secondary" size="md">
              Medium action (15px)
            </ActionButton>
            <ActionButton
              variant="secondary"
              size="sm"
              fullWidth={false}
              className="justify-self-start"
            >
              Small action (13px)
            </ActionButton>
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}

export const SupportAndExpress: Story = {
  name: "Support & Express Pay",
  render: () => (
    <StoryPage>
      <StorySection
        title="Support & Wallet Buttons"
        description="Secondary/ghost support triggers and official Apple Pay / Google Pay express checkout buttons."
      >
        <StorySpecimen className="grid max-w-md gap-3">
          <SupportButton variant="secondary" size="lg" />
          <SupportButton variant="ghost" size="sm" />
          <ExpressPayButton provider="applepay" />
          <ExpressPayButton provider="googlepay" />
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const IconButtons: Story = {
  name: "Icon Buttons",
  render: () => (
    <StoryPage>
      <StorySection
        title="Circular Icon Buttons"
        description="Fixed 36×36 circular controls used in CashierHeader and CashierSheet chrome."
      >
        <StorySpecimen className="flex flex-wrap items-center gap-4">
          <IconButton label="Back">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </IconButton>
          <IconButton label="History">
            <History className="size-[15px]" aria-hidden="true" />
          </IconButton>
          <IconButton label="Close">
            <X className="size-[15px]" aria-hidden="true" />
          </IconButton>
          <IconButton label="Info">
            <Info className="size-4" aria-hidden="true" />
          </IconButton>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}
