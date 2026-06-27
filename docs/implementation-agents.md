# MVP Implementation Agents

Source repo: `E:\s7s-projects\agents`

Saved workflow:

```text
E:\s7s-projects\agents\workflows\user\payroll-saas-mvp-implementation.json
```

Run it:

```powershell
python E:\s7s-projects\agents\scripts\workflow.py start payroll-saas-mvp-implementation
```

Selected playbook: `fullstack-feature`

## Specialized Agent Roster

Use these agents from `registry/agents.json` for implementation:

- `rapid-prototyper`: scaffold the smallest working app and demo data path.
- `ux-researcher`: convert the validation questions into the first workflow and screen priorities.
- `ui-designer`: design the dense payroll work surface: company setup, employee setup, pay run, calculation review, remittance, journal entry.
- `frontend-developer`: build the React UI, state flow, responsive layout, CSV download UX, and validation/error states.
- `backend-architect`: own the calculation engine, data model, immutable snapshots, formula versioning, persistence boundary, and export shapes.
- `test-writer-fixer`: own golden tests, PDOC comparison fixtures, edge cases, and build/test verification.

Supporting agents only when needed:

- `security-auditor`: before storing real payroll/employee data or adding auth.
- `api-tester`: when an API boundary exists.
- `performance-benchmarker`: after the first working UI if large pay-run tables become slow.
- `documentation-engineer`: after implementation to update usage docs and validation notes.

## First Implementation Slice

Build one local MVP slice before adding SaaS plumbing:

1. Company and employee setup using local browser storage.
2. One non-Quebec pay run input.
3. Deterministic calculation engine with formula version label.
4. Calculation review with gross-to-net, CPP, EI, tax placeholders, vacation movement, employer cost.
5. Remittance summary.
6. Journal-entry CSV export.
7. Golden tests for the calculation engine.

## Deliberate Skips

- No auth.
- No direct deposit.
- No CRA remittance.
- No Quebec.
- No T4/ROE filing.
- No database until local storage proves the workflow.
- No accounting integrations before CSV proves useful.

Add those only after the core calculation and review loop works.

