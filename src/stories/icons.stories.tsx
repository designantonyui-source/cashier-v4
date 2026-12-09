import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  PaymentApplepay,
  PaymentBlik,
  PaymentGooglePay,
  PaymentMastercard,
  PaymentNeteller,
  PaymentPaysafecard,
  PaymentPrzelewy24,
  PaymentSepa,
  PaymentSkrill,
  PaymentTrustly,
  PaymentVisa,
} from "@tabler/payments-react"
import { AllIcons } from "@/components/cashier-ds/icons"
import {
  BankTransferMark,
  Bonus3DMark,
  BonusGiftMark,
  CardBadgeMark,
  CvcHintMark,
  ErrorGlassMark,
  HistoryGlassMark,
  IdentityGlassMark,
  PendingGlassMark,
  WalletBadgeMark,
} from "@/components/cashier-ds/payment-icons"
import { PaymentChip } from "@/components/cashier-ds/primitives"
import { POLISH_BANKS } from "@/lib/bank-options"

const meta: Meta = {
  title: "Foundations/Icons & 3D Marks",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The complete cashier icon and brand-mark inventory: Frosted Glass 3D icons (bonus, payment rails, empty & KYC states), Lucide UI glyphs, 9 Polish bank SVG logos, and 46×28 PaymentChip marks.",
      },
    },
  },
}
export default meta
type Story = StoryObj

const categories = [...new Set(AllIcons.map((i) => i.category))]

const frosted3DMadeMarks = [
  {
    name: "Bonus (present)",
    usage: "WelcomeBonusOffer",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(251, 91, 76, 0.14) 0%, rgba(236, 72, 153, 0.08) 45%, transparent 100%)",
    node: <BonusGiftMark active className="size-12" />,
  },
  {
    name: "Bonus (+)",
    usage: "Plus coin variant",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(251, 91, 76, 0.14) 0%, rgba(236, 72, 153, 0.08) 45%, transparent 100%)",
    node: <Bonus3DMark active className="size-12" />,
  },
  {
    name: "Bonus (+) inactive",
    usage: "Plus coin variant off",
    glow: undefined,
    node: <Bonus3DMark active={false} className="size-12" />,
  },
  {
    name: "Card",
    usage: "46×28 rail chip",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(236, 72, 153, 0.12) 0%, rgba(124, 58, 237, 0.07) 45%, transparent 100%)",
    node: <CardBadgeMark className="size-12 shrink-0" />,
  },
  {
    name: "Bank transfer",
    usage: "46×28 rail chip",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(236, 72, 153, 0.12) 0%, rgba(124, 58, 237, 0.07) 45%, transparent 100%)",
    node: <BankTransferMark className="size-12 shrink-0" />,
  },
  {
    name: "Instant bank",
    usage: "Express Elixir rail",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(124, 58, 237, 0.14) 0%, rgba(236, 72, 153, 0.07) 45%, transparent 100%)",
    node: <BankTransferMark instant className="size-12 shrink-0" />,
  },
  {
    name: "Wallet",
    usage: "Zero balance & wallets",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(236, 72, 153, 0.13) 0%, rgba(124, 58, 237, 0.08) 45%, transparent 100%)",
    node: <WalletBadgeMark className="size-12 shrink-0" />,
  },
  {
    name: "Empty history",
    usage: "No transactions state",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(236, 72, 153, 0.13) 0%, rgba(124, 58, 237, 0.08) 45%, transparent 100%)",
    node: <HistoryGlassMark className="size-12 shrink-0" />,
  },
  {
    name: "KYC verification",
    usage: "Verify identity gate",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(236, 72, 153, 0.13) 0%, rgba(124, 58, 237, 0.08) 45%, transparent 100%)",
    node: <IdentityGlassMark className="size-12 shrink-0" />,
  },
  {
    name: "Pending review",
    usage: "KYC review status",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(255, 170, 51, 0.15) 0%, rgba(204, 109, 0, 0.07) 45%, transparent 100%)",
    node: <PendingGlassMark className="size-12 shrink-0" />,
  },
  {
    name: "Load error",
    usage: "Connection / fetch error",
    glow: "radial-gradient(120px 80px at 36px 50%, rgba(255, 92, 119, 0.15) 0%, rgba(225, 45, 78, 0.07) 45%, transparent 100%)",
    node: <ErrorGlassMark className="size-12 shrink-0" />,
  },
] as const

