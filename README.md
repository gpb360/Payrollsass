# Payroll Reality

Canadian payroll SaaS prototype based on Rod's Excel workbook.

## Run locally

```bash
npm install
npm run dev
```

By default the app runs in local demo mode. To use the Vercel/Neon auth and database path, provision Neon through Vercel, pull `.env.local`, then run:

```bash
npm run db:init
```

## Checks

```bash
npm run test
npm run build
```

## Demo logins

After `npm run db:init`:

- Admin: `admin@payrollreality.test` / `demo-password`
- Employee: `anderson@payrollreality.test` / `demo-password`
- Support read-only: `support@payrollreality.test` / `demo-password`

Docs:

- `docs/neon-setup.md`
- `docs/neon-schema.sql`
- `docs/neon-seed.sql`
- `docs/market-research.md`
- `docs/product-plan.md`
- `docs/frontend-architecture.md`
- `docs/agent-workflow.md`
- `docs/implementation-agents.md`
- `docs/run-summary.md`

The saved agent workflow lives in:

```text
E:\s7s-projects\agents\workflows\user\payroll-saas-market-plan.json
```

The saved MVP implementation workflow lives in:

```text
E:\s7s-projects\agents\workflows\user\payroll-saas-mvp-implementation.json
```
