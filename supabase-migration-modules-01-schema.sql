-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.
-- Step 1: module storage and effective-status helpers. Approved grace default: 7 days.

begin;

alter table public.companies
  add column if not exists modules_version bigint not null default 0;

create table if not exists public.company_modules (
  company_id bigint not null references public.companies(id) on delete cascade,
  module_key text not null,
  status text not null check (status in ('off','trial','on')),
  starts_at bigint,
  ends_at bigint,
  grace_days integer not null default 7 check (grace_days between 0 and 30),
  source text not null default 'manual' check (source in ('template','manual','migration','trial')),
  template_key text,
  settings_json jsonb not null default '{}'::jsonb,
  updated_by text not null default 'owner',
  updated_at bigint not null,
  primary key (company_id, module_key),
  check (module_key <> 'core' or status = 'on'),
  check (status <> 'trial' or ends_at is not null),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);

create index if not exists company_modules_company_status_idx
  on public.company_modules(company_id, status);

create table if not exists public.module_audit_log (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  actor text not null,
  idempotency_key text not null,
  before_json jsonb not null,
  after_json jsonb not null,
  warnings_json jsonb not null default '[]'::jsonb,
  created_at bigint not null
);

create table if not exists public.module_save_idempotency (
  company_id bigint not null references public.companies(id) on delete cascade,
  idempotency_key text not null,
  result_json jsonb not null,
  created_at bigint not null,
  primary key (company_id, idempotency_key)
);

-- Effective status at a supplied epoch-ms instant. Core is always on for an active company.
-- Expiry preserves the stored row; it only changes effective access.
create or replace function public.company_module_effective_status(
  p_company_id bigint,
  p_module_key text,
  p_now_ms bigint default (extract(epoch from now()) * 1000)::bigint
)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when not exists (select 1 from public.companies c where c.id = p_company_id and c.active = 1) then 'off'
    when p_module_key = 'core' then 'on'
    when cm.status is null or cm.status = 'off' then 'off'
    when cm.starts_at is not null and p_now_ms < cm.starts_at then 'off'
    when cm.ends_at is not null and p_now_ms > cm.ends_at + (cm.grace_days::bigint * 86400000) then 'off'
    else cm.status
  end
  from (select 1) seed
  left join public.company_modules cm
    on cm.company_id = p_company_id and cm.module_key = p_module_key;
$$;

create or replace function public.company_has_module(
  p_company_id bigint,
  p_module_key text,
  p_now_ms bigint default (extract(epoch from now()) * 1000)::bigint
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.company_module_effective_status(p_company_id, p_module_key, p_now_ms) <> 'off';
$$;

-- Caller helper for the existing static-app request context.
-- req_company_id() already exists in the current enforcement migrations.
create or replace function public.caller_has_module(p_module_key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.company_has_module(public.req_company_id(), p_module_key);
$$;

alter table public.company_modules enable row level security;
alter table public.module_audit_log enable row level security;
alter table public.module_save_idempotency enable row level security;

-- Read-only visibility for the owning company and the app owner.
-- Writes are intentionally not granted here; phase 1 owner save must go through
-- a reviewed RPC that validates dependencies, version, idempotency and legacy sync atomically.
drop policy if exists "company modules read own" on public.company_modules;
create policy "company modules read own"
  on public.company_modules
  for select
  to anon, authenticated
  using (company_id = public.req_company_id() or public.is_owner());

drop policy if exists "module audit owner read" on public.module_audit_log;
create policy "module audit owner read"
  on public.module_audit_log
  for select
  to anon, authenticated
  using (public.is_owner());

-- No direct client policy for module_save_idempotency: RPC-only.

revoke all on public.company_modules from anon, authenticated;
grant select on public.company_modules to anon, authenticated;
revoke all on public.module_audit_log from anon, authenticated;
grant select on public.module_audit_log to anon, authenticated;
revoke all on public.module_save_idempotency from anon, authenticated;

commit;
