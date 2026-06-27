# Workbook Scope

Source workbook: `Payroll_2016_Vacation_Rodney.xlsx`

Rerun date: 2026-06-25

## Tab Inventory

| Tab | Rows | Columns | Formula cells | Current coverage |
| --- | ---: | ---: | ---: | --- |
| Master_Remittance | 124 | 11 | 428 | Partial: remittance totals and due dates exist, but period grid is not fully replicated. |
| Journal Entry | 377 | 15 | 5202 | Partial: wages, employer CPP/EI, vacation, RSP, group insurance, payroll liability, cash export exist. |
| First | 6 | 12 | 0 | Boundary/helper sheet, no app feature needed. |
| template | 404 | 159 | 30695 | Partial: core pay run fields exist; full tax table formulas are not encoded yet. |
| Last | 1 | 1 | 0 | Boundary/helper sheet, no app feature needed. |
| Health | 8 | 21 | 3 | Not encoded: Ontario Health Premium formula path. |
| Levy | 49 | 37 | 3 | Not encoded: Newfoundland and Labrador levy formula path. |
| Rates_Jan | 491 | 66 | 136 | Not encoded: January tax/rate table source data. |
| Rates_Jul | 491 | 66 | 133 | Not encoded: July tax/rate table source data. |

## Covered In The App

- Company setup: company, province, remitter type.
- Pay run setup: pay frequency, period start/end, pay date.
- Employee pay inputs: salary, hourly pay, regular hours, overtime hours.
- Deductions and benefits: RSP, group insurance, extra tax, other deductions.
- Vacation: vacation paid, vacation percent, vacation accrued.
- Statutory calculations: CPP, EI, federal tax estimate, provincial tax estimate.
- Output: gross pay, employee deductions, net pay, employer contributions, employer cost.
- Remittance summary: CPP, EI, federal tax, provincial tax, remittance total, due date.
- Journal entry: wages expense, employer CPP/EI expense, vacation expense/payable, RSP payable, group insurance payable, payroll liabilities, cash.
- Source validation: current CRA T4127 metadata and official CRA links.

## Known Gaps Before Workbook Parity

- Full T4127 federal tax formulas from `Rates_Jan` and `Rates_Jul`.
- Full provincial tax formulas for AB, BC, MB, NB, NL, NS, NT, NU, ON, PE, SK, YT.
- Quebec path: QPP, QPIP, Quebec federal/provincial formulas.
- Ontario Health Premium from `Health`.
- Newfoundland and Labrador levy from `Levy`.
- Workbook-style remittance period grid: monthly, semi-monthly, weekly period rows.
- Cheque number workflow.
- Annualized helper columns and bracket intermediate columns.

## Validation Rule

The app is not workbook-complete until every item in `Known Gaps Before Workbook Parity` is either implemented or explicitly removed from product scope.
