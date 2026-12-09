# Multi-Rail Cashier — Interactive Payments & Design System

An end-to-end payments cashier built with **React 19, TypeScript, Tailwind CSS v4, Base UI / shadcn, and Storybook**. Designed and engineered to explore the full complexity of Polish regulated fiat payments (MF-licensed PLN)—covering **46 interactive scenarios** across Deposit, Deposit Outcomes, Closed-Loop Withdrawals, PL IBAN KYC Verification, and Transaction History.

> **Note:** Payment states, balances, fees, and limits are simulated locally for interactive inspection. In production, availability, quotes, limits, and payment credentials must be supplied by the payment service provider (PSP).

---

## Highlights

- **46 Interactive Scenarios (URL-Shareable Explorer):** Deep-link directly to any state, theme, viewport width (`375px`, `560px`), or mobile OS (`iOS` / `Android`) via query parameters (`?scenario=deposit-blik&theme=dark&width=560&os=ios`).
- **Portfolio Embed Mode:** Append `?embed=1` (with optional `&switcher=1` for featured flow tabs or `&controls=0` for frameless capture) to embed the live widget cleanly inside a case study or documentation page.
- **Localized Polish Regulated Fiat Rails:** BLIK 6-digit & 1-Click flow, Przelewy24, Apple Pay (iOS), Google Pay (Android), Visa/Mastercard, Express Elixir & Standard Elixir bank payouts, plus PL IBAN KYC verification.
- **Closed-Loop AML & Compliance Flows:** Withdrawal eligibility gated by KYC verification and own-name saved destinations in PL mode (and by region plus prior deposit history in international mode), pending withdrawal bars (cancelable vs. locked), active bonus/wagering transparency, deposit limits, a responsible-play sheet with player-protection tools (deposit limits, time-out, self-exclusion, session reminders), 18+ / PCI-DSS trust cues, and a multi-step KYC verification flow.
- **White-Label Multi-Brand Token Layer (`data-brand`):** Switch live between 4 distinct partner brands (**NovaBet**, **NordBank**, **VoltPlay**, **Aurelia**) × Dark & Light modes (**8 complete skins**)—adapting color palettes, AA contrast-safe button ink, typography (`Inter`, `IBM Plex Sans`, `Space Grotesk`, `Instrument Serif`), and corner-radius geometry with zero component forks.
- **Scoped Design System (`.cashier-ds`):** Reusable primitives (`CashierSurface`, `CashierHeader`, `OptionCard`, `MethodRow`, `AmountDisplay`, `SummaryList`, `StatusToast`, `ActionButton`), Dark & Light modes, and full Storybook documentation with `@storybook/addon-a11y`.

---

## Architecture & Key Files

| Area | Path | Description |
| :--- | :--- | :--- |
| **Scenario Explorer** | [`src/scenario-explorer.tsx`](src/scenario-explorer.tsx) | 46-state interactive workbench, Featured quick-start, URL sync, and `?embed=1` mode |
| **Cashier Application** | [`src/App.tsx`](src/App.tsx) | Deposit, Withdrawal, KYC, and History orchestration |
| **Design System Primitives** | [`src/components/cashier-ds/`](src/components/cashier-ds/) | Scoped UI primitives, money formatting, QR rendering, payment icons, KYC & cash withdrawal flows |
| **Design System Spec** | [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) | Tokens, principles, copy rules, accessibility guidelines, and reference flow mapping |
| **Flow Specs** | [`BLIK-FLOW.md`](BLIK-FLOW.md), [`CARD-FLOW.md`](CARD-FLOW.md) | Method-specific UX and edge-case behavior |
| **Storybook Stories** | [`src/stories/`](src/stories/) | Component, control, payment, design-system, and screen stories with a11y checks |

---

## Icon & Payment Brand Governance

- **UI Icons:** Standard interface controls (navigation, disclosure, copy, status) use [`lucide-react`](https://lucide.dev/icons/) with consistent stroke weights, `aria-hidden` on decorative icons, and accessible labels on icon-only buttons.
- **Payment Brand Marks:** Brand logos use `@tabler/payments-react` and verified official marks inside a unified container—never replaced with generic icons. See [`public/payment-logos/ATTRIBUTION.md`](public/payment-logos/ATTRIBUTION.md).

---

## Embed & URL Query Parameters

| Parameter | Values | Purpose |
| :--- | :--- | :--- |
| `scenario` | Any of the 46 scenario IDs (e.g. `home-all-elements`, `deposit-blik`, `blik-failed-funds`, `withdrawal-in-progress-both`, `kyc-checklist`) | Loads a specific state |
| `brand` | `novabet` \| `nordbank` \| `voltplay` \| `aurelia` | Switches white-label brand theme (colors, button ink, typography, corner radii) |
| `theme` | `dark` \| `light` | Switches `.cashier-ds` dark and `.cashier-paper` light themes |
| `os` | `ios` \| `android` | Switches native wallet availability (Apple Pay vs. Google Pay) |
| `width` | `375` \| `560` | Sets preview container width (`375px` mobile or `560px` modal) |
| `embed` | `1` | Hides the explorer sidebar/header for clean portfolio `<iframe>` embeds |
| `switcher` | `1` | Shows compact Featured scenario tabs inside embed mode |
| `controls` | `0` | Hides all chrome in embed mode (frameless widget / screenshot capture) |

> **Embedding tip:** give the `<iframe>` `allow="clipboard-read; clipboard-write"` — otherwise the demo's *Paste BLIK code* and *Copy reference* actions are blocked by the browser's Permissions Policy and silently fail inside the embed.

---

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

### Storybook

```bash
pnpm storybook
```

Open `http://localhost:6006` to inspect `Cashier/Design system`, `Cashier/Screens`, `Payment components`, and accessibility checks.

The Storybook toolbar switches two globals on every cashier story:

| Global | Values | Effect |
| :--- | :--- | :--- |
| **Theme** | `dark` \| `light` | Switches `.cashier-ds` and `.cashier-paper` scoped themes |
| **Brand** | `novabet` \| `nordbank` \| `voltplay` \| `aurelia` | Reskins the story with the white-label token layer: palette, AA button ink, typography, and radius geometry |

`Design System / White-Label Brands` renders all four partner skins side by side in both themes.

### Verification & Production Build (Vercel)

```bash
pnpm typecheck
pnpm build
pnpm build-storybook
```

- **Vercel build command:** `pnpm build`
- **Vercel output directory:** `dist`
