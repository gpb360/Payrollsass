do $$
declare
  demo_company_id uuid;
  admin_user_id uuid;
  support_user_id uuid;
  employee_user_id uuid;
  anderson_id uuid;
  formula_id uuid;
  run_id uuid;
begin
  insert into companies (name, province, remitter_type)
  values ('ABC Consulting Inc.', 'ON', 'regular')
  on conflict (name) do update set province = excluded.province, remitter_type = excluded.remitter_type
  returning id into demo_company_id;

  insert into app_users (email, password_hash, role)
  values ('admin@payrollreality.test', crypt('demo-password', gen_salt('bf')), 'admin')
  on conflict (email) do update set role = excluded.role
  returning id into admin_user_id;

  insert into app_users (email, password_hash, role)
  values ('support@payrollreality.test', crypt('demo-password', gen_salt('bf')), 'support_superadmin')
  on conflict (email) do update set role = excluded.role
  returning id into support_user_id;

  insert into app_users (email, password_hash, role)
  values ('anderson@payrollreality.test', crypt('demo-password', gen_salt('bf')), 'employee')
  on conflict (email) do update set role = excluded.role
  returning id into employee_user_id;

  insert into formula_sources (name, edition, effective_date, source_url, status, verified_on)
  values (
    'CRA T4127 Payroll Deductions Formulas',
    '123rd edition',
    '2026-07-01',
    'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html',
    'current',
    '2026-06-25'
  )
  on conflict (name, edition, effective_date) do update set status = excluded.status, verified_on = excluded.verified_on
  returning id into formula_id;

  insert into employees (company_id, employee_number, display_name, province)
  values
    (demo_company_id, 'E0001', 'Anderson, Michael', 'ON'),
    (demo_company_id, 'E0002', 'Brown, Sarah', 'ON'),
    (demo_company_id, 'E0003', 'Chen, David', 'BC'),
    (demo_company_id, 'E0004', 'Dubois, Marie', 'QC'),
    (demo_company_id, 'E0005', 'Evans, James', 'AB'),
    (demo_company_id, 'E0006', 'Foster, Olivia', 'ON'),
    (demo_company_id, 'E0007', 'Gagnon, Luc', 'NL'),
    (demo_company_id, 'E0008', 'Hill, Emma', 'SK')
  on conflict (company_id, employee_number) do update set display_name = excluded.display_name, province = excluded.province;

  select id into anderson_id from employees where company_id = demo_company_id and employee_number = 'E0001';

  insert into company_members (company_id, user_id, employee_id, role)
  values
    (demo_company_id, admin_user_id, null, 'admin'),
    (demo_company_id, employee_user_id, anderson_id, 'employee')
  on conflict (company_id, user_id) do update set employee_id = excluded.employee_id, role = excluded.role;

  insert into employee_pay_settings (employee_id, salary, hourly_rate, vacation_rate, cpp_qpp_exempt, ei_exempt, qpip_exempt, effective_from)
  select id,
    case display_name when 'Chen, David' then 2500 else 0 end,
    case display_name
      when 'Anderson, Michael' then 38.46
      when 'Brown, Sarah' then 36.06
      when 'Dubois, Marie' then 33.65
      when 'Evans, James' then 26.44
      when 'Foster, Olivia' then 28.85
      when 'Gagnon, Luc' then 25.24
      when 'Hill, Emma' then 24.04
      else 0
    end,
    0.04,
    false,
    false,
    province <> 'QC',
    '2026-07-01'
  from employees
  where company_id = demo_company_id
  on conflict (employee_id, effective_from) do update set salary = excluded.salary, hourly_rate = excluded.hourly_rate, vacation_rate = excluded.vacation_rate, cpp_qpp_exempt = excluded.cpp_qpp_exempt, ei_exempt = excluded.ei_exempt, qpip_exempt = excluded.qpip_exempt;

  insert into pay_runs (company_id, formula_source_id, status, payroll_year, period_number, generated_name, frequency_label, pay_frequency, ot_multiplier, period_start, period_end, pay_date)
  values (demo_company_id, formula_id, 'draft', 2026, 12, '2026-P12 Bi-Weekly', 'Bi-Weekly', 26, 1.5, '2026-07-01', '2026-07-14', '2026-07-19')
  on conflict (company_id, generated_name) do update set formula_source_id = excluded.formula_source_id, status = excluded.status, period_start = excluded.period_start, period_end = excluded.period_end, pay_date = excluded.pay_date
  returning id into run_id;

  insert into pay_run_lines (pay_run_id, employee_id, salary, hourly_rate, regular_hours, overtime_hours, vacation_paid, rsp, extra_tax, other_deductions, group_insurance, cheque_number)
  select run_id,
    id,
    case display_name when 'Chen, David' then 2500 else 0 end,
    case display_name
      when 'Anderson, Michael' then 38.46
      when 'Brown, Sarah' then 36.06
      when 'Dubois, Marie' then 33.65
      when 'Evans, James' then 26.44
      when 'Foster, Olivia' then 28.85
      when 'Gagnon, Luc' then 25.24
      when 'Hill, Emma' then 24.04
      else 0
    end,
    case display_name when 'Chen, David' then 0 else 80 end,
    0,
    0,
    0,
    0,
    case display_name
      when 'Anderson, Michael' then 150
      when 'Brown, Sarah' then 100
      when 'Chen, David' then 50
      when 'Dubois, Marie' then 75
      when 'Foster, Olivia' then 50
      else 0
    end,
    0,
    ''
  from employees
  where company_id = demo_company_id
  on conflict (pay_run_id, employee_id) do update set salary = excluded.salary, hourly_rate = excluded.hourly_rate, regular_hours = excluded.regular_hours, overtime_hours = excluded.overtime_hours, vacation_paid = excluded.vacation_paid, rsp = excluded.rsp, extra_tax = excluded.extra_tax, other_deductions = excluded.other_deductions, group_insurance = excluded.group_insurance, cheque_number = excluded.cheque_number;
end $$;
