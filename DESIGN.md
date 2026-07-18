---
name: IronPulse
colors:
  surface: '#121317'
  surface-dim: '#121317'
  surface-bright: '#38393d'
  surface-container-lowest: '#0d0e12'
  surface-container-low: '#1a1b1f'
  surface-container: '#1e1f23'
  surface-container-high: '#292a2e'
  surface-container-highest: '#343539'
  on-surface: '#e3e2e7'
  on-surface-variant: '#c5c6ca'
  inverse-surface: '#e3e2e7'
  inverse-on-surface: '#2f3034'
  outline: '#8f9194'
  outline-variant: '#45474a'
  surface-tint: '#c5c6ca'
  primary: '#ffffff'
  on-primary: '#2e3134'
  primary-container: '#e1e2e6'
  on-primary-container: '#626468'
  inverse-primary: '#5c5e62'
  secondary: '#c6c6cc'
  on-secondary: '#2f3035'
  secondary-container: '#45464b'
  on-secondary-container: '#b5b4ba'
  tertiary: '#ffffff'
  on-tertiary: '#690000'
  tertiary-container: '#ffdad4'
  on-tertiary-container: '#b53829'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e2e6'
  primary-fixed-dim: '#c5c6ca'
  on-primary-fixed: '#191c1f'
  on-primary-fixed-variant: '#44474a'
  secondary-fixed: '#e3e2e8'
  secondary-fixed-dim: '#c6c6cc'
  on-secondary-fixed: '#1a1b20'
  on-secondary-fixed-variant: '#45464b'
  tertiary-fixed: '#ffdad4'
  tertiary-fixed-dim: '#ffb4a8'
  on-tertiary-fixed: '#410000'
  on-tertiary-fixed-variant: '#8b190f'
  background: '#121317'
  on-background: '#e3e2e7'
  surface-variant: '#343539'
  signal-red: '#931F14'
  deep-obsidian: '#242529'
  slate-anchor: '#36373B'
  ice-gray: '#F7F7F8'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 30px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  metric-lg:
    fontFamily: JetBrains Mono
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  metric-md:
    fontFamily: JetBrains Mono
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
  data-label:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
spacing:
  base-unit: 4px
  gap-element: 16px
  padding-layout: 24px
  gutter: 1px
---

## Brand & Style

This design system is engineered for high-performance gym management, adopting the aesthetic of a technical instrument panel. The brand personality is uncompromising, precise, and utilitarian. It prioritizes rapid data processing and operational telemetry over decorative trends, evoking a sense of professional control and industrial efficiency.

The design style is **Minimalist / Brutalist-Utility**. It features zero-radius geometry, a strict monochrome palette, and high information density. Visual hierarchy is achieved through stark contrast and structural grid alignment rather than soft shadows or rounded forms. This "no-nonsense" approach ensures that gym owners can monitor live check-ins, revenue trajectories, and inventory metrics with absolute clarity.

## Colors

The palette is rooted in monochrome dominance to maintain a high-contrast environment suitable for rapid glance-reading. The system defaults to a **dark mode** ("Obsidian Caviar") to minimize eye strain in varied gym lighting environments, though a high-paper-white light mode is supported for administrative office tasks.

- **Primary Axis:** Uses high-contrast anchors to ensure maximum typographic legibility for membership tallies and revenue logs.
- **Functional Semantics:** Red is strictly reserved for operational anomalies, such as expired access attempts, unpaid accounts, or system alerts.
- **Tonal Neutrals:** Subtle variances in dark grays are used to distinguish interface regions without breaking the structural unity of the grid.

## Typography

The typographic system is split between two functional roles:
1. **Inter (Sans-Serif):** Used for the general UI, labels, and descriptive text. It provides a clean, neutral foundation that remains readable at small scales in dense tables.
2. **JetBrains Mono (Monospace):** Used exclusively for numerical data, currency, timestamps, and barcodes. The fixed-width nature of the font prevents "layout jumping" when live numbers (like revenue or active member counts) update in real-time.

Headlines should use tighter letter spacing for a more compact, industrial feel. Data labels should be rendered in uppercase JetBrains Mono to distinguish them clearly from interactive text.

## Layout & Spacing

This design system utilizes a rigid **8px base grid** with a **4px sub-module** for fine-tuning. The layout philosophy is a **fixed grid** with high density, designed to pack information tightly without creating visual clutter.

- **Grid:** A 12-column layout for desktop dashboards.
- **Sidebar:** A persistent 240px structural sidebar provides primary navigation.
- **Separation:** Information blocks are separated by 1px hairline borders rather than large whitespace gaps to maximize the visible data on a single screen.
- **Breakpoints:** Mobile views reflow into a single column with 16px side margins, while tablet views maintain a condensed 2-column dashboard layout.

## Elevation & Depth

This system rejects traditional depth markers like shadows and blurs. Hierarchy is established through **Tonal Layering** and **Bold Outlines**:

- **Layers:** Different shades of monochrome (e.g., Deep Obsidian vs. Slate Anchor) indicate surface tiers. A sidebar might be darker than the main content area to ground the navigation.
- **Sharp Borders:** Every component—from cards to popovers—is defined by a crisp 1px border.
- **State Changes:** Interactive depth is conveyed via "Color Flipping" (swapping background and foreground colors) rather than physical lifting. There are no drop shadows; if a menu must "float," it is defined by a high-contrast border and a solid background fill.

## Shapes

The shape language is strictly **Sharp (0px)**. All UI elements—including buttons, input fields, cards, and notification toasts—must feature 90-degree corners. This reinforces the "instrument panel" aesthetic and communicates precision and structural integrity.

Visual interest is generated through the rhythm of the grid and the alignment of these sharp geometric blocks rather than through curves or soft transitions.

## Components

### Buttons
- **Primary:** Solid monochrome fill (Primary color) with Sharp corners. Text is JetBrains Mono for a technical feel.
- **Secondary:** 1px border with no fill.
- **Hover State:** Immediate background/foreground color inversion. No transition easing.

### Form Fields
- **Inputs:** 1px solid border. Placeholder text in a muted gray. Focus state uses a sharp 2px "ring" outline without increasing the element's actual dimensions.
- **Checkboxes/Radios:** Square geometry with 1px borders. Checked state is a solid block fill.

### Cards & Tables
- **Cards:** No shadows. Defined by a 1px border and a background color slightly lighter/darker than the main canvas.
- **Data Tables:** Hairline 1px dividers between rows. Header cells use uppercase JetBrains Mono. Alternating row colors (zebra striping) using the "Muted" token are required for long lists to maintain horizontal tracking.

### Metrics Display
- Large-scale numerical readouts using JetBrains Mono Bold. Often paired with a small trend indicator (e.g., a simple "+" or "-" symbol) in the Signal Red color if the metric requires immediate attention.

### Status Chips
- Rectangular blocks with no rounding. Background color is neutral for standard status and Signal Red for alerts or expirations.
