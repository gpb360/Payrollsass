# Payroll SaaS Product Plan

## Product

A simple Canadian payroll SaaS that replaces Rod's workbook first, then grows only where users prove the need.

Working name: `Payroll Reality`.

## MVP

The MVP is a payroll calculator and ledger-prep tool.

Core screens:

- Company setup: business name, CRA payroll account placeholder, remittance frequency, province, pay schedule.
- Employee setup: salary/hourly, TD1 basics, province, CPP/EI exemption flags, vacation percentage, optional RSP/group insurance deductions.
- Pay run: pay period, date paid, regular hours, overtime hours, salary amount, vacation paid, extra tax, other deductions.
- Calculation review: gross pay, CPP, EI, federal tax, provincial tax, net pay, employer portions, vacation accrual/balance.
- Remittance summary: period totals, due date, tax/CPP/EI totals, employee count.
- Journal entry: wages expense, employer CPP/EI expense, vacation expense/payable, source deduction payables, group insurance, payroll clearing.
- Export: CSV for pay run, remittance summary, and journal entry.

## Non-MVP

Skip until users ask with money or repeated workflow pain:

- Direct deposit.
- Automatic CRA remittance.
- ROE filing.
- T4/T4A e-filing.
- Quebec.
- Benefits administration.
- Employee portal.
- Mobile app.
- Accounting integrations.
- Multi-company accountant dashboard.

## Calculation Scope

Phase 1:

- One company.
- One province per employee.
- Non-Quebec Canadian payroll.
- Salary and hourly pay.
- Regular hours and overtime amount entry.
- Vacation accrual and vacation paid.
- CPP, EI, federal tax, provincial/territorial tax.
- Employer CPP/EI.
- Monthly and quarterly remittance schedules.
- Journal-entry export.

Phase 2:

- Multiple pay schedules.
- Bonuses and commissions.
- Retro pay.
- Multiple provinces.
- T4 summary output.
- Import from the original workbook.

Phase 3:

- Direct deposit partner.
- CRA remittance workflow.
- ROE workflow.
- Accountant/client workspace.

## Data Model

Keep it boring:

- `companies`
- `employees`
- `pay_schedules`
- `pay_runs`
- `pay_run_lines`
- `calculation_snapshots`
- `remittance_periods`
- `journal_entries`

Critical rule: store calculation snapshots. Do not recompute old payroll runs silently after tax tables change.

## Calculation Engine

Use a small deterministic engine, not spreadsheet cells.

Inputs:

- tax year/effective formula version
- province/territory
- pay frequency
- pay period dates
- gross taxable income
- pensionable/insurable flags
- deductions and credits
- vacation settings

Outputs:

- employee deductions
- employer contributions
- net pay
- vacation movement
- remittance allocation
- journal-entry lines
- warnings

Validation:

- Golden test cases copied from Rod's workbook.
- Representative CRA PDOC comparisons.
- Edge cases: CPP/EI exemption, zero pay, vacation-only pay, extra tax, high income near max CPP/EI thresholds.

## Launch Wedge

Launch as:

> Spreadsheet payroll, but safer: Canadian payroll calculations, remittance summaries, and journal entries with a visible audit trail.

Pricing test:

- Free calculator for one employee and one pay run per month.
- Paid test A: `$9-$15/mo + $2-$3/employee` for saved companies, exports, and audit history.
- Paid test B: annual workbook replacement plan for bookkeepers who do not want another full payroll processor.

This stays below full-service payroll anchors while avoiding full payroll processor promises.

## First Build Order

1. Recreate the workbook's calculation rows as typed inputs and outputs.
2. Add saved pay runs with immutable calculation snapshots.
3. Add remittance summary.
4. Add journal-entry CSV export.
5. Add PDOC/workbook validation fixtures.
6. Add a basic dashboard.

## Compliance Guardrails

- Support CRA federal, provincial except Quebec, and territorial payroll deductions only.
- Store the formula version on every calculation snapshot, for example `T4127 123rd edition effective 2026-07-01`.
- Keep remittance due dates advisory unless the user selects their CRA-assigned remitter type.
- Make vacation pay a named calculation mode, not a generic deduction.

2026 anchors to validate:

- CPP: YMPE `$74,600`, basic exemption `$3,500`, max contributory earnings `$71,100`, employee/employer rate `5.95%`, max employee/employer contribution `$4,230.45`.
- EI outside Quebec: max insurable earnings `$68,900`, employee rate `1.63%`, max employee premium `$1,123.07`, max employer premium `$1,572.30`.
- Income tax: use the active T4127 effective period and keep `2026-01-01` and `2026-07-01` fixtures separate.

Remittance schedule helper:

- Quarterly: April 15, July 15, October 15, January 15.
- Regular: 15th day of the next month.
- Accelerated threshold 1: 1st-15th due 25th same month; 16th-end due 10th next month.
- Accelerated threshold 2: four periods per month, due third working day after period end.

Vacation pay scenarios:

- Vacation paid while employee takes leave.
- Vacation paid continuously through the year.
- Vacation paid in lieu of taking leave.

## Definition of Done for MVP

- A user can run payroll for one non-Quebec Canadian company.
- The app shows gross-to-net calculations before export.
- The app produces remittance totals and a journal entry.
- Old pay runs remain unchanged when formula versions change.
- At least 20 golden cases pass against workbook/CRA reference outputs.

## Validation Questions

1. Walk through the current payroll process from hours/salary input to journal entry. Where does the spreadsheet fit?
2. What part of payroll is trusted least today: tax math, vacation accrual, remittance totals, journal entries, or recordkeeping?
3. When payroll is wrong, what usually caused the mistake?
4. If a payroll processor is already used, why is the spreadsheet still used as a check?
5. What would this tool need to show before its calculation is trusted?
6. How often are remittance summaries needed, and how are they prepared today?
7. How is payroll posted into accounting today?
8. Are CSV exports enough for v1, or is direct accounting integration required before paying?
9. Which cases make v1 unusable: Quebec, bonuses, commissions, overtime, multiple provinces, benefits, ROE, direct deposit?
10. Would a workbook replacement that does not move money or file remittances be worth `$9-$15/mo + $2-$3/employee`?
