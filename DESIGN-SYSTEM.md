# Cashier design system — “Cash” direction

> This document records the original reference system and its standalone withdrawal flow. For current widget screens and states, use `Cashier/Screens` in Storybook and `src/App.tsx`. The widget is a Polish MF-regulated fiat cashier (BLIK, Przelewy24, Apple Pay, Google Pay, Cards, Express/Standard Elixir & PL IBAN KYC).

A dark cashier system for adding and withdrawing cash, derived from Phantom iOS’s **Adding funds** flow. It is implemented in the existing React/Storybook app and scoped to `.cashier-ds`, so the current cashier can migrate deliberately rather than all at once.

- **Source flow:** Phantom iOS “Adding funds” on Mobbin, 10 screens, used as the visual reference.
- **Storybook:** `Cashier/Design system`, starting at `cashier-design-system--colour`.
- **Reference harness:** [`src/components/cashier-ds/withdraw-cash-flow.tsx`](src/components/cashier-ds/withdraw-cash-flow.tsx).
- **Screenshots:** produced from the Storybook stories.

---

## 1. What this system is — and is not

**It is** the visual and interaction layer for cash deposits and withdrawals: a balance hub, an amount keypad, a payment-method sheet, a review receipt, an in-place processing state, and an in-context success toast. It includes reusable primitives and a runnable withdrawal flow.

**It is not** a live payment integration. Fees, processing time, limits, and the success result are illustrative reference behavior. Production must replace them with provider values and provider state.

**Polish regulated fiat scope.** The live cashier supports regulated PLN fiat rails only: BLIK, Przelewy24, Apple Pay, Google Pay, Cards, Express Elixir, Standard Elixir, and PL IBAN KYC verification.

---

## 2. What the reference actually does

| Screen | Phantom pattern | What the system keeps |
| --- | --- | --- |
| 01 Home | One lavender **Add Funds** action on a true-black canvas | One filled action per surface; a quiet balance card as context |
| 02 Add Funds sheet | Two stacked choice cards, each with an icon, outcome title, and plain-language subtitle | Choice fork as `OptionCard layout="stacked"`; peers, not tabs |
| 03 Amount, empty | A large, muted `$0`; method trigger; quick amounts; keypad | Serif amount display, muted zero, 3-column keypad, quick amounts |
| 04 Amount, filled | Amount turns white; **Review** appears in place; quick amounts remain | Amount is the screen; Review stays anchored above the keypad |
| 05 Method sheet | Bottom sheet over the live amount context; selected method gets a lavender dot | `CashierSheet` + `MethodGroup`; scrim, grabber, selected state |
| 06 Method selected | Sheet closes; trigger updates to the chosen method | Selection commits and closes; focus returns to the trigger |
| 07 Review | Receipt-like summary: Add, Delivery, Payment + fee, **Confirm** | Amount remains visible; fee is a first-class row; total is explicit |
| 08 Processing | **Loading …** in place; no navigation to a dead-end screen | `ActionButton loading` keeps the label meaningful and blocks repeat submission |
| 09 Success | Returns home with a **Funding submitted** toast | In-context `StatusToast`; balance and activity update behind it |
| 10 Funded home | Updated cash balance on the home surface | Balance card + recent activity; the toast is not the only record |

### Adopted
True-black canvas, quiet charcoal surfaces, electric blue as the single action colour, a high-contrast serif money display, generous spacing, bottom sheets, and success that returns to context.

### Adapted
Cashier language (“Add cash”, “Cash balance”, “Cash deposit”), USD/en-US reference data, card/bank transfer as the methods, a dedicated fee row, and a review screen that can be reached with a back action.

### Guarded against
- No implementation labels in widget copy (“demo”, “prototype”, and similar).
- No hidden fees, fake balances, or success state without a corresponding activity row.
- No provider jargon on high-level entry cards.
- No dead-end success screen.

---

## 3. Design principles

1. **The amount is the screen.** The number gets the display face, the largest type, and the most space. Everything else is support.
2. **One filled action per surface.** Lavender is reserved for the next committed step. Secondary actions are surfaces, ghost buttons, or text.
3. **Hierarchy comes from lightness, not shadows or borders.** Every card is a flat `bg-surface-2` fill — the same single card system everywhere. Only floating layers (sheets, toasts, popovers) lift with a shadow.
4. **One outline per surface.** The card is the only stroke. Inside it, controls are fills (`well`, `well-strong` when focused) separated by hairlines — a field never draws its own border, and a bordered field is never nested in a card. The amount is the exception: it is set as type, not boxed, and its label turns `primary` on focus. Wells are translucent ink overlays in both themes (white over dark, black over light), never flat surface hexes: a flat well equal to a surface colour renders pills and chip tracks with no visible fill on that surface, which is exactly the bug the translucent tokens prevent.
5. **Money is white.** Green and red communicate state and direction, never decoration. A balance is not “green” just because it is positive.
6. **Keep the context.** Sheets sit over the amount screen; success returns to the balance with a toast. Users should never lose their place.
7. **Fees before commitment.** The review shows the fee, what it is added to, and the total. Production must not defer a known fee to the provider page.
8. **Outcome-first copy.** “Add cash”, “You receive”, “Total to pay”, “Cash added” — describe what happens, not the machinery.
9. **Accessible by default.** Real buttons, a real input behind the amount display, focus management, visible focus, reduced-motion support, and status announcements.
10. **Tokens are the only colors in chrome.** UI surfaces, text, accents, and glows come from the token set — tints are alpha of a token (`color-mix` on `--primary`, `--success`, `--danger`, `--warning`), never a new hex. Exactly two sanctioned exceptions: official payment brand marks (Apple Pay, Google Pay, Visa, Mastercard, BLIK) keep their mandated colors, and the illustration layer (`payment-icons.tsx` glass marks, bonus art) carries its own full-color palette. Anything else hardcoded is a bug.

---

## 4. Tokens

