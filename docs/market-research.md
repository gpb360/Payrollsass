# Canadian Payroll SaaS Market Research

Date: 2026-06-25

## Decision

Build a simple Canadian payroll SaaS around the thing Rod's workbook appears to do well: transparent payroll math, remittance summaries, vacation accrual, and journal entries for small employers.

Do not start as a full payroll processor with direct deposit, automatic CRA filing, benefits, HR, employee portals, ROE filing, and multi-company accountant tooling. That market is already crowded.

## Source Workbook

Email: Rodney Boyd, subject `Payroll`, sent 2025-09-28.

Attachment: `Payroll_2016_Vacation_Rodney.xlsx`.

Observed workbook surfaces:

- Payroll year and remittance period setup.
- Province selection.
- Pay period setup.
- Salary/hourly pay, regular hours, overtime hours.
- Vacation pay taken, vacation percentage, vacation accrued, vacation balance.
- Gross pay, RSP, CPP, EI, federal tax, provincial tax, extra tax, other deductions, group insurance, net pay.
- CPP/EI/QPIP exemption flags.
- Monthly remittance summary.
- T4 summary numbers.
- Journal entry output for wages, employer CPP/EI, vacation payable, source deduction payables, clearing account, and check balance.

## Current Market

Canadian payroll SaaS is mature. The obvious competitors are:

- Accounting-led payroll: QuickBooks and Wave. Strong accounting adjacency and existing bookkeeping workflows.
- Canadian SMB payroll specialists: Wagepoint, PaymentEvolution / PayEvo, and Knit. These are the closest direct comparison.
- HR/payroll suites: Rise, Humi / Employment Hero, Payworks, ADP, and Dayforce. Broader HR, benefits, time, managed service, compliance support, and enterprise positioning.

Pricing signal:

- Wagepoint public pricing shows `Solo` at `$20/mo + $4 per employee/contractor` and `Unlimited` at `$40/mo + $6 per employee/contractor`.
- PaymentEvolution starts free for very small teams and shows payroll per employee/run around `$3.50`, `$2.50`, or `$2.00`, with direct deposit and CRA remittance included depending on plan.
- Knit shows an entry plan around `$40/mo + $6 per employee/month`.
- Wave Canada shows an anchor around `$25/mo + $6 per active employee or contractor`.
- PaymentEvolution is the low-price pressure point; Wagepoint, Wave, and Knit are the mainstream SaaS anchors.

## Market Gap

The wedge is not "cheaper Wagepoint."

The wedge is:

> A calculator-first Canadian payroll workbook replacement that shows the math, produces remittance and journal-entry outputs, and lets small employers/accountants verify payroll before money moves.

That matters because the workbook is trusted because it is visible. Most SaaS payroll tools hide the calculation path behind a black box.

## Positioning

Use this positioning:

> Canadian payroll calculations you can inspect before you pay.

Best first users:

- Owner-operators with 1-10 employees.
- Bookkeepers/accountants who still use spreadsheets to verify payroll.
- Small businesses that want correct payroll calculations and journal entries before trusting automatic payments.
- Users in provinces outside Quebec for the first release.

Avoid first:

- Quebec payroll.
- Direct deposit.
- Automatic CRA remittance.
- ROE filing.
- Benefits.
- HRIS.
- Multi-entity accountant portals.

## Compliance Sources

Use CRA as the source of truth:

- CRA Payroll Deductions Online Calculator: https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-businesses/payroll-deductions-online-calculator.html
- CRA T4127 Payroll Deductions Formulas: https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/t4127-payroll-deductions-formulas-computer-programs.html
- CRA employer guide for payroll deductions and remittances: https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4001/employers-guide-payroll-deductions-remittances.html
- CRA remittance due dates: https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/remitting-source-deductions/how-when-remit-due-dates.html
- CRA vacation pay deductions: https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/special-payments/vacation-pay-public-holidays.html

Important current-source note:

- T4127 has 2026 editions effective `2026-01-01` and `2026-07-01`; the calculation engine needs formula versions by effective date from day one.
- CRA PDOC and T4127 cover federal, provincial except Quebec, and territorial payroll deductions. Quebec needs separate Revenu Quebec logic and stays out of MVP.
- Remittance due dates depend on CRA-assigned remitter type, not just a user preference.

## Product Risk

Payroll correctness is not a normal feature bug. Wrong math can create tax penalties, employee trust issues, and liability.

Minimum risk controls:

- Label early builds as calculation-assist, not filing authority.
- Show the formula version used, for example `CRA T4127 effective 2026-07-01`.
- Require user confirmation before exporting remittance or journal-entry outputs.
- Keep a calculation audit log per payroll run.
- Validate representative scenarios against CRA PDOC before launch.

## Recommendation

Position as "payroll workbook, upgraded" for very small Canadian businesses and bookkeepers.

Test pricing below full-service payroll but above a spreadsheet:

- Free: one employee and one saved pay run per month.
- Paid test A: `$9-$15/mo + $2-$3 per employee/month`.
- Paid test B: annual workbook replacement plan with export and audit history.

The product should win on proof and auditability: payroll register, CRA remittance summary, vacation liability roll-forward, journal entry, and source calculation notes.
