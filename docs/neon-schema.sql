create extension if not exists pgcrypto;

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  province text not null default 'ON',
  remitter_type text not null default 'regular',
  created_at timestamptz not null default now()
);

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('admin', 'employee', 'support_superadmin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  token text not null unique,
  impersonating_user_id uuid references app_users(id) on delete set null,
  impersonation_reason text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  employee_number text not null,
  display_name text not null,
  province text not null,
  address text,
  banking_info text,
  contact_number text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, employee_number)
);

create table if not exists company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,
  employee_id uuid references employees(id) on delete set null,
  role text not null check (role in ('admin', 'employee')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

create table if not exists employee_pay_settings (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  salary numeric not null default 0,
  hourly_rate numeric not null default 0,
  contract_hours_per_week numeric not null default 40,
  paid_weeks_per_year numeric not null default 52,
  vacation_rate numeric not null default 0.04,
  cpp_qpp_exempt boolean not null default false,
  ei_exempt boolean not null default false,
  qpip_exempt boolean not null default true,
  effective_from date not null,
  unique (employee_id, effective_from)
);

alter table employee_pay_settings add column if not exists contract_hours_per_week numeric not null default 40;
alter table employee_pay_settings add column if not exists paid_weeks_per_year numeric not null default 52;

create table if not exists formula_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  edition text not null,
  effective_date date not null,
  source_url text not null,
  status text not null default 'current',
  verified_on date not null,
  unique (name, edition, effective_date)
);

create table if not exists pay_runs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  formula_source_id uuid references formula_sources(id),
  status text not null check (status in ('draft', 'processed', 'voided')),
  payroll_year int not null,
  period_number int not null,
  generated_name text not null,
  frequency_label text not null,
  pay_frequency int not null,
  ot_multiplier numeric not null default 1.5,
  period_start date not null,
  period_end date not null,
  pay_date date not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (company_id, generated_name)
);

create table if not exists pay_run_lines (
  id uuid primary key default gen_random_uuid(),
  pay_run_id uuid not null references pay_runs(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  salary numeric not null default 0,
  hourly_rate numeric not null default 0,
  regular_hours numeric not null default 0,
  overtime_hours numeric not null default 0,
  vacation_paid numeric not null default 0,
  rsp numeric not null default 0,
  extra_tax numeric not null default 0,
  other_deductions numeric not null default 0,
  group_insurance numeric not null default 0,
  gross_pay numeric not null default 0,
  cpp numeric not null default 0,
  ei numeric not null default 0,
  federal_tax numeric not null default 0,
  provincial_tax numeric not null default 0,
  net_pay numeric not null default 0,
  vacation_accrued numeric not null default 0,
  vacation_balance numeric not null default 0,
  cheque_number text,
  unique (pay_run_id, employee_id)
);

create table if not exists pay_run_snapshots (
  pay_run_id uuid primary key references pay_runs(id) on delete cascade,
  input_snapshot jsonb not null,
  calculation_snapshot jsonb not null,
  journal_snapshot jsonb not null,
  remittance_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists remittances (
  id uuid primary key default gen_random_uuid(),
  pay_run_id uuid not null references pay_runs(id) on delete cascade,
  remittance_type text not null,
  employee_portion numeric not null default 0,
  employer_portion numeric not null default 0,
  total_payable numeric not null default 0,
  due_date date not null
);

create table if not exists journal_entries (
  id uuid primary key default gen_random_uuid(),
  pay_run_id uuid not null references pay_runs(id) on delete cascade,
  account text not null,
  account_name text not null,
  debit numeric not null default 0,
  credit numeric not null default 0
);

create table if not exists support_impersonation_sessions (
  id uuid primary key default gen_random_uuid(),
  support_user_id uuid not null references app_users(id) on delete cascade,
  target_user_id uuid not null references app_users(id) on delete cascade,
  reason text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists audit_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete set null,
  user_id uuid references app_users(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);
