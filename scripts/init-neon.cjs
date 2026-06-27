const fs = require('fs');
const postgres = require('postgres');

for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim().replace(/^"|"$/g, '');
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing from .env.local');

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' });

(async () => {
  await sql.unsafe(fs.readFileSync('docs/neon-schema.sql', 'utf8'));
  await sql.unsafe(fs.readFileSync('docs/neon-seed.sql', 'utf8'));
  const counts = await sql`
    select
      (select count(*)::int from app_users) as users,
      (select count(*)::int from companies) as companies,
      (select count(*)::int from employees) as employees,
      (select count(*)::int from pay_runs) as pay_runs
  `;
  console.log(JSON.stringify(counts[0]));
  await sql.end();
})().catch(async (error) => {
  console.error(error);
  await sql.end().catch(() => {});
  process.exit(1);
});