// Per-logo plate sizes matching the 46×28 PaymentChip marks in the widget
// (see MethodMark in App.tsx and the size table in DESIGN-SYSTEM.md), so the
// inventory shows each wordmark at its real production optical weight.
const paymentBrandMarks = [
  { name: "BLIK", node: <PaymentBlik variant="light" size={30} className="shrink-0" aria-hidden="true" /> },
  { name: "Przelewy24", node: <PaymentPrzelewy24 variant="light" size={25} className="shrink-0" aria-hidden="true" /> },
  { name: "Card", node: <CardBadgeMark /> },
  { name: "Visa", node: <PaymentVisa variant="light" size={28} className="shrink-0" aria-hidden="true" /> },
  { name: "Mastercard", node: <PaymentMastercard variant="light" size={23} className="shrink-0" aria-hidden="true" /> },
  { name: "Bank transfer", node: <BankTransferMark /> },
  { name: "Instant bank", node: <BankTransferMark instant /> },
  { name: "Wallet", node: <WalletBadgeMark /> },
  { name: "Apple Pay", node: <PaymentApplepay variant="light" size={27} className="shrink-0" aria-hidden="true" /> },
  { name: "Google Pay", node: <PaymentGooglePay variant="light" size={25} className="shrink-0" aria-hidden="true" /> },
  { name: "Revolut", node: <img src="/payment-logos/revolut.svg" alt="" className="h-[17px] w-auto shrink-0" aria-hidden="true" /> },
  { name: "Trustly", node: <PaymentTrustly variant="light" size={27} className="shrink-0" aria-hidden="true" /> },
  { name: "Paysafecard", node: <PaymentPaysafecard variant="light" size={26} className="shrink-0" aria-hidden="true" /> },
  { name: "Skrill", node: <PaymentSkrill variant="light" size={28} className="shrink-0" aria-hidden="true" /> },
  { name: "Neteller", node: <PaymentNeteller variant="light" size={22} className="shrink-0" aria-hidden="true" /> },
  { name: "SEPA", node: <PaymentSepa variant="light" size={25} className="shrink-0" aria-hidden="true" /> },
] as const

