export type RemitterType = 'quarterly' | 'regular' | 'accelerated1';
export type PayFrequencyLabel = 'Weekly' | 'Bi-Weekly' | 'Semi-Monthly' | 'Monthly' | 'Custom';

export type EmployeeLine = {
  id: string;
  employeeNumber: string;
  name: string;
  workerType?: 'employee' | 'contractor';
  province: string;
  address: string;
  bankingInfo: string;
  contactNumber: string;
  contractorFee?: number;
  salary: number;
  hourlyRate: number;
  contractHoursPerWeek?: number;
  paidWeeksPerYear?: number;
  regularHours: number;
  overtimeHours: number;
  vacationRate: number;
  vacationPaid: number;
  rspContribution?: number;
  extraTax: number;
  otherDeductions: number;
  groupInsurance?: number;
  chequeNumber?: string;
  ytdPensionable: number;
  ytdCpp: number;
  ytdInsurable: number;
  ytdEi: number;
  cppExempt: boolean;
  eiExempt: boolean;
  qpipExempt?: boolean;
};

export type PayRunInput = {
  companyName: string;
  province: string;
  remitterType: RemitterType;
  payRunName: string;
  payFrequency: number;
  firstDayPaidInJanuary: number;
  periodStart: string;
  periodEnd: string;
  payDate: string;
  otMultiplier: number;
  employees: EmployeeLine[];
};

export type PayPeriodInfo = {
  label: PayFrequencyLabel;
  periodsPerYear: number;
  days: number;
  warning?: string;
};

export type EmployeeResult = EmployeeLine & {
  grossPay: number;
  minimumWage: number;
  minimumWageRequiredPay: number;
  minimumWageShortfall: number;
  salaryCoveredHours: number;
  derivedHourlyRate: number;
  overtimeThresholdHours: number;
  cpp: number;
  ei: number;
  federalTax: number;
  provincialTax: number;
  rspContribution: number;
  groupInsurance: number;
  employeeDeductions: number;
  employerContributions: number;
  netPay: number;
  vacationAccrued: number;
  employerCost: number;
};

export type PayRunTotals = {
  payrollGrossPay: number;
  contractorFees: number;
  grossPay: number;
  cpp: number;
  ei: number;
  federalTax: number;
  provincialTax: number;
  rspContribution: number;
  groupInsurance: number;
  employeeDeductions: number;
  employerContributions: number;
  netPay: number;
  vacationAccrued: number;
  employerCost: number;
};

export type PayRunResult = {
  formulaVersion: string;
  formulaSource: FormulaSource;
  rows: EmployeeResult[];
  totals: PayRunTotals;
  remittanceDueDate: string;
  remittanceTotal: number;
  warnings: string[];
};

export type TargetNetSalaryResult = {
  annualSalary: number;
  periodSalary: number;
  annualNetPay: number;
};

export type FormulaSource = {
  name: string;
  edition: string;
  effectiveDate: string;
  currentYearUrl: string;
  guideUrl: string;
  verifiedOn: string;
  status: 'current' | 'stale';
};

export type MinimumWageRate = {
  province: string;
  jurisdiction: string;
  rate: number;
  effectiveDate: string;
  sourceUrl: string;
  status: 'mock';
};

export const CURRENT_FORMULA_SOURCE: FormulaSource = {
  name: 'CRA T4127 Payroll Deductions Formulas',
  edition: '123rd edition',
  effectiveDate: '2026-07-01',
  currentYearUrl: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html',
  guideUrl: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jul/t4127-jul-payroll-deductions-formulas.html',
  verifiedOn: '2026-06-25',
  status: 'current',
};

const CPP_MAX = 4230.45;
const EI_MAX = 1123.07;
const CPP_RATE = 0.0595;
const EI_RATE = 0.0163;
const CPP_BASIC_EXEMPTION = 3500;

const PROVINCIAL_FLAT_ESTIMATE: Record<string, number> = {
  AB: 0.1, BC: 0.077, MB: 0.108, NB: 0.094, NL: 0.087, NS: 0.0879,
  NT: 0.059, NU: 0.04, ON: 0.0505, PE: 0.0965, SK: 0.105, YT: 0.064,
};

const DEFAULT_CONTRACT_HOURS_PER_WEEK = 40;
const DEFAULT_PAID_WEEKS_PER_YEAR = 52;

const PROVINCIAL_OT_THRESHOLD_WEEKLY: Record<string, number> = {
  AB: 44, BC: 40, MB: 40, NB: 44, NL: 40, NS: 48, NT: 40,
  NU: 40, ON: 44, PE: 48, QC: 40, SK: 40, YT: 40,
};

export const MINIMUM_WAGE_SOURCE_URL = 'https://minwage-salairemin.service.canada.ca/en/general.html';

