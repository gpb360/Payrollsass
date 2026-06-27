---
name: Payroll Reality
description: A fast, inspectable Canadian payroll workspace with workbook-level clarity.
colors:
  ledger-blue: "#0d5be1"
  ledger-blue-soft: "#e9f1ff"
  audit-green: "#07884f"
  notice-amber-bg: "#fff6df"
  notice-amber-line: "#f4c76c"
  app-bg: "#f6f8fb"
  surface: "#ffffff"
  surface-muted: "#f8fafc"
  surface-field: "#f2f6fb"
  line: "#d9e1eb"
  ink: "#172033"
  muted-ink: "#607086"
  dark-bg: "#0e1420"
  dark-surface: "#141c2b"
  dark-ink: "#e8eef8"
typography:
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "0"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 750
    lineHeight: 1.25
    letterSpacing: "0"
rounded:
  control: "7px"
  panel: "8px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "18px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-blue}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
    height: "38px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
    height: "38px"
  input-field:
    backgroundColor: "{colors.surface-field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 11px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "18px"
---

# Design System: Payroll Reality

## 1. Overview

**Creative North Star: "The Fast Ledger"**

Payroll Reality should feel unlike bloated payroll software: simple, sleek, fast, and calm under pressure. The interface exists for payroll operators who need to move quickly without losing confidence in the numbers. It uses dense tables, compact panels, and clear source/status signals so the user can scan, edit, validate, and export with minimal friction.

The system is restrained, but not static. Animation is allowed when it explains state, opens space, or confirms interaction: sidebar collapse, modal entry, drawer reveal, button press. Motion must never slow the workflow or make payroll feel decorative.

It explicitly rejects the anti-references from PRODUCT.md: not a marketing SaaS landing page, not playful HR software, not a black-box payroll processor, and not spreadsheet chaos.

**Key Characteristics:**
- Dense, readable payroll tables with tabular numbers.
- Compact controls and predictable state changes.
- Visible compliance/source signals near the calculations they affect.
- Light and dark themes using the same component vocabulary.
- Motion only when it improves speed, clarity, or spatial understanding.

## 2. Colors

The palette is a restrained operations palette: blue for selection and primary action, green for successful money-positive states, amber for warnings, and cool neutral surfaces for long-form scanning.

### Primary
- **Ledger Blue**: The primary action and navigation-selection color. Use it for the active rail item, Calculate, focus borders, and trusted source links.
- **Ledger Blue Soft**: The selected-row and active-nav background. Use it where the user needs orientation without visual noise.

### Secondary
- **Audit Green**: Success, money-positive net pay, and validation-positive states. Never use green as decoration.
- **Notice Amber**: Warning backgrounds and minimum-wage/compliance attention states. Pair the pale amber fill with the amber line, not with arbitrary orange accents.

### Neutral
- **Paper Surface**: The main content surface for panels, forms, and modals.
- **Muted Surface**: Table headers, chips, read-only fields, and low-emphasis containers.
- **Field Surface**: Editable input background. It should feel softer than white so tables are not harsh.
- **Ink Text**: Primary text and numeric values.
- **Muted Ink**: Secondary labels, helper copy, dates, and metadata.
- **Dark Ledger**: Dark theme background and panel surfaces. Dark mode keeps the same hierarchy, not a new visual identity.

### Named Rules
**The Meaningful Color Rule.** Blue means action or current selection, green means success or money-positive, amber means attention. If a color has no job, remove it.

**The No Decoration Rule.** Do not add gradients, tinted blobs, hero colors, or playful status colors. Payroll color earns its place by reducing risk.

## 3. Typography

**Display Font:** Inter/system sans stack  
**Body Font:** Inter/system sans stack  
**Label/Mono Font:** Same family with tabular numbers

**Character:** The typography is compact and operational. It should read as professional software, not marketing copy or editorial branding.

### Hierarchy
- **Title** (750, 24px, 1.2): Used for employee names and major page headings.
- **Panel Heading** (700, 16px, 1.25): Used inside panels and table modules.
- **Body** (400, 13px, 1.45): Used for rows, metadata, helper text, and operational copy.
- **Label** (750, 12px, 1.25): Used for form labels, nav markers, chips, and table headers.
- **Numbers** (tabular): Required for currency, hours, totals, dates, and payroll identifiers.

### Named Rules
**The No Display Drama Rule.** Product typography stays fixed, compact, and readable. No oversized hero type, no decorative font pairing, no fluid heading scale inside the app.

