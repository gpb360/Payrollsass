# Payroll Database Schema

Target database: Neon Postgres, accessed only through Vercel API routes.

This schema stores editable drafts separately from immutable processed payroll snapshots. The app can keep using local state during the prototype, but these table names and fields are the target database shape.

```mermaid
erDiagram
  companies ||--o{ employees : employs
  companies ||--o{ company_members : grants
  companies ||--o{ pay_runs : owns
  app_users ||--o{ sessions : signs_in
  app_users ||--o{ company_members : belongs
  app_users ||--o{ support_impersonation_sessions : supports
  employees ||--o{ company_members : links_login
  employees ||--o{ employee_pay_settings : has
  pay_runs ||--o{ pay_run_lines : contains
  employees ||--o{ pay_run_lines : paid_on
  pay_runs ||--|| pay_run_snapshots : locks
  pay_runs ||--o{ remittances : summarizes
  pay_runs ||--o{ journal_entries : posts
  formula_sources ||--o{ pay_runs : calculates_with
  companies ||--o{ audit_events : records

  app_users {
    uuid id PK
    text email
    text password_hash
    text role
    boolean active
    timestamptz created_at
  }

  sessions {
    uuid id PK
    uuid user_id FK
    text token
    uuid impersonating_user_id FK
    text impersonation_reason
    timestamptz expires_at
    timestamptz created_at
  }

  companies {
    uuid id PK
    text name
    text province
    text remitter_type
    timestamptz created_at
  }

  company_members {
    uuid id PK
    uuid company_id FK
    uuid user_id FK
    text role
    uuid employee_id FK
    timestamptz created_at
  }

  employees {
    uuid id PK
    uuid company_id FK
    text employee_number
    text display_name
    text province
    text address
    text banking_info
    text contact_number
    boolean active
    timestamptz created_at
  }

  employee_pay_settings {
    uuid id PK
    uuid employee_id FK
    numeric salary
    numeric hourly_rate
    numeric vacation_rate
    boolean cpp_qpp_exempt
    boolean ei_exempt
    boolean qpip_exempt
    timestamptz effective_from
  }

  pay_runs {
    uuid id PK
    uuid company_id FK
    uuid formula_source_id FK
    text status
    int payroll_year
    int period_number
    text generated_name
    text frequency_label
    int pay_frequency
    numeric ot_multiplier
    date period_start
    date period_end
    date pay_date
    timestamptz processed_at
  }

  pay_run_lines {
    uuid id PK
    uuid pay_run_id FK
    uuid employee_id FK
    numeric salary
    numeric hourly_rate
    numeric regular_hours
    numeric overtime_hours
    numeric vacation_paid
    numeric rsp
    numeric extra_tax
    numeric other_deductions
    numeric group_insurance
    numeric gross_pay
    numeric cpp
    numeric ei
    numeric federal_tax
    numeric provincial_tax
    numeric net_pay
    numeric vacation_accrued
    numeric vacation_balance
    text cheque_number
  }

  pay_run_snapshots {
    uuid pay_run_id PK
    jsonb input_snapshot
    jsonb calculation_snapshot
    jsonb journal_snapshot
    jsonb remittance_snapshot
    timestamptz created_at
  }

  remittances {
    uuid id PK
    uuid pay_run_id FK
    text remittance_type
    numeric employee_portion
    numeric employer_portion
    numeric total_payable
    date due_date
  }

  journal_entries {
    uuid id PK
    uuid pay_run_id FK
    text account
    text account_name
    numeric debit
    numeric credit
  }

  formula_sources {
    uuid id PK
    text name
    text edition
    date effective_date
    text source_url
    text status
    date verified_on
  }

  audit_events {
    uuid id PK
    uuid company_id FK
    uuid user_id FK
    text entity_type
    uuid entity_id
    text action
    jsonb payload
    timestamptz created_at
  }

  support_impersonation_sessions {
    uuid id PK
    uuid support_user_id FK
    uuid target_user_id FK
    text reason
    timestamptz started_at
    timestamptz ended_at
  }
```

SQL draft: [neon-schema.sql](./neon-schema.sql)

Legacy Supabase files are retained as reference only. Runtime code uses Vercel API routes and `DATABASE_URL`.
