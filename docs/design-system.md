# Payroll Reality Design System

Source: `ui-ux-pro-max`, generated for `payroll SaaS operations dashboard finance professional dense forms`.

## Direction

- Style: data-dense operations dashboard.
- Tone: professional, compact, finance/admin focused.
- Goal: payroll operators scan, edit, validate, and export without marketing-page chrome.

## Rules

- Use app-owned components for modals, buttons, forms, tables, and drawers.
- No browser prompts for product workflows.
- Admin payroll inputs can look editable. Employee and support payroll data must read as display data, not disabled inputs.
- Keep tables compact but readable.
- Use native controls where they fit: date, select, button, print-to-PDF.
- Light and dark themes must both use the same tokens.

## Tokens

- Primary: dark neutral / slate.
- Accent: blue for primary app actions, green only for success/money-positive states.
- Radius: 7-8px.
- Borders: subtle, consistent `--line`.
- Typography: current system stack for now; evaluate Plus Jakarta Sans before adding a network font.

## Component Direction

- `src/ui.tsx` holds dumb shared primitives first.
- Feature logic stays in feature components.
- Add a component only when replacing repeated UI, not for speculative future use.
