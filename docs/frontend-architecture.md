# Frontend Architecture

## Decision

Use shadcn/ui as the global component base, TanStack Query for server state, and TanStack Table for payroll tables that need interaction state. Keep the app on Vite SPA until routing becomes the actual bottleneck.

## UI Components

Current direction:

- Keep generated shadcn primitives in `src/components/ui`.
- Keep app-owned wrappers and compatibility exports in `src/ui.tsx` only when they compose shadcn primitives.
- Put feature-composed components under `src/features/*`.
- Prefer feature components such as payroll review tables over repeated markup in `src/main.tsx`.
- Keep workbook-specific CSS in `src/styles.css`; use shadcn/Tailwind classes for new reusable components.

shadcn/ui decision:

- shadcn/ui is installed with the Radix Nova preset.
- New shared UI should use `src/components/ui` first.
- Add shadcn components through the CLI after checking docs/search; do not hand-copy registry files.
- Migrate screen by screen instead of rewriting all existing workbook markup at once.

## Tables

Current direction:

- Use TanStack Table for payroll review/history tables that need sorting, column order, resizing, filtering, pagination, row selection, or server-side table state.
- Use shadcn `Table` primitives for rendering.
- Keep simple static summary tables as plain markup until they need table state.

Years of payroll data should not be rendered in one client array. The long-term shape should be:

- API paging by company, employee, year, pay schedule, and pay run.
- Server-backed filters for payroll history.
- Immutable calculation snapshots loaded on demand.
- Client table state synced to URL/query params only when users need shareable filtered views.

## State Management

Current direction:

- Keep React `useState` and `useMemo` for local pay-run editing.
- Use TanStack Query for server state:
  - session
  - current pay-run snapshot
  - save/process mutations
- Move local state transitions into focused hooks before adding a global store:
  - `usePayrollInput`
  - `usePayrollSession`
  - `usePayrollPersistence`
  - `useEmployeeSelection`

Do not add Zustand/Redux yet. The current state is one editable workbook object plus a few UI flags.

## Routing / Framework

Stay on Vite SPA for now.

Do not migrate to TanStack Start yet. The app already uses Vercel API routes for server work, and the immediate risk is component/state sprawl, not missing full-stack routing.

Reconsider TanStack Start only when at least two of these are true:

- the app needs real nested routes for company, employee, pay run, support, and audit-history views
- server functions/loaders would remove duplicated API/client wiring
- URL-backed table filters and route-level pending/error states become first-class workflows
- SEO/public pages become part of the same app instead of a separate site

## Next Safe Refactor Order

1. Keep expanding `src/features/payroll-review` until review/history table behavior is complete.
2. Move repeated field and money display controls into shadcn-composed global/app components.
3. Move payroll app state and persistence out of `App` into hooks.
4. Add TanStack Query coverage for process/history APIs as those endpoints grow.
5. Migrate remittance, journal, pay-statement, and minimum-wage tables only when they need interactive table state.

## Non-Goals

- No framework migration during calculation work.
- No global store for state that still lives in one editable workbook object.
- No client-side rendering of years of payroll history as one large table.
