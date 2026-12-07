---
name: "Left No Crumbs Design System"
description: "Warm, bright, high-trust food-rescue marketplace design system built for Left No Crumbs in Pakistan."
---

## Overview

Left No Crumbs is a bright, playful, modern food-rescue web marketplace connecting customers in Pakistan with local bakeries, sweet shops, and restaurants selling unsold food at 50–70% off during their final two business hours.

The visual language balances appetizing warmth and everyday utility: crisp white cards and warm cream (`#FFF7ED`) editorial surfaces ground realistic food photography, while energetic orange (`#F97316`) and accessible dark orange (`#C2410C`) drive clear calls to action. Typography pairs geometric, confident **Manrope** for headings and prices with clean, legible **DM Sans** for body copy, labels, and interactive states.

This is a **desktop-first responsive web application / installable PWA** (1440px desktop primary layout, adapting cleanly to tablet and mobile viewports)—never a native mobile app shell or bottom-tab layout.

## Colors

The palette preserves the exact Left No Crumbs brand hex values while providing WCAG AA-compliant foreground pairs and subtle neutral/warm container tones from the tonal spread.

- **Primary (`#C2410C`) & Primary Bright (`#F97316`):** `#C2410C` is used for all primary filled buttons, links, and interactive text requiring 4.5:1+ contrast against white. `#F97316` is reserved for high-impact brand surfaces, discount badges (paired with dark text or large bold display), and decorative highlights.
- **Sunny Yellow (`#FACC15`):** Playful secondary highlight for urgency/special badges and trust accents, always paired with `#262626` charcoal text.
- **Warm Cream (`#FFF7ED`) & White (`#FFFFFF`):** Alternating section grounds that create visual rhythm without heavy borders.
- **Charcoal (`#262626`) & Muted Grey (`#737373`):** High-contrast body ink (`#262626`), footer ground (`#262626`), and secondary metadata (`#737373`).
- **Semantic States (`#16A34A` / `#DC2626`):** Used strictly for location, search, deal availability, and form validation states, always paired with an icon and clear text label—never colour alone.

```yaml
colors:
  primary: "#C2410C"
  on-primary: "#FFFFFF"
  primary-hover: "#832600"
  primary-bright: "#F97316"
  on-primary-bright: "#262626"
  primary-soft: "#FFEDE8"
  on-primary-soft: "#5D1800"
  sunny-yellow: "#FACC15"
  on-sunny-yellow: "#262626"
  yellow-soft: "#FFF0CA"
  on-yellow-soft: "#3C2F00"
  warm-cream: "#FFF7ED"
  on-warm-cream: "#262626"
  surface: "#FFFFFF"
  on-surface: "#262626"
  surface-muted: "#F3F0EF"
  on-surface-muted: "#6D6D6D"
  charcoal: "#262626"
  on-charcoal: "#FFFFFF"
  charcoal-muted: "#ADABAA"
  outline: "#E4E2E1"
  outline-warm: "#E9E1D8"
  success: "#16A34A"
  on-success: "#002109"
  success-soft: "#C5FFC8"
  on-success-soft: "#005320"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-soft: "#FFEDEA"
  on-error-soft: "#690005"
  warning: "#D97706"
  on-warning: "#262626"
  warning-soft: "#FEF3C7"
  on-warning-soft: "#78350F"
  info: "#2563EB"
  on-info: "#FFFFFF"
  info-soft: "#EFF6FF"
  on-info-soft: "#1E40AF"
```

## Typography

**Manrope** anchors headings, section titles, statistics, and PKR prices with strong geometric clarity. **DM Sans** handles all body copy, form labels, buttons, and metadata. All numerical prices, discounts, distances, and impact counters use `tabular-nums` for clean vertical alignment.

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.8px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.6px
```

## Layout & Spacing

Desktop-first **1440px** canvas with a centered `max-w-[1280px]` content container and `32px` horizontal padding on desktop (`24px` on tablet, `16px` on mobile). Sections alternate cleanly between crisp white and warm cream (`#FFF7ED`) grounds, separated by generous vertical rhythm (`64px`–`80px` section padding).

- **Desktop (≥1024px):** Full horizontal sticky navbar (`76px` height), two-column hero (`1.05fr / 0.95fr`), single-row horizontal location search bar, three-column How It Works grid, four-column Featured Deals grid, three-column Impact stats grid, and multi-column Charcoal footer.
- **Tablet (768px–1023px):** Compact navbar, balanced stacked or two-column hero, two-column Featured Deals grid.
- **Mobile (<768px):** Compact responsive navbar with hamburger menu drawer/panel (no native bottom tab bar), single-column hero, full-width stacked search panel, single-column deal cards, and stacked footer.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: 80px
```

## Elevation & Depth

Surfaces rely on clean tonal contrast (`#FFFFFF` cards on `#FFF7ED` or subtle `#E4E2E1` 1px borders) paired with soft, diffused ambient shadows on interactive cards and floating hero callouts. No glassmorphism, no backdrop blur, and no heavy drop shadows.

## Shapes

Friendly, approachable `16px` (`rounded-lg`) corners define all deal cards, feature cards, search panels, and hero media frames. Buttons and pills use `12px` (`rounded-md`) or full pill (`rounded-full`) for discount and status badges.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and responsive without decorative bouncing or looping animations. State transitions (`transform`, `opacity`, `background-color`, `border-color`) complete in `150ms`–`200ms` with `ease-out`, and honour `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, practical, appetizing, and community-minded—never preachy or corporate.
- **Capitalisation:** Sentence case for body copy, buttons, and helper text; Title Case for brand navigation and deal titles.
- **Currency & Units:** Pakistani Rupees formatted as `Rs. 250` (with `tabular-nums`), metric distances (`0.6 km away`), and clear closing pickup windows (`Pickup by 10:30 PM`).
- **State Feedback:** Every location, search, deal, and form state pairs an explicit icon, semantic colour, and actionable plain-English message (e.g., *"Location access was denied. Enter your area manually below to find nearby bakeries."*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