Tokens live in [`src/styles/cashier-ds.css`](src/styles/cashier-ds.css). Actual values are declared under `.cashier-ds`; the Tailwind theme aliases are declared with `@theme inline`. Outside a `.cashier-ds` subtree, the cashier tokens are intentionally not applied.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `background` | `#0A0A14` | App and widget canvas |
| `foreground` | `#F7F7F8` | Primary copy, money, icons |
| `surface-1` | `#14141F` | Sheets, notices, input plates inside cards |
| `surface-2` | `#1E1E2E` | Every flat card, method rows, toasts |
| `surface-3` | `#2A2A3E` | Hover and pressed surfaces |
| `well` | `rgb(255 255 255 / 0.05)` | Editable controls inside a card: fields, quick amounts, saved-card rows — replaces a border |
| `well-strong` | `rgb(255 255 255 / 0.08)` | Well hover and focus |
| `primary` | `#006EFF` | Selection ring, active accent |
| `primary-foreground` | `#FFFFFF` | Text and icons on blue |
| `button-bg-primary` | `#006EFF` | Filled CTA (solid brand blue; white ink 4.49:1) |
| `accent-soft` | `rgb(0 110 255 / 0.14)` | Selected quick amount |
| `hairline` | `rgb(255 255 255 / 0.08)` | Default separation |
| `hairline-strong` | `rgb(255 255 255 / 0.14)` | Emphasized markers (timeline dots) |
| `muted-foreground` | `#A1A1AA` | Secondary labels and support copy |
| `text-tertiary` | `#71717A` | Chevrons, hints, non-essential glyphs |
| `money-secondary` | `#A1A1AA` | Hero money decimals + currency, hidden-balance dots (display-only) |
| `success` | `#30D158` | Completed, credited |
| `warning` | `#FF9F0A` | Pending, delayed |
| `danger` | `#FF453A` | Failed, declined, destructive |
| `ring` | `#006EFF` | Keyboard focus |

**Paper variant (`.cashier-paper`).** The same components re-skinned on a white
canvas, with every gray a light cool-blue gray anchored on `#F4F7FA` (hue 210):
cards `#F4F7FA`, hover/pressed `#E9EFF5`, wells
`rgb(24 24 27 / 0.05)`/`rgb(24 24 27 / 0.09)`, secondary buttons `#EFF3F7`, hero money secondary `#C6C9CC`. Primary is blue `#006EFF`, used as the solid CTA fill
(white on blue 4.49:1) with `#0053D6` for blue text on blue tints and CTA
hover/active. Status
tokens are the light-safe pair: green `#077B53` (5.29:1), orange `#AD5000`
(5.35:1), red `#CC2E24` (5.27:1) — same roles, all AA on white. Hairlines
become ink at 6%/14%. Preview it in any `Cashier/*` Storybook story with the
toolbar's "Cashier theme" toggle (`dark` default / `paper`).

Contrast, measured against the canvas unless noted:

| Pair | Ratio | Notes |
| --- | --- | --- |
| Foreground on canvas | 19.61:1 | AAA |
| Secondary text on canvas | 7.52:1 | AAA |
| Tertiary text on canvas | 5.08:1 | AA |
| Primary on canvas | 4.42:1 | AA (UI and large text) |
| White on primary | 4.49:1 | AA for large text; the solid `#006EFF` fill is the chosen brand blue |
| Success on canvas | 9.74:1 | AAA |
| Danger on canvas | 5.78:1 | AA |
| Secondary text on surface 2 | 6.22:1 | AA |
| Tertiary on surface 2 | 4.21:1 | **Do not use for body copy**; chevrons and non-text only |
| Money secondary on canvas | 1.66:1 | **Display-only**: 34px hero decimals, currency, placeholder zero, hidden dots; never body copy |

### Typography

The cashier renders in the **platform system font** — SF Pro on Apple platforms via `-apple-system` / `BlinkMacSystemFont`, Segoe UI on Windows, Roboto on Android — with no webfont download for the base widget: the typeface is the one iOS itself uses, so the letterforms match Apple's rendering exactly and nothing loads from a CDN. Brand skins keep their own white-label faces (NordBank IBM Plex Sans, VoltPlay Chakra Petch + Space Grotesk, Aurelia Instrument Serif + DM Sans) layered via `--brand-font-sans` / `--brand-font-display`; the system stack is the fallback under each. **IBM Plex Mono** (`@fontsource/ibm-plex-mono`, 400/500 with slashed zero `"zero" 1, "tnum" 1`) carries transaction IDs, Polish IBANs, and PESEL inputs. All text renders with `-webkit-font-smoothing: antialiased`, and all currency amounts, balances, limits, and OTP digits enforce `font-variant-numeric: tabular-nums`.

Unified zinc ink palette (light `.cashier-paper`): primary `#18181B`, secondary & section labels `#71717A`, tertiary captions & muted decimals `#A1A1AA` (dark `.cashier-ds`: `#F4F4F5` / `#A1A1AA` / `#71717A`). Hero money secondary — the 34px decimals + currency code beside a hero value, plus hidden-balance dots and the empty amount placeholder — uses the cool hue-210 gray `#C6C9CC` on paper (`#A1A1AA` on dark): display-only, ~1.7:1, never for body copy.

