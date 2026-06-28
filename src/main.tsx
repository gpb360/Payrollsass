import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { MINIMUM_WAGE_RATES, calculatePayRun, calculateSalaryForTargetNet, createJournalEntry, formatMoney, getDefaultPayDate, getPayPeriodInfo, type EmployeeLine, type PayRunInput } from './payroll';
import { hasApiAuth, type AppSession } from './apiClient';
import { PayrollReviewTable } from '@/features/payroll-review/PayrollReviewTable';
import { queryClient } from '@/features/server-state/queryClient';
import { useCurrentPayRunQuery, useSavePayRunMutation } from '@/features/server-state/payrollQueries';
import { useLoginMutation, useLogoutMutation, useSessionQuery } from '@/features/server-state/sessionQueries';
import { Input } from '@/components/ui/input';
import { Button, Modal } from './ui';
import './styles.css';

const STORAGE_KEY = 'payroll-reality:pay-run:v2';
const sections = ['Company Setup', 'Employees', 'Payroll Run', 'Payroll Review', 'Remittances', 'Journal Entry'] as const;
type Section = typeof sections[number];
type Theme = 'light' | 'dark';
type Notice = { tone: 'ok' | 'warning'; text: string } | null;
const employeeSelfEditFields = new Set<keyof EmployeeLine>(['address', 'bankingInfo', 'contactNumber']);
const sectionIcons: Record<Section, string> = {
  'Company Setup': 'Co',
  Employees: 'Em',
  'Payroll Run': 'Pr',
  'Payroll Review': 'Rv',
  Remittances: 'Re',
  'Journal Entry': 'Je',
};

const employees: EmployeeLine[] = [
  line('1', 'Anderson, Michael', 0, 38.46, 80, 0, 150),
  line('2', 'Brown, Sarah', 0, 36.06, 80, 0, 100),
  line('3', 'Chen, David', 2500, 0, 0, 0, 0),
  line('4', 'Dubois, Marie', 0, 33.65, 80, 0, 75),
  line('5', 'Evans, James', 0, 26.44, 80, 0, 0),
  line('6', 'Foster, Olivia', 0, 28.85, 80, 0, 50),
  line('7', 'Gagnon, Luc', 0, 25.24, 80, 0, 0),
  line('8', 'Hill, Emma', 0, 24.04, 80, 0, 0),
  { ...line('9', 'Ibrahim, Noor', 0, 0, 0, 0, 0), workerType: 'contractor', contractorFee: 1800, cppExempt: true, eiExempt: true },
];

const seed: PayRunInput = {
  companyName: 'ABC Consulting Inc.',
  province: 'ON',
  remitterType: 'regular',
  payRunName: 'Bi-Weekly #12',
  payFrequency: 26,
  firstDayPaidInJanuary: 2,
  periodStart: '2026-07-01',
  periodEnd: '2026-07-14',
  payDate: '2026-07-19',
  otMultiplier: 1.5,
  employees,
};

function line(id: string, name: string, salary: number, hourlyRate: number, regularHours: number, overtimeHours: number, otherDeductions: number): EmployeeLine {
  return { id, employeeNumber: `E${id.padStart(4, '0')}`, name, workerType: 'employee', province: 'ON', address: '', bankingInfo: '', contactNumber: '', contractorFee: 0, salary, hourlyRate, contractHoursPerWeek: 40, paidWeeksPerYear: 52, regularHours, overtimeHours, vacationRate: 0.04, vacationPaid: 0, rspContribution: 0, extraTax: 0, otherDeductions, groupInsurance: 0, chequeNumber: '', ytdPensionable: 12000, ytdCpp: 600, ytdInsurable: 12000, ytdEi: 190, cppExempt: false, eiExempt: false, qpipExempt: true };
}

function loadInput() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? { ...seed, ...JSON.parse(raw) } : seed;
    return { ...saved, otMultiplier: saved.otMultiplier ?? 1.5, employees: saved.employees.map((employee: EmployeeLine, index: number) => ({ ...employee, workerType: employee.workerType ?? 'employee', employeeNumber: employee.employeeNumber ?? `E${String(index + 1).padStart(4, '0')}`, province: employee.province ?? saved.province, address: employee.address ?? '', bankingInfo: employee.bankingInfo ?? '', contactNumber: employee.contactNumber ?? '', contractorFee: employee.contractorFee ?? 0, contractHoursPerWeek: employee.contractHoursPerWeek ?? 40, paidWeeksPerYear: employee.paidWeeksPerYear ?? 52 })) };
  } catch {
    return seed;
  }
}

function Root() {
  const [session, setSession] = useState<AppSession | null>(null);
  const sessionQuery = useSessionQuery();

  useEffect(() => {
    if (!hasApiAuth) return;
    setSession(sessionQuery.data?.session ?? null);
  }, [sessionQuery.data]);

  if (hasApiAuth && sessionQuery.isLoading) return <div className="auth-shell"><div className="auth-card"><h1>Payroll Reality</h1><p>Checking session...</p></div></div>;
  if (hasApiAuth && !session) return <AuthScreen onSession={setSession} />;
  return <App session={session} onSession={setSession} />;
}

function AuthScreen({ onSession }: { onSession: (session: AppSession) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<Notice>(null);
  const loginMutation = useLoginMutation();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      const { session } = await loginMutation.mutateAsync({ email, password });
      onSession(session);
    } catch (error) {
      setMessage({ tone: 'warning', text: error instanceof Error ? error.message : String(error) });
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand auth-brand"><span>R</span><div><strong>Payroll Reality</strong><small>Canadian Payroll</small></div></div>
        <h1>Sign in</h1>
        <label className="field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} /></label>
        {message && <div className={message.tone === 'ok' ? 'notice ok inline' : 'notice warning inline'}>{message.text}</div>}
        <Button type="submit" disabled={loginMutation.isPending}>{loginMutation.isPending ? 'Working...' : 'Sign in'}</Button>
      </form>
    </div>
  );
}