function Frosted3DSection() {
  return (
    <section className="grid gap-4">
      <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
        Frosted Glass 3D icons ({frosted3DMadeMarks.length})
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {frosted3DMadeMarks.map((item) => (
          <div
            key={item.name}
            className="relative flex items-center gap-3.5 overflow-hidden rounded-card bg-surface-1 p-4 ring-1 ring-hairline"
          >
            {item.glow ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: item.glow }}
              />
            ) : null}
            <span className="relative z-[1] shrink-0">{item.node}</span>
            <div className="relative z-[1] min-w-0">
              <p className="truncate text-[14px] font-medium">{item.name}</p>
              <p className="truncate text-[12px] text-muted-foreground">{item.usage}</p>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-3.5 rounded-card bg-surface-1 p-4 ring-1 ring-hairline">
          <CvcHintMark className="h-7 w-10 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium">CVV / CVC hint</p>
            <p className="truncate text-[12px] text-muted-foreground">Card security popover cue</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export const Frosted3DIcons: Story = {
  name: "Frosted 3D Icons",
  render: () => (
    <div className="min-h-svh bg-background px-5 py-10 text-foreground">
      <div className="mx-auto grid w-full max-w-5xl gap-8">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Frosted Glass 3D Icons</h1>
          <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
            Translucent ice-glass shells paired with glowing coral-magenta-violet cores and soft ambient bounce glow
            for bonus offers, payment rails, empty states, and KYC gates.
          </p>
        </div>
        <Frosted3DSection />
      </div>
    </div>
  ),
}

export const Inventory: Story = {
  render: () => (
    <div className="min-h-svh bg-background px-5 py-10 text-foreground">
      <div className="mx-auto grid w-full max-w-5xl gap-10">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Icons & Brand Marks</h1>
          <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
            {frosted3DMadeMarks.length} Frosted Glass 3D marks, {AllIcons.length} UI glyphs across{" "}
            {categories.length} categories, {POLISH_BANKS.length} Polish bank SVG logos, and{" "}
            {paymentBrandMarks.length} payment method chips.
          </p>
        </div>

        <Frosted3DSection />

        <section className="grid gap-4">
          <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
            Polish banks ({POLISH_BANKS.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POLISH_BANKS.map((bank) => (
              <div
                key={bank.name}
                className="flex items-center gap-3 rounded-card bg-surface-1 p-4 ring-1 ring-hairline"
              >
                <PaymentChip className="px-1.5 py-1">
                  <img src={bank.iconSrc} alt="" className="max-h-full max-w-full object-contain" />
                </PaymentChip>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium">{bank.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{bank.subtitle}</p>
                </div>
                <span
                  className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 ring-1 ring-black/10"
                  aria-hidden="true"
                >
                  <img src={bank.iconSrc} alt="" className="max-h-full max-w-full object-contain" />
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4">
          <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
            Payment method chips ({paymentBrandMarks.length})
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {paymentBrandMarks.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-3 rounded-card bg-surface-1 p-4 ring-1 ring-hairline"
              >
                <PaymentChip>{item.node}</PaymentChip>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium">{item.name}</p>
                  <p className="text-[12px] text-muted-foreground">46×28 chip</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {categories.map((category) => (
          <section key={category} className="grid gap-4">
            <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
              {category}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {AllIcons.filter((i) => i.category === category).map(({ name, Icon }) => (
                <div
                  key={name}
                  className="flex items-center gap-3 rounded-card bg-surface-1 p-4 ring-1 ring-hairline"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 ring-1 ring-hairline">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium">{name}</p>
                    <p className="text-[12px] text-muted-foreground">size-5</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="grid gap-4">
          <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
            Size scale
          </h2>
          <div className="flex items-end gap-6 rounded-card bg-surface-1 p-5 ring-1 ring-hairline">
            {(["size-4", "size-5", "size-6", "size-8"] as const).map((size) => {
              const DemoIcon = AllIcons[0].Icon
              return (
                <div key={size} className="grid justify-items-center gap-2">
                  <span className="flex size-12 items-center justify-center rounded-full bg-surface-2 ring-1 ring-hairline">
                    <DemoIcon className={size} aria-hidden="true" />
                  </span>
                  <code className="text-[11px] text-text-tertiary">{size}</code>
                </div>
              )
            })}
          </div>
        </section>

        <section className="grid gap-4">
          <h2 className="text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-text-tertiary">
            Status tones
          </h2>
          <div className="flex flex-wrap gap-3">
            {(
              [
                { tone: "success", iconName: "Check", badge: "bg-success-solid text-white" },
                { tone: "warning", iconName: "Clock", badge: "bg-warning-solid text-white" },
                { tone: "danger", iconName: "X", badge: "bg-danger-solid text-white" },
                { tone: "neutral", iconName: "Clock", badge: "bg-neutral-solid text-white" },
              ] as const
            ).map(({ tone, iconName, badge }) => {
              const entry = AllIcons.find((i) => i.name === iconName)!
              return (
                <div key={tone} className="flex items-center gap-3 rounded-card bg-surface-1 p-4 ring-1 ring-hairline">
                  <span className={`flex size-10 items-center justify-center rounded-full ${badge}`}>
                    <entry.Icon className="size-5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-medium capitalize">{tone}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  ),
}
