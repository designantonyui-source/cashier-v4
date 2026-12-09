import type { Meta, StoryObj } from "@storybook/react-vite"
import { MoneyText } from "@/components/cashier-ds/primitives"
import { StoryPage, StorySection, StorySpecimen } from "./story-layout"

const meta: Meta = {
  title: "Foundations/Design Tokens",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Visual foundations of the cashier system: color & surface ladder, Geist Variable optical typography scale, 4px spacing & radii rhythm, elevation shadows, and motion tokens.",
      },
    },
  },
}
export default meta
type Story = StoryObj

type ColourRole = {
  name: string
  token: string
  dark: string
  light: string
  note: string
}

const colourRoles: ColourRole[] = [
  { name: "Canvas", token: "background", dark: "#0A0A14", light: "#FFFFFF", note: "Widget canvas" },
  { name: "Surface 1", token: "surface-1", dark: "#14141F", light: "#FFFFFF", note: "Sheets, notices, plate surfaces" },
  { name: "Surface 2", token: "surface-2", dark: "#1E1E2E", light: "#F4F7FA", note: "Cards, method rows" },
  { name: "Surface 3", token: "surface-3", dark: "#2A2A3E", light: "#E9EFF5", note: "Hover, pressed, nested fills" },
  { name: "Well", token: "well", dark: "rgb(255 255 255 / 0.05)", light: "rgb(24 24 27 / 0.05)", note: "Inset controls inside cards (translucent ink overlay in both themes)" },
  { name: "Primary ink", token: "foreground", dark: "#F4F4F5", light: "#18181B", note: "Copy, titles, money" },
  { name: "Secondary ink", token: "muted-foreground", dark: "#A1A1AA", light: "#71717A", note: "Helpers, section labels, subtitles" },
  { name: "Tertiary ink", token: "text-tertiary", dark: "#71717A", light: "#A1A1AA", note: "Chevrons, hints, placeholders" },
  { name: "Money secondary", token: "money-secondary", dark: "#A1A1AA", light: "#C6C9CC", note: "Hero decimals & currency · display-only" },
  { name: "Primary action", token: "primary", dark: "#006EFF", light: "#006EFF", note: "Solid CTA fill, rings, links" },
  { name: "Primary pressed", token: "accent-pressed", dark: "#0053D6", light: "#0053D6", note: "Hover/active fill (dark hover #3385FF)" },
  { name: "Blue ink on tints", token: "primary-text", dark: "#7CB8FF", light: "#0053D6", note: "AA-safe blue text on blue tints" },
  { name: "Success ink", token: "success", dark: "#34D399", light: "#0B8756", note: "Completed, credited, fee-free text (AA+)" },
  { name: "Success solid", token: "success-solid", dark: "#10B981", light: "#16A34A", note: "Completed status badges & dots (white glyph)" },
  { name: "Warning ink", token: "warning", dark: "#FBBF24", light: "#B85D00", note: "Pending, delayed text (AA+)" },
  { name: "Warning solid", token: "warning-solid", dark: "#F97316", light: "#F97316", note: "Pending badges & timeline clock (white glyph)" },
  { name: "Danger ink", token: "danger", dark: "#FB7185", light: "#E11D48", note: "Failed, declined text (AA+)" },
  { name: "Danger solid", token: "danger-solid", dark: "#F43F5E", light: "#F43F5E", note: "Failed badges & timeline X (white glyph)" },
  { name: "Neutral solid", token: "neutral-solid", dark: "#6B7280", light: "#64748B", note: "Canceled / expired badges & dots (white glyph)" },
]

function Swatch({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex h-12 items-end justify-between rounded-control border border-hairline px-2 pb-1">
        <span
          aria-hidden="true"
          className="h-7 w-7 rounded-[6px] border border-hairline-strong"
          style={{ backgroundColor: value }}
        />
      </div>
      <p className="mt-1.5 text-[11px] leading-4 text-text-tertiary">
        {label} · <span className="font-medium text-muted-foreground">{value}</span>
      </p>
    </div>
  )
}

