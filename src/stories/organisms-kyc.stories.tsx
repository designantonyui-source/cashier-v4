import type { Meta, StoryObj } from "@storybook/react-vite"
import { KycVerificationFlow } from "@/components/cashier-ds/kyc-verification-flow"
import { CashierSurface } from "@/components/cashier-ds/primitives"

const meta: Meta = {
  title: "Organisms/KYC Verification",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "3-step Polish identity verification flow (Checklist -> Personal Details -> Document Upload -> Submitted) embedded inside CashierSurface.",
      },
    },
  },
}
export default meta
type Story = StoryObj

export const Checklist: Story = {
  render: () => (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <CashierSurface className="h-[780px] w-full max-w-[440px]">
        <KycVerificationFlow
          initialStep="checklist"
          onBack={() => {}}
          onClose={() => {}}
          onSubmit={() => {}}
          onComplete={() => {}}
        />
      </CashierSurface>
    </div>
  ),
}

export const PersonalDetails: Story = {
  name: "Personal Details Form",
  render: () => (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <CashierSurface className="h-[780px] w-full max-w-[440px]">
        <KycVerificationFlow
          initialStep="personal"
          onBack={() => {}}
          onClose={() => {}}
          onSubmit={() => {}}
          onComplete={() => {}}
        />
      </CashierSurface>
    </div>
  ),
}

export const DocumentUpload: Story = {
  name: "Document Upload",
  render: () => (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <CashierSurface className="h-[780px] w-full max-w-[440px]">
        <KycVerificationFlow
          initialStep="document"
          onBack={() => {}}
          onClose={() => {}}
          onSubmit={() => {}}
          onComplete={() => {}}
        />
      </CashierSurface>
    </div>
  ),
}

export const Submitted: Story = {
  name: "Submitted / In Review",
  render: () => (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <CashierSurface className="h-[780px] w-full max-w-[440px]">
        <KycVerificationFlow
          initialStep="submitted"
          onBack={() => {}}
          onClose={() => {}}
          onSubmit={() => {}}
          onComplete={() => {}}
        />
      </CashierSurface>
    </div>
  ),
}
