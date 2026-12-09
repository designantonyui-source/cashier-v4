# Portfolio Case Study Handoff: Multi-Rail Payments Cashier

> **Target Roles:** Senior Product Designer & Design Engineer  
> **Format:** 80% editorial product visuals (Google/Apple-style bento grids & flow strips) + 20% live interactive React embed  
> **Deployment Base URL (replace after Vercel deploy):** `https://YOUR-CASHIER-APP.vercel.app`

---

## 1. Project Card & Hero Metadata

- **Title:** Multi-Rail Payments Cashier
- **Subtitle:** End-to-end deposit, closed-loop withdrawal, and KYC system — designed and engineered as a 46-state React application and tokenized design system.
- **Role:** Product Designer & Design Engineer (End-to-End UX, Design System, Frontend Implementation)
- **Domain:** Fintech / Polish Regulated Fiat Payments (MF-licensed · PLN)
- **Stack:** React 19, TypeScript, Tailwind CSS v4, Base UI / shadcn, Storybook + `@storybook/addon-a11y`, Vite, Vercel
- **Key Proof Points (4-item stat strip):**
  - `46` Interactive edge-case scenarios
  - `4 × 2` White-label brands × Dark/Light modes (8 complete skins, 0 component forks)
  - `6+` Polish regulated fiat rails (BLIK, Apple Pay, Google Pay, P24, Cards, Express/Standard Elixir)
  - `100%` Real React code + Storybook a11y documentation

### Primary Hero CTAs
1. **Try Live Explorer** → `https://YOUR-CASHIER-APP.vercel.app/?scenario=home-all-elements&theme=dark&width=560&os=ios`
2. **View Storybook** → `https://YOUR-STORYBOOK-URL.vercel.app` *(optional)*
3. **Inspect Code on GitHub** → `https://github.com/YOUR-USERNAME/YOUR-REPO`

---

## 2. Visual + Interactive Storyboard (Section-by-Section Copy)

### Section 1 — Hero Showcase (Editorial Image)
- **Visual:** 3-phone hero composition on a dark neutral surface:
  1. Left: `deposit-blik` (BLIK 6-digit entry)
  2. Center (elevated): `home-all-elements` (Home Hub — Dark, iOS)
  3. Right: `withdrawal-in-progress-both` (Closed-loop Withdrawal + pending bar)
- **Copy:**
  > **Designing and engineering a regulated payments cashier where every edge case is real code.**  
  > Checkout and cashier flows are where trust is won or lost. Instead of handing off static happy-path frames, I designed and built a complete 46-state Polish regulated fiat payments system—covering BLIK, Przelewy24, native wallets (Apple Pay / Google Pay), Cards, Express & Standard Elixir closed-loop withdrawals, and PL IBAN KYC verification.

---

### Section 2 — Live Interactive Playground (Live Embed #1)
- **Purpose:** Immediate Design Engineering proof. Reviewers click inside the real React widget without leaving the case study.
- **Embed URL (multi-flow switcher enabled):**
  ```
  https://YOUR-CASHIER-APP.vercel.app/?scenario=home-all-elements&theme=dark&width=560&os=ios&embed=1&switcher=1
  ```
- **Recommended `<iframe>` Container:**
  - Desktop: `width: 100%; max-width: 560px; height: 840px; border: 0; border-radius: 24px;`
  - **Required attribute:** `allow="clipboard-read; clipboard-write"` — without it the embedded demo's *Copy reference* and *Paste BLIK code* actions are blocked by the browser's Permissions Policy and silently fail.
  - Mobile (`< 640px`): Replace iframe with a high-DPI screenshot + **"Open Interactive Cashier ↗"** button so vertical page scrolling stays smooth.
- **Caption:**
  > *Real React 19 + TypeScript component running live. Switch between Featured flows, toggle iOS/Android wallet availability, or flip Dark and Light themes.*

---

### Section 3 — The Problem & Market Reality (Text + Annotated 3-Screen Strip)
- **Heading:** Why payments UX breaks in the real world
- **Copy:**
  > Most portfolio payment flows stop at a clean credit card form. In regulated European markets like Poland, real users expect instant local methods (BLIK 6-digit codes, Przelewy24, Express Elixir), transparent bonus/wagering terms, and clear withdrawal timelines—while compliance requires strict AML closed-loop rules, deposit limits, and KYC gates.