| Role | Utility | Face | Size / line / tracking | Weight |
| --- | --- | --- | --- | --- |
| Display money | `.type-money-xl` | System (SF Pro) | `clamp(42px, 12vw, 56px)` / `1.05` / `-0.015em` | `600` |
| Hero balance | `.type-money-lg` | System (SF Pro) | `34px` / `1.1` / `-0.015em` (`PLN` same size as value, `money-secondary`) | `600` |
| Screen / sheet title | `.type-title` | System (SF Pro) | `20px` / `26px` / `0em` | `600` |
| Top header & result title | `.type-headline` | System (SF Pro) | `17px` / `22px` / `-0.01em` | `600` |
| Card / row title | `.type-body-medium` | System (SF Pro) | `15px` / `20px` / `-0.006em` | `500` |
| Primary CTA | `ActionButton` | System (SF Pro) | `17px` / `22px` / `-0.01em` (Apple's negative-tracking convention for text sizes) | `500` (segmented tabs: `13px`/`600` active, `500` inactive) |
| Section label | `.type-section-label` | System (SF Pro) | `13px` / `18px` / `0em` (`#71717A`, `8px` bottom gap) | `500` |
| Subtitle & helper | `.type-subtitle` | System (SF Pro) | `13px` / `1.35` / `0em` (`#71717A`) | `400` |
| Micro caption & limit | `.type-caption` | System (SF Pro) | `12px` / `1.4` / `0em` (`#71717A`) | `400` |
| Monospace data | `.type-mono` | IBM Plex Mono | `12px` / `18px` / `+0.01em`, slashed `0` | `400` / `500` |

**Scale rungs only — no half-pixel sizes.** Type sizes come from the integer ladder `11 / 12 / 13 / 15 / 17 / 20 / 22 / 28 / 34 / 56px` (`type-micro` → `type-money-xl`), following the iOS type scale: `34` Large Title (hero balance), `28` Title 1 (keypad digits), `22` Title 2 (boxed field values, code cells, card money), `20` Title 3 (screen/sheet titles), `17` Body (CTAs, headline, field values), `15` Subheadline (row titles, helpers), `13` Footnote (controls, segmented tabs, subtitles), `12`/`11` Captions. Values like `11.5px`, `13.5px`, or `14.5px` are forbidden: pick the nearest rung. Controls and segmented tabs sit at `13px`, badges and captions at `12px`, row titles at `15px`, CTAs and field values at `17px`. The only sanctioned off-ramp text is the wallet lockups (Apple Pay `17px`, Google Pay `16px`), which follow brand-issuer artwork, not our ladder. Weight follows the iOS discipline: `400` for content and helpers, `500` for row titles, section labels, and every button label, `600` reserved for screen/sheet titles, headers, active segmented tab labels, and money — body copy never goes semibold. Button hierarchy comes from fill and colour, never from weight: no button label is heavier than `500`.

Money surfaces use `<MoneyText />` for consistent internal hierarchy: whole digits carry full contrast; on hero displays the decimals and currency code run at the value's own size and weight in the dedicated `money-secondary` gray (`#C6C9CC` on paper, `#A1A1AA` on dark — cool hue-210 gray, display-only), receipt (`xl`) displays scale them down, and withdrawals use the true typographic minus sign (`−`, `U+2212`). Brand skins map the token into their own gray family — NordBank/VoltPlay/Aurelia set it to their muted (dark) and tertiary (paper) grays; NovaBet keeps the base value.

Money uses `Intl.NumberFormat` with `currencyDisplay: "narrowSymbol"`, except PLN which always uses `"code"` so entry and receipt share one affix (`10 PLN`, `10,50 PLN`). Whole amounts never pad `,00` anywhere — entry, review, receipts, and balances all drop cents on whole values (`250 PLN`) and show them only when they exist (`250,50 PLN`).

### Space and shape

- **4px spacing grid** (Tailwind `--spacing: 0.25rem`): use integer steps (`4 / 8 / 12 / 16 / 20 / 24px`) — zero arbitrary `14px` / `10px` or half-step card paddings.
  - Screen horizontal gutters: `20px` (`px-5`).
  - Between major sections (Hero ↔ Pending withdrawals ↔ Bonus ↔ Recent deposits ↔ Methods): `20px` (`gap-5`).
  - Section label → content (all sections, including horizontal strips): `8px` (`gap-2`).
  - Stacked sibling cards / chips / actions: `8px` (`gap-2`).
  - Standard card padding: `16px` (`p-4`) for panels/receipts/notices; `16px × 12px` (`px-4 py-3`) for compact interactive rows (`MethodRow`, `ExtendableStatusBar`, `WelcomeBonusOffer`, `StatusToast`).
- **Unified concentric radius ladder** (`src/styles/cashier-ds.css`):
  - `--radius-sheet`: `24px` (`rounded-sheet` / `rounded-t-sheet`) — desktop widget shell & bottom sheets.
  - `--radius-card`: `16px` (`rounded-card`) — every card, grouped list, notice, receipt, and form panel (inner concentric border: `calc(var(--radius-card) - 1px)`).
  - `--radius-control`: `12px` (`rounded-control`) — inputs, sheet pickers, OTP code cells, keypad keys, limit banners, nested progress boxes.
  - `--radius-chip`: `8px` (`rounded-chip`) — express brand pill boxes (`40 × 28px` and `48 × 40px`), square checkboxes. The main-widget brand chip is the 46 × 28px full-round `PaymentChip`.
  - `--radius-badge`: `6px` (`rounded-badge`) — `18+` compliance badge and micro tags.
  - `rounded-full` — primary/secondary pill buttons, segmented tabs, quick-amount chips, switches, status pills.
- Sheet: top corners `24px`, maximum height 86% of the widget.
- **One card system.** Every card, panel, grouped list, notice, receipt, empty state, and status row is the same thing: a flat `bg-surface-2` fill (light `#F4F7FA` (cool blue-tinted gray) on the white canvas; dark `#1E1E2E` on `#0A0A14`) with `rounded-card` — never a border, ring, or shadow. Hover states lighten the fill (`hover:bg-surface-3` or its translucent variant), they never lift. Deliberate exceptions, and only these: the dashed “add destination” ghost button (dashed border signals *add*), and semantic fills that replace neutral gray (`bg-warning-surface`, `bg-danger-surface`, success-tinted upload panels).
- **Where borders still live:** standalone controls on the canvas (icon buttons, inputs, segmented triggers, logo chips needing a white plate) and floating layers. Inside a filled card, controls are defined by fill contrast alone: white `bg-surface-1` buttons/chips in light, `bg-surface-3` in dark — no shadow, no ring. Inputs are wells (`bg-well`) on the canvas and `bg-surface-1` inside filled cards.
- Depth: no elevation on cards, rows, chips, or buttons at rest — in either theme. Every shadow in the widget reads one theme-scoped elevation token and appears only on floating layers — no ad-hoc values:
  - `--toast-shadow` — floating toasts.
  - `--shadow-popover` — popovers and floating menus.
  - `--shadow-sheet` — bottom sheets lifting off the canvas.
  - `--shadow-scrim` — content raising above a bottom sheet or scrim, and the sticky header bar once scrolled.
  - `--shadow-soft` / `--shadow-medium` — reserved for brand overrides and legacy floating contexts; never on in-canvas cards.

#### Height scale

Every control height is a multiple of the 4px base; one rung per role. Nothing sits between rungs.

| Height | Role | Used by |
| --- | --- | --- |
| 4px | Atom | sheet grabber |
| 32px | Small control | small inputs, small selects, method icon wells |
| 36px | Compact chip | quick-amount chips, preset chips, `ActionButton sm`, paired sheet actions, balance pill action |
| 44px | Standard control | icon buttons, header actions, history close, method row mark, `ActionButton md`, direction tabs (segmented) |
| 50px | Primary CTA | `ActionButton lg`, ExpressPay buttons, full-width primary CTAs |
| 56px | Primary control | text fields, selects, triggers, keypad keys (delete included) |
| 64px | Chrome | widget header |

- Buttons follow the iOS capsule ladder: a 50px primary CTA with a 17px medium (`500`) label, 44px standard actions with 17px labels, and 36px compact chips with 13px labels. Every action button is a capsule (radius = half its height); rect radii belong to cards, list rows, and keys only.
- Primary controls (fields, selects, triggers, keypad keys) share one 56px height at a 17px value size — a field never looks small next to a total.
- Icon-only buttons are 44px (`size-11`); compact chips sit at 36px.
- Brand payment marks: every mark sits in the shared 46 × 28px full-round white `PaymentChip`. Tabler plates share one 100×60 viewBox but each wordmark covers a different fraction of it, so a single uniform plate height renders some logos tiny — plate heights are therefore **per logo**, tuned so every glyph spans up to ~30px wide and ~14px tall inside the chip, leaving at least ~6px breathing room between the glyph and the pill edge (a documented exception to the height ladder, not spacing). The chip has no inner padding and no max-size caps; oversized plates clip centred behind `overflow-hidden`, seamless because light-variant plates are white on the white chip. Plate heights: blik 30, p24 25, visa 28, mastercard 23, trustly 27, paysafecard 26, applepay 27, googlepay 25, skrill 28, neteller 22, sepa 25 (plate width = height × 5/3; Revolut is a wordmark file at 17px tall). Compact 28px circle marks scale these at 2/3; the express `MethodLogoPill` reuses the same base sizes (md 1:1 with the chip, sm ×0.72, lg ×1.17). Keep in sync with `MethodMark` / `MethodCircleMark` in `src/App.tsx` and `MethodLogoPill` in `src/components/express-cashier-copy.tsx`.

### Motion

- Colour and transform transitions: 150ms.
- Sheet entrance: 300ms slide-up; toast: 200ms fade/slide.
- Press feedback, exactly two values: `active:scale-[0.99]` for full-width rows and cards, `active:scale-[0.985]` for controls (buttons, chips, tabs). Nothing else.
- Loading uses a spinner plus the text label; the spinner is not the only signal.
- Under `prefers-reduced-motion: reduce`, animations and transitions collapse to 0.01ms and smooth scrolling is disabled. The spinner stops; the “Processing…” label remains.

---

## 5. Components

All primitives are in [`src/components/cashier-ds/primitives.tsx`](src/components/cashier-ds/primitives.tsx). Each component is a small, typed React function; there is no hidden provider or context requirement.

| Component | Responsibility | Key behavior / notes |
| --- | --- | --- |
| `CashierShell` | Full-page reference wrapper | Applies `.cashier-ds`, centres the surface, full-bleed on mobile |
| `CashierSurface` | The bounded widget | 400px max width, 32px radius on desktop, label for the region |
| `CashierHeader` | Screen chrome | Optional back/close plus leading/trailing slots; 44px action slot; truncating title; close stays trailing whenever a back, leading or trailing action exists, otherwise leading. Method identity in the title is never microscopic: BLIK screens carry the full-size brand mark as the title visual (screen-reader title stays "BLIK"); other methods pair the name with a full-size chip mark, never the old 0.62-scaled 20px badge |
| `IconButton` | Small circular action | 44px target, accessible label, focus ring |
| `ActionButton` | The committed action | `primary`, `secondary`, `ghost`, `danger`; `lg`/`md`/`sm`; loading state |
| `AmountDisplay` | Money display | `aria-live="polite"`; optional invisible input overlay; muted zero |
| `AmountKeypad` | Digits, decimal, delete | 3-column grid; 56px targets with 28px digits; real buttons |
| `CodeInput` | BLIK / OTP code entry | Segmented digit cells (two groups of three, 44px tall, 22px digits, near-square proportion) with one invisible input capturing keys, paste, and SMS autofill; quiet 13px label above, `Paste`/clear affordance on the label row; focused cell shows the primary ring, error turns the cells danger |
| `QuickAmounts` | Preset amounts | `aria-pressed`; soft-blue selected state; never a second filled action |
| `OptionCard` | Entry choice fork | `row` for compact lists, `stacked` for the entry sheet |
| `BalanceCard` | Balance context | Optional pill action (used by the general “Add funds” pattern) |
| `MethodTrigger` | Opens the method sheet | Chrome-free row: method name + chevron |
| `MethodGroup` | Radio group for methods | Arrow keys move focus; Home/End jump; Enter/Space select |
| `MethodRow` | A payment method | `role="radio"`, `aria-checked`, selected dot, 44px icon |
| `CashierSheet` | Bottom sheet | `role="dialog"`, `aria-modal`; focus moves in; Tab is trapped; Escape closes; focus returns |
| `SummaryList` / `SummaryRow` | Review receipt | Semantic `dl`; label/value rows; optional detail and emphasis |
| `StatusToast` | In-context status | `role="status"` or `alert`; success/warning/error tones |
| `InlineNotice` | Persistent explanation | Neutral/warning/danger; for fees, network warnings, or state |
| `EmptyState` | Quiet zero-data state | Says what will appear; optional next action |

The interactive flow in [`withdraw-cash-flow.tsx`](src/components/cashier-ds/withdraw-cash-flow.tsx) composes these primitives into the withdrawal path: hub → destination → amount → review → processing → home-with-toast, with the method sheet layered over amount and review. Deposits live in the widget (`src/App.tsx`) on the same primitives.

### Money helpers

[`money.ts`](src/components/cashier-ds/money.ts) contains:

- `formatMoney(value, currency, locale, options)` for display values.
- `formatAmountInput(raw, symbol)` for the live amount display.
- `sanitizeAmountInput(value)` for typed input.
- `parseAmount(raw)` for numeric state.

The withdrawal flow is fixed to PLN/pl-PL. Before shipping another locale, replace the hard-coded `currency` and `locale` in `WithdrawCashFlow` and check decimal separators, grouping, and the currency’s minor-unit rules.

---

## 6. Patterns

### 6.1 Cash hub

**Structure:** screen title, balance card, one full-width **Add cash** action, “Recent activity” section, empty or populated deposit list.

**Rules:**
- The balance is the context, not the hero. The action is the hero.
- The empty activity state says what will appear here; it does not invent a transaction.
- Once a deposit succeeds, add a real activity row with direction, method, and amount.
- The success toast is temporary; the activity row is the durable record.

### 6.2 General “Add funds” fork

**Structure:** a balance card with an **Add funds** pill opens a sheet titled “Add funds”. The sheet has two stacked `OptionCard`s:

- **Add cash** — “Use BLIK, card, or bank transfer…”
- **Withdraw cash** — “Send funds to your verified Polish bank account…”

**Rules:**
- Two choices maximum at this level.
- Peer actions share equal visual weight.
- Each subtitle says where the money comes from or goes.
- Do not show provider jargon here.
- Closing the sheet returns to the balance, not a blank state.

This is the pattern shown in `EntryPattern`. The live deposit flow in `src/App.tsx` is cash-specific; the fork remains a composition pattern rather than a required step.

### 6.3 Amount entry

**Structure:** close/back header, centered serif amount, method trigger, quick amounts, **Review**, keypad.

**Rules:**
- Zero is muted; a valid amount is white.
- Review is disabled until the amount is within provider limits. Reference: `$1` minimum, `$5,000` maximum.
- Maximum two decimals. The keypad prevents a third fraction digit and ignores further digits after nine characters.
- Quick amounts are a shortcut, not a mode; editing the amount clears the selected state unless it still matches.
- The amount block is vertically centred in the space above the controls so the number does not sit stranded under the header.
- Tapping the amount focuses a real, transparent input with `inputMode="decimal"`; keyboard users can type, paste, or use the keypad.
- The amount is announced politely. The error is linked with `aria-describedby` and announced with `role="alert"`.

### 6.4 Method sheet

**Structure:** scrim, grabber, 22px title, 44px close, radio rows.

**Rules:**
- The sheet opens over the amount screen; the dimmed amount remains visible as context.
- The selected method gets an blue dot and a subtle blue ring; unselected rows get a chevron.
- Arrow keys move focus within the group; Home/End jump to the ends; Enter/Space commits and closes.
- Escape and the scrim close the sheet; focus returns to the trigger.
- No “Apply” button. A method selection is a single-choice action; adding a second confirmation would be redundant.
- Keep method descriptions factual (“Visa or Mastercard”, “Instant bank transfer”) and free of unverified speed or approval promises.

### 6.5 Review

**Structure:** back/close header, amount display, receipt rows, **Confirm** anchored at the bottom.

**Rules:**
- Show **You receive**, **Payment method**, **Fee**, and **Total to pay**.
- The fee belongs next to the method that incurred it; never reveal a known fee only on the provider page.
- Use the same currency and precision as the amount screen. The reference shows decimals on review only when the amount has them.
- Confirm is the only filled action. Back is chrome; close is a chrome action.
- If the amount is invalid or the method is unavailable, keep the user on the amount screen and explain why.

### 6.6 Processing

**Structure:** the same review screen, with Confirm replaced by a disabled, in-place **Processing…** button and spinner.

**Rules:**
- Do not navigate to a spinner-only screen; keep the amount and receipt visible.
- Disable repeat submission and the close/back actions while the request is in flight.
- Announce busy state with `aria-busy`; keep the visible label meaningful.
- When the request resolves, either return to the hub with a success toast or keep the user in context with a pending/failed notice that states whether anything was charged.

### 6.7 Success

**Structure:** return to the cash hub; show a success toast at the top; update the balance and recent activity.

**Copy:** “Cash added” / “Your new balance is $250.50.” The activity row reads “Cash deposit”, “Today · Bank transfer”, “+$250.50”.

**Rules:**
- The toast is not the only confirmation. The balance and activity row must reflect the result.
- Do not show a success state if the provider has only accepted the request; use “Payment pending” with a clear next step.
- Auto-dismiss is a convenience, not a guarantee. If the result is important, keep a durable record in activity.
- Do not animate the balance count-up. The final value should be legible immediately.

### 6.8 Empty and error states

- **Empty:** say what will appear and keep the next action within reach. Never fill the space with a fake value.
- **Inline error:** explain the specific problem and whether money moved. Use `InlineNotice` or the amount error; use `role="alert"` for errors.
- **Toast:** use for transient confirmation, not for errors that require a decision.
- **Disabled:** `ActionButton` uses a reduced-opacity state and removes pointer events. Do not rely on colour alone; the label and context explain why the action is unavailable.

### 6.9 Withdrawal flow

**Structure:** the withdrawal hub shows the available balance and a single **Withdraw cash** action. The amount screen shows the available balance as the limit; the method sheet offers bank transfer and card; the review shows **You withdraw**, **Destination**, **Fee**, and **Total deducted**; success returns to the hub with a toast and deducts the amount plus fee.

**Rules:**
- The balance is the hard limit; the user cannot withdraw more than `balance - fee`.
- The fee is always shown before Confirm and is added to the total deducted.
- The destination is a verified Polish bank account (PL IBAN) or saved card.
- Success reduces the balance by `amount + fee` and leaves a durable activity row.
- Failed, canceled, and expired states state that nothing was deducted.
- **Pending withdrawal actions (always 2 buttons):** every pending withdrawal — whether **In review** or **Processing**, in the Withdraw hub (`Pending withdrawals`), Transaction History, or Withdrawal Status screen — always shows both **Cancel withdrawal** and **Contact support**. Tapping **Cancel withdrawal** runs the live check in the confirmation sheet and reports when the payout has already been sent and can no longer be stopped.

---

## 7. Content rules

### Interface copy

- **Outcome-first:** “Add cash”, “Cash balance”, “You receive”, “Payment method”, “Fee”, “Total to pay”, “Cash added”.
- **One pay disclosure:** deposit CTA labels carry the amount; a centered line above the CTA renders only when it adds information the label doesn't — `You pay {total} · Fee {fee}` when a rail charges a fee, and the `+{bonus}` chip when a bonus is active. At zero fee with no bonus, nothing renders above the CTA: "No fee" is already stated on the method row and the limit line. The rule is identical in the main flow (all methods) and the repeat sheet, which mirrors the main flow's form card — an always-editable amount zone and a method-confirmation zone divided by a hairline, with no review/edit mode switching. Card repeats carry the charged card's identity as the sheet-header lockup: the brand mark on its white plate with the `••••` last 4 centred beneath it — a security-code input never appears without the card it belongs to. The lockup renders in a hero header, not the 56px title bar: 20px above the chip, 4px between chip and number, 12px below the number, with the header glow stretched to match — the mark is never crowded against the sheet edge.
- **Quiet labels:** form labels are muted 13px secondary text — they name the field, the white 17px input value carries the voice. Full-bright text is reserved for section titles, money, and the committed action.
- **Hints state constraints, not balances.** The limit hint under an amount field reads `Min X · Max Y` (max already clamped by any remaining daily budget). Responsible-play budget state — remaining out of total, reset at midnight — never renders inline; it lives one tap away behind the ⓘ popover and in Responsible play.
- **Centered amount hero.** In card amount zones (deposit, repeat, withdrawal), the plain amount variant centres the group: quiet label above, 34px value with its currency code beside it at the same size on the shared baseline (`money-secondary`), constraint hint centred below. The hero gets even 6px air above and below (label → value and value → hint both `gap-1.5`), so the big digits sit optically centred in their group. The input auto-sizes to its digits (tabular `ch` width) and clicking anywhere in the group focuses it. The value never splits from its currency across the row.
- **Compact status screens.** The payment-status screen answers three things at a glance — state, amount, what happens next — and nothing else. EVERY state — pending, success, unknown, failed, canceled, expired — uses the same Cash App/Monzo/MoonPay amount-led hero, so the screen never changes anatomy between good and bad news: the 40px tone badge and the amount at the 22px Title-2 rung form the mark — the single bold head, the money stays visible whatever the news — followed by one tight caption block: the title as a muted 15px caption (the h2) and, one rung below it, at most one action line and one short muted fact (live BLIK countdown, "Approve in your banking app", the green success fact, "Nothing was charged.", "Insufficient funds.", "Don't pay again.", an arrival ETA) — supporting lines always sit on the 13px subtitle rung, never the same 15px as the title, so the title reads as the head of the block and the facts as footnotes to it. There is no emphasis line and no hero paragraph — hero copy is one short fact at most, every hero line is full-width centered (never a narrower max-width wrapper mixed in), and recovery instructions live in the footer buttons, the timeline, and the 13px footnote (the "nothing has been charged yet — we'll keep checking" reassurance sits there, MoonPay-style), never stacked in the hero. When a failed payment was charged, the charged warning is the InlineNotice above the card, not hero copy. Below the hero, one MoonPay-style transaction card (`TransactionTabsCard`) replaces the old stacked timeline + receipt cards: it opens straight onto a full-width sm segmented pill pair in its neutral variant (ink active pill on the well track — never primary blue, which carries no status meaning; the track spans the card's content area, MoonPay-style — never a narrow floating island) — **Status** carries the live timeline, **Details** carries the bare receipt rows. No card header line: the timeline already says which step we're on and the hero already says what to do next, so a "Step 2 of 3: Confirm in bank app" title would duplicate both. Status is selected by default, and a live BLIK countdown replaces the `Expires` receipt row. The footer never carries a full-width CTA on pending screens — cancel and Contact support render as centred ghost sm actions. Withdrawal status screens carry the SAME footer pair on every state — Cancel first (primary sm), Contact support second (ghost sm) — instead of state-specific primary/secondary actions; the cancel sheet itself reports when a transfer has already been sent and can't be stopped, so the button never promises more than the check allows. Deposit pending keeps the centred ghost pair (danger-tinted cancel), and non-pending deposits keep their contextual primary (Try again / Choose another method / Back to game). The status palette follows the **one-accent-per-screen** rule: exactly one accent color appears, always matching the hero badge's tone — orange on pending (badge + live timeline dot), green on success (badge only), red on failed (badge + the failed step's x). Timeline connectors are neutral hairlines, completed steps are neutral surface-3 checks (the glyph says "done", color doesn't have to), the card carries no tone ring, the tab pair is neutral ink, and destructive red is reserved for the cancel action alone.
- **One control height:** text inputs, selects, and keypad keys are all 56px tall with 17px values — a field never looks small next to a total. Buttons follow the iOS capsule ladder: 50px primary CTA (`ActionButton lg`, ExpressPay), 44px standard actions, 36px compact chips.
- **Plain language:** “Use a card or bank transfer”, not “Initiate a fiat on-ramp”.
- **No implementation labels:** do not put “demo”, “prototype”, “mock”, or similar words in the widget.
- **No unavailable-address copy:** never show “No deposit address available” or tell the user a QR/address is unavailable.
- **Prototype data:** the prototype may show an illustrative address and QR. Production must replace them with real provider data and must not present nonfunctional data as usable.
- **No unsupported promises:** do not promise instant approval, zero fees, or guaranteed arrival unless the provider contract guarantees it.

### Money copy

- Label the outcome, not the mechanism: “You receive” and “Total to pay” beat “Debit amount” and “Gross”.
- Receipts are label + value only; fee detail lines add a second row and bloat the card.
- Match the precision across amount, fee, and total.
- Use the currency's narrow symbol in UI and the full code in provider/debug contexts — except PLN, which uses the code everywhere (`10 PLN`, `10,50 PLN`) so entry and receipt never mix `zł` and `PLN`.
- Do not use a negative sign for a deposit in the activity list; use a positive amount and a deposit icon/direction.

### Status vocabulary

| State | Use | Copy pattern |
| --- | --- | --- |
| Success | Provider confirms the credit | “Cash added” + new balance |
| Pending | Request accepted, credit not final | “Payment pending” + what happens next |
| Delayed | Provider or bank is slow | “Still processing” + expected next step |
| Failed | Declined or errored | “Payment declined” + whether anything was charged |
| Unavailable | Method/rail not offered | Explain the alternative; do not silently hide the method |

---

## 8. Accessibility

### Semantics

- The widget is a labelled `section`; screen titles are `h1`; section headings are `h2`.
- The amount display is `aria-live="polite"` and `aria-atomic="true"`.
- The visible number is backed by a real input with a label, hint, and error association. The input is transparent but focusable and typeable.
- Quick amounts use `aria-pressed`; methods use `role="radio"` and `aria-checked` inside a labelled `radiogroup`.
- The sheet is a labelled `role="dialog"` with `aria-modal="true"`.
- Toasts use `role="status"` with polite announcement; error toasts use `role="alert"` with assertive announcement.
- Decorative icons are `aria-hidden`; icon-only buttons have accessible names.

### Keyboard

- Every action is a native button; no clickable `div`s.
- Amount input: type digits and a decimal separator; keypad buttons are focusable and labelled.
- Method group: Arrow keys move focus, Home/End jump, Enter/Space select and close.
- Sheet: focus moves into the dialog on open; Tab cycles inside; Escape closes; focus returns to the trigger.
- Visible focus: 2px blue ring with a 2px offset on controls; the amount wrapper uses a focus-within ring.
- Touch targets: 44px icon buttons and close; 56px keypad keys. Compact chips are 36px high.

### Motion and contrast

- Reduced motion is handled at the `.cashier-ds` scope.
- The primary action, body text, secondary text, success, and danger all meet AA or better on the canvas.
- `text-tertiary` on `surface-2` is 4.21:1; keep it to chevrons, separators, and non-essential glyphs. Use `muted-foreground` for any supporting sentence.
- Do not use colour as the only signal for selection or status; pair it with a dot, icon, label, or text.

### Integration notes

- The reference sheet traps Tab and marks itself `aria-modal`, but the background is not made `inert`/`aria-hidden` by the primitive. In a full application, make the background inert while the sheet is open so screen-reader virtual navigation cannot escape it.
- The success toast auto-dismisses after five seconds. For critical outcomes, keep the activity row and consider a persistent status surface.
- Test with a keyboard only, VoiceOver/NVDA, 200% zoom, and reduced motion. Test long method names and large amounts before shipping.

---

## 9. Implementation and adoption

### File map

| Path | Purpose |
| --- | --- |
| `src/styles/cashier-ds.css` | Tokens, theme scope, reduced-motion overrides |
| `src/components/cashier-ds/primitives.tsx` | Reusable primitives |
| `src/components/cashier-ds/withdraw-cash-flow.tsx` | Interactive withdrawal flow |
| `src/components/cashier-ds/money.ts` | Money formatting and input helpers |
| `src/stories/design-system.stories.tsx` | Storybook documentation and specimens |
| `src/index.css` | Loads IBM Plex Mono + the design-system stylesheet |
| `.storybook/preview.tsx` | Applies `.cashier-ds` to all `Cashier/*` stories; full-bleed for Screens and Design system, padded for docs stories |

### Scoping

The theme is intentionally scoped:

```tsx
import { CashierShell } from "@/components/cashier-ds/primitives"
import { WithdrawCashFlow } from "@/components/cashier-ds/withdraw-cash-flow"

<CashierShell>
  <WithdrawCashFlow />
</CashierShell>
```

`CashierShell` applies `.cashier-ds`. To migrate an existing screen, wrap only that subtree; do not move the token declarations into `:root` until every consumer is ready, because they override core shadcn variables such as `--background`, `--primary`, and `--ring`.

In Storybook, all `Cashier/*` stories already render inside `.cashier-ds` via the preview decorator. That means Foundations, Controls, Payment components, Screens, and Deposit progress inherit the black canvas, blue action, and serif money tokens without rebuilding their layout. `Cashier/Screens` and `Cashier/Design system` are full-bleed; the docs stories keep a padded canvas.

The live cashier in `src/App.tsx` is built with the same primitives: `CashierSurface` shell, `CashierHeader`, `MethodGroup` + `MethodRow` selection, `CurrencyAmountField` + `QuickAmounts`, `SummaryList` receipts, `StatusToast` status, and `ActionButton` primary actions. Transaction history uses DS cards with a direction icon whose color follows the status (green = completed, yellow = pending, red = failed, gray = canceled/expired) and a two-column row: method + status pill on the left, amount + right-aligned date on the right. Failed and canceled/expired amounts are struck through; failed amounts are red, canceled/expired amounts are muted. Overline month headers, filter chips. An expanded row shows only what the header doesn't: a flat `StatusToast` banner for states needing guidance (`Payment pending`, `Checking payment`, `Payment failed`) — rendered one surface lighter (`surface-3`) with no shadow, since it sits inside the card rather than floating over the canvas — a one-line muted fee fact (`Fee PLN 7.50 · Total PLN 257.50`) wherever a fee applies, the Transaction ID, and actions (`View full receipt` / `Contact support`). The expanded trigger squares its bottom corners so header meets body on a clean hairline with no notch. Terminal states get no banner; the header badge is the illustration. Hairlines separate header, body, and reference — never borders or inner shadows, per the reference. Full amounts receipt and timeline live only on the dedicated Review and payment-status screens. `EmptyState` covers empty states — no blue text links. Pending deposits with `expiresAt` show a live mm:ss countdown in the expanded row and flip to `expired` on their own when the deadline passes; while pending, the status screen carries the deadline inside its transaction card — as an `Expires` receipt row, or as the hero's live countdown line for BLIK (which replaces the row instead of duplicating it) — and the collapsed row surfaces `Expires m:ss` next to the status pill so urgency is visible before expanding. The filter chip for failed/canceled/expired reads **Failed** — and failed rows with `chargeState: "not_charged"` clarify `(nothing charged)`. Cancelable pending deposits open the cancel sheet straight from the expanded row (`View full receipt` opens the full timeline).

### Provider integration points

1. Replace `demoMin`/`demoMax`/`demoFeeRates`, `currency`, and `locale` in `App.tsx` and `WithdrawCashFlow` with provider/config values.
2. Replace the `setTimeout` in the processing effect with the provider request. Keep the user on the review screen while it is pending.
3. Map provider states to success, pending, delayed, failed, and unavailable. Do not infer success from an HTTP 200.
4. Keep the fee and total calculation server-authoritative. The client values are for preview; the provider’s final amount wins, and any mismatch needs an explicit state.
5. Add analytics at the same boundaries as the visible states: method sheet opened, method selected, review shown, confirm submitted, result received. Do not log full PAN, IBAN, or other sensitive values.

### Storybook

Stories are under `Cashier/Design system`:

- `Colour`, `Typography`, `Space and Shape`, `Actions`
- `Amount Entry`, `Choice Cards`, `Payment Methods`, `Sheet`
- `Review`, `Feedback`, `Empty States`
- `Entry Pattern`, `Withdrawal Flow`

The withdrawal flow story is the fastest way to exercise the complete withdrawal path. The static Storybook build is produced by `pnpm build-storybook`.

---

## 10. Verification

Run:

```bash
pnpm typecheck
pnpm exec eslint src/components/cashier-ds src/stories/design-system.stories.tsx
pnpm build
pnpm build-storybook
```

At the time of writing:

- `pnpm typecheck` passes.
- `pnpm build` passes.
- `pnpm build-storybook` passes.
- ESLint passes on `src/components/cashier-ds` and `src/stories/design-system.stories.tsx`.
- Repository-wide `npm run lint` passed on 18 November 2026.

Browser interaction checks performed against the withdrawal flow:

- Keyboard amount entry and decimal handling.
- Comma sanitisation.
- Method sheet focus entry, Tab trap, Escape close, and focus return.
- Arrow-key method focus and Enter selection.
- Successful cash flow through processing and back to the hub with a toast and activity row.
- Reduced-motion rendering.
- Storybook static build served locally for screenshot capture.

---

## 11. Known limitations and open work

- **Reference access:** the exact supplied Mobbin flow URL redirected to login in the in-app browser. The analysis used the closest authenticated Mobbin “Adding funds” result (`87368582-67da-4ae7-9f20-73b85432f14f`, 10 screens) as the visual source of record.
- **Fees and timing are illustrative.** The card fee (3%), bank fee (2%), min/max, and 1.1s processing delay are reference values, not production policy.
- **Withdrawal flow uses PLN/pl-PL.** Currency and locale are fixed in that harness. Locale-aware minor units, decimal separators, and RTL layouts are not implemented.
- **Widget integration:** `src/App.tsx` uses cashier design-system primitives. The standalone withdrawal flow runs on the same primitives.
- **No backend and no persistence.** Balances and activity reset on reload.
- **No committed end-to-end suite.** The interaction checks above were run against the local Storybook build; there is no Playwright project checked into the repository.
- **Sheet background isolation:** Tab is trapped, but background content is not inert for screen-reader virtual navigation. Add `inert`/`aria-hidden` at integration time.
- **Focus ring on the hidden amount input:** the ring is intentionally visible for keyboard focus, but it is visually prominent around the large number. Keep it for accessibility unless a user-tested alternative provides an equally clear focus indicator.
- **Validation:** rerun lint and build checks after changes.
- **Visual regression:** screenshots are captured manually; there is no automated image-diff gate.

---

## 12. QA checklist for a new cashier screen

- [ ] Is there exactly one filled blue action?
- [ ] Is the amount the largest element, and is money white?
- [ ] Does the amount input work by keyboard, keypad, and paste?
- [ ] Are min/max and decimal rules visible when violated?
- [ ] Is the fee shown before Confirm, with its effect on the total?
- [ ] Does the method sheet move focus in, trap Tab, close on Escape, and return focus?
- [ ] Can every interactive element be reached and operated by keyboard?
- [ ] Does the sheet background become inert in the host app?
- [ ] Are success, pending, delayed, failed, and unavailable states distinguishable without colour alone?
- [ ] Does success leave a durable balance/activity record, not just a toast?
- [ ] Are simulated balances, fees, limits, or transactions clearly separated from production data? In production they must come from the PSP.
- [ ] Is any implementation label (“demo”, “prototype”, “mock”) visible in the widget? Remove it.
- [ ] Does the screen survive long names, large amounts, zero items, and non-Latin text?
- [ ] Does it respect reduced motion and 200% zoom?
- [ ] Do the tokens stay inside `.cashier-ds` until the migration is deliberate?

---

## 13. Skin accents — Aave-inspired (default skin)

Applied on top of the core system and scoped to the default / NovaBet skin (`[data-brand="novabet"]` or unbranded `.cashier-ds`); NordBank, VoltPlay, and Aurelia keep their solid brand fills.

- **Plain ink money.** All money digits render in the plain foreground ink (`text-foreground`) in every size, theme, and brand — no gradients or tinted strokes. Only the quiet parts step back in colour: decimals + currency on heroes use `money-secondary`, receipts keep the tertiary tint.
- **Solid CTA, no shadow.** Primary actions (`ActionButton primary`, the balance pill action, ExpressPay buttons) sit on a solid `--button-bg-primary` fill (`#006EFF`, no gradient) with no shadow or glow — flat at rest in both themes, per the no-elevation rule. Hover and active use `--button-bg-primary-hover` (`#0053D6`); disabled keeps the solid fill and fades the whole button to 45% opacity (iOS disabled convention — never a gray pill). White ink on the fill is 4.49:1, AA for large text. A CTA carries one action label only — never embedded data chips (amounts, balances, fees); those live in the pay-disclosure line or the receipt. Every button label — primary, secondary, support, ghost, danger, chips, and pills — renders at weight `500`; hierarchy is carried by fill and colour, never by weight. Labels tighten to `-0.01em` at `17px` and `-0.005em` at `13px`, matching Apple's negative-tracking convention for text sizes.
- **White support trigger.** `SupportButton` with the secondary hierarchy renders pure white with a hairline ring in the light theme, so it stands out on gray card and expanded-row surfaces; the dark theme keeps the standard secondary fill and ring.