## 4. Elevation

The system uses tonal layering first and shadows second. Panels sit on a pale workspace with subtle ring-like shadows. Hover can add a small lift, while modals and drawers may use stronger depth to clarify stacking.

### Shadow Vocabulary
- **Panel Ring** (`0 0 0 1px rgba(20, 32, 52, 0.06), 0 1px 2px -1px rgba(20, 32, 52, 0.10), 0 8px 24px -18px rgba(20, 32, 52, 0.32)`): Default panel depth.
- **Panel Hover** (`0 0 0 1px rgba(20, 32, 52, 0.08), 0 2px 4px -2px rgba(20, 32, 52, 0.14), 0 12px 30px -20px rgba(20, 32, 52, 0.36)`): Interactive panel or button hover.
- **Modal Depth** (`0 24px 60px rgba(20, 32, 52, 0.24)`): Dialogs and focused overlays.
- **Drawer Depth** (`-18px 0 42px rgba(20, 32, 52, 0.16)`): Pay-stub side panel and future right-side inspectors.

### Named Rules
**The Flat Until Needed Rule.** Surfaces are quiet at rest. Elevation appears when it helps the user understand focus, hover, overlay, or spatial movement.

## 5. Components

### Buttons
- **Shape:** Slightly rounded controls (7px radius), not pills except chips.
- **Primary:** Ledger Blue background with white text, compact height (38px), and no decorative icon requirement.
- **Hover / Focus:** Hover darkens or lifts subtly. Focus must show a visible blue outline. Active press scales to 0.96.
- **Secondary / Ghost:** White or muted-surface buttons with ink text. Ghost nav items become blue only when active.

### Chips
- **Style:** Pill-shaped, uppercase, 11px labels on muted surfaces.
- **State:** Use for draft/source/session status only. Do not use chips as decoration.

### Cards / Containers
- **Corner Style:** Small operational radius (8px).
- **Background:** White or dark-surface depending on theme.
- **Shadow Strategy:** Panel Ring by default, stronger only for hover or overlays.
- **Border:** Use shadow rings for panel depth; keep table dividers as actual 1px lines.
- **Internal Padding:** 18px panels, 24px page gutters, compact table rows.

### Inputs / Fields
- **Style:** Muted field background, 7px radius, 1px line, compact padding.
- **Focus:** Blue border and translucent blue outline.
- **Error / Disabled:** Disabled payroll fields must read as display data when employee/support users cannot edit. Use read-only label blocks instead of fake inputs where possible.

### Navigation
- **Style:** Left rail with compact two-letter icons and labels when expanded.
- **Active:** Ledger Blue Soft fill, blue accent, and active icon fill.
- **Collapsed:** Icon-only rail with title tooltips. Collapsing should expand workspace width and keep 40px+ hit areas.
- **Mobile:** Sidebar stacks above content; tables remain horizontally scrollable.

### Tables
- **Style:** Compact rows, sticky-feeling header hierarchy through muted backgrounds, right-aligned numeric data, left-aligned names and IDs.
- **State:** Search hits and selected rows use Ledger Blue Soft. Totals use muted surface and bold tabular numbers.
- **Rule:** Tables are the product. Prioritize scannability over decorative cards.

### Drawers and Modals
- **Style:** Modals center with a dimmed backdrop; drawers slide from the right for pay stubs and future inspectors.
- **Motion:** 150-250ms, stateful, ease-out. Provide reduced-motion alternatives when additional motion is added.

## 6. Do's and Don'ts

### Do:
- **Do** keep payroll tables dense, aligned, and readable with tabular numbers.
- **Do** use Ledger Blue only for primary actions, current selection, and focus/source links.
- **Do** keep compliance warnings close to the fields or results they affect.
- **Do** make employee and support views clearly read-only.
- **Do** use animation only when it improves speed, clarity, spatial understanding, or confidence.
- **Do** preserve light and dark theme parity.

### Don't:
- **Don't** make this a marketing SaaS landing page.
- **Don't** make it feel like playful HR software.
- **Don't** hide calculation logic like a black-box payroll processor.
- **Don't** recreate spreadsheet chaos with duplicated controls or unclear source-of-truth fields.
- **Don't** add decorative gradients, glassmorphism, bouncy motion, giant hero typography, or card grids.
- **Don't** use color alone to communicate risk, success, or role state.
