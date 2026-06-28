import assert from 'node:assert/strict';
import { MINIMUM_WAGE_RATES, calculatePayRun, calculateSalaryForTargetNet, createJournalEntry, getDefaultPayDate, getPayPeriodInfo, getRemittanceDueDate, type PayRunInput } from './payroll';

const input: PayRunInput = {
  companyName: 'ABC Consulting Inc.',
  province: 'ON',
  remitterType: 'regular',
  payRunName: 'Bi-Weekly #12',
  payFrequency: 26,
  firstDayPaidInJanuary: 2,
  periodStart: '2026-07-01',
  periodEnd: '2026-07-14',
  payDate: '2026-07-19',
  employees: [
    { id: '1', name: 'Alex Martin', salary: 0, hourlyRate: 38, regularHours: 80, overtimeHours: 4, vacationRate: 0.04, vacationPaid: 0, rspContribution: 75, extraTax: 25, otherDeductions: 40, groupInsurance: 22, ytdPensionable: 18000, ytdCpp: 920, ytdInsurable: 18000, ytdEi: 290, cppExempt: false, eiExempt: false },
    { id: '2', name: 'Sarah Brown', salary: 2500, hourlyRate: 0, regularHours: 0, overtimeHours: 0, vacationRate: 0.04, vacationPaid: 0, rspContribution: 100, extraTax: 0, otherDeductions: 100, groupInsurance: 35, ytdPensionable: 12000, ytdCpp: 610, ytdInsurable: 12000, ytdEi: 196, cppExempt: false, eiExempt: false },
    { id: '3', name: 'Casey Contractor', workerType: 'contractor', contractorFee: 1800, salary: 0, hourlyRate: 0, regularHours: 0, overtimeHours: 0, vacationRate: 0.04, vacationPaid: 0, rspContribution: 0, extraTax: 0, otherDeductions: 0, groupInsurance: 0, ytdPensionable: 0, ytdCpp: 0, ytdInsurable: 0, ytdEi: 0, cppExempt: true, eiExempt: true },
  ],
};

const result = calculatePayRun(input);
const weeklyResult = calculatePayRun({ ...input, payFrequency: 52, periodEnd: '2026-07-07' });
assert.equal(result.rows.length, 3);
assert.equal(result.rows[0].grossPay, 3268);
assert.equal(MINIMUM_WAGE_RATES.length, 13);
assert.equal(result.rows[0].minimumWage, 17.6);
assert.equal(result.rows[0].minimumWageShortfall, 0);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[1], salary: 78000, contractHoursPerWeek: 37.5, paidWeeksPerYear: 52 }] }).rows[0].hourlyRate, 40);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[0], regularHours: 90, overtimeHours: 0 }] }).rows[0].overtimeHours, 2);
assert.equal(result.rows[0].cpp, 186.44);
assert.equal(result.rows[0].ei, 53.27);
assert.equal(result.rows[2].grossPay, 1800);
assert.equal(result.rows[2].cpp + result.rows[2].ei + result.rows[2].federalTax + result.rows[2].provincialTax, 0);
assert.equal(result.rows[2].vacationAccrued + result.rows[2].minimumWageRequiredPay + result.rows[2].overtimeHours, 0);
assert.equal(result.totals.payrollGrossPay, 5768);
assert.equal(result.totals.contractorFees, 1800);
assert.equal(result.totals.grossPay, 7568);
assert.notEqual(weeklyResult.totals.cpp, result.totals.cpp);
assert.notEqual(weeklyResult.totals.federalTax, result.totals.federalTax);
assert.notEqual(weeklyResult.totals.netPay, result.totals.netPay);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[0], cppExempt: true, eiExempt: true }] }).rows[0].cpp, 0);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[0], cppExempt: true, eiExempt: true }] }).rows[0].ei, 0);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[0], vacationPaid: 200, extraTax: 10, vacationRate: 0.06, chequeNumber: '1001' }] }).rows[0].vacationAccrued, 196.08);
assert.equal(calculatePayRun({ ...input, employees: [{ ...input.employees[0], salary: 1000, hourlyRate: 0, regularHours: 80, overtimeHours: 0 }] }).rows[0].minimumWageShortfall, 408);
const targetSalary = calculateSalaryForTargetNet(input, input.employees[1], 75000);
assert.ok(Math.abs(targetSalary.annualNetPay - 75000) <= input.payFrequency * 0.01);
assert.ok(targetSalary.annualSalary > 75000);
assert.equal(Math.round(targetSalary.annualSalary / input.payFrequency), Math.round(targetSalary.periodSalary));
assert.equal(result.totals.rspContribution, 175);
assert.equal(result.totals.groupInsurance, 57);
assert.equal(result.remittanceDueDate, '2026-08-15');
assert.equal(result.formulaVersion, 'T4127 123rd edition effective 2026-07-01');
assert.equal(result.formulaSource.status, 'current');
assert.equal(result.formulaSource.currentYearUrl, 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html');
assert.ok(result.totals.netPay > 0);

const journal = createJournalEntry(result);
assert.equal(journal.find((row) => row.name === 'RSP Payable')?.credit, 175);
assert.equal(journal.find((row) => row.name === 'Contractor Fees Expense')?.debit, 1800);
assert.equal(journal.find((row) => row.name === 'Group Insurance Payable')?.credit, 57);
assert.equal(journal.find((row) => row.name === 'CPP Payable')?.credit, result.totals.cpp * 2);
assert.equal(journal.find((row) => row.name === 'EI Payable')?.credit, Math.round((result.totals.ei + result.totals.employerContributions - result.totals.cpp) * 100) / 100);
assert.equal(journal.find((row) => row.name === 'Tax Payable')?.credit, Math.round((result.totals.federalTax + result.totals.provincialTax) * 100) / 100);
const debit = journal.reduce((sum, row) => sum + row.debit, 0);
const credit = journal.reduce((sum, row) => sum + row.credit, 0);
assert.equal(Math.round(debit * 100), Math.round(credit * 100));

assert.equal(getRemittanceDueDate('2026-05-30', 'regular'), '2026-06-15');
assert.equal(getRemittanceDueDate('2026-05-10', 'accelerated1'), '2026-05-25');
assert.equal(getRemittanceDueDate('2026-05-30', 'accelerated1'), '2026-06-10');
assert.equal(getRemittanceDueDate('2026-05-30', 'quarterly'), '2026-07-15');
assert.deepEqual(getPayPeriodInfo('2026-07-01', '2026-07-07'), { label: 'Weekly', periodsPerYear: 52, days: 7 });
assert.deepEqual(getPayPeriodInfo('2026-07-01', '2026-07-14'), { label: 'Bi-Weekly', periodsPerYear: 26, days: 14 });
assert.deepEqual(getPayPeriodInfo('2026-07-01', '2026-07-15'), { label: 'Semi-Monthly', periodsPerYear: 24, days: 15 });
assert.deepEqual(getPayPeriodInfo('2026-07-01', '2026-07-31'), { label: 'Monthly', periodsPerYear: 12, days: 31 });
assert.equal(getPayPeriodInfo('2026-07-01', '2026-07-21').label, 'Custom');
assert.equal(getDefaultPayDate('2026-07-14'), '2026-07-15');
assert.equal(getDefaultPayDate(''), '');
assert.equal(calculatePayRun({ ...input, payDate: '' }).remittanceDueDate, '');

console.log('payroll self-check passed');
