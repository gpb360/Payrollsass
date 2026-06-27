const { audit, sql } = require('./_lib.cjs');

function dateOnly(value) {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

async function loadPayRun(current, fallback) {
  if (!current.companyId) return null;
  const companies = await sql()`select * from companies where id = ${current.companyId} limit 1`;
  const company = companies[0];
  if (!company) return null;

  const payRuns = await sql()`
    select * from pay_runs
    where company_id = ${current.companyId}
    order by payroll_year desc, period_number desc, created_at desc
    limit 1
  `;
  const payRun = payRuns[0];
  const employees = await sql()`
    select e.*, eps.salary, eps.hourly_rate, eps.contract_hours_per_week, eps.paid_weeks_per_year, eps.vacation_rate, eps.cpp_qpp_exempt, eps.ei_exempt, eps.qpip_exempt
    from employees e
    left join lateral (
      select * from employee_pay_settings eps
      where eps.employee_id = e.id
      order by eps.effective_from desc
      limit 1
    ) eps on true
    where e.company_id = ${current.companyId}
      and (${current.role !== 'employee'} or e.id = ${current.employeeId})
    order by e.employee_number, e.display_name
  `;
  const lines = payRun ? await sql()`select * from pay_run_lines where pay_run_id = ${payRun.id}` : [];

  await audit(current, 'read', 'pay_run', payRun?.id ?? null, { readOnly: current.readOnly });

  return {
    ...fallback,
    companyName: company.name,
    province: company.province,
    remitterType: company.remitter_type,
    payRunName: payRun?.generated_name ?? fallback.payRunName,
    payFrequency: Number(payRun?.pay_frequency ?? fallback.payFrequency),
    otMultiplier: Number(payRun?.ot_multiplier ?? fallback.otMultiplier),
    periodStart: dateOnly(payRun?.period_start ?? fallback.periodStart),
    periodEnd: dateOnly(payRun?.period_end ?? fallback.periodEnd),
    payDate: dateOnly(payRun?.pay_date ?? fallback.payDate),
    employees: employees.map((employee, index) => {
      const line = lines.find((item) => item.employee_id === employee.id) ?? {};
      return {
        ...fallback.employees[index % fallback.employees.length],
        id: employee.id,
        employeeNumber: employee.employee_number,
        name: employee.display_name,
        province: employee.province,
        address: employee.address ?? '',
        bankingInfo: employee.banking_info ?? '',
        contactNumber: employee.contact_number ?? '',
        salary: Number(line.salary ?? employee.salary ?? 0),
        hourlyRate: Number(line.hourly_rate ?? employee.hourly_rate ?? 0),
        contractHoursPerWeek: Number(employee.contract_hours_per_week ?? 40),
        paidWeeksPerYear: Number(employee.paid_weeks_per_year ?? 52),
        regularHours: Number(line.regular_hours ?? 0),
        overtimeHours: Number(line.overtime_hours ?? 0),
        vacationPaid: Number(line.vacation_paid ?? 0),
        rspContribution: Number(line.rsp ?? 0),
        extraTax: Number(line.extra_tax ?? 0),
        otherDeductions: Number(line.other_deductions ?? 0),
        groupInsurance: Number(line.group_insurance ?? 0),
        vacationRate: Number(employee.vacation_rate ?? 0.04),
        chequeNumber: line.cheque_number ?? '',
        cppExempt: Boolean(employee.cpp_qpp_exempt),
        eiExempt: Boolean(employee.ei_exempt),
        qpipExempt: Boolean(employee.qpip_exempt ?? true),
      };
    }),
  };
}

async function savePayRun(current, input, result, status = 'draft') {
  if (current.readOnly) throw new Error('Read-only session cannot save payroll changes');
  if (current.role !== 'admin') throw new Error('Admin access required to save payroll changes');
  if (!current.companyId) throw new Error('No company is linked to this session');

  const sources = await sql()`
    insert into formula_sources (name, edition, effective_date, source_url, status, verified_on)
    values (${result.formulaSource.name}, ${result.formulaSource.edition}, ${result.formulaSource.effectiveDate}, ${result.formulaSource.guideUrl}, ${result.formulaSource.status}, ${result.formulaSource.verifiedOn})
    on conflict (name, edition, effective_date) do update set source_url = excluded.source_url, status = excluded.status, verified_on = excluded.verified_on
    returning id
  `;
  const periodNumber = Number(input.payRunName.match(/(?:#|P)(\d+)/)?.[1] ?? 1);
  const payRuns = await sql()`
    insert into pay_runs (company_id, formula_source_id, status, payroll_year, period_number, generated_name, frequency_label, pay_frequency, ot_multiplier, period_start, period_end, pay_date, processed_at)
    values (${current.companyId}, ${sources[0].id}, ${status}, ${Number(input.periodStart.slice(0, 4))}, ${periodNumber}, ${input.payRunName}, ${result.formulaVersion}, ${input.payFrequency}, ${input.otMultiplier}, ${input.periodStart}, ${input.periodEnd}, ${input.payDate}, ${status === 'processed' ? sql`now()` : null})
    on conflict (company_id, generated_name) do update set formula_source_id = excluded.formula_source_id, status = excluded.status, frequency_label = excluded.frequency_label, pay_frequency = excluded.pay_frequency, ot_multiplier = excluded.ot_multiplier, period_start = excluded.period_start, period_end = excluded.period_end, pay_date = excluded.pay_date, processed_at = excluded.processed_at
    returning id
  `;
  const payRunId = payRuns[0].id;

  for (const row of result.rows) {
    await sql()`
      insert into employees (id, company_id, employee_number, display_name, province, address, banking_info, contact_number, active)
      values (${row.id}, ${current.companyId}, ${row.employeeNumber}, ${row.name}, ${row.province}, ${row.address ?? ''}, ${row.bankingInfo ?? ''}, ${row.contactNumber ?? ''}, true)
      on conflict (id) do update set employee_number = excluded.employee_number, display_name = excluded.display_name, province = excluded.province, address = excluded.address, banking_info = excluded.banking_info, contact_number = excluded.contact_number
    `;
    await sql()`
      insert into employee_pay_settings (employee_id, salary, hourly_rate, contract_hours_per_week, paid_weeks_per_year, vacation_rate, cpp_qpp_exempt, ei_exempt, qpip_exempt, effective_from)
      values (${row.id}, ${row.salary}, ${row.hourlyRate}, ${row.contractHoursPerWeek ?? 40}, ${row.paidWeeksPerYear ?? 52}, ${row.vacationRate}, ${row.cppExempt}, ${row.eiExempt}, ${row.qpipExempt ?? true}, ${input.periodStart})
      on conflict (employee_id, effective_from) do update set salary = excluded.salary, hourly_rate = excluded.hourly_rate, contract_hours_per_week = excluded.contract_hours_per_week, paid_weeks_per_year = excluded.paid_weeks_per_year, vacation_rate = excluded.vacation_rate, cpp_qpp_exempt = excluded.cpp_qpp_exempt, ei_exempt = excluded.ei_exempt, qpip_exempt = excluded.qpip_exempt
    `;
    await sql()`
      insert into pay_run_lines (pay_run_id, employee_id, salary, hourly_rate, regular_hours, overtime_hours, vacation_paid, rsp, extra_tax, other_deductions, group_insurance, gross_pay, cpp, ei, federal_tax, provincial_tax, net_pay, vacation_accrued, vacation_balance, cheque_number)
      values (${payRunId}, ${row.id}, ${row.salary}, ${row.hourlyRate}, ${row.regularHours}, ${row.overtimeHours}, ${row.vacationPaid}, ${row.rspContribution}, ${row.extraTax}, ${row.otherDeductions}, ${row.groupInsurance}, ${row.grossPay}, ${row.cpp}, ${row.ei}, ${row.federalTax}, ${row.provincialTax}, ${row.netPay}, ${row.vacationAccrued}, 0, ${row.chequeNumber ?? ''})
      on conflict (pay_run_id, employee_id) do update set salary = excluded.salary, hourly_rate = excluded.hourly_rate, regular_hours = excluded.regular_hours, overtime_hours = excluded.overtime_hours, vacation_paid = excluded.vacation_paid, rsp = excluded.rsp, extra_tax = excluded.extra_tax, other_deductions = excluded.other_deductions, group_insurance = excluded.group_insurance, gross_pay = excluded.gross_pay, cpp = excluded.cpp, ei = excluded.ei, federal_tax = excluded.federal_tax, provincial_tax = excluded.provincial_tax, net_pay = excluded.net_pay, vacation_accrued = excluded.vacation_accrued, cheque_number = excluded.cheque_number
    `;
  }

  if (status === 'processed') {
    await sql()`
      insert into pay_run_snapshots (pay_run_id, input_snapshot, calculation_snapshot, journal_snapshot, remittance_snapshot)
      values (${payRunId}, ${sql().json(input)}, ${sql().json(result)}, ${sql().json([])}, ${sql().json({ remittanceDueDate: result.remittanceDueDate, remittanceTotal: result.remittanceTotal })})
      on conflict (pay_run_id) do update set input_snapshot = excluded.input_snapshot, calculation_snapshot = excluded.calculation_snapshot, remittance_snapshot = excluded.remittance_snapshot
    `;
  }

  await audit(current, status === 'processed' ? 'process' : 'save_draft', 'pay_run', payRunId, { generatedName: input.payRunName });
}

module.exports = { loadPayRun, savePayRun };