export const Colour: Story = {
  name: "Color & Surfaces",
  render: () => (
    <StoryPage>
      <StorySection
        title="Color & Surfaces"
        description="Two themes, one token set: a navy-black OLED canvas and a white paper canvas, three quiet surfaces each, a unified zinc ink ladder, and one solid blue #006EFF action."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colourRoles.map((role) => (
            <div key={role.token + role.name} className="rounded-card border border-hairline bg-surface-1 p-4">
              <div className="flex gap-3">
                <Swatch label="Dark" value={role.dark} />
                <Swatch label="Light" value={role.light} />
              </div>
              <p className="mt-2 text-[15px] font-medium">{role.name}</p>
              <p className="text-[13px] text-muted-foreground">{role.note}</p>
              <code className="text-[12px] text-text-tertiary">{role.token}</code>
            </div>
          ))}
        </div>
        <StorySpecimen className="grid gap-3">
          <p className="text-[15px] font-medium">Hairlines &amp; wells</p>
          <div className="rounded-card bg-surface-2 p-4">
            <div className="border-b border-hairline pb-3 text-[13px] text-muted-foreground">
              hairline · dark: 8% violet-white · light: 6% zinc ink · default separation
            </div>
            <div className="border-b border-hairline-strong pb-3 pt-3 text-[13px] text-muted-foreground">
              hairline-strong · dark: 14% · light: 14% · emphasized markers (timeline dots)
            </div>
            <div className="mt-3 flex h-11 items-center rounded-control bg-well px-3 text-[13px] text-muted-foreground">
              well · inset control fill at rest (dark: 5% white · light: 5% ink)
            </div>
          </div>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const Typography: Story = {
  render: () => (
    <StoryPage>
      <StorySection
        title="Typography"
        description="Geist Variable carries the interface and money amounts with a smooth optical tracking curve and unified zinc inks. IBM Plex Mono with slashed zeros carries transaction IDs, IBANs, and PESEL numbers."
      >
        <StorySpecimen className="grid gap-3">
          <p className="text-[15px] font-medium">The ladder</p>
          <div className="grid gap-1.5">
            {[
              ["56", "Display money", "clamp(42–56px) / 1.05 / -0.025em · 600", "Receipt totals only"],
              ["34", "Large Title", "34px / 1.1 / -0.02em · 600", "Hero amount inputs & balances"],
              ["22", "Title 2", "22px / 28px / -0.015em · 600", "Status hero, boxed field values, code cells"],
              ["20", "Title 3", "20px / 26px / -0.015em · 600", "Screen & sheet titles"],
              ["17", "Headline / lg CTA", "17px / 22px / -0.01em · 500–600", "Primary CTAs, header titles, field values"],
              ["15", "Body / md CTA", "15px / 20px / -0.006em · 400–500", "Row titles, body copy, toggle titles, secondary CTAs"],
              ["13", "Footnote / sm CTA", "13px / 18px / 0em (-0.005em controls)", "Section labels (type-section-label), subtitles, compact actions"],
              ["12", "Caption / Mono", "12px / 1.4 / 0em (+0.01em mono)", "Helpers, limits, badges, transaction IDs, IBANs"],
              ["11", "Micro / Overline", "11px / 14px / +0.02em (+0.06em caps)", "Floating input labels, pill counters, overlines"],
            ].map(([rung, iosName, values, where]) => (
              <div
                key={rung}
                className="grid grid-cols-[3rem_7rem_1fr] items-baseline gap-3 border-b border-hairline pb-1.5 last:border-b-0"
              >
                <code className="text-[13px] font-semibold text-primary-text tabular-nums">{rung}px</code>
                <span className="text-[13px] text-muted-foreground">{iosName}</span>
                <span className="text-[12px] text-text-tertiary">
                  {values} · <span className="text-muted-foreground">{where}</span>
                </span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-[12px] leading-4 text-text-tertiary">
            Off-ramp text exists only in the wallet lockups (Apple Pay 17px, Google Pay 16px), which follow brand-issuer artwork.
          </p>
        </StorySpecimen>
        <StorySpecimen className="grid gap-7">
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Display Money (.type-money-xl) · Geist Variable · clamp(42–56px) / 1.05 / -0.025em · 600
            </p>
            <MoneyText value="1 250,50 PLN" size="xl" />
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Hero Balance (.type-money-lg) · Geist Variable · 34px / 1.1 / -0.02em · 600
            </p>
            <MoneyText value="700,50 PLN" size="hero" />
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Status Hero · Geist Variable · 22px / 28px / -0.015em · 600
            </p>
            <p className="text-[22px] font-semibold leading-7 tracking-[-0.015em] tabular-nums">
              50 PLN deposit
            </p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Title (.type-title) · Geist Variable · 20px / 26px / -0.015em · 600
            </p>
            <p className="type-title">Add a payout account</p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Headline (.type-headline) · Geist Variable · 17px / 22px / -0.01em · 600
            </p>
            <p className="type-headline">Payment methods</p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Body / Row Title (.type-body-medium &amp; .type-body) · Geist Variable · 15px / 20px / -0.006em · 500 / 400
            </p>
            <p className="type-body-medium">Save card for later</p>
            <p className="type-body mt-1 max-w-lg text-muted-foreground">
              Add funds with a card or bank transfer. Your balance updates as soon as the payment is confirmed.
            </p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Section Label &amp; Subtitle (.type-section-label &amp; .type-subtitle) · Geist Variable · 13px / 18px / 0em · 500 / 400
            </p>
            <p className="type-section-label">Card details</p>
            <p className="type-subtitle mt-0.5">Instant · No fee</p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Caption (.type-caption) · Geist Variable · 12px / 1.4 / 0em · 400
            </p>
            <p className="type-caption max-w-md text-muted-foreground">
              Faster deposits next time. CVV still required.
            </p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Monospace Data (.type-mono) · IBM Plex Mono · 12px / 18px / +0.01em · slashed zero
            </p>
            <p className="type-mono text-foreground">
              TXN-4F82B1C9 · PL61 1140 2004 0000 3002 0135 5387
            </p>
          </div>
          <div>
            <p className="type-caption mb-2 text-muted-foreground">
              Overline (.type-overline) · Geist Variable · 11px / 14px / +0.06em · 500
            </p>
            <p className="type-overline text-text-tertiary">Cash balance</p>
          </div>
        </StorySpecimen>
      </StorySection>
    </StoryPage>
  ),
}

export const SpaceAndShape: Story = {
  name: "Space & Shape",
  render: () => (
    <StoryPage>
      <StorySection
        title="Space & Shape"
        description="A 4px base and a concentric radius ladder (24 / 16 / 8 / 6px, full for actions). Surfaces are flat: lightness and hairlines create hierarchy, not shadows."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <StorySpecimen className="grid gap-4">
            <p className="text-[15px] font-medium">Spacing</p>
            {[4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64].map((space) => (
              <div key={space} className="flex items-center gap-4">
                <span className="w-8 text-right text-[13px] text-muted-foreground">{space}</span>
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${space * 2}px` }}
                />
                <span className="text-[13px] text-muted-foreground">{space}px</span>
              </div>
            ))}
          </StorySpecimen>
          <StorySpecimen className="grid gap-4">
            <p className="text-[15px] font-medium">Radii</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <div className="h-20 rounded-control bg-surface-2" />
                <p className="text-[13px] text-muted-foreground">Control · 16px</p>
              </div>
              <div className="grid gap-2">
                <div className="h-20 rounded-card bg-surface-2" />
                <p className="text-[13px] text-muted-foreground">Card · 16px</p>
              </div>
              <div className="grid gap-2">
                <div className="h-20 rounded-sheet bg-surface-2" />
                <p className="text-[13px] text-muted-foreground">Sheet · 24px</p>
              </div>
              <div className="grid gap-2">
                <div className="flex h-20 items-center justify-center gap-2">
                  <span className="flex h-9 items-center rounded-chip bg-surface-2 px-3 text-[13px] text-muted-foreground">
                    Chip · 8px
                  </span>
                  <span className="flex h-6 items-center rounded-badge bg-surface-2 px-2 text-[11px] text-muted-foreground">
                    Badge · 6px
                  </span>
                </div>
                <p className="text-[13px] text-muted-foreground">Chip &amp; badge · nested steps</p>
              </div>
              <div className="grid gap-2">
                <div className="h-20 rounded-full bg-surface-2" />
                <p className="text-[13px] text-muted-foreground">Action · full</p>
              </div>
            </div>
            <div className="rounded-card bg-surface-2 p-4 text-[13px] leading-5 text-muted-foreground">
              No elevation on cards or buttons. Sheets use a scrim and a top shadow; toasts use a
              soft shadow so they lift off the canvas.
            </div>
          </StorySpecimen>
          <StorySpecimen className="grid gap-4">
            <p className="text-[15px] font-medium">Elevation Ladder</p>
            <div className="grid gap-2">
              <div className="flex h-16 items-center justify-center rounded-card bg-surface-2 shadow-[var(--toast-shadow)]">
                <p className="text-[13px] text-muted-foreground">toast · floating status notifications</p>
              </div>
              <code className="text-[12px] text-text-tertiary">--toast-shadow</code>
            </div>
            <div className="grid gap-2">
              <div className="flex h-16 items-center justify-center rounded-card bg-surface-2 shadow-[var(--shadow-popover)]">
                <p className="text-[13px] text-muted-foreground">popover · floating menus &amp; limits</p>
              </div>
              <code className="text-[12px] text-text-tertiary">--shadow-popover</code>
            </div>
            <div className="grid gap-2">
              <div className="flex h-14 items-center justify-center rounded-t-sheet bg-surface-1 shadow-[var(--shadow-sheet)]">
                <p className="text-[13px] text-muted-foreground">sheet · bottom sheet lifting off the canvas</p>
              </div>
              <code className="text-[12px] text-text-tertiary">--shadow-sheet</code>
            </div>
            <div className="grid gap-2">
              <div className="flex h-14 items-center justify-center rounded-t-sheet bg-surface-1 shadow-[var(--shadow-scrim)]">
                <p className="text-[13px] text-muted-foreground">scrim · sticky footer / sheet edge</p>
              </div>
              <code className="text-[12px] text-text-tertiary">--shadow-scrim</code>
            </div>
          </StorySpecimen>
          <StorySpecimen className="grid gap-4">
            <p className="text-[15px] font-medium">Motion &amp; Layout Rules</p>
            <div className="grid gap-2">
              <div className="flex h-16 items-center justify-center rounded-card bg-surface-2 transition-transform duration-150 active:scale-[0.985]">
                <p className="text-[13px] text-muted-foreground">control · active:scale-[0.985] (press me)</p>
              </div>
              <div className="flex h-16 items-center justify-center rounded-card bg-surface-2 transition-transform duration-150 active:scale-[0.99]">
                <p className="text-[13px] text-muted-foreground">row / card · active:scale-[0.99] (press me)</p>
              </div>
            </div>
            <div className="rounded-card bg-surface-2 p-4 text-[13px] leading-5 text-muted-foreground">
              20px screen gutters, 16px card padding, 24px sheet corners, 36px icon buttons, 50px primary CTAs.
              Colour transitions run 150ms; sheet entrances 300ms; toasts 200ms.
            </div>
          </StorySpecimen>
        </div>
      </StorySection>
    </StoryPage>
  ),
}
