-- REVIEW ONLY — do not run without Mahmoud's separate production SQL approval.
-- V274: general ledger for the company/factory accounts module.
-- Five new tables, company-scoped exactly like the existing tables (x-company-code header
-- -> public.req_company_id()), plus RLS policies in the same style as supabase-schema.sql.
-- Nothing existing is altered or dropped. No data is deleted. Re-running is safe (if not exists).
--
-- What it adds:
--   gl_accounts  = chart of accounts per company (code, name, type)
--   gl_entries   = one row per accounting event (sale, purchase, payment, expense, count variance,
--                  opening balance, manual/adjusting entry, depreciation, disposal, period close)
--                  unique (company_id, source_type, source_id) so re-posting the same document is a no-op
--   gl_lines     = the debit/credit lines of each entry
--   gl_periods   = accounting periods and their lock state (open / closed / locked)
--   fa_assets    = fixed-asset register (cost, purchase date, life, accumulated depreciation, disposal)

begin;

create table if not exists public.gl_accounts (
  company_id bigint not null references public.companies(id) on delete cascade,
  code text not null,
  name text not null,
  kind text not null check (kind in ('asset','liability','equity','income','expense')),
  contra integer not null default 0 check (contra in (0,1)),
  parent text,
  is_system integer not null default 1,
  active integer not null default 1,
  created_at bigint not null,
  primary key (company_id, code)
);

create table if not exists public.gl_entries (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  entry_date bigint not null,
  memo text not null default '',
  source_type text not null check (source_type in (
    'sale','purchase','return_in','return_out','payment_in','payment_out','expense',
    'count_variance','opening','manual','adjusting','depreciation','disposal','close','vat','production')),
  source_id text not null,
  created_by text not null default '',
  created_at bigint not null,
  unique (company_id, source_type, source_id)
);
create index if not exists gl_entries_company_date_idx on public.gl_entries(company_id, entry_date);

create table if not exists public.gl_lines (
  id bigint generated always as identity primary key,
  entry_id bigint not null references public.gl_entries(id) on delete cascade,
  company_id bigint not null references public.companies(id) on delete cascade,
  account_code text not null,
  debit numeric(16,2) not null default 0 check (debit >= 0),
  credit numeric(16,2) not null default 0 check (credit >= 0),
  party_id bigint,
  doc_id bigint,
  memo text not null default '',
  check ((debit > 0) or (credit > 0)),
  check (not (debit > 0 and credit > 0))
);
create index if not exists gl_lines_entry_idx on public.gl_lines(entry_id);
create index if not exists gl_lines_account_idx on public.gl_lines(company_id, account_code);

create table if not exists public.gl_periods (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  period_key text not null,
  from_ts bigint not null,
  to_ts bigint not null,
  status text not null default 'open' check (status in ('open','closed','locked')),
  closed_by text not null default '',
  closed_at bigint,
  reopened_by text not null default '',
  reopened_at bigint,
  unique (company_id, period_key)
);

create table if not exists public.fa_assets (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null,
  category text not null default 'أثاث ومعدات',
  cost numeric(16,2) not null default 0,
  purchase_date bigint not null,
  life_months integer not null default 60 check (life_months > 0),
  salvage numeric(16,2) not null default 0,
  accum_dep numeric(16,2) not null default 0,
  asset_account text not null default '1060',
  accum_account text not null default '1065',
  dep_account text not null default '5200',
  status text not null default 'active' check (status in ('active','disposed')),
  disposed_at bigint,
  disposal_value numeric(16,2),
  note text not null default '',
  created_at bigint not null
);
create index if not exists fa_assets_company_idx on public.fa_assets(company_id, status);

do $$
declare t text;
begin
  foreach t in array array['gl_accounts','gl_entries','gl_lines','gl_periods','fa_assets']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "company scoped" on public.%I', t);
    execute format(
      'create policy "company scoped" on public.%I for all to anon, authenticated using (company_id = public.req_company_id()) with check (company_id = public.req_company_id())', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;

grant usage, select on all sequences in schema public to anon, authenticated;

commit;

-- Rollback (only if you ever want the module gone; it deletes the ledger, not the app's documents):
--   drop table if exists public.gl_lines, public.gl_entries, public.gl_accounts, public.gl_periods, public.fa_assets;