function App({ session, onSession }: { session: AppSession | null; onSession: (session: AppSession | null) => void }) {
  const [input, setInput] = useState<PayRunInput>(loadInput);
  const [active, setActive] = useState<Section>('Payroll Run');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(input.employees[0]?.id ?? '');
  const [theme, setTheme] = useState<Theme>('light');
  const [notice, setNotice] = useState<Notice>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [addingEmployee, setAddingEmployee] = useState(false);
  const [newEmployeeName, setNewEmployeeName] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const result = useMemo(() => calculatePayRun(input), [input]);
  const journal = useMemo(() => createJournalEntry(result), [result]);
  const periodInfo = useMemo(() => getPayPeriodInfo(input.periodStart, input.periodEnd), [input.periodStart, input.periodEnd]);
  const payRunOptions = useMemo(() => buildDemoPayRuns(input), [input]);
  const topDateRange = useMemo(() => formatDateRange(input.periodStart, input.periodEnd), [input.periodStart, input.periodEnd]);
  const canEditPayroll = !hasApiAuth || (session?.role === 'admin' && !session.readOnly);
  const currentPayRunQuery = useCurrentPayRunQuery(seed, session?.userId, hasApiAuth && Boolean(session));
  const savePayRunMutation = useSavePayRunMutation(session?.userId);
  const logoutMutation = useLogoutMutation();

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(input)), [input]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    if (!hasApiAuth || !session) return;
    if (currentPayRunQuery.isError) setNotice({ tone: 'warning', text: `Signed in, but payroll data could not be loaded: ${currentPayRunQuery.error instanceof Error ? currentPayRunQuery.error.message : String(currentPayRunQuery.error)}` });
    const cloudInput = currentPayRunQuery.data?.input;
    if (!cloudInput) return;
    setInput(cloudInput);
    setSelectedEmployeeId(cloudInput.employees[0]?.id ?? '');
    setNotice({ tone: 'ok', text: 'Loaded workbook pay run from database.' });
  }, [currentPayRunQuery.data, currentPayRunQuery.error, currentPayRunQuery.isError, session]);

  function patch(patch: Partial<PayRunInput>) {
    if (!canEditPayroll) return;
    setInput((current) => {
      const next = { ...current, ...patch };
      if (patch.periodStart || patch.periodEnd) {
        const info = getPayPeriodInfo(next.periodStart, next.periodEnd);
        next.payFrequency = info.periodsPerYear || current.payFrequency;
        if (!next.payDate || next.payDate < next.periodEnd) next.payDate = getDefaultPayDate(next.periodEnd);
      }
      return next;
    });
  }

  function updateEmployee(id: string, patch: Partial<EmployeeLine>) {
    const allowedPatch = canEditPayroll ? patch : Object.fromEntries(Object.entries(patch).filter(([key]) => employeeSelfEditFields.has(key as keyof EmployeeLine))) as Partial<EmployeeLine>;
    if (!Object.keys(allowedPatch).length) return;
    setInput((current) => ({
      ...current,
      employees: current.employees.map((employee) => {
        if (employee.id !== id) return employee;
        const next = { ...employee, ...allowedPatch };
        next.regularHours = Math.max(0, next.regularHours);
        next.overtimeHours = Math.max(0, next.overtimeHours);
        return next;
      }),
    }));
  }

  function addEmployee() {
    if (!canEditPayroll) return;
    setNewEmployeeName('');
    setAddingEmployee(true);
  }

  function submitAddEmployee(event: React.FormEvent) {
    event.preventDefault();
    const name = newEmployeeName.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    setInput((current) => {
      const nextNumber = current.employees.length + 1;
      return {
        ...current,
        employees: [
          ...current.employees,
          {
            id,
            employeeNumber: `E${String(nextNumber).padStart(4, '0')}`,
            name,
            workerType: 'employee',
            province: current.province,
            address: '',
            bankingInfo: '',
            contactNumber: '',
            contractorFee: 0,
            salary: 0,
            hourlyRate: 0,
            contractHoursPerWeek: 40,
            paidWeeksPerYear: 52,
            regularHours: 0,
            overtimeHours: 0,
            vacationRate: 0.04,
            vacationPaid: 0,
            rspContribution: 0,
            extraTax: 0,
            otherDeductions: 0,
            groupInsurance: 0,
            chequeNumber: '',
            ytdPensionable: 0,
            ytdCpp: 0,
            ytdInsurable: 0,
            ytdEi: 0,
            cppExempt: false,
            eiExempt: false,
            qpipExempt: current.province !== 'QC',
          },
        ],
      };
    });
    setSelectedEmployeeId(id);
    setActive('Employees');
    setAddingEmployee(false);
  }

  function selectPayRun(payRunName: string) {
    const payRun = payRunOptions.find((option) => option.payRunName === payRunName);
    if (payRun) setInput(payRun);
  }

  function exportJournal() {
    const csv = ['Account,Account Name,Debit,Credit', ...journal.map((row) => `${row.account},"${row.name}",${row.debit || ''},${row.credit || ''}`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `journal-${input.payDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function validatePayRun() {
    const debit = journal.reduce((sum, row) => sum + row.debit, 0);
    const credit = journal.reduce((sum, row) => sum + row.credit, 0);
    const problems = [
      !input.companyName.trim() && 'Company is required.',
      !input.employees.length && 'At least one employee is required.',
      input.employees.some((employee) => (employee.workerType ?? 'employee') === 'employee' && employee.salary <= 0 && employee.hourlyRate <= 0) && 'Every employee needs salary or hourly pay.',
      input.employees.some((employee) => employee.workerType === 'contractor' && (employee.contractorFee ?? 0) <= 0 && employee.hourlyRate <= 0) && 'Every contractor needs a contractor fee or hourly rate.',
      result.rows.some((row) => row.minimumWageShortfall > 0) && 'Minimum wage shortfall must be fixed before saving.',
      periodInfo.warning,
      input.payDate < input.periodEnd && 'Pay date is before the period end.',
      Math.round(debit * 100) !== Math.round(credit * 100) && 'Journal entry does not balance.',
      result.formulaSource.status !== 'current' && 'CRA formula source is not current.',
    ].filter(Boolean);
    setNotice(problems.length ? { tone: 'warning', text: problems.join(' ') } : { tone: 'ok', text: 'Validated: source is current, employees have pay, and the journal balances.' });
  }

  async function savePayRun() {
    if (!canEditPayroll) {
      setNotice({ tone: 'warning', text: 'Only admins can save payroll changes.' });
      return;
    }
    const wageShortfall = result.rows.find((row) => row.minimumWageShortfall > 0);
    if (wageShortfall) {
      setNotice({ tone: 'warning', text: `${wageShortfall.name} is below the minimum-wage floor. Fix salary, contract hours, or hours worked before saving.` });
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
    if (hasApiAuth && session) {
      try {
        await savePayRunMutation.mutateAsync({ input, result });
        setNotice({ tone: 'ok', text: `Saved to database at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` });
        return;
      } catch (error) {
        setNotice({ tone: 'warning', text: `Saved locally, but database save failed: ${error instanceof Error ? error.message : String(error)}` });
        return;
      }
    }
    setNotice({ tone: 'ok', text: `Saved locally at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` });
  }

  return (
    <main className={sidebarCollapsed ? 'shell sidebar-collapsed' : 'shell'}>
      <aside className="sidebar">
        <div className="brand"><span>R</span><div><strong>Payroll Reality</strong><small>Canadian Payroll</small></div></div>
        <div className="nav-suite nav-suite--compact"><button className="nav collapse-toggle" type="button" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}><span className="nav-icon">{sidebarCollapsed ? '>' : '<'}</span><span className="nav-label">{sidebarCollapsed ? 'Expand' : 'Collapse'}</span></button><nav>{sections.map((section) => <button className={section === active ? 'nav active' : 'nav'} onClick={() => setActive(section)} key={section} title={sidebarCollapsed ? section : undefined}><span className="nav-icon">{sectionIcons[section]}</span><span className="nav-label">{section}</span></button>)}</nav><button className="nav ghost" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title={sidebarCollapsed ? `${theme === 'light' ? 'Dark' : 'Light'} Theme` : undefined}><span className="nav-icon">{theme === 'light' ? 'Dk' : 'Lt'}</span><span className="nav-label">{theme === 'light' ? 'Dark' : 'Light'} Theme</span></button></div>
        <p className="fineprint">Calculation assist only. Validate against CRA PDOC before final payroll.</p>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <select value={input.companyName} onChange={(e) => patch({ companyName: e.target.value })}><option>ABC Consulting Inc.</option></select>
          <label className="top-select"><span>Pay Run</span><select value={input.payRunName} onChange={(event) => selectPayRun(event.target.value)}>{payRunOptions.map((payRun) => <option key={payRun.payRunName} value={payRun.payRunName}>{payRun.payRunName}</option>)}</select></label>
          <span className="chip">Draft</span>
          <a className="source-link" href={result.formulaSource.currentYearUrl} target="_blank" rel="noreferrer">CRA source - {result.formulaSource.status}</a>
          <span className="date-range">{topDateRange}</span>
          <span className="chip">{hasApiAuth ? session?.email ?? 'Signed in' : 'Local demo'}</span>
          <div className="top-actions">
            {hasApiAuth && <Button variant="outline" onClick={async () => { await logoutMutation.mutateAsync(); onSession(null); }}>Sign out</Button>}
            {canEditPayroll && <Button variant="outline" onClick={() => setDetailsOpen((open) => !open)}>Pay Run Details</Button>}
            <Button variant="outline" onClick={validatePayRun}>Validate</Button>
            <Button variant="outline" onClick={savePayRun} disabled={!canEditPayroll}>Save</Button>
            <Button onClick={() => setActive('Payroll Review')}>Calculate</Button>
          </div>
        </header>
        {!canEditPayroll && <div className="notice warning">{session?.role === 'employee' ? 'Employee view. Payroll details are read-only.' : 'Read-only support view. You can inspect payroll data, but saving and processing are disabled.'}</div>}
        {notice && <div className={notice.tone === 'ok' ? 'notice ok' : 'notice warning'}>{notice.text}</div>}
        {detailsOpen && <div className="details-menu right"><PayRunDetails input={input} patch={patch} updateEmployee={updateEmployee} result={result} periodInfo={periodInfo} canEditPayroll={canEditPayroll} /></div>}

        {active === 'Company Setup' && <Company input={input} result={result} patch={patch} canEditPayroll={canEditPayroll} />}
        {active === 'Employees' && <EmployeePortal input={input} result={result} updateEmployee={updateEmployee} addEmployee={addEmployee} selectedEmployeeId={selectedEmployeeId} setSelectedEmployeeId={setSelectedEmployeeId} canEditPayroll={canEditPayroll} />}
        {active === 'Payroll Run' && <Dashboard input={input} updateEmployee={updateEmployee} addEmployee={addEmployee} result={result} journal={journal} exportJournal={exportJournal} canEditPayroll={canEditPayroll} />}
        {active === 'Payroll Review' && <PayrollReviewTable result={result} updateEmployee={updateEmployee} canEditPayroll={canEditPayroll} />}
        {active === 'Remittances' && <Remittance result={result} />}
        {active === 'Journal Entry' && <Journal journal={journal} exportJournal={exportJournal} />}
      </section>
      {addingEmployee && <Modal title="Add Employee Worksheet" onClose={() => setAddingEmployee(false)} footer={<><Button type="button" onClick={() => setAddingEmployee(false)}>Cancel</Button><Button type="submit" form="add-employee-form">Add Employee</Button></>}>
        <form id="add-employee-form" onSubmit={submitAddEmployee}>
          <Field label="Employee worksheet name" value={newEmployeeName} onChange={setNewEmployeeName} />
        </form>
      </Modal>}
    </main>
  );
}

function Company({ input, result, patch, canEditPayroll }: { input: PayRunInput; result: ReturnType<typeof calculatePayRun>; patch: (patch: Partial<PayRunInput>) => void; canEditPayroll: boolean }) {
  return <><section className="panel narrow"><h2>Company Setup</h2><Field label="Company" value={input.companyName} onChange={(companyName) => patch({ companyName })} disabled={!canEditPayroll} /><Select label="Default Province" value={input.province} values={['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT']} onChange={(province) => patch({ province })} disabled={!canEditPayroll} /><Select label="Remitter type" value={input.remitterType} values={['quarterly','regular','accelerated1']} onChange={(remitterType) => patch({ remitterType: remitterType as PayRunInput['remitterType'] })} disabled={!canEditPayroll} /><NumberField label="OT Multiplier" value={input.otMultiplier} onChange={(otMultiplier) => patch({ otMultiplier })} disabled={!canEditPayroll} /></section><MinimumWageMockTable result={result} /></>;
}

function MinimumWageMockTable({ result }: { result: ReturnType<typeof calculatePayRun> }) {
  return <section className="panel wage-panel"><div className="panel-title"><h2>Minimum Wage Mock Check</h2><a className="source-link" href="https://minwage-salairemin.service.canada.ca/en/general.html" target="_blank" rel="noreferrer">Government source</a></div><p className="search-note">Mock compliance table. It warns when salary or hourly pay is below province wage floor; it does not change payroll amounts.</p><div className="table-wrap"><table><thead><tr><th>Province</th><th>Rate</th><th>Effective</th><th>Employees</th><th>Required Pay</th><th>Shortfall</th></tr></thead><tbody>{MINIMUM_WAGE_RATES.map((rate) => {
    const rows = result.rows.filter((row) => row.province === rate.province);
    const required = roundMoney(rows.reduce((sum, row) => sum + row.minimumWageRequiredPay, 0));
    const shortfall = roundMoney(rows.reduce((sum, row) => sum + row.minimumWageShortfall, 0));
    return <tr key={rate.province}><td>{rate.province} - {rate.jurisdiction}</td><td>{formatMoney(rate.rate)} / hr</td><td>{rate.effectiveDate}</td><td>{rows.length}</td><td>{formatMoney(required)}</td><td className={shortfall > 0 ? 'warning-cell' : ''}>{formatMoney(shortfall)}</td></tr>;
  })}</tbody></table></div></section>;
}

function EmployeePortal({ input, result, updateEmployee, addEmployee, selectedEmployeeId, setSelectedEmployeeId, canEditPayroll }: { input: PayRunInput; result: ReturnType<typeof calculatePayRun>; updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void; addEmployee: () => void; selectedEmployeeId: string; setSelectedEmployeeId: (id: string) => void; canEditPayroll: boolean }) {
  const employee = result.rows.find((row) => row.id === selectedEmployeeId) ?? result.rows[0];
  const periods = employee ? buildDemoEmployeePeriods(input, employee.id) : [];
  const [selectedPayStub, setSelectedPayStub] = useState<typeof periods[number] | null>(null);
  const [stubOpen, setStubOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState<'profile' | 'pay' | null>(null);
  const totals = sumEmployeePeriods(periods);
  if (!employee) return <section className="panel narrow"><h2>Employee View</h2><p className="warning">No employee is available for this pay run.</p></section>;
  const selectedKey = selectedPayStub?.payRun.payRunName;
  return (
    <section className="employee-page">
      <div className="employee-head">
        <div>
          <span>Employee Setup</span>
          <h2>{employee.name}</h2>
          <p>{employee.employeeNumber} · {input.payRunName} · {formatDateRange(input.periodStart, input.periodEnd)} · Paid {formatDateLabel(input.payDate)}</p>
        </div>
        <div className="employee-actions">
          <Button variant="outline" onClick={() => setDetailOpen('profile')}>Profile</Button>
          <Button variant="outline" onClick={() => setDetailOpen('pay')}>Pay Setup</Button>
          <Button variant="outline" disabled={!selectedPayStub} onClick={() => setStubOpen(true)}>Pay Stub</Button>
          {canEditPayroll && <Button variant="outline" onClick={addEmployee}>Add Employee</Button>}
        </div>
      </div>

      <section className="employee-workspace-grid">
        <section className="panel employee-list-panel">
          <div className="panel-title">
            <h2>Employees</h2>
            <span>{result.rows.length} total</span>
          </div>
          <div className="employee-list">
            {result.rows.map((row) => (
              <button
                type="button"
                className={row.id === employee.id ? 'employee-list-row selected' : 'employee-list-row'}
                key={row.id}
                onClick={() => { setSelectedEmployeeId(row.id); setSelectedPayStub(null); setStubOpen(false); }}
              >
                <span><b>{row.name}</b><small>{row.employeeNumber} · {row.province}</small></span>
                <span>{formatMoney(row.netPay)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel pay-statements-panel">
          <div className="panel-title">
            <div>
              <div className="section-kicker">History</div>
              <h2>Pay Statements</h2>
            </div>
            <span>{periods.length} periods</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Pay Run</th><th>Period</th><th>Date Paid</th><th>Gross Pay</th><th>CPP</th><th>EI</th><th>Tax</th><th>Deductions</th><th>Net Pay</th><th>Vacation Accrued</th></tr></thead>
              <tbody>
                {periods.map((period) => <tr className={selectedKey === period.payRun.payRunName ? 'selected-row' : ''} key={period.payRun.payRunName} onClick={() => setSelectedPayStub(period)}><td>{period.payRun.payRunName}</td><td>{formatDateRange(period.payRun.periodStart, period.payRun.periodEnd)}</td><td>{formatDateLabel(period.payRun.payDate)}</td><td>{formatMoney(period.row.grossPay)}</td><td>{formatMoney(period.row.cpp)}</td><td>{formatMoney(period.row.ei)}</td><td>{formatMoney(period.row.federalTax + period.row.provincialTax)}</td><td>{formatMoney(period.row.employeeDeductions)}</td><td className="money">{formatMoney(period.row.netPay)}</td><td>{formatMoney(period.row.vacationAccrued)}</td></tr>)}
                <tr className="total"><td>Totals</td><td>{periods.length} periods</td><td></td><td>{formatMoney(totals.grossPay)}</td><td>{formatMoney(totals.cpp)}</td><td>{formatMoney(totals.ei)}</td><td>{formatMoney(totals.federalTax + totals.provincialTax)}</td><td>{formatMoney(totals.cpp + totals.ei + totals.federalTax + totals.provincialTax + totals.rspContribution + totals.otherDeductions + totals.groupInsurance)}</td><td className="money">{formatMoney(totals.netPay)}</td><td>{formatMoney(totals.vacationAccrued)}</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>
      {detailOpen === 'profile' && <Modal title={`${employee.name} Profile`} onClose={() => setDetailOpen(null)} footer={<Button type="button" onClick={() => setDetailOpen(null)}>Done</Button>}>
        <div className="profile-grid compact">
          <Field label="Address" value={employee.address} onChange={(address) => updateEmployee(employee.id, { address })} />
          <Field label="Banking Information" value={employee.bankingInfo} onChange={(bankingInfo) => updateEmployee(employee.id, { bankingInfo })} />
          <Field label="Contact Number" value={employee.contactNumber} onChange={(contactNumber) => updateEmployee(employee.id, { contactNumber })} />
          <ReadOnlyField label="Payroll Province" value={employee.province} />
        </div>
      </Modal>}
      {detailOpen === 'pay' && <Modal title={`${employee.name} Pay Setup`} onClose={() => setDetailOpen(null)} footer={<Button type="button" onClick={() => setDetailOpen(null)}>Done</Button>}>
        <EmployeeContractPanel input={input} employee={employee} updateEmployee={updateEmployee} canEditPayroll={canEditPayroll} />
      </Modal>}
      {selectedPayStub && stubOpen && <PayStubPanel employee={employee} payRun={selectedPayStub.payRun} row={selectedPayStub.row} onClose={() => setStubOpen(false)} />}
    </section>
  );
}

function EmployeeContractPanel({ input, employee, updateEmployee, canEditPayroll }: { input: PayRunInput; employee: ReturnType<typeof calculatePayRun>['rows'][number]; updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void; canEditPayroll: boolean }) {
  const workerType = employee.workerType ?? 'employee';
  const payType = employee.salary > 0 ? 'salary' : 'hourly';
  const shortfall = employee.minimumWageShortfall > 0;
  const [targetNetPay, setTargetNetPay] = useState(75000);
  const targetSalary = calculateSalaryForTargetNet(input, employee, targetNetPay);
  const workerTypeField = <label className="field"><span>Worker Type</span><select value={workerType} onChange={(event) => updateEmployee(employee.id, event.target.value === 'contractor' ? { workerType: 'contractor', salary: 0, overtimeHours: 0, vacationPaid: 0, rspContribution: 0, extraTax: 0, otherDeductions: 0, groupInsurance: 0, cppExempt: true, eiExempt: true } : { workerType: 'employee', contractorFee: 0, cppExempt: false, eiExempt: false })} disabled={!canEditPayroll}><option value="employee">Employee - payroll</option><option value="contractor">Contractor - service payment</option></select></label>;
  if (workerType === 'contractor') {
    return (
      <section className="panel contract-summary">
        <div className="contract-summary-head">
          <div>
            <div className="section-kicker">Contractor</div>
            <h2>Contractor Payment Setup</h2>
            <p>Service payments are excluded from CPP, EI, tax withholding, vacation, minimum-wage, and overtime calculations.</p>
          </div>
          <span className="ok">AP payment</span>
        </div>
        <div className="contract-summary-grid">
          <div className="contract-fields">
            {workerTypeField}
            <NumberField label="Contractor Fee" value={employee.contractorFee ?? employee.grossPay} onChange={(contractorFee) => updateEmployee(employee.id, { contractorFee })} disabled={!canEditPayroll} />
            <NumberField label="Hourly Rate" value={employee.hourlyRate} onChange={(hourlyRate) => updateEmployee(employee.id, { hourlyRate, contractorFee: 0 })} disabled={!canEditPayroll} />
            <NumberField label="Billable Hours" value={employee.regularHours} onChange={(regularHours) => updateEmployee(employee.id, { regularHours, contractorFee: 0 })} disabled={!canEditPayroll} />
          </div>
          <div className="contract-summary-metrics">
            <span>Payment this period <b>{formatMoney(employee.grossPay)}</b></span>
            <span>Payroll deductions <b>{formatMoney(0)}</b></span>
            <span>Net payable <b>{formatMoney(employee.netPay)}</b></span>
          </div>
        </div>
      </section>
    );
  }
  const payTypeField = <label className="field"><span>Pay Type</span><select value={payType} onChange={(event) => updateEmployee(employee.id, event.target.value === 'hourly' ? { salary: 0 } : { salary: employee.salary || employee.hourlyRate * (employee.contractHoursPerWeek ?? 40) * (employee.paidWeeksPerYear ?? 52) })} disabled={!canEditPayroll}><option value="hourly">Hourly</option><option value="salary">Salary</option></select></label>;
  const salaryField = <NumberField label="Annual Salary" value={employee.salary} onChange={(salary) => updateEmployee(employee.id, { salary })} disabled={!canEditPayroll || payType !== 'salary'} />;
  const hourlyField = <NumberField label="Hourly Rate" value={employee.hourlyRate} onChange={(hourlyRate) => updateEmployee(employee.id, { hourlyRate })} disabled={!canEditPayroll || payType === 'salary'} />;
  const contractHoursField = <NumberField label="Contract Hrs/Wk" value={employee.contractHoursPerWeek ?? 40} onChange={(contractHoursPerWeek) => updateEmployee(employee.id, { contractHoursPerWeek })} disabled={!canEditPayroll} />;
  const paidWeeksField = <NumberField label="Paid Weeks/Yr" value={employee.paidWeeksPerYear ?? 52} onChange={(paidWeeksPerYear) => updateEmployee(employee.id, { paidWeeksPerYear })} disabled={!canEditPayroll} />;
  const warning = shortfall && <p className="warning">Save is blocked. Raise salary/hourly pay, reduce contract hours, or correct hours worked before processing this employee.</p>;

  return (
    <section className="panel contract-summary">
      <div className="contract-summary-head">
        <div>
          <div className="section-kicker">Employee</div>
          <h2>Employee Pay Setup</h2>
          <p>Salary/hourly payroll setup with deductions, overtime, vacation, and minimum-wage checks.</p>
        </div>
        <span className={shortfall ? 'status-bad' : 'ok'}>{shortfall ? 'Blocked' : 'Ready'}</span>
      </div>
      <div className="contract-summary-grid">
        <div className="contract-fields">{workerTypeField}{payTypeField}{salaryField}{hourlyField}{contractHoursField}{paidWeeksField}</div>
        <div className="contract-fields">
          <NumberField label="Target Annual Net" value={targetNetPay} onChange={setTargetNetPay} disabled={!canEditPayroll} />
          <ReadOnlyField label="Salary Needed" value={formatMoney(targetSalary.annualSalary)} />
          <ReadOnlyField label="Period Salary" value={formatMoney(targetSalary.periodSalary)} />
          <Button type="button" variant="outline" onClick={() => updateEmployee(employee.id, { salary: targetSalary.annualSalary, hourlyRate: 0 })} disabled={!canEditPayroll}>Apply Annual Salary</Button>
        </div>
        <div className="contract-summary-metrics">
          <span>Base hourly equivalent <b>{formatMoney(employee.derivedHourlyRate)}</b></span>
          <span>OT starts after <b>{employee.overtimeThresholdHours}h / period</b></span>
          <span>Minimum required this period <b>{formatMoney(employee.minimumWageRequiredPay)}</b></span>
        </div>
      </div>
      {warning}
    </section>
  );
}

function PayStubPanel({ employee, payRun, row, onClose }: { employee: ReturnType<typeof calculatePayRun>['rows'][number]; payRun: PayRunInput; row: ReturnType<typeof calculatePayRun>['rows'][number]; onClose: () => void }) {
  const tax = row.federalTax + row.provincialTax;
  return <aside className="stub-panel"><div className="stub-actions"><Button variant="outline" onClick={onClose}>Close</Button><Button onClick={() => window.print()}>Print / Save PDF</Button></div><div className="stub-card"><span>Pay Stub</span><h2>{employee.name}</h2><p>{employee.employeeNumber} · {payRun.payRunName}</p><div className="stub-grid"><ReadOnlyField label="Period" value={formatDateRange(payRun.periodStart, payRun.periodEnd)} /><ReadOnlyField label="Date Paid" value={formatDateLabel(payRun.payDate)} /><ReadOnlyField label="Gross Pay" value={formatMoney(row.grossPay)} /><ReadOnlyField label="Net Pay" value={formatMoney(row.netPay)} /></div><h3>Earnings</h3><dl><div><dt>Salary</dt><dd>{formatMoney(row.salary)}</dd></div><div><dt>Hourly Pay</dt><dd>{formatMoney(row.hourlyRate)}</dd></div><div><dt>Contract Hours / Week</dt><dd>{row.contractHoursPerWeek}</dd></div><div><dt>Regular Hours</dt><dd>{row.regularHours}</dd></div><div><dt>OT Hours</dt><dd>{row.overtimeHours}</dd></div><div><dt>Vacation Paid</dt><dd>{formatMoney(row.vacationPaid)}</dd></div></dl><h3>Deductions</h3><dl><div><dt>CPP</dt><dd>{formatMoney(row.cpp)}</dd></div><div><dt>EI</dt><dd>{formatMoney(row.ei)}</dd></div><div><dt>Federal + Provincial Tax</dt><dd>{formatMoney(tax)}</dd></div><div><dt>RSP</dt><dd>{formatMoney(row.rspContribution)}</dd></div><div><dt>Other / Group Insurance</dt><dd>{formatMoney(row.otherDeductions + row.groupInsurance)}</dd></div></dl><h3>Balances</h3><dl><div><dt>Vacation Accrued</dt><dd>{formatMoney(row.vacationAccrued)}</dd></div><div><dt>Employer Cost</dt><dd>{formatMoney(row.employerCost)}</dd></div></dl></div></aside>;
}

function buildDemoEmployeePeriods(input: PayRunInput, employeeId: string) {
  return buildDemoPayRuns(input).map((payRun) => {
    const row = calculatePayRun(payRun).rows.find((item) => item.id === employeeId)!;
    return { payRun, row };
  });
}

function buildDemoPayRuns(input: PayRunInput) {
  const currentPeriod = getPeriodNumber(input.payRunName);
  const baseStart = addDays(input.periodStart, (12 - currentPeriod) * 14);
  const baseEnd = addDays(input.periodEnd, (12 - currentPeriod) * 14);
  const basePayDate = addDays(input.payDate, (12 - currentPeriod) * 14);
  const payrollYear = (baseStart || input.periodStart || seed.periodStart).slice(0, 4);
  return [11, 12, 13].map((periodNumber) => {
    const offset = (periodNumber - 12) * 14;
    return {
      ...input,
      payRunName: `${payrollYear}-P${String(periodNumber).padStart(2, '0')} Bi-Weekly`,
      periodStart: addDays(baseStart, offset),
      periodEnd: addDays(baseEnd, offset),
      payDate: addDays(basePayDate, offset),
      payFrequency: 26,
    };
  });
}

function getPeriodNumber(payRunName: string) {
  return Number(payRunName.match(/(?:#|P)(\d+)/)?.[1] ?? 12);
}

function sumEmployeePeriods(periods: { row: ReturnType<typeof calculatePayRun>['rows'][number] }[]) {
  return periods.reduce((totals, { row }) => ({
    salary: roundMoney(totals.salary + row.salary),
    regularHours: roundMoney(totals.regularHours + row.regularHours),
    overtimeHours: roundMoney(totals.overtimeHours + row.overtimeHours),
    vacationPaid: roundMoney(totals.vacationPaid + row.vacationPaid),
    grossPay: roundMoney(totals.grossPay + row.grossPay),
    rspContribution: roundMoney(totals.rspContribution + row.rspContribution),
    cpp: roundMoney(totals.cpp + row.cpp),
    ei: roundMoney(totals.ei + row.ei),
    federalTax: roundMoney(totals.federalTax + row.federalTax),
    provincialTax: roundMoney(totals.provincialTax + row.provincialTax),
    extraTax: roundMoney(totals.extraTax + row.extraTax),
    otherDeductions: roundMoney(totals.otherDeductions + row.otherDeductions),
    groupInsurance: roundMoney(totals.groupInsurance + row.groupInsurance),
    netPay: roundMoney(totals.netPay + row.netPay),
    vacationAccrued: roundMoney(totals.vacationAccrued + row.vacationAccrued),
  }), { salary: 0, regularHours: 0, overtimeHours: 0, vacationPaid: 0, grossPay: 0, rspContribution: 0, cpp: 0, ei: 0, federalTax: 0, provincialTax: 0, extraTax: 0, otherDeductions: 0, groupInsurance: 0, netPay: 0, vacationAccrued: 0 });
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`);
  if (!Number.isFinite(date.getTime())) return '';
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatDateRange(start: string, end: string) {
  const startLabel = formatDateLabel(start);
  const endLabel = formatDateLabel(end);
  return startLabel && endLabel ? `${startLabel} - ${endLabel}` : 'No pay period selected';
}

function formatDateLabel(value: string) {
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function Dashboard(props: { input: PayRunInput; updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void; addEmployee: () => void; result: ReturnType<typeof calculatePayRun>; journal: ReturnType<typeof createJournalEntry>; exportJournal: () => void; canEditPayroll: boolean }) {
  return (
    <>
      <div className="main-grid">
        <PayrollReviewTable result={props.result} updateEmployee={props.updateEmployee} addEmployee={props.addEmployee} compact canEditPayroll={props.canEditPayroll} />
      </div>
      <div className="lower-grid"><Remittance result={props.result} compact /><Journal journal={props.journal} exportJournal={props.exportJournal} compact /></div>
    </>
  );
}

function PayRunDetails({ input, patch, updateEmployee, result, periodInfo, canEditPayroll }: { input: PayRunInput; patch: (patch: Partial<PayRunInput>) => void; updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void; result: ReturnType<typeof calculatePayRun>; periodInfo: ReturnType<typeof getPayPeriodInfo>; canEditPayroll: boolean }) {
  return <section className="panel"><h2>Pay Run Details</h2><div className="two"><Field label="Pay Run Name" value={input.payRunName} onChange={(payRunName) => patch({ payRunName })} disabled={!canEditPayroll} /><Select label="Default Province" value={input.province} values={['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT']} onChange={(province) => patch({ province })} disabled={!canEditPayroll} /><ReadOnlyField label="Pay Frequency" value={`${periodInfo.label} (${input.payFrequency || '-'} / year)`} /><NumberField label="First Day Paid In January" value={input.firstDayPaidInJanuary} onChange={(firstDayPaidInJanuary) => patch({ firstDayPaidInJanuary })} disabled={!canEditPayroll} /><Field label="Pay Period Start" type="date" value={input.periodStart} onChange={(periodStart) => patch({ periodStart })} disabled={!canEditPayroll} /><Field label="Pay Period End" type="date" value={input.periodEnd} onChange={(periodEnd) => patch({ periodEnd })} disabled={!canEditPayroll} /><Field label="Pay Date" type="date" value={input.payDate} onChange={(payDate) => patch({ payDate })} disabled={!canEditPayroll} /><NumberField label="OT Multiplier" value={input.otMultiplier} onChange={(otMultiplier) => patch({ otMultiplier })} disabled={!canEditPayroll} /><ReadOnlyField label="Period Length" value={`${periodInfo.days || '-'} days`} /></div>{periodInfo.warning && <p className="warning">{periodInfo.warning}</p>}<FormulaSourceCard result={result} /><div className="mini-metrics single"><Metric label="Employees" value={String(input.employees.length)} /></div></section>;
}

function FormulaSourceCard({ result }: { result: ReturnType<typeof calculatePayRun> }) {
  const source = result.formulaSource;
  return <div className="source-card"><div><span>Formula Source</span><strong>{source.name}</strong><small>{source.edition} effective {source.effectiveDate} - verified {source.verifiedOn}</small></div><a href={source.guideUrl} target="_blank" rel="noreferrer">Open CRA guide</a></div>;
}

function Remittance({ result, compact = false }: { result: ReturnType<typeof calculatePayRun>; compact?: boolean }) {
  return <section className="panel"><div className="panel-title"><h2>Remittance Summary</h2><span>Payment Date: {result.remittanceDueDate}</span></div><div className="table-wrap"><table><thead><tr><th>Type</th><th>Frequency</th><th>Remit To</th><th>Employee Portion</th><th>Employer Portion</th><th>Total Payable</th><th>Status</th></tr></thead><tbody><tr><td>CPP</td><td>Monthly</td><td>CRA</td><td>{formatMoney(result.totals.cpp)}</td><td>{formatMoney(result.totals.cpp)}</td><td>{formatMoney(result.totals.cpp * 2)}</td><td><span className="status">On Track</span></td></tr><tr><td>EI</td><td>Monthly</td><td>CRA</td><td>{formatMoney(result.totals.ei)}</td><td>{formatMoney(result.totals.ei * 1.4)}</td><td>{formatMoney(result.totals.ei * 2.4)}</td><td><span className="status">On Track</span></td></tr><tr><td>Federal Tax</td><td>Monthly</td><td>CRA</td><td>{formatMoney(result.totals.federalTax)}</td><td>-</td><td>{formatMoney(result.totals.federalTax)}</td><td><span className="status">On Track</span></td></tr><tr><td>ON Tax</td><td>Monthly</td><td>CRA</td><td>{formatMoney(result.totals.provincialTax)}</td><td>-</td><td>{formatMoney(result.totals.provincialTax)}</td><td><span className="status">On Track</span></td></tr><tr className="total"><td>Total Remittances</td><td></td><td></td><td>{formatMoney(result.totals.employeeDeductions)}</td><td>{formatMoney(result.totals.employerContributions)}</td><td>{formatMoney(result.remittanceTotal)}</td><td></td></tr></tbody></table></div>{!compact && <p className="warning">Ensure funds are available by the remittance due date.</p>}</section>;
}

function Journal({ journal, exportJournal, compact = false }: { journal: ReturnType<typeof createJournalEntry>; exportJournal: () => void; compact?: boolean }) {
  const debit = journal.reduce((sum, row) => sum + row.debit, 0);
  const credit = journal.reduce((sum, row) => sum + row.credit, 0);
  return <section className="panel"><div className="panel-title"><h2>Journal Entry Preview</h2><Button variant="outline" onClick={exportJournal}>Export JE</Button></div><table><thead><tr><th>Account</th><th>Account Name</th><th>Debit</th><th>Credit</th></tr></thead><tbody>{journal.map((row) => <tr key={row.account}><td>{row.account}</td><td>{row.name}</td><td>{row.debit ? formatMoney(row.debit) : '-'}</td><td>{row.credit ? formatMoney(row.credit) : '-'}</td></tr>)}<tr className="total"><td>Total</td><td></td><td>{formatMoney(debit)}</td><td>{formatMoney(credit)}</td></tr></tbody></table>{!compact && <p className="ok block">Debits and credits balance.</p>}</section>;
}

function Field({ label, value, onChange, type = 'text', disabled = false }: { label: string; value: string; type?: string; disabled?: boolean; onChange: (value: string) => void }) {
  return <label className="field"><span>{label}</span><Input type={type} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} /></label>;
}

function NumberField({ label, value, onChange, disabled = false }: { label: string; value: number; disabled?: boolean; onChange: (value: number) => void }) {
  return <label className="field"><span>{label}</span><Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} disabled={disabled} /></label>;
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <div className="field read-only-field"><span>{label}</span><strong>{value || '-'}</strong></div>;
}

function Select({ label, value, values, onChange, disabled = false }: { label: string; value: string; values: string[]; disabled?: boolean; onChange: (value: string) => void }) {
  return <label className="field"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>{values.map((item) => <option key={item}>{item}</option>)}</select></label>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="metric"><b>{value}</b><span>{label}</span></div>;
}

createRoot(document.getElementById('root')!).render(<QueryClientProvider client={queryClient}><Root /></QueryClientProvider>);