export const MINIMUM_WAGE_RATES: MinimumWageRate[] = [
  { province: 'AB', jurisdiction: 'Alberta', rate: 15, effectiveDate: '2018-10-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'BC', jurisdiction: 'British Columbia', rate: 18.25, effectiveDate: '2026-06-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'MB', jurisdiction: 'Manitoba', rate: 16, effectiveDate: '2025-10-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'NB', jurisdiction: 'New Brunswick', rate: 15.9, effectiveDate: '2026-04-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'NL', jurisdiction: 'Newfoundland and Labrador', rate: 16.35, effectiveDate: '2026-04-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'NS', jurisdiction: 'Nova Scotia', rate: 16.75, effectiveDate: '2026-04-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'NT', jurisdiction: 'Northwest Territories', rate: 16.95, effectiveDate: '2025-09-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'NU', jurisdiction: 'Nunavut', rate: 19.75, effectiveDate: '2025-01-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'ON', jurisdiction: 'Ontario', rate: 17.6, effectiveDate: '2025-10-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'PE', jurisdiction: 'Prince Edward Island', rate: 17, effectiveDate: '2026-04-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'QC', jurisdiction: 'Quebec', rate: 16.6, effectiveDate: '2026-05-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'SK', jurisdiction: 'Saskatchewan', rate: 15.35, effectiveDate: '2025-10-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
  { province: 'YT', jurisdiction: 'Yukon', rate: 18.51, effectiveDate: '2026-04-01', sourceUrl: MINIMUM_WAGE_SOURCE_URL, status: 'mock' },
];

export function calculatePayRun(input: PayRunInput): PayRunResult {
  const periodWeeks = getPeriodWeeks(input);
  const rows = input.employees.map((employee) => calculateEmployee(employee, employee.province || input.province, input.payFrequency || 26, input.otMultiplier || 1.5, periodWeeks));
  const totals = sumRows(rows);
  return {
    formulaVersion: `T4127 ${CURRENT_FORMULA_SOURCE.edition} effective ${CURRENT_FORMULA_SOURCE.effectiveDate}`,
    formulaSource: CURRENT_FORMULA_SOURCE,
    rows,
    totals,
    remittanceDueDate: getRemittanceDueDate(input.payDate, input.remitterType),
    remittanceTotal: round(totals.employeeDeductions - rows.reduce((sum, row) => sum + row.otherDeductions, 0) + totals.employerContributions),
    warnings: [
      'Federal and provincial tax are estimates until CRA T4127 provincial tables are encoded. Quebec requires Revenu Quebec QPP/QPIP/source-deduction formulas.',
      ...rows.filter((row) => row.minimumWageShortfall > 0).map((row) => `${row.name} is ${formatMoney(row.minimumWageShortfall)} below the mock minimum-wage floor for ${row.province}.`),
    ],
  };
}

export function getPayPeriodInfo(periodStart: string, periodEnd: string): PayPeriodInfo {
  const start = parseLocalDate(periodStart);
  const end = parseLocalDate(periodEnd);
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  if (!Number.isFinite(days) || days <= 0) return { label: 'Custom', periodsPerYear: 0, days: 0, warning: 'Pay period dates are invalid.' };
  if (days === 7) return { label: 'Weekly', periodsPerYear: 52, days };
  if (days === 14) return { label: 'Bi-Weekly', periodsPerYear: 26, days };
  if (days === 15 || days === 16) return { label: 'Semi-Monthly', periodsPerYear: 24, days };
  if (days >= 28 && days <= 31) return { label: 'Monthly', periodsPerYear: 12, days };
  return { label: 'Custom', periodsPerYear: 0, days, warning: 'Workbook-supported pay periods are weekly, bi-weekly, semi-monthly, or monthly.' };
}

export function getDefaultPayDate(periodEnd: string) {
  const end = parseLocalDate(periodEnd);
  if (!isValidDate(end)) return '';
  end.setDate(end.getDate() + 1);
  return isoDate(end);
}

export function calculateSalaryForTargetNet(input: PayRunInput, employee: EmployeeLine, annualTargetNetPay: number): TargetNetSalaryResult {
  const payFrequency = input.payFrequency || 26;
  const targetPeriodNetPay = annualTargetNetPay / payFrequency;
  let low = 0;
  let high = Math.max(targetPeriodNetPay * 2, 1);
  const netForSalary = (salary: number) => calculateEmployee({ ...employee, salary, hourlyRate: 0, rspContribution: 0, extraTax: 0, otherDeductions: 0, groupInsurance: 0 }, employee.province || input.province, payFrequency, input.otMultiplier || 1.5, getPeriodWeeks(input)).netPay;

  while (netForSalary(high) < targetPeriodNetPay) high *= 2;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    if (netForSalary(mid) < targetPeriodNetPay) low = mid;
    else high = mid;
  }

  const periodSalary = round(high);
  return { annualSalary: round(periodSalary * payFrequency), periodSalary, annualNetPay: round(netForSalary(periodSalary) * payFrequency) };
}