- **Visual (3-screen horizontal strip with callouts):**
  1. `home-all-elements` → Callout: *Quick deposit presets + transparent Freebet toggle*
  2. `deposit-blik` → Callout: *Native 6-digit BLIK input with zero extra navigation*
  3. `blik-success` → Callout: *In-context confirmation—balance and history update without dead ends*

---

### Section 4 — Design Principles (4-Card Editorial Grid)
Pull directly from the system architecture:
1. **The amount is the screen** — The monetary figure gets the largest display typography and visual breathing room; controls stay subordinate.
2. **One filled action per surface** — A single accent color (`#AB9FF2` in dark mode) is reserved strictly for the next committed step.
3. **Money is white** — Balances are never colored green just for being positive; green, amber, and red communicate state and direction only.
4. **Keep the context** — Payment sheets lift over the live amount, and completed actions return to the balance with an in-context toast rather than a dead-end screen.

---

### Section 5 — Designing for Failure & Compliance (2×2 Bento Image Grid)
- **Heading:** Conversion is saved in the edge cases
- **Copy:**
  > Happy paths are easy. Real conversion and support-ticket reduction happen when a bank declines a transfer, a BLIK code expires, a user hits a daily deposit limit, or an active bonus restricts a withdrawal.
- **Bento Grid (4 crisp 2x screenshots):**
  - **Card 1 (`blik-failed-funds`):** *Clear decline recovery* — Explains "not charged" status immediately and offers a one-tap retry or alternate method.
  - **Card 2 (`deposit-daily-limit`):** *Responsible gaming guardrails* — Daily deposit limit communicated calmly with exact remaining allowance.
  - **Card 3 (`withdrawal-in-progress-both`):** *Pending payouts without anxiety* — Separates cancelable vs. locked withdrawals with clear ETAs.
  - **Card 4 (`kyc-checklist`):** *Friction-managed KYC* — Breaks identity verification into a transparent checklist so users know what is required before payout.

---

### Section 6 — Closed-Loop Withdrawals & PL IBAN Payouts (Side-by-Side Comparison)
- **Heading:** Balancing AML rules with effortless payouts
- **Copy:**
  > Polish MF-regulated cashiers enforce closed-loop payouts to verified personal PL IBAN bank accounts (Express Elixir & Standard Elixir). The architecture keeps fees and totals explicit on a receipt-style review screen, distinguishes cancelable in-review payouts from locked processing payouts, and handles zero-balance and active-bonus edge cases gracefully.
- **Visual (Side-by-side comparison):**
  - Left: `withdrawal-home` (Region & deposit-history-aware fiat methods)
  - Right: `history-detail-withdrawal` (Receipt-style breakdown with fee, ETA, and reference ID)

---

### Section 7 — White-Label Multi-Brand Architecture (4-Phone Matrix + Token Contract)
- **Heading:** One codebase, four radically different brands
- **Copy:**
  > Payment widgets in B2B fintech must adapt to partner brands without forking components. Using a single `data-brand` CSS custom-property layer ([`src/styles/cashier-brands.css`](src/styles/cashier-brands.css)), the exact same 46-state React codebase adapts across **4 distinct partner archetypes** in both Dark and Light modes:
  > - **NovaBet** — Electric blue, `Inter`, soft modern `24px / 16px / 12px` radii.
  > - **NordBank** — Institutional cobalt, `IBM Plex Sans`, sharp Swiss `12px / 8px / 6px` geometry.
  > - **VoltPlay** — High-energy acid lime with automatic **WCAG AA dark button ink**, `Space Grotesk`, pill-forward geometry.
  > - **Aurelia** — Warm obsidian & champagne gold, `Instrument Serif` display figures, refined `20px / 12px / 10px` geometry.
- **Visual (4-Phone Brand Matrix at `375px`):**
  - Side-by-side `home-all-elements` across `brand=novabet`, `brand=nordbank`, `brand=voltplay`, `brand=aurelia` (plus a compact 15-line CSS token contract callout).

---

