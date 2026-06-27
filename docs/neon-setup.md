# Neon/Vercel Setup

This replaces the Supabase prototype wiring with app-owned auth on Postgres.

## Free-tier setup

1. Create a Neon free project.
2. Run [neon-schema.sql](./neon-schema.sql) in the Neon SQL editor.
3. Run [neon-seed.sql](./neon-seed.sql) for the workbook demo data.
4. Add `DATABASE_URL` to Vercel environment variables.
5. Add `VITE_ENABLE_API_AUTH=true` to Vercel environment variables when you want the login screen enabled.

If `VITE_ENABLE_API_AUTH` is absent, the app stays in local demo mode.

## First users

Create demo users with Postgres password hashing:

```sql
insert into app_users (email, password_hash, role)
values
  ('admin@payrollreality.test', crypt('demo-password', gen_salt('bf')), 'admin'),
  ('support@payrollreality.test', crypt('demo-password', gen_salt('bf')), 'support_superadmin');
```

Support superadmin impersonation is read-only for payroll data. It can only write session/audit records.
