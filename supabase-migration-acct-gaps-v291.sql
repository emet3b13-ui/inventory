-- REVIEW ONLY — لم يُشغّل على الإنتاج. لا تشغّله قبل موافقة محمود.
-- V291: أربعة أشياء ناقصة في موديول الحسابات كلها إضافة فقط (لا تعديل ولا حذف لبيانات موجودة):
--   ١) مراكز التكلفة (جدول + عمود اختياري على سطور القيود)
--   ٢) التسوية البنكية (حسابات بنكية + سطور كشف البنك ومطابقتها بقيد)
--   ٣) مرفقات على القيد
--   ٤) القيود المتكررة
-- كل جدول بمفتاح شركة ونفس سياسة «company scoped» المستخدمة في باقي الجداول،
-- وكل الدوال هنا للقراءة/الكتابة من داخل جلسة الشركة فقط.

begin;

-- ١) مراكز التكلفة -----------------------------------------------------------------
create table if not exists public.cost_centers (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  code text not null,
  name text not null,
  is_active boolean not null default true,
  created_at bigint not null,
  unique (company_id, code)
);

alter table public.acct_journal_lines
  add column if not exists cost_center_id bigint references public.cost_centers(id) on delete set null;

create index if not exists acct_journal_lines_cc_idx on public.acct_journal_lines(cost_center_id);

-- ٢) التسوية البنكية ----------------------------------------------------------------
create table if not exists public.bank_accounts (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null,
  account_code text not null default '1020',      -- الحساب في دليل الحسابات
  iban text,
  is_active boolean not null default true,
  created_at bigint not null
);

create table if not exists public.bank_statement_lines (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  bank_account_id bigint not null references public.bank_accounts(id) on delete cascade,
  tx_date date not null,
  description text not null default '',
  amount_minor bigint not null,                   -- موجب إيداع، سالب سحب
  matched_entry_id bigint references public.acct_journal_entries(id) on delete set null,
  matched_at bigint,
  matched_by text,
  match_note text,
  import_batch text,
  created_at bigint not null
);

create index if not exists bank_lines_acct_idx on public.bank_statement_lines(bank_account_id, tx_date);
create index if not exists bank_lines_unmatched_idx on public.bank_statement_lines(company_id) where matched_entry_id is null;

-- ٣) مرفقات على القيد ---------------------------------------------------------------
create table if not exists public.acct_entry_attachments (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  entry_id bigint not null references public.acct_journal_entries(id) on delete cascade,
  file_name text not null,
  mime_type text not null default 'application/octet-stream',
  byte_size bigint not null default 0,
  storage_path text not null,
  uploaded_by text not null default '',
  uploaded_at bigint not null
);

create index if not exists acct_attach_entry_idx on public.acct_entry_attachments(entry_id);

-- ٤) القيود المتكررة ----------------------------------------------------------------
create table if not exists public.acct_recurring_entries (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null,
  memo text not null default '',
  lines jsonb not null,                            -- [{code,debit,credit}]
  frequency text not null check (frequency in ('monthly','quarterly','yearly')),
  next_run_date date not null,
  is_active boolean not null default true,
  last_posted_period text,
  created_by text not null default '',
  created_at bigint not null,
  updated_at bigint not null
);

create index if not exists acct_recurring_due_idx on public.acct_recurring_entries(company_id, next_run_date) where is_active;

-- الصلاحيات والسياسات: نفس نمط باقي الجداول (شركة واحدة لكل جلسة عبر x-company-code)
do $$
declare t text;
begin
  foreach t in array array['cost_centers','bank_accounts','bank_statement_lines','acct_entry_attachments','acct_recurring_entries']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "company scoped" on public.%I', t);
    execute format('create policy "company scoped" on public.%I for all to anon, authenticated using (company_id = public.req_company_id()) with check (company_id = public.req_company_id())', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
    execute format('grant usage, select on all sequences in schema public to anon, authenticated', t); -- idempotent
  end loop;
end $$;

-- تسجيل مرفق: بيمنع ربط مرفق بقيد شركة تانية
create or replace function public.acct_attach_file(
  p_company_id bigint, p_entry_id bigint, p_file_name text, p_mime text,
  p_byte_size bigint, p_storage_path text, p_actor text
) returns bigint
language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if not exists (select 1 from public.acct_journal_entries e where e.id = p_entry_id and e.company_id = p_company_id) then
    raise exception 'القيد مش تابع للشركة دي';
  end if;
  insert into public.acct_entry_attachments(company_id, entry_id, file_name, mime_type, byte_size, storage_path, uploaded_by, uploaded_at)
  values (p_company_id, p_entry_id, p_file_name, coalesce(p_mime,'application/octet-stream'), coalesce(p_byte_size,0), p_storage_path, coalesce(p_actor,''), (extract(epoch from now())*1000)::bigint)
  returning id into v_id;
  return v_id;
end $$;
grant execute on function public.acct_attach_file(bigint,bigint,text,text,bigint,text,text) to anon, authenticated;

-- ترحيل قيد متكرر مستحق: بينشئ القيد بنفس محرك الترحيل (بيمنع التكرار بنفس الفترة)
create or replace function public.acct_run_recurring(p_company_id bigint, p_recurring_id bigint, p_period text, p_actor text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.acct_recurring_entries%rowtype; v_lines jsonb; v_res jsonb;
begin
  select * into r from public.acct_recurring_entries where id = p_recurring_id and company_id = p_company_id;
  if not found then raise exception 'القيد المتكرر مش موجود'; end if;
  if r.last_posted_period = p_period then raise exception 'القيد المتكرر اترحّل بالفعل للفترة %', p_period; end if;

  v_lines := jsonb_build_array();
  v_lines := (select jsonb_agg(jsonb_build_object('code', x->>'code', 'debit', coalesce((x->>'debit')::bigint,0), 'credit', coalesce((x->>'credit')::bigint,0)))
              from jsonb_array_elements(r.lines) x);

  v_res := public.acct_post_manual(p_company_id, 'recurring', 'rec-' || r.id || '-' || p_period, current_date, r.memo, v_lines, p_actor);
  update public.acct_recurring_entries set last_posted_period = p_period, updated_at = (extract(epoch from now())*1000)::bigint where id = r.id;
  return v_res;
end $$;
grant execute on function public.acct_run_recurring(bigint,bigint,text,text) to anon, authenticated;

commit;

-- ملاحظات للتشغيل:
-- ١) كل ما فوق إضافة: ٥ جداول جديدة + عمود واحد اختياري (cost_center_id) على سطور القيود.
--    لا حذف ولا تعديل لأي صف موجود، ولا تغيير لأي دالة موجودة.
-- ٢) المرفقات نفسها بتترفع على bucket تخزين (storage) اسمه acct-files — إنشاء الـbucket
--    بيتم من لوحة Supabase أو بـ insert في storage.buckets، ومش جزء من الملف ده.
-- ٣) التراجع: drop للجداول الخمسة وعمود cost_center_id والدالتين — مفيش أي أثر على القيود نفسها.