function calculateEmployee(employee: EmployeeLine, province: string, payFrequency: number, otMultiplier: number, periodWeeks: number): EmployeeResult {
  const workerType = employee.workerType ?? 'employee';
  const contractHoursPerWeek = employee.contractHoursPerWeek || DEFAULT_CONTRACT_HOURS_PER_WEEK;
  const paidWeeksPerYear = employee.paidWeeksPerYear || DEFAULT_PAID_WEEKS_PER_YEAR;
  if (workerType === 'contractor') {
    const contractorFee = employee.contractorFee ?? round((employee.hourlyRate || 0) * (employee.regularHours || 0));
    return { ...employee, workerType, contractorFee, salary: 0, hourlyRate: employee.hourlyRate || 0, regularHours: employee.regularHours || 0, overtimeHours: 0, contractHoursPerWeek, paidWeeksPerYear, minimumWage: 0, minimumWageRequiredPay: 0, minimumWageShortfall: 0, salaryCoveredHours: 0, derivedHourlyRate: employee.hourlyRate || 0, overtimeThresholdHours: 0, rspContribution: 0, groupInsurance: 0, grossPay: contractorFee, cpp: 0, ei: 0, federalTax: 0, provincialTax: 0, employeeDeductions: 0, employerContributions: 0, netPay: contractorFee, vacationAccrued: 0, employerCost: contractorFee };
  }
  const derivedHourlyRate = employee.salary > 0 ? round(employee.salary / (contractHoursPerWeek * paidWeeksPerYear)) : employee.hourlyRate;
  const effectiveHourlyRate = employee.salary > 0 ? derivedHourlyRate : employee.hourlyRate;
  const overtimeThresholdHours = round((PROVINCIAL_OT_THRESHOLD_WEEKLY[province] ?? 40) * periodWeeks);
  const regularHours = Math.min(employee.regularHours, overtimeThresholdHours);
  const overtimeHours = employee.overtimeHours + Math.max(0, employee.regularHours - overtimeThresholdHours);
  const wages = employee.salary > 0 ? employee.salary : effectiveHourlyRate * regularHours + effectiveHourlyRate * otMultiplier * overtimeHours;
  const grossPay = round(wages + employee.vacationPaid);
  const wageRate = getMinimumWageRate(province);
  const minimumWage = wageRate?.rate ?? 0;
  const minimumWageRequiredPay = round(minimumWage * regularHours + minimumWage * otMultiplier * overtimeHours);
  const minimumWageShortfall = round(Math.max(0, minimumWageRequiredPay - wages));
  const salaryCoveredHours = minimumWage > 0 ? round(employee.salary / minimumWage) : 0;
  const cppBase = Math.max(0, grossPay - CPP_BASIC_EXEMPTION / payFrequency);
  const cpp = employee.cppExempt ? 0 : round(Math.min(cppBase * CPP_RATE, Math.max(0, CPP_MAX - employee.ytdCpp)));
  const ei = employee.eiExempt ? 0 : round(Math.min(grossPay * EI_RATE, Math.max(0, EI_MAX - employee.ytdEi)));
  const rspContribution = employee.rspContribution ?? 0;
  const groupInsurance = employee.groupInsurance ?? 0;
  const annualizedTaxable = Math.max(0, grossPay * payFrequency - rspContribution);
  // ponytail: annualized estimate until T4127 tables are encoded; replace with versioned formulas before production use.
  const federalTax = round(Math.max(0, annualizedTaxable * 0.145 - 1820) / payFrequency + employee.extraTax);
  const provincialTax = round(Math.max(0, annualizedTaxable * (PROVINCIAL_FLAT_ESTIMATE[province] ?? 0.08) - 910) / payFrequency);
  const employeeDeductions = round(cpp + ei + federalTax + provincialTax + rspContribution + groupInsurance + employee.otherDeductions);
  const employerContributions = round(cpp + ei * 1.4);
  const vacationAccrued = round(wages * employee.vacationRate);
  const netPay = round(grossPay - employeeDeductions);
  const employerCost = round(grossPay + employerContributions + vacationAccrued);
  return { ...employee, contractHoursPerWeek, paidWeeksPerYear, hourlyRate: effectiveHourlyRate, regularHours, overtimeHours, minimumWage, minimumWageRequiredPay, minimumWageShortfall, salaryCoveredHours, derivedHourlyRate, overtimeThresholdHours, rspContribution, groupInsurance, grossPay, cpp, ei, federalTax, provincialTax, employeeDeductions, employerContributions, netPay, vacationAccrued, employerCost };
}