### Section 8 — Design Engineering: Scoped System & 46-State Explorer (System Anatomy + Wide Shot)
- **Heading:** Bridging design and production code
- **Copy:**
  > To eliminate static-handoff drift, I built the design system and interactive explorer directly in code:
  > - **Scoped Token Architecture (`.cashier-ds` / `.cashier-paper`):** Full Dark and Light parity using semantic CSS tokens so the cashier can migrate incrementally inside any host app.
  > - **Platform-Aware Primitives:** Switching `os=ios` vs `os=android` dynamically adapts native wallet surfaces (Apple Pay vs. Google Pay).
  > - **URL-Driven 46-State Workbench:** Every edge case is addressable via URL parameters (`?scenario=...&theme=...&os=...`), letting PMs, QA, and engineers test exact states with one link.
  > - **Asset & Accessibility Governance:** UI icons (`lucide-react`) are strictly separated from verified payment brand marks, with Storybook `@storybook/addon-a11y` checks across components.
- **Visuals:**
  - **Image A (Dark vs. Light split):** `home-all-elements` (Dark) next to `home-all-elements` (Light)
  - **Image B (Wide desktop shot):** Full Scenario Explorer (`http://localhost:5173/?scenario=home-all-elements&theme=dark&width=560&os=ios`) showing the 46-flow sidebar + preview toolbar.

---

### Section 8 — Production Readiness & Reflection
- **Heading:** Built for real PSP integration
- **Copy:**
  > All balances, fees, and limits are cleanly isolated in typed fixtures so every surface is ready to swap to live PSP quotes, webhooks, and provider-hosted credentials without rewriting UI components.

---

## 3. Exact Screenshot Shot List (for 2x Retina Batch Capture)

Capture these URLs at `deviceScaleFactor: 2` (width `375px` for mobile or `560px` for modal, height `760px` using `&embed=1&controls=0`) for razor-sharp, consistent portfolio visuals:

| Filename | URL Path | Used In |
| :--- | :--- | :--- |
| `01-home-dark-ios.png` | `/?scenario=home-all-elements&theme=dark&os=ios&embed=1&controls=0` | Hero Center, Dark/Light Split |
| `02-home-light-ios.png` | `/?scenario=home-all-elements&theme=light&os=ios&embed=1&controls=0` | Dark/Light Split |
| `03-home-dark-android.png` | `/?scenario=home-all-elements&theme=dark&os=android&embed=1&controls=0` | iOS/Android Comparison |
| `04-deposit-blik.png` | `/?scenario=deposit-blik&theme=dark&os=ios&embed=1&controls=0` | Hero Left, Local Deposit Strip |
| `05-blik-success.png` | `/?scenario=blik-success&theme=dark&os=ios&embed=1&controls=0` | Local Deposit Strip |
| `06-blik-failed-funds.png` | `/?scenario=blik-failed-funds&theme=dark&os=ios&embed=1&controls=0` | Edge Cases Bento #1 |
| `07-deposit-daily-limit.png` | `/?scenario=deposit-daily-limit&theme=dark&os=ios&embed=1&controls=0` | Edge Cases Bento #2 |
| `08-withdrawal-in-progress.png` | `/?scenario=withdrawal-in-progress-both&theme=dark&os=ios&embed=1&controls=0` | Hero Right, Edge Cases Bento #3 |
| `09-kyc-checklist.png` | `/?scenario=kyc-checklist&theme=dark&os=ios&embed=1&controls=0` | Edge Cases Bento #4 |
| `10-withdrawal-home.png` | `/?scenario=withdrawal-home&theme=dark&os=ios&embed=1&controls=0` | Withdrawal Comparison Left |
| `11-history-detail-withdrawal.png` | `/?scenario=history-detail-withdrawal&theme=dark&os=ios&embed=1&controls=0` | Withdrawal Comparison Right |
| `12-explorer-desktop.png` *(1440×900)* | `/?scenario=home-all-elements&theme=dark&width=560&os=ios` | Design Engineering Wide Shot |
| `13-brand-nordbank.png` | `/?scenario=home-all-elements&brand=nordbank&theme=light&width=375&os=ios&embed=1&controls=0` | 4-Brand Matrix #2 (NordBank) |
| `14-brand-voltplay.png` | `/?scenario=home-all-elements&brand=voltplay&theme=dark&width=375&os=ios&embed=1&controls=0` | 4-Brand Matrix #3 (VoltPlay) |
| `15-brand-aurelia.png` | `/?scenario=home-all-elements&brand=aurelia&theme=dark&width=375&os=ios&embed=1&controls=0` | 4-Brand Matrix #4 (Aurelia) |