export function getMinimumWageRate(province: string) {
  return MINIMUM_WAGE_RATES.find((rate) => rate.province === province);
}

function getPeriodWeeks(input: PayRunInput) {
  const period = getPayPeriodInfo(input.periodStart, input.periodEnd);
  return period.days > 0 ? period.days / 7 : DEFAULT_PAID_WEEKS_PER_YEAR / (input.payFrequency || 26);
}

function sumRows(rows: EmployeeResult[]) {
  return rows.reduce((totals, row) => ({
    payrollGrossPay: round(totals.payrollGrossPay + (row.workerType === 'contractor' ? 0 : row.grossPay)),
    contractorFees: round(totals.contractorFees + (row.workerType === 'contractor' ? row.grossPay : 0)),
    grossPay: round(totals.grossPay + row.grossPay),
    cpp: round(totals.cpp + row.cpp),
    ei: round(totals.ei + row.ei),
    federalTax: round(totals.federalTax + row.federalTax),
    provincialTax: round(totals.provincialTax + row.provincialTax),
    rspContribution: round(totals.rspContribution + row.rspContribution),
    groupInsurance: round(totals.groupInsurance + row.groupInsurance),
    employeeDeductions: round(totals.employeeDeductions + row.employeeDeductions),
    employerContributions: round(totals.employerContributions + row.employerContributions),
    netPay: round(totals.netPay + row.netPay),
    vacationAccrued: round(totals.vacationAccrued + row.vacationAccrued),
    employerCost: round(totals.employerCost + row.employerCost),
  }), emptyTotals());
}

function emptyTotals() {
  return { payrollGrossPay: 0, contractorFees: 0, grossPay: 0, cpp: 0, ei: 0, federalTax: 0, provincialTax: 0, rspContribution: 0, groupInsurance: 0, employeeDeductions: 0, employerContributions: 0, netPay: 0, vacationAccrued: 0, employerCost: 0 };
}

export function createJournalEntry(result: PayRunResult) {
  const taxPayable = round(result.totals.federalTax + result.totals.provincialTax);
  const otherPayable = round(result.totals.employeeDeductions - result.totals.cpp - result.totals.ei - taxPayable - result.totals.rspContribution - result.totals.groupInsurance);
  const cppPayable = round(result.totals.cpp * 2);
  const eiPayable = round(result.totals.ei + result.totals.employerContributions - result.totals.cpp);
  return [
    { account: '5000', name: 'Salaries Expense', debit: result.totals.payrollGrossPay, credit: 0 },
    { account: '5050', name: 'Contractor Fees Expense', debit: result.totals.contractorFees, credit: 0 },
    { account: '5100', name: 'Employer CPP/EI Expense', debit: result.totals.employerContributions, credit: 0 },
    { account: '5120', name: 'Vacation Expense', debit: result.totals.vacationAccrued, credit: 0 },
    { account: '2150', name: 'RSP Payable', debit: 0, credit: result.totals.rspContribution },
    { account: '2160', name: 'Group Insurance Payable', debit: 0, credit: result.totals.groupInsurance },
    { account: '2210', name: 'CPP Payable', debit: 0, credit: cppPayable },
    { account: '2220', name: 'EI Payable', debit: 0, credit: eiPayable },
    { account: '2230', name: 'Tax Payable', debit: 0, credit: taxPayable },
    { account: '2240', name: 'Other Payroll Deductions Payable', debit: 0, credit: otherPayable },
    { account: '2250', name: 'Vacation Payable', debit: 0, credit: result.totals.vacationAccrued },
    { account: '1100', name: 'Cash - Operating Account', debit: 0, credit: result.totals.netPay },
  ].filter((row) => row.debit || row.credit || !row.name.startsWith('Other'));
}

export function getRemittanceDueDate(payDate: string, type: RemitterType) {
  const date = parseLocalDate(payDate);
  if (!isValidDate(date)) return '';
  if (type === 'quarterly') {
    const month = date.getMonth();
    const year = date.getFullYear() + (month >= 9 ? 1 : 0);
    const dueMonth = month < 3 ? 3 : month < 6 ? 6 : month < 9 ? 9 : 0;
    return isoDate(new Date(year, dueMonth, 15));
  }
  if (type === 'accelerated1') {
    const day = date.getDate();
    return isoDate(day <= 15 ? new Date(date.getFullYear(), date.getMonth(), 25) : new Date(date.getFullYear(), date.getMonth() + 1, 10));
  }
  return isoDate(new Date(date.getFullYear(), date.getMonth() + 1, 15));
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value);
}

function isoDate(date: Date) {
  if (!isValidDate(date)) return '';
  return date.toISOString().slice(0, 10);
}

function parseLocalDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function isValidDate(date: Date) {
  return Number.isFinite(date.getTime());
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
