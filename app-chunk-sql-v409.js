/* V409 — حزمة أوامر SQL للمالك: بتتحمّل في الخلفية بعد الإقلاع بدل ما تكون جوه النواة.
   الثوابت دي كانت بتتحمّل مع كل فتحة للتطبيق رغم إنها بتتستخدم في لوحة صاحب التطبيق بس. */
"use strict";
window.homeMobileStyleS = `<style id="home-mobile-design-v328">
/* One home grid at every size. Desktop rows share tracks, so paired cards stay even. */
#view:has(> #home-mobile-design-v328) {
  display:grid;
  grid-template-columns:minmax(0,1fr);
  grid-auto-flow:row;
  align-items:stretch;
  gap:12px;
  min-width:0;
}
#view:has(> #home-mobile-design-v328) > *:not(style) {
  grid-column:auto !important;
  grid-row:auto !important;
  min-width:0;
  margin:0 !important;
  box-sizing:border-box;
}
#view:has(> #home-mobile-design-v328) > style {display:none !important}
#view:has(> #home-mobile-design-v328) > #home-ad-slot:empty {display:none !important}
#view:has(> #home-mobile-design-v328) > .home-strip,
#view:has(> #home-mobile-design-v328) > .home-guide,
#view:has(> #home-mobile-design-v328) > .home-latest-counts,
#view:has(> #home-mobile-design-v328) > .home-last-counted,
#view:has(> #home-mobile-design-v328) > .warnmsg,
#view:has(> #home-mobile-design-v328) > .err,
#view:has(> #home-mobile-design-v328) > .okmsg {grid-column:1/-1 !important}
#view:has(> #home-mobile-design-v328) > .home-strip {order:-1 !important}
@media (min-width:1000px) {
  #view:has(> #home-mobile-design-v328) {
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:14px;
    align-items:stretch;
  }
}
@media (max-width: 767px) {
  #view:has(> #home-mobile-design-v328) {
    --home-bg: var(--bg);
    --home-surface: var(--surface);
    --home-border: var(--border);
    --home-text: var(--text);
    --home-muted: var(--dim);
    direction: inherit;
    text-align: start;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-flow: row;
    align-items: stretch;
    gap: 12px;
    padding: 0 0 calc(136px + env(safe-area-inset-bottom));
    min-width: 0;
  }
  #view:has(> #home-mobile-design-v328) > .card {
    margin: 0;
    min-width: 0;
    border: 1px solid var(--home-border);
    border-radius: 16px;
    padding: 14px;
    background: var(--home-surface);
    color: var(--home-text);
    box-shadow: 0 1px 3px rgba(15, 29, 48, .05);
  }
  #view:has(> #home-mobile-design-v328) > .card.dark {
    background: var(--text);
    color: var(--surface);
    border-color: transparent;
  }
  #view:has(> #home-mobile-design-v328) > .card h2,
  #view:has(> #home-mobile-design-v328) > .card h3 {
    margin: 0 0 8px;
    color: inherit;
    font-size: 15px;
    line-height: 1.45;
    font-weight: 750;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip {
    border-inline-start: 3px solid var(--accent);
    padding: 14px;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip .rowflex {
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip .rowflex > .shop2-mode {
    flex: 1 1 100%;
    width: 100%;
    max-width: none;
    margin: 8px 0 0;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip img {
    max-width: 52px;
    object-fit: contain;
    flex: 0 0 auto;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip .rowflex > div {
    min-width: 0;
    flex: 1 1 auto;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip .rowflex > .shop2-mode {
    flex: 0 0 auto;
    width: auto;
    max-width: 190px;
    margin: 0;
    padding: 4px;
  }
  #view:has(> #home-mobile-design-v328) > .card.home-strip .shop2-mode button {
    min-height: 38px;
    padding: 6px 10px;
  }
  #view:has(> #home-mobile-design-v328) > .shop2-mode {
    width: 100%;
    max-width: 360px;
    align-self: center;
    margin: 0;
    padding: 4px;
    border: 1px solid var(--home-border);
    border-radius: 999px;
    background: var(--surface-subtle, var(--bg));
  }
  #view:has(> #home-mobile-design-v328) > .shop2-mode button {
    min-width: 0;
    min-height: 40px;
    padding: 8px 12px;
    border-radius: 999px;
    color: var(--home-muted);
    font-size: 13px;
    font-weight: 650;
  }
  #view:has(> #home-mobile-design-v328) > .shop2-mode button.on {
    color: #fff;
    background: var(--accent-fill, var(--accent));
    box-shadow: 0 2px 6px rgba(15, 29, 48, .12);
  }
  #view:has(> #home-mobile-design-v328) > .card.hero {
    border-inline-start: 3px solid var(--accent);
  }
  #view:has(> #home-mobile-design-v328) > .card.hero .rowflex {
    align-items: center;
    gap: 8px;
  }
  #view:has(> #home-mobile-design-v328) > .card.hero .rowflex > b {
    font-size: 16px !important;
    line-height: 1.45;
  }
  #view:has(> #home-mobile-design-v328) .grid.g3,
  #view:has(> #home-mobile-design-v328) .grid.g4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    min-width: 0;
  }
  #view:has(> #home-mobile-design-v328) .kpi {
    min-width: 0;
    padding: 12px 10px;
    border: 1px solid var(--home-border);
    border-radius: 14px;
    background: var(--home-surface);
    color: var(--home-text);
    text-align: start;
    box-shadow: 0 1px 2px rgba(15, 29, 48, .04);
  }
  #view:has(> #home-mobile-design-v328) .kpi b {
    display: block;
    max-width: 100%;
    color: var(--home-text);
    font-size: clamp(16px, 4.8vw, 19px);
    font-weight: 750;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  #view:has(> #home-mobile-design-v328) .kpi span {
    display: block;
    margin-top: 5px;
    color: var(--home-muted);
    font-size: 11px;
    line-height: 1.45;
  }
  #view:has(> #home-mobile-design-v328) .kpi b[dir="ltr"],
  #view:has(> #home-mobile-design-v328) .kpi [dir="ltr"] {
    direction: ltr;
    unicode-bidi: isolate;
    text-align: start;
  }
  #view:has(> #home-mobile-design-v328) .small,
  #view:has(> #home-mobile-design-v328) .mut {
    line-height: 1.5;
  }
  body:has(#view > #home-mobile-design-v328) .mnav {
    display: flex;
    justify-content: space-between;
    gap: 3px;
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
    background: var(--surface);
    border-top: 1px solid var(--border);
    box-shadow: 0 -4px 16px rgba(15, 29, 48, .07);
  }
  body:has(#view > #home-mobile-design-v328) .mnav button {
    flex: 1 1 0;
    min-width: 0;
    min-height: 48px;
    gap: 3px;
    padding: 4px 2px;
    border-radius: 12px;
    color: var(--dim);
    font-size: 10.5px;
    font-weight: 650;
    line-height: 1.2;
  }
  body:has(#view > #home-mobile-design-v328) .mnav button .mn-ic {
    font-size: 19px;
    line-height: 1;
  }
  body:has(#view > #home-mobile-design-v328) .mnav button .mn-ic svg {
    width: 19px;
    height: 19px;
  }
  body:has(#view > #home-mobile-design-v328) .mnav button.on {
    color: var(--accent);
    background: var(--accent-soft);
    font-weight: 750;
  }
}
</style>`;
window.PIN_MIGRATION_SQL = `-- ترحيل: عمود الرقم السري (PIN) للأعضاء + حمايته — شغّله مرة واحدة في SQL Editor لو قاعدتك أقدم
-- العمود بيحفظ بصمة SHA-256 بس، وحتى البصمة لا تصل لأي متصفح: القراءة والتعديل على members
-- محدودة بأعمدة من غير pin، والتحقق والكتابة بدوال RPC بترجع boolean بس
alter table public.members add column if not exists pin text not null default '';
revoke select on public.members from anon, authenticated;
grant select (id, company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, created_at) on public.members to anon, authenticated;
revoke update on public.members from anon, authenticated;
grant update (name, title, role, roles, status, warehouse_id, whatsapp) on public.members to anon, authenticated;
create or replace function public.pin_digest(p_pin text)
returns text language sql immutable as $$
  select encode(sha256(convert_to('jrd-pin:' || coalesce(p_pin, ''), 'UTF8')), 'hex')
$$;
create or replace function public.verify_member_pin(p_member_id bigint, p_pin text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.id = p_member_id and m.company_id = public.req_company_id() and m.status = 'approved' and m.pin <> '' and m.pin = public.pin_digest(p_pin))
$$;
create or replace function public.claim_member_pin(p_member_id bigint, p_pin text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.members set pin = public.pin_digest(p_pin) where id = p_member_id and company_id = public.req_company_id() and status = 'approved' and pin = '';
  get diagnostics n = row_count;
  return n > 0;
end $$;
create or replace function public.reset_member_pin(p_member_id bigint, p_pin text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.members set pin = case when coalesce(p_pin, '') = '' then '' else public.pin_digest(p_pin) end where id = p_member_id and company_id = public.req_company_id();
  get diagnostics n = row_count;
  return n > 0;
end $$;
create or replace function public.members_pin_status()
returns table(member_id bigint, has_pin boolean) language sql stable security definer set search_path = public as $$
  select id, (pin <> '') from public.members where company_id = public.req_company_id()
$$;
grant execute on function public.verify_member_pin(bigint, text) to anon, authenticated;
grant execute on function public.claim_member_pin(bigint, text) to anon, authenticated;
grant execute on function public.reset_member_pin(bigint, text) to anon, authenticated;
grant execute on function public.members_pin_status() to anon, authenticated;
-- تسجيل طلب انضمام: الإدخال المباشر في members بيرجع 401 لأن قراءة عمود pin مسحوبة — الدالة دي بتدخل العضو pending وبتحسب البصمة في الخادم وبترجع رقم العضو بس
create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.pin_digest(p_pin) end, (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.register_member(text, text, text, text, text) to anon, authenticated;
-- زرع عضو في الوضع التجريبي: نفس مشكلة تسجيل الانضمام — الإدخال المباشر في members مع عمود pin بيرجع 401 لأن قراءة pin مسحوبة. الدالة دي بتدخل العضو approved وبتحسب البصمة في الخادم وبترجع رقم العضو بس
create or replace function public.seed_demo_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_warehouse_id bigint)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'approved', 0, '', p_warehouse_id, coalesce(p_whatsapp, ''), public.pin_digest(p_pin), (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.seed_demo_member(text, text, text, text, text, bigint) to anon, authenticated;
`;
window.OWNER_MIGRATION_SQL = `-- ترحيل: لوحة صاحب التطبيق في النسخة الثابتة — شغّله مرة واحدة في SQL Editor لو قاعدتك أقدم
-- كلمة السر بتتبعت في هيدر x-owner-pw وبتتحسب بصمتها في الخادم — البصمة المخزّنة لا تُقرأ من أي عميل
create or replace function public.req_owner_pw()
returns text language sql stable as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-owner-pw'
$$;
create or replace function public.owner_digest(p_pw text)
returns text language sql immutable as $$
  select encode(sha256(convert_to('jrd-owner:' || coalesce(p_pw, ''), 'UTF8')), 'hex')
$$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '' and value = public.owner_digest(public.req_owner_pw()))
$$;
create or replace function public.owner_password_is_set()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '')
$$;
create or replace function public.owner_check_password(p_pw text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '' and value = public.owner_digest(p_pw))
$$;
grant execute on function public.owner_password_is_set() to anon, authenticated;
grant execute on function public.owner_check_password(text) to anon, authenticated;
create or replace function public.owner_set_password(p_pw text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_pw, '') = '' then return false; end if;
  if exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '') and not public.is_owner() then return false; end if;
  insert into public.app_meta (key, value) values ('owner_pw', public.owner_digest(p_pw))
  on conflict (key) do update set value = excluded.value;
  return true;
end $$;
grant execute on function public.owner_set_password(text) to anon, authenticated;
drop policy if exists "owner pw read" on public.app_meta;
drop policy if exists "owner pw setup" on public.app_meta;
create policy "owner pw setup" on public.app_meta for insert to anon, authenticated with check (key = 'owner_pw');
revoke select on public.app_meta from anon, authenticated;
grant insert on public.app_meta to anon, authenticated;
drop policy if exists "owner companies" on public.companies;
create policy "owner companies" on public.companies for all to anon, authenticated using (public.is_owner()) with check (public.is_owner());
do $$
declare t text;
begin
  foreach t in array array['warehouses','members','items','assets']
  loop
    execute format('drop policy if exists "owner read" on public.%I', t);
    execute format('create policy "owner read" on public.%I for select to anon, authenticated using (public.is_owner())', t);
  end loop;
end $$;
drop policy if exists "owner gate ads" on public.gate_ads;
create policy "owner gate ads" on public.gate_ads for all to anon, authenticated using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.gate_ads to anon, authenticated;
drop policy if exists "owner support conv" on public.support_conversations;
create policy "owner support conv" on public.support_conversations for all to anon, authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner support msg" on public.support_messages;
create policy "owner support msg" on public.support_messages for all to anon, authenticated using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.support_conversations to anon, authenticated;
grant select, insert, update, delete on public.support_messages to anon, authenticated;
`;
window.MEMBER_PHOTO_MIGRATION_SQL = `-- ترحيل: الصورة الشخصية الاختيارية لأعضاء الفريق — شغّله مرة واحدة في SQL Editor لو قاعدتك أقدم
-- بيضيف عمود photo لجدول members (مفتاح الصورة في حاوية التخزين الخاصة «member-photos»)، وبيفتح قراءته وكتابته بنفس صلاحيات الأعمدة الآمنة (من غير pin)، وبينشئ حاوية «member-photos» الخاصة بسياسات مقصورة على شركة كود الدخول (الصورة بيانات شخصية: الحاوية مش عامة ومفيش لها روابط عامة — بتتقرأ بروابط موقّعة قصيرة العمر بعد تحقق السياسة إن مفتاح الصورة بتاع شركة الهيدر)، وبيضيف نسخة من دالة تسجيل الانضمام register_member بتقبل مفتاح الصورة الاختياري. الصورة اختيارية تمامًا. آمن للتشغيل المتكرر.
alter table public.members add column if not exists photo text not null default '';
insert into storage.buckets (id, name, public)
values ('member-photos', 'member-photos', false)
on conflict (id) do update set public = false;
drop policy if exists "member photos read" on storage.objects;
create policy "member photos read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'member-photos' and (storage.foldername(name))[1] = public.req_company_id()::text);
drop policy if exists "member photos write" on storage.objects;
create policy "member photos write" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'member-photos' and (storage.foldername(name))[1] = public.req_company_id()::text);
drop policy if exists "member photos update" on storage.objects;
create policy "member photos update" on storage.objects for update to anon, authenticated
  using (bucket_id = 'member-photos' and (storage.foldername(name))[1] = public.req_company_id()::text)
  with check (bucket_id = 'member-photos' and (storage.foldername(name))[1] = public.req_company_id()::text);
drop policy if exists "member photos delete" on storage.objects;
create policy "member photos delete" on storage.objects for delete to anon, authenticated
  using (bucket_id = 'member-photos' and (storage.foldername(name))[1] = public.req_company_id()::text);
revoke select on public.members from anon, authenticated;
grant select (id, company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, photo, created_at)
  on public.members to anon, authenticated;
revoke update on public.members from anon, authenticated;
grant update (name, title, role, roles, status, warehouse_id, whatsapp, photo)
  on public.members to anon, authenticated;
create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_photo text)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, photo, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.pin_digest(p_pin) end, coalesce(p_photo, ''), (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.register_member(text, text, text, text, text, text) to anon, authenticated;
`;
window.ACTIVITY_MIGRATION_SQL = `-- ترحيل: حقول «ملف النشاط» + باركود الصنف — شغّله مرة واحدة في SQL Editor لو قاعدتك أقدم
-- بيضيف لجدول items أعمدة أنشطة الشركات: رقم التشغيلة (batch_no) وتاريخ الإنتاج (production_date) للصيدلية والمواد الغذائية، وخانات الصيدلية (needs_fridge تلاجة، controlled_drug دواء جدول، vital_drug دواء حيوي)، والحد الأدنى لإعادة الطلب (min_qty)، والبديل المتوافق المقترح (compat_alt) لقطع الغيار، والسيريال نمبر (serial_no) ومدة الضمان بالشهور (warranty_months) للإلكترونيات، وباركود الصنف الاختياري (barcode).
-- الصلاحيات على الجدول جدولية (مش أعمدة) فمفيش grants جديدة لازمة. آمن للتشغيل المتكرر. التطبيق بيتحمل غياب الأعمدة (بيقراها بمحاولة منفصلة وبيكمل من غيرها)، فشغّل الترحيل ده عشان الحقول الجديدة تتحفظ وتعيش.
alter table public.items add column if not exists batch_no text not null default '';
alter table public.items add column if not exists production_date text not null default '';
alter table public.items add column if not exists needs_fridge integer not null default 0;
alter table public.items add column if not exists controlled_drug integer not null default 0;
alter table public.items add column if not exists vital_drug integer not null default 0;
alter table public.items add column if not exists min_qty double precision not null default 0;
alter table public.items add column if not exists compat_alt text not null default '';
alter table public.items add column if not exists serial_no text not null default '';
alter table public.items add column if not exists warranty_months integer not null default 0;
alter table public.items add column if not exists barcode text not null default '';
create index if not exists items_barcode_idx on public.items(company_id, barcode);
-- حقول الذهب والفضة (V17): الخامة/العيار/النوع/الحالة/المكان/الأوزان بالجرام/القيراط/أسعار الجرام والقيراط/علامة التأكيد الثاني
alter table public.items add column if not exists metal_type text not null default '';
alter table public.items add column if not exists karat text not null default '';
alter table public.items add column if not exists item_kind text not null default '';
alter table public.items add column if not exists condition text not null default '';
alter table public.items add column if not exists location_kind text not null default '';
alter table public.items add column if not exists weight_book_g double precision not null default 0;
alter table public.items add column if not exists weight_counted_g double precision;
alter table public.items add column if not exists stone_weight_g double precision not null default 0;
alter table public.items add column if not exists carat_weight double precision not null default 0;
alter table public.items add column if not exists carat_counted double precision;
alter table public.items add column if not exists stone_count integer not null default 0;
alter table public.items add column if not exists stone_type text not null default '';
alter table public.items add column if not exists certificate text not null default '';
alter table public.items add column if not exists price_per_gram double precision not null default 0;
alter table public.items add column if not exists price_per_carat double precision not null default 0;
alter table public.items add column if not exists gold_needs_confirm integer not null default 0;
create index if not exists items_metal_idx on public.items(company_id, metal_type);
create index if not exists items_gold_confirm_idx on public.items(company_id, gold_needs_confirm);
`;
window.PIN_RESET_MIGRATION_SQL = `-- ترحيل: «نسيت الـ PIN» برابط واتساب + إصلاح بصمة الرقم الفاضي عند تسجيل الانضمام — شغّله مرة واحدة في SQL Editor لو قاعدتك أقدم
-- بيضيف عمودي رمز إعادة التعيين (بتتحفظ بصمة الرمز بس — الرمز نفسه لا يُحفظ أبدًا — وصالح ٣٠ دقيقة ولمرة واحدة) ودالتين: request_pin_reset بترجع الرمز الخام مرة واحدة عشان يتبعت على واتساب العضو المسجّل، وreset_pin_by_token بتتحقق من الرمز ووقت انتهائه وبتعيّن الـ PIN الجديد. وكمان بيصلّح register_member بنسختيها: الرقم الفاضي كان بيتحسب له بصمة فيبان العضو الجديد «له رقم سري» وهو مقفول عليه — دلوقتي الرقم الفاضي بيتحفظ فاضي، فالعضو يعيّن رقمه بنفسه إجباريًا بعد موافقة المشرف. آمن للتشغيل المتكرر.
alter table public.members add column if not exists pin_reset_token text not null default '';
alter table public.members add column if not exists pin_reset_expires bigint not null default 0;
create or replace function public.request_pin_reset(p_member_id bigint)
returns text language plpgsql security definer set search_path = public as $$
declare tok text; n int;
begin
  select encode(sha256(convert_to('pin-reset:' || p_member_id || ':' || extract(epoch from clock_timestamp())::text || ':' || random()::text, 'UTF8')), 'hex') into tok;
  update public.members set pin_reset_token = encode(sha256(convert_to('pin-reset:' || tok, 'UTF8')), 'hex'), pin_reset_expires = (extract(epoch from now()) * 1000)::bigint + 1800000
    where id = p_member_id and company_id = public.req_company_id() and status = 'approved' and whatsapp <> '';
  get diagnostics n = row_count;
  if n = 0 then return ''; end if;
  return tok;
end $$;
create or replace function public.reset_pin_by_token(p_token text, p_new_pin text)
returns bigint language plpgsql security definer set search_path = public as $$
declare mid bigint;
begin
  if coalesce(p_token, '') = '' or coalesce(p_new_pin, '') !~ '^\\d{4}$' then return 0; end if;
  update public.members set pin = public.pin_digest(p_new_pin), pin_reset_token = '', pin_reset_expires = 0
    where pin_reset_token = encode(sha256(convert_to('pin-reset:' || p_token, 'UTF8')), 'hex') and pin_reset_expires > (extract(epoch from now()) * 1000)::bigint
  returning id into mid;
  return coalesce(mid, 0);
end $$;
grant execute on function public.request_pin_reset(bigint) to anon, authenticated;
grant execute on function public.reset_pin_by_token(text, text) to anon, authenticated;
create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.pin_digest(p_pin) end, (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.register_member(text, text, text, text, text) to anon, authenticated;
create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_photo text)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, photo, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.pin_digest(p_pin) end, coalesce(p_photo, ''), (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.register_member(text, text, text, text, text, text) to anon, authenticated;
`;
window.SECURITY_MIGRATION_SQL = `-- =====================================================================
-- V26 — إصلاحات الأمان (٢٠٢٦-١٢-٠٨): قفل الـ PIN وكلمة سر المالك بعد
-- ٥ محاولات خاطئة (١٥ دقيقة) بعدّادات على الخادم، وبصمة PIN بملح
-- عشوائي (v2)، وحدود معدل تسجيل الشركات من الخادم، وحقول الباقة
-- والتجربة لا تتغير إلا من لوحة صاحب التطبيق، وحدود الباقة (مخازن/
-- أعضاء/أصناف) تُفرض من الخادم قبل أي إضافة، وسياسات تخزين لحاويتي
-- photos وcompany-logos مقسومة بمجلد الشركة، وقرارات التسعير:
-- التجربة ٣٠ يوم، وأول ١٠ شركات عرض تأسيسي ١٨٠ يوم، وقبول ٥ شركات
-- في الأسبوع كحد أقصى والزيادة قائمة انتظار.
-- ملحوظة: حارس التسجيل بيعدّي على أي إدخال في companies (حتى من
-- SQL Editor) ما عدا كود DEMO — الباقة والتجربة دايمًا من الخادم.
-- =====================================================================

-- أعمدة القفل على الأعضاء + أعمدة التسعير على الشركات
alter table public.members add column if not exists pin_attempts integer not null default 0;
alter table public.members add column if not exists pin_locked_until bigint not null default 0;
alter table public.companies add column if not exists founders integer not null default 0;
alter table public.companies add column if not exists waitlisted integer not null default 0;

-- سجل محاولات تسجيل الشركات (حدّ المعدل من الخادم): RLS مفعّلة من
-- غير أي سياسة = لا قراءة ولا كتابة من أي عميل؛ الحارس بس اللي بيكتب
create table if not exists public.registration_log (
  id bigint generated always as identity primary key,
  device_key text not null default '',
  created_at bigint not null
);
alter table public.registration_log enable row level security;

create or replace function public.req_device_id()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-device-id'
$$;

-- حارس التسجيل: بيفرض من الخادم حدود المعدل (شركة/ساعة من نفس
-- الجهاز، ٣ شركات كحد أقصى من نفس المتصفح، ١٠/ساعة إجمالًا) وبيحسب
-- الباقة والتجربة والعرض التأسيسي وحد قبول الأسبوع بنفسه — أي قيم
-- جاية من العميل لخطة plan أو trial_ends_at بتتجاهل تمامًا
create or replace function public.companies_registration_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  dev text := coalesce(public.req_device_id(), '');
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  founders_taken int;
  accepted_week int;
begin
  if NEW.code = 'DEMO' then return NEW; end if;
  if dev <> '' then
    if exists (select 1 from public.registration_log where device_key = dev and created_at > now_ms - 3600000) then
      raise exception 'اتسجلت شركة من الجهاز ده في آخر ساعة — حدّ التسجيل شركة واحدة في الساعة من نفس الجهاز عشان نحمي قاعدة البيانات من التسجيلات الوهمية. جرّب تاني بعد شوية';
    end if;
    if (select count(*) from public.registration_log where device_key = dev) >= 3 then
      raise exception 'وصلت لحدّ الشركات المسجّلة من المتصفح ده (٣ شركات) — سجّل من جهاز تاني أو تواصل مع صاحب التطبيق';
    end if;
  end if;
  if (select count(*) from public.registration_log where created_at > now_ms - 3600000) >= 10 then
    raise exception 'وصلنا لحدّ التسجيلات في الساعة دي — جرّب تاني بعد شوية';
  end if;
  NEW.plan := 'trial';
  select count(*) into founders_taken from public.companies where founders = 1;
  if founders_taken < 10 then
    NEW.founders := 1;
    NEW.trial_ends_at := now_ms + 180::bigint * 86400000;
  else
    NEW.founders := 0;
    NEW.trial_ends_at := now_ms + 30::bigint * 86400000;
  end if;
  select count(*) into accepted_week from public.companies
    where code <> 'DEMO' and waitlisted = 0 and created_at > now_ms - 7 * 86400000;
  if accepted_week >= 5 then
    NEW.waitlisted := 1;
    NEW.active := 0;
  else
    NEW.waitlisted := 0;
    NEW.active := coalesce(NEW.active, 1);
  end if;
  insert into public.registration_log (device_key, created_at) values (dev, now_ms);
  return NEW;
end $$;
drop trigger if exists companies_registration_guard on public.companies;
create trigger companies_registration_guard before insert on public.companies
  for each row execute function public.companies_registration_guard();

-- سياسة التسجيل: الباقة دايمًا trial عند الإدخال (والحارس بيفرضها أصلًا)
drop policy if exists "companies register" on public.companies;
create policy "companies register" on public.companies for insert to anon, authenticated
  with check (plan = 'trial');

-- حارس الباقة: plan وtrial_ends_at وfounders لا تتغير إلا بهيدر صاحب
-- التطبيق الصحيح (is_owner) — أي تعديل مباشر من API الشركة بيترفض
create or replace function public.companies_plan_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (NEW.plan is distinct from OLD.plan
      or NEW.trial_ends_at is distinct from OLD.trial_ends_at
      or NEW.founders is distinct from OLD.founders)
     and not public.is_owner() then
    raise exception 'حقول الباقة والتجربة (plan / trial_ends_at) لا تتغير إلا من لوحة صاحب التطبيق';
  end if;
  return NEW;
end $$;
drop trigger if exists companies_plan_guard on public.companies;
create trigger companies_plan_guard before update on public.companies
  for each row execute function public.companies_plan_guard();

-- حدود الباقة من الخادم قبل أي إضافة (مخزن/عضو/صنف): نفس حدود
-- التطبيق بالظبط (اتقللت ٢٠٢٦-١٢-١٣ بطلب صاحب التطبيق) — التجربة
-- ٢/٥/٥٠٠، الأساسية ٣/٣/١٠٠٠، الاحترافية ١٠/٨/٥٠٠٠، الأعمال
-- ٣٠/٢٠ والأصناف بلا حد (المستخدمون كتير لكن نهائيون — مفيش باقة
-- بلا حدود في المستخدمين). الشركات محفوظة الحقوق (العرض التأسيسي
-- founders=1 أو plan_grandfathered=1) مستثناة من حد الإضافة.
-- المساعد المؤقت لا يُحسب في حد الأعضاء، وأصناف شركة SIGMA
-- (رقم ١) بلا حد زي التطبيق
create or replace function public.check_plan_limit(p_company_id bigint, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare pl text; lim int; cnt int; lbl text; fnd int; gf int;
begin
  select plan, coalesce(founders, 0) into pl, fnd from public.companies where id = p_company_id;
  if pl is null then return; end if;
  if fnd = 1 then return; end if;
  begin
    select coalesce(plan_grandfathered, 0) into gf from public.companies where id = p_company_id;
    if gf = 1 then return; end if;
  exception when undefined_column then null;
  end;
  if p_kind = 'warehouses' then
    lim := case pl when 'trial' then 2 when 'basic' then 3 when 'pro' then 10 else 30 end;
    lbl := 'المخازن';
    select count(*) into cnt from public.warehouses where company_id = p_company_id;
  elsif p_kind = 'members' then
    lim := case pl when 'trial' then 5 when 'basic' then 3 when 'pro' then 8 else 20 end;
    lbl := 'الأعضاء';
    select count(*) into cnt from public.members where company_id = p_company_id and temporary = 0;
  else
    lim := case pl when 'trial' then 500 when 'basic' then 1000 when 'pro' then 5000 else 999999 end;
    lbl := 'الأصناف';
    select count(*) into cnt from public.items where company_id = p_company_id;
  end if;
  if cnt >= lim then
    raise exception 'وصلت لحدّ % في باقتك الحالية (% من %) — رقّوا الباقة عند صاحب التطبيق عشان تضيفوا أكتر', lbl, cnt, lim;
  end if;
end $$;

create or replace function public.warehouses_limit_guard()
returns trigger language plpgsql security definer set search_path = public
as $$ begin perform public.check_plan_limit(NEW.company_id, 'warehouses'); return NEW; end $$;
drop trigger if exists warehouses_limit_guard on public.warehouses;
create trigger warehouses_limit_guard before insert on public.warehouses
  for each row execute function public.warehouses_limit_guard();

create or replace function public.members_limit_guard()
returns trigger language plpgsql security definer set search_path = public
as $$ begin if NEW.temporary = 0 then perform public.check_plan_limit(NEW.company_id, 'members'); end if; return NEW; end $$;
drop trigger if exists members_limit_guard on public.members;
create trigger members_limit_guard before insert on public.members
  for each row execute function public.members_limit_guard();

create or replace function public.items_limit_guard()
returns trigger language plpgsql security definer set search_path = public
as $$ begin if NEW.company_id <> 1 then perform public.check_plan_limit(NEW.company_id, 'items'); end if; return NEW; end $$;
drop trigger if exists items_limit_guard on public.items;
create trigger items_limit_guard before insert on public.items
  for each row execute function public.items_limit_guard();

-- قبول تلقائي من قائمة الانتظار: العميل بيناديها عند محاولة دخول
-- شركة منتظرة — بتفعّل أقدم شركات الانتظار لو في مكان في حد الأسبوع
create or replace function public.accept_waitlisted()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  capacity int;
  c record;
  n int := 0;
begin
  select 5 - count(*) into capacity from public.companies
    where code <> 'DEMO' and waitlisted = 0 and created_at > now_ms - 7 * 86400000;
  if capacity <= 0 then return 0; end if;
  for c in select * from public.companies where waitlisted = 1 order by id asc loop
    exit when n >= capacity;
    update public.companies set waitlisted = 0, active = 1 where id = c.id;
    n := n + 1;
  end loop;
  return n;
end $$;
grant execute on function public.accept_waitlisted() to anon, authenticated;

-- قفل كلمة سر صاحب التطبيق: ٥ محاولات خاطئة = قفل ١٥ دقيقة، والعدّاد
-- والقفل محفوظين في app_meta على الخادم (مش في المتصفح)
drop function if exists public.owner_check_password(text);
create or replace function public.owner_check_password(p_pw text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  locked_until bigint := 0;
  fails int := 0;
  ok boolean;
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  select coalesce((select value::bigint from public.app_meta where key = 'owner_locked_until'), 0) into locked_until;
  if locked_until > now_ms then return false; end if;
  select exists (select 1 from public.app_meta
                 where key = 'owner_pw' and value <> ''
                   and value = public.owner_digest(p_pw)) into ok;
  if ok then
    insert into public.app_meta (key, value) values ('owner_fail_count', '0')
      on conflict (key) do update set value = '0';
    insert into public.app_meta (key, value) values ('owner_locked_until', '0')
      on conflict (key) do update set value = '0';
    return true;
  end if;
  select coalesce((select value::int from public.app_meta where key = 'owner_fail_count'), 0) + 1 into fails;
  insert into public.app_meta (key, value) values ('owner_fail_count', fails::text)
    on conflict (key) do update set value = excluded.value;
  if fails >= 5 then
    insert into public.app_meta (key, value) values ('owner_locked_until', (now_ms + 900000)::text)
      on conflict (key) do update set value = excluded.value;
    insert into public.app_meta (key, value) values ('owner_fail_count', '0')
      on conflict (key) do update set value = '0';
  end if;
  return false;
end $$;
grant execute on function public.owner_check_password(text) to anon, authenticated;

-- دقائق قفل المالك المتبقية (لعرض رسالة واضحة في شاشة الدخول)
create or replace function public.owner_lock_status()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select greatest(0, ceil((coalesce((select value::bigint from public.app_meta where key = 'owner_locked_until'), 0)
    - (extract(epoch from now()) * 1000)::bigint) / 60000.0))::int
$$;
grant execute on function public.owner_lock_status() to anon, authenticated;

-- ضبط كلمة سر المالك من جديد بيصفّر عدّاد المحاولات والقفل
create or replace function public.owner_set_password(p_pw text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(p_pw, '') = '' then
    return false;
  end if;
  if exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '')
     and not public.is_owner() then
    return false;
  end if;
  insert into public.app_meta (key, value)
  values ('owner_pw', public.owner_digest(p_pw))
  on conflict (key) do update set value = excluded.value;
  insert into public.app_meta (key, value) values ('owner_fail_count', '0')
    on conflict (key) do update set value = '0';
  insert into public.app_meta (key, value) values ('owner_locked_until', '0')
    on conflict (key) do update set value = '0';
  return true;
end $$;
grant execute on function public.owner_set_password(text) to anon, authenticated;

-- بصمة PIN بملح عشوائي لكل عضو (v2:الملح:البصمة): البصمات القديمة من
-- غير ملح لسه بتتحقق زي ما هي وبتترقّى لـ v2 عند أول دخول ناجح
create or replace function public.pin_digest_v2(p_pin text, p_salt text)
returns text
language sql
immutable
as $$
  select 'v2:' || p_salt || ':' || encode(sha256(convert_to('jrd-pin:' || p_salt || ':' || coalesce(p_pin, ''), 'UTF8')), 'hex')
$$;

create or replace function public.pin_matches(p_stored text, p_pin text)
returns boolean
language sql
immutable
as $$
  select case
    when p_stored like 'v2:%' then p_stored = public.pin_digest_v2(p_pin, split_part(p_stored, ':', 2))
    else p_stored = public.pin_digest(p_pin)
  end
$$;

create or replace function public.new_pin_digest(p_pin text)
returns text
language sql
volatile
as $$
  select public.pin_digest_v2(p_pin, substr(encode(sha256(convert_to(random()::text || clock_timestamp()::text || coalesce(p_pin, ''), 'UTF8')), 'hex'), 1, 16))
$$;

-- التحقق من الـ PIN مع القفل: بترجع حالة نصية — ok / nopin /
-- wrong:المحاولات الباقية / locked:دقائق القفل — والعدّاد على الخادم
create or replace function public.verify_member_pin_v2(p_member_id bigint, p_pin text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  m record;
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  select * into m from public.members
   where id = p_member_id and company_id = public.req_company_id();
  if not found or m.status <> 'approved' or m.pin = '' then return 'nopin'; end if;
  if m.pin_locked_until > now_ms then
    return 'locked:' || ceil((m.pin_locked_until - now_ms) / 60000.0)::int::text;
  end if;
  if public.pin_matches(m.pin, p_pin) then
    update public.members
       set pin_attempts = 0, pin_locked_until = 0,
           pin = case when m.pin like 'v2:%' then m.pin else public.new_pin_digest(p_pin) end
     where id = m.id;
    return 'ok';
  end if;
  if m.pin_attempts + 1 >= 5 then
    update public.members set pin_attempts = 0, pin_locked_until = now_ms + 900000 where id = m.id;
    return 'locked:15';
  end if;
  update public.members set pin_attempts = m.pin_attempts + 1 where id = m.id;
  return 'wrong:' || (5 - (m.pin_attempts + 1))::text;
end $$;
grant execute on function public.verify_member_pin_v2(bigint, text) to anon, authenticated;

-- الدالة القديمة (boolean) بتفضل شغّالة لأي عميل أقدم — ودلوقتي بتفهم
-- بصمات v2 كمان عن طريق pin_matches
create or replace function public.verify_member_pin(p_member_id bigint, p_pin text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.members m
                 where m.id = p_member_id and m.company_id = public.req_company_id()
                   and m.status = 'approved' and m.pin <> ''
                   and public.pin_matches(m.pin, p_pin))
$$;

-- كل كتابات الـ PIN الجديدة ببصمة v2 بملح، وكمان بتصفّر عدّاد القفل
create or replace function public.claim_member_pin(p_member_id bigint, p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  update public.members set pin = public.new_pin_digest(p_pin), pin_attempts = 0, pin_locked_until = 0
   where id = p_member_id and company_id = public.req_company_id()
     and status = 'approved' and pin = '';
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function public.reset_member_pin(p_member_id bigint, p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  update public.members
     set pin = case when coalesce(p_pin, '') = '' then '' else public.new_pin_digest(p_pin) end,
         pin_attempts = 0, pin_locked_until = 0
   where id = p_member_id and company_id = public.req_company_id();
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function public.reset_pin_by_token(p_token text, p_new_pin text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare mid bigint;
begin
  if coalesce(p_token, '') = '' or coalesce(p_new_pin, '') !~ '^\\d{4}$' then return 0; end if;
  update public.members set pin = public.new_pin_digest(p_new_pin), pin_reset_token = '', pin_reset_expires = 0, pin_attempts = 0, pin_locked_until = 0
    where pin_reset_token = encode(sha256(convert_to('pin-reset:' || p_token, 'UTF8')), 'hex') and pin_reset_expires > (extract(epoch from now()) * 1000)::bigint
  returning id into mid;
  return coalesce(mid, 0);
end $$;

create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.new_pin_digest(p_pin) end,
          (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_photo text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, photo, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.new_pin_digest(p_pin) end,
          coalesce(p_photo, ''), (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.seed_demo_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_warehouse_id bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare new_id bigint;
begin
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'approved', 0, '', p_warehouse_id, coalesce(p_whatsapp, ''), public.new_pin_digest(p_pin),
          (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $$;

-- سياسات التخزين لحاويتي photos وcompany-logos: القراءة عامة (الحاويتان
-- عامتان بالتصميم — روابط الصور والشعارات بتتشارك)، لكن الكتابة
-- والاستبدال والحذف مقصورة على مجلد الشركة نفسها: أول جزء من مفتاح
-- الصورة لازم يكون رقم شركة كود الدخول المُرسل في الهيدر — فمفيش
-- شركة تقدر تمسح أو تستبدل صور شركة تانية بمفتاح anon. المفاتيح
-- القديمة اللي من غير مجلد شركة بتفضل مقروءة بس ومش قابلة للمسح
-- أو الاستبدال من الـ API (بتتدار من لوحة Supabase لو لزم)
drop policy if exists "photos write" on storage.objects;
create policy "photos write" on storage.objects for insert to anon, authenticated
  with check (bucket_id in ('photos','company-logos') and (storage.foldername(name))[1] = public.req_company_id()::text);
drop policy if exists "photos update" on storage.objects;
create policy "photos update" on storage.objects for update to anon, authenticated
  using (bucket_id in ('photos','company-logos') and (storage.foldername(name))[1] = public.req_company_id()::text)
  with check (bucket_id in ('photos','company-logos') and (storage.foldername(name))[1] = public.req_company_id()::text);
drop policy if exists "photos delete" on storage.objects;
create policy "photos delete" on storage.objects for delete to anon, authenticated
  using (bucket_id in ('photos','company-logos') and (storage.foldername(name))[1] = public.req_company_id()::text);

-- ============================================================
-- باركود التوثيق الممسوح: عمود diff_barcode على الأصناف وسجلات العدّ
-- (العدّاد يمسح باركود الصنف نفسه وهو بيوثّق الفرق — بيتحفظ مع سجل العدّ ومحضر الجرد)
-- ============================================================
alter table public.items add column if not exists diff_barcode text not null default '';
alter table public.count_records add column if not exists diff_barcode text not null default '';
`;
window.CUSTOM_ROLES_MIGRATION_SQL = `-- ============================================================================
-- Inventory V39 — الأدوار المخصصة — شغّل الملف ده مرة واحدة في SQL Editor
-- قبل رفع index.html الجديد.
-- ----------------------------------------------------------------------------
-- كل شركة تقدر تعمل أدوارها الخاصة من صفحة الصلاحيات: بتكتب اسم الدور
-- ووصفه الأول، وبعدها تختار نوع الوظيفة من قوالب جاهزة (وظيفة إدارية /
-- وظيفة مالية / مخازن / عدّاد / إشراف / مشاهدة فقط) فتتعبّى الصلاحيات
-- المناسبة لوحدها، وتقدر تقلّب أي صلاحية قبل الحفظ — والدور الجديد بيظهر
-- في جدول الأدوار ويتعيّن لأي عضو وصلاحياته بتتطبق فورًا على الواجهة
-- وقاعدة البيانات زي الأدوار الثابتة بالظبط، وبيتعدل أو يتحذف من صفحة
-- الصلاحيات ومن لوحة صاحب التطبيق (الأدوار الثابتة الأصلية مبتتمسحش).
-- الترحيل ده:
--   1) بينشئ جدول public.custom_roles (صف لكل دور مخصص: الشركة + المفتاح
--      «custom_<رقم الصف>» + الاسم + الوصف + الصلاحيات الـ 19 كاملة JSON).
--   2) بيوسّع قيد CHECK على عمود role في جدول members عشان القاعدة تقبل
--      مفاتيح الأدوار المخصصة جنب الأدوار الثابتة (قيد role_permissions
--      بيفضل للأدوار الثابتة بس زي ما هو — الأدوار المخصصة مش بتتكتب فيه).
--   3) سياسات RLS: جلسة الشركة بكودها تدير أدوارها (company scoped)،
--      وصاحب التطبيق يقرأ أدوار كل الشركات ويعدّل صلاحياتها ويحذفها من
--      لوحته (is_owner — من ترحيل لوحة صاحب التطبيق).
-- من غير الترحيل ده إضافة دور مخصص هتترفض من قاعدة البيانات، وباقي
-- التطبيق واللوحة شغّالين عادي. آمن للتشغيل المتكرر.
-- ============================================================================

create table if not exists public.custom_roles (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  key text not null default '',
  name text not null,
  description text not null default '',
  perms text not null default '{}',
  created_at bigint not null default 0
);
create index if not exists custom_roles_company_idx on public.custom_roles(company_id);
create unique index if not exists custom_roles_company_key_uidx on public.custom_roles(company_id, key) where key <> '';

alter table public.custom_roles enable row level security;
drop policy if exists "company scoped" on public.custom_roles;
create policy "company scoped" on public.custom_roles for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.custom_roles;
create policy "owner read" on public.custom_roles for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.custom_roles;
create policy "owner update" on public.custom_roles for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.custom_roles;
create policy "owner delete" on public.custom_roles for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.custom_roles to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- توسيع قيد دور العضو: الأدوار الثابتة + مفاتيح الأدوار المخصصة
do $$
declare c record;
begin
  for c in
    select con.conname as conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'members'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) like '%role in%'
  loop
    execute format('alter table public.members drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.members
  add constraint members_role_check
  check (role in ('chairman','cfo','finance_sector_manager','accountant','manager','division_manager','storekeeper','counter')
         or role ~ '^custom_[0-9]+$');
`;
window.SHOP_PLUS_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: طبقة المحلات والشركات المتقدمة (Shop Plus) — Inventory (Supabase)
-- شغّل الملف ده مرة واحدة في SQL Editor بعد ترحيل وضع المحل وترحيل إعادة
-- تصميمه (supabase-migration-shop.sql وsupabase-migration-shop-shifts.sql)،
-- وقبل رفع index.html الجديد. آمن للتشغيل المتكرر (if not exists في كل
-- خطوة، وdrop policy if exists قبل create policy).
--
-- اللي بيضيفه (للمحلات غير الدهب والشركات/المصانع — طبقة الدهب زي ما هي):
--   • stock_moves: سجل حركات المخزون (افتتاحي/بيع/شراء/مرتجع/تحويل/تسوية/
--     جرد) — items.book_qty يفضل هو الرصيد الوحيد، والجدول ده هو سجل
--     التدقيق اللي تقارير حركة الصنف والتحويلات والتسويات بتقرأ منه.
--   • company_settings: إعدادات الشركة المتقدمة (JSON واحد لكل شركة) —
--     شاشة «الإعدادات» بتقرأ وتكتب هنا فكل الأجهزة تشوف نفس القيم.
--   • shop_documents: خصم وضريبة الفاتورة، تاريخ استحقاق الآجل، رقم فاتورة
--     المورد، مفتاح صورة فاتورة المورد في حاوية photos، حالة المستند
--     (confirmed مؤكد / received استلام بضاعة لسه من غير فاتورة مورد)،
--     وملحوظات. أنواع مستندات جديدة: return (مرتجع بيع) وpurchase_return
--     (مرتجع شراء لمورد) — عمود kind نصي من غير قيد فمش محتاج تعديل.
--   • shop_document_lines: خصم السطر، نسبة وقيمة ضريبة السطر، وحدة البيع
--     والكمية بالوحدة المختارة (للوحدات المتعددة).
--   • shop_parties: حد ائتمان، رصيد افتتاحي، وعلامة نشط.
--   • items: متوسط التكلفة المتحرك avg_cost (cost_price يفضل «آخر سعر
--     شراء» زي ما هو)، نسبة ضريبة خاصة، سعر جملة، وحدة ثانية ومعامل
--     تحويلها، ووقت آخر حركة.
-- الأمان: نفس نمط باقي جداول المحل — سياسة الشركة (company scoped بهيدر
-- x-company-code) + صلاحيات صاحب التطبيق للقراءة/التعديل/الحذف.
-- من غير الترحيل ده التطبيق بيفتح عادي وكل الشاشات القديمة شغّالة،
-- والشاشات الجديدة بس بتعرض رسالة إن الترحيل لازم يتشغّل.
-- ============================================================================

-- ---------- سجل حركات المخزون ----------
create table if not exists public.stock_moves (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  warehouse_id bigint,
  item_id bigint,
  kind text not null default 'adjust',
  qty numeric(14,3) not null default 0,
  unit_cost numeric(14,2) not null default 0,
  ref_type text not null default '',
  ref_id bigint,
  reason text not null default '',
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists stock_moves_company_item_idx
  on public.stock_moves(company_id, item_id, created_at);
create index if not exists stock_moves_company_created_idx
  on public.stock_moves(company_id, created_at);

alter table public.stock_moves enable row level security;
drop policy if exists "company scoped" on public.stock_moves;
create policy "company scoped" on public.stock_moves for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.stock_moves;
create policy "owner read" on public.stock_moves for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.stock_moves;
create policy "owner update" on public.stock_moves for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.stock_moves;
create policy "owner delete" on public.stock_moves for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.stock_moves to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ---------- إعدادات الشركة المتقدمة ----------
create table if not exists public.company_settings (
  company_id bigint primary key references public.companies(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at bigint not null default 0
);

alter table public.company_settings enable row level security;
drop policy if exists "company scoped" on public.company_settings;
create policy "company scoped" on public.company_settings for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_settings;
create policy "owner read" on public.company_settings for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_settings;
create policy "owner update" on public.company_settings for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_settings;
create policy "owner delete" on public.company_settings for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_settings to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ---------- أعمدة مستندات المحل ----------
alter table public.shop_documents add column if not exists discount_total numeric(14,2) not null default 0;
alter table public.shop_documents add column if not exists tax_total numeric(14,2) not null default 0;
alter table public.shop_documents add column if not exists due_date text not null default '';
alter table public.shop_documents add column if not exists supplier_invoice_no text not null default '';
alter table public.shop_documents add column if not exists photo_key text not null default '';
alter table public.shop_documents add column if not exists status text not null default 'confirmed';
alter table public.shop_documents add column if not exists notes text not null default '';

-- ---------- أعمدة سطور المستندات ----------
alter table public.shop_document_lines add column if not exists discount numeric(14,2) not null default 0;
alter table public.shop_document_lines add column if not exists tax_rate numeric(6,2) not null default 0;
alter table public.shop_document_lines add column if not exists tax_amount numeric(14,2) not null default 0;
alter table public.shop_document_lines add column if not exists unit text not null default '';
alter table public.shop_document_lines add column if not exists qty_units numeric(14,3) not null default 0;

-- ---------- أعمدة العملاء والموردين ----------
alter table public.shop_parties add column if not exists credit_limit numeric(14,2) not null default 0;
alter table public.shop_parties add column if not exists opening_balance numeric(14,2) not null default 0;
alter table public.shop_parties add column if not exists active integer not null default 1;

-- ---------- أعمدة الأصناف ----------
alter table public.items add column if not exists avg_cost numeric(14,2) not null default 0;
alter table public.items add column if not exists vat_rate numeric(6,2) not null default 0;
alter table public.items add column if not exists price_wholesale numeric(14,2) not null default 0;
alter table public.items add column if not exists unit2 text not null default '';
alter table public.items add column if not exists unit2_factor numeric(14,3) not null default 1;
alter table public.items add column if not exists last_move_at bigint not null default 0;
`;
window.GOLD_SHOP_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: طبقة محل الدهب (بيع وشراء وأسعار عيارات ودفتر موردين بالجرام
--        وتقفيل وردية بالكاش والوزن وتيكيت وحاسبة توفير + مفتاحا
--        «قسم الحسابات» و«قسم المخازن والجرد») — Inventory (Supabase)
-- شغّل الملف ده مرة واحدة في SQL Editor بعد ترحيل وضع المحل وترحيل إعادة
-- تصميمه (supabase-migration-shop.sql وsupabase-migration-shop-shifts.sql)،
-- وقبل رفع index.html الجديد، عشان تبويبات محل الدهب تشتغل لشركات
-- business_type = 'gold'. آمن للتشغيل المتكرر (if not exists في كل خطوة).
--
-- اللي بيضيفه:
--   • gold_rates: سعر اليوم لكل شركة (سعر جرام ٢٤ وسعر جرام الفضة ٩٩٩
--     وإعدادات البيع: نسبة الزيادة، خصم الشراء، ضريبة القيمة المضافة
--     وأساسها، الدمغة للجرام، المصنعية الافتراضية، وتعديلات العيارات
--     اليدوية) + إعدادات حاسبة التوفير (save_settings). صف واحد لكل شركة
--     في اليوم (unique company_id + day).
--   • gold_gram_moves: دفتر الجرامات للموردين والعملاء — كل حركة شراء أو
--     تسوية أو مرتجع أو تعديل محفوظة بمعادل عيار ٢٤ (grams_24) وبالجرامات
--     الفعلية (grams_actual) والعيار، والرصيد بيتحسب بالجمع دايمًا.
--   • shop_documents: أعمدة مستند الدهب (يوم السعر، الإجمالي قبل الخصم،
--     الخصم، المصنعية، الدمغة، الضريبة، إجمالي الجرامات الصافية).
--   • shop_document_lines: أعمدة سطر الدهب (الوزن القائم والحجر والصافي،
--     العيار، سعر الجرام، سعر تكلفة الجرام، المصنعية بطريقتها وقيمتها،
--     الدمغة، الضريبة، وإجمالي السطر).
--   • items: سعر تكلفة الجرام (gold_cost_per_g)، مورد القطعة
--     (gold_supplier_id)، وعلامة طباعة التيكيت (gold_tag_printed).
--   • shop_shifts: وزن بداية الوردية وحركته والمتوقع والمعدود والفرق وسببه.
--   • companies.module_accounts / module_inventory: تشغيل كل قسم لوحده
--     أو الاتنين معًا من لوحة صاحب التطبيق. عند أول إضافة للعمود بس،
--     شركات الذهب الحالية بتاخد module_accounts = 1 وmodule_inventory = 1؛
--     إعادة تشغيل الملف لا تعيد تفعيل قسم أوقفه صاحب التطبيق عمدًا.
-- الأمان: نفس نمط باقي جداول المحل — سياسة الشركة (company scoped بهيدر
-- x-company-code) + صلاحيات صاحب التطبيق للقراءة/التعديل/الحذف.
-- من غير الترحيل ده التطبيق بيفتح عادي، وشاشات محل الدهب بس بتعرض رسالة
-- إن الترحيل لازم يتشغّل.
-- ============================================================================

-- مفتاحا القسمات: الحسابات (طبقة محل الدهب) والمخازن والجرد (الجانب الحالي).
-- الـ backfill مربوط بلحظة إضافة عمود module_accounts أول مرة فقط، عشان إعادة
-- تشغيل الترحيل تبقى آمنة ومتشغّلش الحسابات تاني لمحل اختار المخازن والجرد بس.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'companies' and column_name = 'module_accounts'
  ) then
    alter table public.companies add column module_accounts integer not null default 0;
    update public.companies set module_accounts = 1 where business_type = 'gold';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'companies' and column_name = 'module_inventory'
  ) then
    alter table public.companies add column module_inventory integer not null default 1;
  end if;
end $$;

create table if not exists public.gold_rates (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  day text not null,
  price24 numeric(14,2) not null default 0,
  price_silver999 numeric(14,2) not null default 0,
  sell_premium_pct numeric(8,2) not null default 0,
  buy_discount_pct numeric(8,2) not null default 2,
  vat_rate numeric(8,2) not null default 14,
  taxable_base text not null default 'making',
  stamp_per_g numeric(14,2) not null default 0,
  making_default_mode text not null default 'per_g',
  making_default_value numeric(14,2) not null default 0,
  overrides jsonb not null default '{}'::jsonb,
  save_settings jsonb not null default '{}'::jsonb,
  created_by text not null default '',
  created_at bigint not null default 0,
  unique (company_id, day)
);
create index if not exists gold_rates_company_idx on public.gold_rates(company_id);
-- إعدادات حاسبة التوفير لو الجدول كان موجود من غيرها (نفس الترحيل متكرر)
alter table public.gold_rates add column if not exists save_settings jsonb not null default '{}'::jsonb;

create table if not exists public.gold_gram_moves (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  party_id bigint references public.shop_parties(id) on delete set null,
  kind text not null default 'purchase',
  grams_24 numeric(14,3) not null default 0,
  grams_actual numeric(14,3) not null default 0,
  cash numeric(14,2) not null default 0,
  karat text not null default '',
  note text not null default '',
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_gram_moves_company_idx on public.gold_gram_moves(company_id);
create index if not exists gold_gram_moves_party_idx on public.gold_gram_moves(party_id);
alter table public.gold_gram_moves add column if not exists grams_actual numeric(14,3) not null default 0;

alter table public.shop_documents add column if not exists gold_day text not null default '';
alter table public.shop_documents add column if not exists subtotal numeric(14,2);
alter table public.shop_documents add column if not exists discount_total numeric(14,2);
alter table public.shop_documents add column if not exists making_total numeric(14,2);
alter table public.shop_documents add column if not exists stamp_total numeric(14,2);
alter table public.shop_documents add column if not exists vat_total numeric(14,2);
alter table public.shop_documents add column if not exists gold_total_g numeric(14,3);

alter table public.shop_document_lines add column if not exists gold_gross_g numeric(14,3);
alter table public.shop_document_lines add column if not exists gold_stone_g numeric(14,3);
alter table public.shop_document_lines add column if not exists gold_net_g numeric(14,3);
alter table public.shop_document_lines add column if not exists gold_karat text not null default '';
alter table public.shop_document_lines add column if not exists gold_rate numeric(14,2);
alter table public.shop_document_lines add column if not exists gold_cost_rate numeric(14,2);
alter table public.shop_document_lines add column if not exists making_mode text not null default '';
alter table public.shop_document_lines add column if not exists making_value numeric(14,2);
alter table public.shop_document_lines add column if not exists making_amount numeric(14,2);
alter table public.shop_document_lines add column if not exists stamp_amount numeric(14,2);
alter table public.shop_document_lines add column if not exists vat_rate numeric(8,2);
alter table public.shop_document_lines add column if not exists vat_amount numeric(14,2);
alter table public.shop_document_lines add column if not exists line_total numeric(14,2);

alter table public.items add column if not exists gold_cost_per_g numeric(14,2) not null default 0;
alter table public.items add column if not exists gold_supplier_id bigint;
alter table public.items add column if not exists gold_tag_printed bigint not null default 0;

alter table public.shop_shifts add column if not exists gold_open_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_in_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_out_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_expected_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_counted_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_diff_g numeric(14,3);
alter table public.shop_shifts add column if not exists gold_diff_reason text not null default '';

alter table public.gold_rates enable row level security;
drop policy if exists "company scoped" on public.gold_rates;
create policy "company scoped" on public.gold_rates for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_rates;
create policy "owner read" on public.gold_rates for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_rates;
create policy "owner update" on public.gold_rates for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_rates;
create policy "owner delete" on public.gold_rates for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_rates to anon, authenticated;

alter table public.gold_gram_moves enable row level security;
drop policy if exists "company scoped" on public.gold_gram_moves;
create policy "company scoped" on public.gold_gram_moves for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_gram_moves;
create policy "owner read" on public.gold_gram_moves for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_gram_moves;
create policy "owner update" on public.gold_gram_moves for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_gram_moves;
create policy "owner delete" on public.gold_gram_moves for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_gram_moves to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;`;
window.SHOP_MIGRATION_SQL = `-- ============================================================================
-- Inventory — ترحيل وضع المحل (Shop Mode) — شغّل الملف ده مرة واحدة في SQL Editor
-- ⚠️ الترحيل ده لازم يتشغّل قبل رفع index.html الجديد لو عايز تبويب «المحل» يشتغل —
--    التطبيق بيكمل شغّال عادي من غيره (تبويب المحل بس اللي مش هيحمّل بياناته).
-- ----------------------------------------------------------------------------
-- وضع المحل نظام محل كامل للمحلات الصغيرة بس (سوبر ماركت، صيدلية، ملابس، قطع
-- غيار، إلكترونيات، مواد غذائية، أدوات منزلية، محل عام): نقطة بيع، شراء واستلام
-- بضاعة، عملاء وموردون بأرصدة آجلة، وتقفيل يوم بالربح التقريبي. الشركات
-- والمصانع مش بيظهر لها التبويب أصلًا وبتكمل بنظام الجرد السنوي زي ما هي.
-- بينشئ أربعة جداول وعمود سعر شراء على الأصناف:
--   • shop_parties: العملاء والموردون (اسم/موبايل/ملحوظة) — الرصيد الآجل
--     بيتحسب من المستندات والدفعات ومش بيتحفظ في الجدول.
--   • shop_documents: فواتير البيع ومستندات الشراء/الاستلام (رقم تسلسلي لكل
--     نوع داخل الشركة، نقدي أو آجل على طرف).
--   • shop_document_lines: سطور المستندات بلقطة من اسم الصنف وكوده وسعر البيع
--     والتكلفة وقت العملية — الربح التقريبي في تقفيل اليوم بيتحسب منها.
--   • shop_payments: دفعات على الحساب الآجل (من عميل أو لمورد).
--   • items.cost_price: آخر سعر شراء للصنف (سعر البيع يفضل في price زي ما هو).
-- كل بيع بينقّص items.book_qty فورًا وكل شراء بيزوّده — فالرصيد الدفتري اللي
-- الجرد السنوي بيقارن بيه بيبقى محدّث طول السنة.
-- الأمان: سياسة «company scoped» زي باقي جداول الشركة (req_company_id من كود
-- الدخول) + صلاحيات صاحب التطبيق (قراءة/تعديل/حذف). آمن للتشغيل المتكرر.
-- ============================================================================

alter table public.items add column if not exists cost_price double precision not null default 0;

create table if not exists public.shop_parties (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  kind text not null default 'customer',
  name text not null,
  phone text not null default '',
  note text not null default '',
  created_at bigint not null default 0
);
create index if not exists shop_parties_company_idx on public.shop_parties(company_id);

create table if not exists public.shop_documents (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  kind text not null default 'sale',
  number integer not null default 0,
  party_id bigint,
  warehouse_id bigint,
  payment_type text not null default 'cash',
  total double precision not null default 0,
  note text not null default '',
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists shop_documents_company_idx on public.shop_documents(company_id);

create table if not exists public.shop_document_lines (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  document_id bigint not null references public.shop_documents(id) on delete cascade,
  item_id bigint,
  item_name text not null default '',
  sku text not null default '',
  qty double precision not null default 0,
  unit_price double precision not null default 0,
  unit_cost double precision not null default 0,
  created_at bigint not null default 0
);
create index if not exists shop_document_lines_company_idx on public.shop_document_lines(company_id);
create index if not exists shop_document_lines_doc_idx on public.shop_document_lines(document_id);

create table if not exists public.shop_payments (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  party_id bigint not null,
  amount double precision not null default 0,
  note text not null default '',
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists shop_payments_company_idx on public.shop_payments(company_id);

alter table public.shop_parties enable row level security;
drop policy if exists "company scoped" on public.shop_parties;
create policy "company scoped" on public.shop_parties for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_parties;
create policy "owner read" on public.shop_parties for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_parties;
create policy "owner update" on public.shop_parties for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_parties;
create policy "owner delete" on public.shop_parties for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_parties to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.shop_documents enable row level security;
drop policy if exists "company scoped" on public.shop_documents;
create policy "company scoped" on public.shop_documents for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_documents;
create policy "owner read" on public.shop_documents for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_documents;
create policy "owner update" on public.shop_documents for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_documents;
create policy "owner delete" on public.shop_documents for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_documents to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.shop_document_lines enable row level security;
drop policy if exists "company scoped" on public.shop_document_lines;
create policy "company scoped" on public.shop_document_lines for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_document_lines;
create policy "owner read" on public.shop_document_lines for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_document_lines;
create policy "owner update" on public.shop_document_lines for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_document_lines;
create policy "owner delete" on public.shop_document_lines for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_document_lines to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.shop_payments enable row level security;
drop policy if exists "company scoped" on public.shop_payments;
create policy "company scoped" on public.shop_payments for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_payments;
create policy "owner read" on public.shop_payments for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_payments;
create policy "owner update" on public.shop_payments for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_payments;
create policy "owner delete" on public.shop_payments for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_payments to anon, authenticated;
-- Inventory — ترحيل إعادة تصميم وضع المحل: الورديات + مصروفات اليوم + أعمدة إضافية
-- شغّل الملف ده مرة واحدة في SQL Editor في Supabase بعد ترحيل وضع المحل الأساسي
-- (supabase-migration-shop.sql) وقبل رفع index.html الجديد — من غيره تبويب
-- «المحل» في النسخة الجديدة مش هيعرف يفتح وردية ولا يسجّل مصروفات.
-- آمن للتشغيل المتكرر (if not exists في كل حتة).
-- ----------------------------------------------------------------------------
-- اللي بيضيفه:
--   • shop_shifts: ورديات المحل — فتح بكاش بداية اليوم وقفل بعدّ الكاش، وفرق
--     الكاش بيتسجل بسببه، ولقطة أرقام الوردية بتتخزن وقت القفل.
--   • shop_expenses: مصروفات اليوم (فكة/مواصلات/صيانة…) — بتتخصم من الكاش
--     المتوقع في الدرج وبتظهر في محضر التقفيل.
--   • shop_documents.shift_id: ربط كل فاتورة بيع/شراء بالوردية اللي اتعملت فيها.
--   • shop_documents.paid_amount: الدفعة الكاش المدفوعة من فاتورة شراء —
--     الباقي بيبقى آجل على المورد (البيع الآجل بيتحسب من payment_type).
--   • shop_documents.photo_url: صورة فاتورة المورد (اختياري — Data URL مضغوطة).
--   • shop_payments.shift_id: ربط الدفعات بالوردية.
--   • shop_parties.last_reminder_at: آخر تذكير واتساب اتبعت للعميل المتأخر.
-- الأمان: نفس نمط باقي جداول المحل — سياسة الشركة (company scoped بهيدر
-- x-company-id) + صلاحيات صاحب التطبيق للقراءة/التعديل/الحذف.
-- ============================================================================

create table if not exists public.shop_shifts (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  number int not null default 0,
  opened_by text not null default '',
  opening_cash numeric(14,2) not null default 0,
  opened_at bigint not null,
  closed_by text not null default '',
  closed_at bigint,
  counted_cash numeric(14,2),
  expected_cash numeric(14,2),
  diff_reason text not null default '',
  sales_count int not null default 0,
  sales_total numeric(14,2) not null default 0,
  sales_cash numeric(14,2) not null default 0,
  sales_credit numeric(14,2) not null default 0,
  purchases_cash numeric(14,2) not null default 0,
  expenses_total numeric(14,2) not null default 0,
  payments_in numeric(14,2) not null default 0,
  payments_out numeric(14,2) not null default 0,
  approx_profit numeric(14,2) not null default 0
);
create index if not exists shop_shifts_company_idx on public.shop_shifts(company_id);

create table if not exists public.shop_expenses (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  shift_id bigint references public.shop_shifts(id) on delete set null,
  label text not null default '',
  amount numeric(14,2) not null default 0,
  created_by text not null default '',
  created_at bigint not null
);
create index if not exists shop_expenses_company_idx on public.shop_expenses(company_id);

alter table public.shop_documents add column if not exists shift_id bigint references public.shop_shifts(id) on delete set null;
alter table public.shop_documents add column if not exists paid_amount numeric(14,2);
alter table public.shop_documents add column if not exists photo_url text;
alter table public.shop_payments add column if not exists shift_id bigint references public.shop_shifts(id) on delete set null;
alter table public.shop_parties add column if not exists last_reminder_at bigint;

alter table public.shop_shifts enable row level security;
drop policy if exists "company scoped" on public.shop_shifts;
create policy "company scoped" on public.shop_shifts for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_shifts;
create policy "owner read" on public.shop_shifts for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_shifts;
create policy "owner update" on public.shop_shifts for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_shifts;
create policy "owner delete" on public.shop_shifts for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_shifts to anon, authenticated;

alter table public.shop_expenses enable row level security;
drop policy if exists "company scoped" on public.shop_expenses;
create policy "company scoped" on public.shop_expenses for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_expenses;
create policy "owner read" on public.shop_expenses for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_expenses;
create policy "owner update" on public.shop_expenses for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_expenses;
create policy "owner delete" on public.shop_expenses for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_expenses to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
`;
window.SHOP2_MIGRATION_SQL = `-- ============================================================================
-- Inventory — ترحيل إعادة تصميم وضع المحل: الورديات + مصروفات اليوم + أعمدة إضافية
-- شغّل الملف ده مرة واحدة في SQL Editor في Supabase بعد ترحيل وضع المحل الأساسي
-- (supabase-migration-shop.sql) وقبل رفع index.html الجديد — من غيره تبويب
-- «المحل» في النسخة الجديدة مش هيعرف يفتح وردية ولا يسجّل مصروفات.
-- آمن للتشغيل المتكرر (if not exists في كل حتة).
-- ----------------------------------------------------------------------------
-- اللي بيضيفه:
--   • shop_shifts: ورديات المحل — فتح بكاش بداية اليوم وقفل بعدّ الكاش، وفرق
--     الكاش بيتسجل بسببه، ولقطة أرقام الوردية بتتخزن وقت القفل.
--   • shop_expenses: مصروفات اليوم (فكة/مواصلات/صيانة…) — بتتخصم من الكاش
--     المتوقع في الدرج وبتظهر في محضر التقفيل.
--   • shop_documents.shift_id: ربط كل فاتورة بيع/شراء بالوردية اللي اتعملت فيها.
--   • shop_documents.paid_amount: الدفعة الكاش المدفوعة من فاتورة شراء —
--     الباقي بيبقى آجل على المورد (البيع الآجل بيتحسب من payment_type).
--   • shop_documents.photo_url: صورة فاتورة المورد (اختياري — Data URL مضغوطة).
--   • shop_payments.shift_id: ربط الدفعات بالوردية.
--   • shop_parties.last_reminder_at: آخر تذكير واتساب اتبعت للعميل المتأخر.
-- الأمان: نفس نمط باقي جداول المحل — سياسة الشركة (company scoped بهيدر
-- x-company-id) + صلاحيات صاحب التطبيق للقراءة/التعديل/الحذف.
-- ============================================================================

create table if not exists public.shop_shifts (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  number int not null default 0,
  opened_by text not null default '',
  opening_cash numeric(14,2) not null default 0,
  opened_at bigint not null,
  closed_by text not null default '',
  closed_at bigint,
  counted_cash numeric(14,2),
  expected_cash numeric(14,2),
  diff_reason text not null default '',
  sales_count int not null default 0,
  sales_total numeric(14,2) not null default 0,
  sales_cash numeric(14,2) not null default 0,
  sales_credit numeric(14,2) not null default 0,
  purchases_cash numeric(14,2) not null default 0,
  expenses_total numeric(14,2) not null default 0,
  payments_in numeric(14,2) not null default 0,
  payments_out numeric(14,2) not null default 0,
  approx_profit numeric(14,2) not null default 0
);
create index if not exists shop_shifts_company_idx on public.shop_shifts(company_id);

create table if not exists public.shop_expenses (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  shift_id bigint references public.shop_shifts(id) on delete set null,
  label text not null default '',
  amount numeric(14,2) not null default 0,
  created_by text not null default '',
  created_at bigint not null
);
create index if not exists shop_expenses_company_idx on public.shop_expenses(company_id);

alter table public.shop_documents add column if not exists shift_id bigint references public.shop_shifts(id) on delete set null;
alter table public.shop_documents add column if not exists paid_amount numeric(14,2);
alter table public.shop_documents add column if not exists photo_url text;
alter table public.shop_payments add column if not exists shift_id bigint references public.shop_shifts(id) on delete set null;
alter table public.shop_parties add column if not exists last_reminder_at bigint;

alter table public.shop_shifts enable row level security;
drop policy if exists "company scoped" on public.shop_shifts;
create policy "company scoped" on public.shop_shifts for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_shifts;
create policy "owner read" on public.shop_shifts for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_shifts;
create policy "owner update" on public.shop_shifts for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_shifts;
create policy "owner delete" on public.shop_shifts for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_shifts to anon, authenticated;

alter table public.shop_expenses enable row level security;
drop policy if exists "company scoped" on public.shop_expenses;
create policy "company scoped" on public.shop_expenses for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.shop_expenses;
create policy "owner read" on public.shop_expenses for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.shop_expenses;
create policy "owner update" on public.shop_expenses for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.shop_expenses;
create policy "owner delete" on public.shop_expenses for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.shop_expenses to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;`;
window.PORTAL_EVENTS_MIGRATION_SQL = `-- ============================================================================
-- Inventory — سجل نشاط عملاء صفحة العملاء (جدول company_portal_events) — شغّل
-- الملف ده مرة واحدة في SQL Editor بعد ترحيل صفحة عملاء الشركات
-- (supabase-migration-company-portal.sql) وقبل رفع index.html الجديد.
-- ----------------------------------------------------------------------------
-- صف واحد لكل تصرف بيعمله العميل جوه صفحة عملاء شركته بس: فتح الصفحة،
-- التسجيل، مشاهدة/اختيار منتج، طلب عرض سعر، طلب خدمة عملاء — عشان شاشة
-- «صفحة العملاء» عند الشركة تعرض لكل عميل مسجّل خطه الزمني كامل من زرار
-- «🧾 سجل النشاط» في جدول العملاء المسجّلين.
-- الخصوصية: مفيش أي تتبع برّه التطبيق — لا روابط خارجية ولا واتساب ولا أي
-- نشاط على جهاز العميل، ومعاينة الأدمن/الفريق مش بتتسجل أبدًا.
-- الأمان: الإدراج إلحاق فقط ومفتوح لصفحة العميل العامة (بتكتب من غير جلسة
-- شركة — نفس نمط guest_leads)، ودالة قبل الإدراج بتعبّي company_id من
-- company_code تلقائيًا، والقراءة مقصورة على فريق الشركة نفسها
-- (req_company_id) وصاحب التطبيق (is_owner). مفيش تعديل ولا حذف من الواجهة.
-- آمن للتشغيل المتكرر. التطبيق بيكمل شغّال عادي من غير الترحيل ده: الأحداث
-- بتتلغي بصمت والسجل بيعرض التسجيل والطلبات المحفوظة بس.
-- ============================================================================

create table if not exists public.company_portal_events (
  id bigint generated by default as identity primary key,
  company_id bigint,
  company_code text not null default '',
  customer_id bigint,
  phone text not null default '',
  name text not null default '',
  kind text not null default '',
  label text not null default '',
  meta text not null default '',
  created_at bigint not null default 0
);
create index if not exists company_portal_events_company_idx on public.company_portal_events(company_code);
create index if not exists company_portal_events_phone_idx on public.company_portal_events(company_code, phone);

create or replace function public.cp_events_fill_company()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.company_id is null and coalesce(new.company_code, '') <> '' then
    select id into new.company_id from public.companies where upper(code) = upper(new.company_code) limit 1;
  end if;
  return new;
end $$;
drop trigger if exists cp_events_fill_company on public.company_portal_events;
create trigger cp_events_fill_company before insert on public.company_portal_events
  for each row execute function public.cp_events_fill_company();

alter table public.company_portal_events enable row level security;
drop policy if exists "portal events append" on public.company_portal_events;
create policy "portal events append" on public.company_portal_events for insert to anon, authenticated
  with check (true);
drop policy if exists "company scoped" on public.company_portal_events;
create policy "company scoped" on public.company_portal_events for select to anon, authenticated
  using (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_events;
create policy "owner read" on public.company_portal_events for select to anon, authenticated
  using (public.is_owner());
grant select, insert on public.company_portal_events to anon, authenticated;
`;
window.COMPANY_SCREENS_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: شاشات المحل/الشركة + استهداف إعلانات الغلاف — Inventory
-- شغّله مرة واحدة في SQL Editor بعد ترحيل قفل الباقات
-- (supabase-migration-package-features.sql). آمن للتشغيل المتكرر.
-- ----------------------------------------------------------------------------
-- (١) شاشات كل محل/شركة (companies.screen_visibility — JSONB):
--     صاحب التطبيق يتحكم من لوحته («🖥️ شاشات المحل» جنب كل شركة) في الشاشات
--     اللي تظهر للشركة دي بالذات، فوق قفل الباقات، بصيغة:
--       {"hide": ["report", ...], "open": ["finstatements", ...]}
--       null        = مفيش أي تجاوز — الشركة على افتراضي باقتها بالظبط.
--       hide        = شاشات مخفية عن الشركة كلها حتى لو باقتها تسمح بيها
--                     (بتتطبق فوق الباقة، وشاشات العضو بتضيّق فوقها كمان —
--                     الإخفاء الأضيق هو اللي يكسب دايمًا).
--       open        = فتح استثنائي: مزايا/شاشات مفتوحة للشركة دي رغم إن
--                     باقتها قافلاها (بتتلّم في اللوحة بعلامة «⭐ استثناء»).
--                     الاستثناء بيتجاوز قفل الباقة بس — مش صلاحيات الدور
--                     ولا تقييد شاشات العضو.
--     الترتيب: الباقة ← شاشات الشركة ← شاشات العضو.
--     قوالب الأنشطة الجاهزة (سوبر ماركت/صيدلية/دهب/شركة) بتتطبق من اللوحة
--     نفسها وبتتحفظ هنا بنفس الصيغة — مفيش جداول إضافية لها.
-- (٢) استهداف إعلانات الغلاف (gate_ads.audience — JSONB):
--       null أو {"mode":"all"}                       = الإعلان للكل (الافتراضي
--                                                      — كل الإعلانات الحالية).
--       {"mode":"types","types":["supermarket",...]} = لأنشطة معينة بس.
--       {"mode":"companies","companyIds":[12,...]}   = لشركات بعينها بس.
--     الغلاف بيعرض للزائر الإعلانات اللي تناسب الشركة المعروفة على جهازه
--     (آخر شركة دخلها أو كتب كودها) ونشاطها؛ وقبل ما أي شركة تتعرف بيعرض
--     إعلانات «الكل» بس.
-- (٣) دالة company_feature_open بتتحدث بنفس الطبقة: إخفاء الشركة يقفل
--     الميزة حتى على الشركات محفوظة الحقوق، واستثناء الفتح يفتحها رغم
--     الباقة — فتريجرات قفل الباقات (مفاتيح الربط، شاشات العضو، الأدوار
--     المخصصة، حسابات التحصيل، حركات الخزينة اليدوية) بتحترم التجاوزات
--     دي على السيرفر زي الواجهة بالظبط.
-- من غير الترحيل ده التطبيق بيشتغل عادي: غياب العمودين = مفيش تجاوزات
-- شاشات لأي شركة وكل الإعلانات للكل.
-- ============================================================================

-- ١) عمود شاشات الشركة + صلاحياته (نفس نمط ترحيل شاشات العضو)
alter table public.companies add column if not exists screen_visibility jsonb;
grant select (screen_visibility) on public.companies to anon, authenticated;
grant update (screen_visibility) on public.companies to anon, authenticated;

-- ٢) عمود جمهور الإعلان (جدول gate_ads صلاحياته على مستوى الجدول أصلًا)
alter table public.gate_ads add column if not exists audience jsonb;

-- ٣) تحديث دالة فتح الميزة: طبقة تجاوزات الشركة فوق حساب الباقة
create or replace function public.company_feature_open(p_company_id bigint, p_feature text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  c public.companies%rowtype;
  cfg jsonb := '{}'::jsonb;
  min_plan text;
  min_rank int := 3;
  rank int := 1;
  custom_price numeric;
begin
  select * into c from public.companies where id = p_company_id;
  if not found then return false; end if;
  if c.screen_visibility is not null
     and coalesce(c.screen_visibility->'hide', '[]'::jsonb) ? p_feature then
    return false;
  end if;
  if coalesce(c.founders, 0) = 1 or coalesce(c.plan_grandfathered, 0) = 1 then return true; end if;
  if c.screen_visibility is not null
     and coalesce(c.screen_visibility->'open', '[]'::jsonb) ? p_feature then
    return true;
  end if;
  begin
    select coalesce(value::jsonb, '{}'::jsonb) into cfg from public.app_meta where key = 'app_settings';
    if cfg is null then cfg := '{}'::jsonb; end if;
  exception when others then cfg := '{}'::jsonb; end;
  min_plan := coalesce(nullif(cfg->'planFeatures'->>p_feature, ''), case p_feature
    when 'finstatements' then 'pro'
    when 'recommendations' then 'pro'
    when 'analytics' then 'pro'
    when 'branding' then 'pro'
    when 'collections' then 'pro'
    when 'treasury' then 'pro'
    else 'business' end);
  min_rank := case min_plan when 'basic' then 1 when 'pro' then 2 else 3 end;
  if c.plan = 'trial' then return true; end if;
  if c.plan like 'custom:%' then
    begin
      select price_monthly into custom_price from public.plans where id = substring(c.plan from 8)::bigint;
    exception when others then custom_price := null; end;
    if custom_price is null or custom_price = 0 then return true; end if;
    if custom_price >= coalesce(nullif(cfg->'defaultPlans'->'business'->>'priceMonthly', '')::numeric, 1500) then rank := 3;
    elsif custom_price >= coalesce(nullif(cfg->'defaultPlans'->'pro'->>'priceMonthly', '')::numeric, 700) then rank := 2;
    else rank := 1; end if;
  else
    rank := case c.plan when 'business' then 3 when 'pro' then 2 else 1 end;
  end if;
  return rank >= min_rank;
end $$;
grant execute on function public.company_feature_open(bigint, text) to anon, authenticated;
`;
window.PACKAGE_FEATURES_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: قفل الشاشات والمزايا حسب الباقة (القفل من السيرفر) — Inventory
-- شغّله مرة واحدة في SQL Editor. آمن للتشغيل المتكرر.
-- ----------------------------------------------------------------------------
-- الفكرة: الشاشات والمزايا الإضافية بتتفتح حسب باقة الشركة، والقفل الحقيقي
-- هنا في قاعدة البيانات مش في الواجهة:
--   • خريطة «ميزة ← أقل باقة» بتتخزن في app_meta (app_settings.planFeatures)
--     وبيحررها صاحب التطبيق من لوحته (قسم الباقات ← خريطة المزايا) من غير كود.
--   • الدالة company_feature_open(company_id, feature) بتحسب الفتح من باقة
--     الشركة والخريطة: التجربة (وأي باقة مخصصة مجانية) بتفتح الكل، والباقات
--     المخصصة المدفوعة رتبتها بسعرها مقارنة بسعر الاحترافية والأعمال.
--   • الشركات محفوظة الحقوق (plan_grandfathered = 1) بتفضل مفتوحة كليًا مهما
--     كانت باقتها: الترحيل ده بيعلّم كل الشركات الموجودة وقت أول تشغيل له
--     بالعلم ده تلقائيًا (مرة واحدة بس — بعلامة plan_features_v1 في app_meta)،
--     وشركات العرض التأسيسي (founders = 1) محفوظة بحكم عرضها دايمًا.
--   • تريجرات بترفض الكتابات الخاصة بمزايا مقفولة حتى لو جت من برّه التطبيق:
--     إنشاء مفتاح API (الربط)، فرض تقييد شاشات على عضو، إنشاء دور مخصص،
--     إضافة حساب تحصيل، وحركة خزينة يدوية (افتتاحي/إيداع/سحب — حركات البيع
--     والشراء التلقائية مش بتتمس عشان التشغيل اليومي ميقفش).
--   • شاشات الجرد الأساسية (العدّ والتوزيع والمخازن والتقارير الأساسية وبيع
--     وشراء وحسابات المحل الأساسية) مش في الخريطة أصلًا وعمرها ما بتتقفل.
--   • القوائم المالية بتتحسب في الواجهة من بيانات الشركة نفسها اللي دور
--     العضو بيقرأها بصلاحياته أصلًا، ففرضها بيتم بعرض القفل في التطبيق
--     وبأكشنات السيرفر في نسخة الويب — مفيش جدول منفصل لها هنا يتقفل.
-- من غير الترحيل ده التطبيق بيشتغل عادي والكل مفتوح (غياب العمود = شركة
-- موجودة من قبل القفل = محفوظة الحقوق في منطق الواجهة).
-- ============================================================================

-- ١) علم الحقوق المحفوظة على الشركات
alter table public.companies add column if not exists plan_grandfathered integer not null default 0;
grant select (plan_grandfathered) on public.companies to anon, authenticated;
grant update (plan_grandfathered) on public.companies to anon, authenticated;

-- ٢) تعليم الشركات الموجودة وقت أول تشغيل بس (المرات الجاية بتتخطى بالعلامة)
do $$
begin
  if not exists (select 1 from public.app_meta where key = 'plan_features_v1') then
    update public.companies set plan_grandfathered = 1 where plan_grandfathered = 0;
    insert into public.app_meta (key, value) values ('plan_features_v1', 'on')
      on conflict (key) do nothing;
  end if;
end $$;

-- ٣) دالة حساب فتح الميزة لشركة — نفس منطق الواجهة والسيرفر بالظبط
create or replace function public.company_feature_open(p_company_id bigint, p_feature text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  c public.companies%rowtype;
  cfg jsonb := '{}'::jsonb;
  min_plan text;
  min_rank int := 3;
  rank int := 1;
  custom_price numeric;
begin
  select * into c from public.companies where id = p_company_id;
  if not found then return false; end if;
  if coalesce(c.founders, 0) = 1 or coalesce(c.plan_grandfathered, 0) = 1 then return true; end if;
  begin
    select coalesce(value::jsonb, '{}'::jsonb) into cfg from public.app_meta where key = 'app_settings';
    if cfg is null then cfg := '{}'::jsonb; end if;
  exception when others then cfg := '{}'::jsonb; end;
  min_plan := coalesce(nullif(cfg->'planFeatures'->>p_feature, ''), case p_feature
    when 'finstatements' then 'pro'
    when 'recommendations' then 'pro'
    when 'analytics' then 'pro'
    when 'branding' then 'pro'
    when 'collections' then 'pro'
    when 'treasury' then 'pro'
    else 'business' end);
  min_rank := case min_plan when 'basic' then 1 when 'pro' then 2 else 3 end;
  if c.plan = 'trial' then return true; end if;
  if c.plan like 'custom:%' then
    begin
      select price_monthly into custom_price from public.plans where id = substring(c.plan from 8)::bigint;
    exception when others then custom_price := null; end;
    if custom_price is null or custom_price = 0 then return true; end if;
    if custom_price >= coalesce(nullif(cfg->'defaultPlans'->'business'->>'priceMonthly', '')::numeric, 1500) then rank := 3;
    elsif custom_price >= coalesce(nullif(cfg->'defaultPlans'->'pro'->>'priceMonthly', '')::numeric, 700) then rank := 2;
    else rank := 1; end if;
  else
    rank := case c.plan when 'business' then 3 when 'pro' then 2 else 1 end;
  end if;
  return rank >= min_rank;
end $$;
grant execute on function public.company_feature_open(bigint, text) to anon, authenticated;

-- ٤) تريجر الربط: إنشاء مفتاح API محتاج ميزة «الربط» مفتوحة لباقة الشركة
create or replace function public.enforce_plan_feature_api_keys()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.company_feature_open(new.company_id, 'integrations') then
    raise exception '🔒 الربط مع البرامج الأخرى (مفاتيح API) مش متاح في باقة شركتك الحالية — دي من مزايا باقة الأعمال أو أعلى حسب خريطة المزايا. رقّي الباقة من صاحب التطبيق وهتتفتح فورًا.';
  end if;
  return new;
end $$;
do $$
begin
  if to_regclass('public.api_keys') is not null then
    drop trigger if exists plan_feature_api_keys on public.api_keys;
    create trigger plan_feature_api_keys before insert on public.api_keys
      for each row execute function public.enforce_plan_feature_api_keys();
  end if;
end $$;

-- ٥) تريجر شاشات العضو: فرض تقييد شاشات محتاج ميزة «شاشات مخصصة لكل عضو»
--    (إلغاء التقييد — null — مسموح دايمًا عشان أي تقييد قديم يقدر يتفك)
create or replace function public.enforce_plan_feature_member_screens()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.screen_visibility is not null and new.screen_visibility is distinct from old.screen_visibility then
    if not public.company_feature_open(new.company_id, 'memberScreens') then
      raise exception '🔒 تخصيص شاشات لكل عضو مش متاح في باقة شركتك الحالية — دي من مزايا باقة الأعمال أو أعلى حسب خريطة المزايا. رقّي الباقة من صاحب التطبيق وهتتفتح فورًا.';
    end if;
  end if;
  return new;
end $$;
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'members' and column_name = 'screen_visibility') then
    drop trigger if exists plan_feature_member_screens on public.members;
    create trigger plan_feature_member_screens before update of screen_visibility on public.members
      for each row execute function public.enforce_plan_feature_member_screens();
  end if;
end $$;

-- ٦) تريجر الأدوار المخصصة: إنشاء دور مخصص محتاج ميزة «الأدوار المخصصة»
create or replace function public.enforce_plan_feature_custom_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.company_feature_open(new.company_id, 'customRoles') then
    raise exception '🔒 الأدوار المخصصة مش متاحة في باقة شركتك الحالية — دي من مزايا باقة الأعمال أو أعلى حسب خريطة المزايا. رقّي الباقة من صاحب التطبيق وهتتفتح فورًا.';
  end if;
  return new;
end $$;
do $$
begin
  if to_regclass('public.custom_roles') is not null then
    drop trigger if exists plan_feature_custom_roles on public.custom_roles;
    create trigger plan_feature_custom_roles before insert on public.custom_roles
      for each row execute function public.enforce_plan_feature_custom_roles();
  end if;
end $$;

-- ٧) تريجر حسابات التحصيل: إضافة حساب تحصيل محتاجة ميزة «حسابات التحصيل»
create or replace function public.enforce_plan_feature_collection_accounts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.company_feature_open(new.company_id, 'collections') then
    raise exception '🔒 حسابات التحصيل مش متاحة في باقة شركتك الحالية — دي من مزايا باقة الاحترافية أو أعلى حسب خريطة المزايا. رقّي الباقة من صاحب التطبيق وهتتفتح فورًا.';
  end if;
  return new;
end $$;
do $$
begin
  if to_regclass('public.collection_accounts') is not null then
    drop trigger if exists plan_feature_collection_accounts on public.collection_accounts;
    create trigger plan_feature_collection_accounts before insert on public.collection_accounts
      for each row execute function public.enforce_plan_feature_collection_accounts();
  end if;
end $$;

-- ٨) تريجر خزينة المحل: الحركات اليدوية بس (رصيد افتتاحي/إيداع/سحب) محتاجة
--    ميزة «خزينة المحل» — حركات البيع والشراء والتحصيل التلقائية مش بتتمس
create or replace function public.enforce_plan_feature_treasury()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.kind in ('opening', 'deposit', 'withdraw') then
    if not public.company_feature_open(new.company_id, 'treasury') then
      raise exception '🔒 خزينة المحل مش متاحة في باقة شركتك الحالية — دي من مزايا باقة الاحترافية أو أعلى حسب خريطة المزايا. رقّي الباقة من صاحب التطبيق وهتتفتح فورًا.';
    end if;
  end if;
  return new;
end $$;
do $$
begin
  if to_regclass('public.gold_treasury_moves') is not null then
    drop trigger if exists plan_feature_treasury on public.gold_treasury_moves;
    create trigger plan_feature_treasury before insert on public.gold_treasury_moves
      for each row execute function public.enforce_plan_feature_treasury();
  end if;
end $$;`;
window.PARTS_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: قسم قطع غيار السيارات (v5.77) — Inventory (Supabase)
-- أرقام OE/OEM والبدائل، توافق الموديلات، وحدات البيع، الجودة والضمان،
-- الطلبيات الخاصة، المرتجعات، التسعير الجماعي، وتقارير قطع الغيار —
-- + مفتاح «قسم قطع الغيار» (companies.module_parts).
--
-- ⚠️ ملف للمراجعة: شغّله مرة واحدة في SQL Editor بعد ترحيلات وضع المحل
-- (supabase-migration-shop.sql وsupabase-migration-shop-shifts.sql
-- وsupabase-migration-shop-plus.sql)، وقبل رفع index.html الجديد (v5.77).
-- آمن للتشغيل المتكرر (if not exists / drop policy if exists في كل خطوة).
-- القسم بيظهر لنشاط قطع غيار السيارات بس (business_type = 'car_parts')
-- وبيفضل مقفول لحد ما صاحب التطبيق يفعّله من لوحته أو من إعدادات القسم
-- جوه الشركة — الترحيل ده مبيفعّلش القسم لأي شركة لوحده، ومبيلمسش أي
-- بيانات موجودة: كل اللي بيضيفه أعمدة اختيارية بقيم افتراضية وجداول جديدة.
--
-- اللي بيضيفه:
--   • companies.module_parts: مفتاح القسم (الافتراضي 0 = مقفول).
--   • أعمدة على items: درجة الجودة والماركة وبلد المنشأ والحالة وحد إعادة
--     الطلب ومدة التوريد والمورد الافتراضي و«بيتخزن ولا لأ».
--   • أعمدة على shop_parties: فئة السعر (تجزئة/ورشة/جملة) وأيام السداد
--     وعلم «ورشة» وحد الائتمان (لو مش موجود).
--   • أعمدة على shop_documents: الوصول المتوقع وحالة أمر الشراء.
--   • أعمدة على shop_document_lines: شهور الضمان ووحدة قطع الغيار ومعاملها
--     ودرجة الجودة وسبب/قرار المرتجع والسطر الأصلي والكمية المستلمة.
--   • ٦ جداول جديدة: part_codes / part_fitments / part_units / part_orders /
--     part_warranties / part_price_log — بنفس سياسات أمان جداول المحل
--     («company scoped» بـ req_company_id + صلاحيات صاحب التطبيق).
-- ============================================================================

-- مفتاح قسم قطع الغيار: الافتراضي مقفول لكل الشركات (مفيش تفعيل تلقائي)
alter table public.companies add column if not exists module_parts integer not null default 0;

-- أعمدة الأصناف
alter table public.items add column if not exists quality_grade text not null default 'aftermarket';
alter table public.items add column if not exists part_brand text not null default '';
alter table public.items add column if not exists country_of_origin text not null default '';
alter table public.items add column if not exists item_condition text not null default 'new';
alter table public.items add column if not exists reorder_qty real not null default 0;
alter table public.items add column if not exists lead_days integer not null default 0;
alter table public.items add column if not exists default_supplier_id bigint;
alter table public.items add column if not exists is_stock_item integer not null default 1;

-- أعمدة العملاء والموردين
alter table public.shop_parties add column if not exists price_tier text not null default 'retail';
alter table public.shop_parties add column if not exists payment_terms_days integer not null default 0;
alter table public.shop_parties add column if not exists is_workshop integer not null default 0;
alter table public.shop_parties add column if not exists credit_limit real not null default 0;

-- أعمدة مستندات المحل (أوامر الشراء)
alter table public.shop_documents add column if not exists eta text not null default '';
alter table public.shop_documents add column if not exists order_status text not null default '';

-- أعمدة سطور المستندات
alter table public.shop_document_lines add column if not exists warranty_months integer not null default 0;
alter table public.shop_document_lines add column if not exists unit_name text not null default 'قطعة';
alter table public.shop_document_lines add column if not exists unit_factor real not null default 1;
alter table public.shop_document_lines add column if not exists quality_grade text not null default '';
alter table public.shop_document_lines add column if not exists return_reason text not null default '';
alter table public.shop_document_lines add column if not exists return_action text not null default '';
alter table public.shop_document_lines add column if not exists ref_line_id bigint;
alter table public.shop_document_lines add column if not exists received_qty real;

-- ---------------------------------------------------------------------------
-- أرقام القطع: OE / OEM / بديل / رقم مورد / باركود — نفس الرقم ممكن يبقى
-- على أكتر من صنف (أصلي وتجاري)، والتكرار ممنوع على نفس الصنف بس
-- ---------------------------------------------------------------------------
create table if not exists public.part_codes (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  item_id bigint not null,
  code text not null,
  code_type text not null default 'oe',
  brand text not null default '',
  note text not null default '',
  created_at bigint not null default 0,
  unique (item_id, code_type, code)
);
create index if not exists part_codes_company_idx on public.part_codes(company_id);
create index if not exists part_codes_company_code_idx on public.part_codes(company_id, code);

alter table public.part_codes enable row level security;
drop policy if exists "company scoped" on public.part_codes;
create policy "company scoped" on public.part_codes for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_codes;
create policy "owner read" on public.part_codes for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_codes;
create policy "owner update" on public.part_codes for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_codes;
create policy "owner delete" on public.part_codes for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_codes to anon, authenticated;

-- ---------------------------------------------------------------------------
-- توافق الموديلات: ماركة وموديل وسنين (من/لحد — الفاضي مفتوح) وموتور
-- ---------------------------------------------------------------------------
create table if not exists public.part_fitments (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  item_id bigint not null,
  make text not null default '',
  model text not null default '',
  year_from integer,
  year_to integer,
  engine text not null default '',
  note text not null default '',
  created_at bigint not null default 0
);
create index if not exists part_fitments_company_idx on public.part_fitments(company_id);
create index if not exists part_fitments_item_idx on public.part_fitments(item_id);

alter table public.part_fitments enable row level security;
drop policy if exists "company scoped" on public.part_fitments;
create policy "company scoped" on public.part_fitments for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_fitments;
create policy "owner read" on public.part_fitments for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_fitments;
create policy "owner update" on public.part_fitments for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_fitments;
create policy "owner delete" on public.part_fitments for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_fitments to anon, authenticated;

-- ---------------------------------------------------------------------------
-- وحدات البيع: طقم/كرتونة بمعامل تحويل للقطعة وسعر بيع اختياري ووحدة افتراضية
-- ---------------------------------------------------------------------------
create table if not exists public.part_units (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  item_id bigint not null,
  unit_name text not null,
  factor real not null default 1,
  barcode text not null default '',
  sell_price real,
  is_default integer not null default 0,
  created_at bigint not null default 0,
  unique (item_id, unit_name)
);
create index if not exists part_units_company_idx on public.part_units(company_id);
create index if not exists part_units_item_idx on public.part_units(item_id);

alter table public.part_units enable row level security;
drop policy if exists "company scoped" on public.part_units;
create policy "company scoped" on public.part_units for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_units;
create policy "owner read" on public.part_units for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_units;
create policy "owner update" on public.part_units for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_units;
create policy "owner delete" on public.part_units for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_units to anon, authenticated;

-- ---------------------------------------------------------------------------
-- الطلبيات الخاصة: قطعة العميل طالبها بالاسم — عربون وسعر متفق عليه وحالة
-- (مفتوحة/مطلوبة/وصلت/اتسلمت/ملغية) وربط بأمر الشراء اللي اتعمل منها
-- ---------------------------------------------------------------------------
create table if not exists public.part_orders (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  number integer not null default 0,
  party_id bigint,
  item_id bigint,
  description text not null default '',
  part_code text not null default '',
  photo_key text,
  qty real not null default 1,
  agreed_price real not null default 0,
  deposit real not null default 0,
  supplier_id bigint,
  cost real not null default 0,
  eta text not null default '',
  status text not null default 'open',
  purchase_document_id bigint,
  note text not null default '',
  created_by text not null default '',
  created_at bigint not null default 0,
  updated_at bigint not null default 0
);
create index if not exists part_orders_company_idx on public.part_orders(company_id);
create index if not exists part_orders_company_status_idx on public.part_orders(company_id, status);

alter table public.part_orders enable row level security;
drop policy if exists "company scoped" on public.part_orders;
create policy "company scoped" on public.part_orders for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_orders;
create policy "owner read" on public.part_orders for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_orders;
create policy "owner update" on public.part_orders for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_orders;
create policy "owner delete" on public.part_orders for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_orders to anon, authenticated;

-- ---------------------------------------------------------------------------
-- الضمانات: صف لكل سطر بيع عليه ضمان — الحالة ساري/ملغي، والانتهاء بيتحسب
-- من تاريخ النهاية (ends_on)
-- ---------------------------------------------------------------------------
create table if not exists public.part_warranties (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  document_id bigint,
  document_line_id bigint,
  item_id bigint,
  party_id bigint,
  serial text not null default '',
  months integer not null default 0,
  starts_on text not null default '',
  ends_on text not null default '',
  status text not null default 'active',
  created_at bigint not null default 0
);
create index if not exists part_warranties_company_idx on public.part_warranties(company_id);
create index if not exists part_warranties_line_idx on public.part_warranties(document_line_id);

alter table public.part_warranties enable row level security;
drop policy if exists "company scoped" on public.part_warranties;
create policy "company scoped" on public.part_warranties for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_warranties;
create policy "owner read" on public.part_warranties for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_warranties;
create policy "owner update" on public.part_warranties for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_warranties;
create policy "owner delete" on public.part_warranties for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_warranties to anon, authenticated;

-- ---------------------------------------------------------------------------
-- سجل تغييرات الأسعار: كل تطبيق سعر مقترح أو تسعير جماعي بيترك أثر هنا
-- ---------------------------------------------------------------------------
create table if not exists public.part_price_log (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  item_id bigint,
  old_price real not null default 0,
  new_price real not null default 0,
  pct real not null default 0,
  reason text not null default '',
  batch_id text not null default '',
  changed_by text not null default '',
  changed_at bigint not null default 0
);
create index if not exists part_price_log_company_idx on public.part_price_log(company_id);
create index if not exists part_price_log_item_idx on public.part_price_log(item_id);

alter table public.part_price_log enable row level security;
drop policy if exists "company scoped" on public.part_price_log;
create policy "company scoped" on public.part_price_log for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.part_price_log;
create policy "owner read" on public.part_price_log for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.part_price_log;
create policy "owner update" on public.part_price_log for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.part_price_log;
create policy "owner delete" on public.part_price_log for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.part_price_log to anon, authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;`;
window.GOLD_PORTAL_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: بوابة عملاء محل الدهب — المرحلة الأولى (Inventory / Supabase)
-- شغّل الملف ده مرة واحدة في SQL Editor بعد ترحيل محل الدهب
-- (supabase-migration-gold-shop.sql)، وقبل رفع index.html الجديد ونشر دالة
-- gold-portal. آمن للتشغيل المتكرر (if not exists في كل خطوة).
--
-- اللي بيضيفه:
--   • gold_portal_settings: إعدادات البوابة لكل محل (صف واحد لكل شركة):
--     وضع التسعير (manual / auto_margin / auto_threshold)، هامش الوضع
--     التلقائي ٪، حد الموافقة ٪، مدة قدم السعر بالدقائق وسلوكه (mark =
--     يتعلم «قديم» / hide = الأسعار تختفي)، نسبة عربون الحجز ٪ (محفوظة من
--     دلوقتي للمرحلة التالتة وقابلة للتعديل من شاشة المشرف)، وتشغيل البوابة.
--   • gold_portal_secrets: مفتاح GoldAPI.dev لكل محل — جدول مقفول تمامًا:
--     مفيش أي سياسة RLS للزوار/المسجّلين والصلاحيات مسحوبة، فالمفتاح لا
--     يُقرأ ولا يُكتب إلا بدالة gold-portal بمفتاح الخدمة (service role)
--     على السيرفر. المفتاح عمره ما يوصل لمتصفح العميل ولا يظهر في أي سجل.
--   • gold_price_log: سجل كل تغيير سعر معروض في البوابة (العيار، بيع/شراء،
--     القديم والجديد، المصدر: يدوي/GoldAPI/موافقة، ومين عمله، وإمتى).
--   • gold_price_pending: أسعار مقترحة من المصدر التلقائي مستنية موافقة
--     المحل لما التغيير يعدي حد الموافقة ٪ (موافقة/رفض من شاشة البوابة).
--   • gold_portal_customers: عملاء البوابة المسجّلين من نافذة أول دخول
--     (اسم + موبايل + إيميل اختياري). مفيش كلمة سر: الجهاز بيحتفظ برمز
--     عشوائي، والجدول بيحفظ بصمته SHA-256 بس. التحقق برقم الموبايل
--     (verified) بيتفعل في المرحلة التانية مع الفواتير والتنبيهات.
--   • items.portal_visible: المحل يختار القطع اللي تظهر في البوابة بس،
--     + مصنعية خاصة بالبوابة لكل قطعة (فاضية = افتراضي أسعار العيارات).
--   • gold_rates.updated_at / source: وقت آخر تحديث فعلي للسعر ومصدره —
--     البوابة بتحسب «السعر قديم» من الوقت ده وإعدادات المحل.
--
-- الأمان: جداول إعدادات/سجل/معلّقات/عملاء البوابة بسياسة الشركة المعتادة
-- (company scoped بهيدر x-company-code) زي باقي جداول المحل، ما عدا
-- gold_portal_secrets المقفول تمامًا. واجهة العميل العامة نفسها مش بتقرأ
-- أي جدول مباشرة: بتعدي على دالة gold-portal اللي بترجّع الحقول المسموحة
-- بس (الاسم/الصورة/الوزن/العيار/السعر المحسوب/آخر تحديث) — لا تكلفة ولا
-- موردين ولا كميات مخزون ولا بيانات عملاء تانيين أبدًا.
-- من غير الترحيل ده التطبيق بيفتح عادي، وشاشة «بوابة العملاء» بس بتعرض
-- رسالة إن الترحيل لازم يتشغّل.
-- ============================================================================

create table if not exists public.gold_portal_settings (
  id bigint generated by default as identity primary key,
  company_id bigint not null unique references public.companies(id) on delete cascade,
  pricing_mode text not null default 'manual',
  margin_pct numeric(8,2) not null default 0,
  threshold_pct numeric(8,2) not null default 2,
  stale_minutes integer not null default 120,
  stale_behavior text not null default 'mark',
  reservation_pct numeric(8,2) not null default 20,
  portal_enabled integer not null default 1,
  updated_by text not null default '',
  updated_at bigint not null default 0,
  created_at bigint not null default 0
);
create index if not exists gold_portal_settings_company_idx on public.gold_portal_settings(company_id);

create table if not exists public.gold_portal_secrets (
  company_id bigint primary key references public.companies(id) on delete cascade,
  api_key text not null default '',
  updated_at bigint not null default 0
);
alter table public.gold_portal_secrets enable row level security;
revoke all on public.gold_portal_secrets from anon, authenticated;

create table if not exists public.gold_price_log (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  karat text not null default '',
  kind text not null default 'sell',
  old_value numeric(14,2) not null default 0,
  new_value numeric(14,2) not null default 0,
  source text not null default 'manual',
  actor text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_price_log_company_idx on public.gold_price_log(company_id);
create index if not exists gold_price_log_created_idx on public.gold_price_log(company_id, created_at desc);

create table if not exists public.gold_price_pending (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  price24 numeric(14,2) not null default 0,
  old_price24 numeric(14,2) not null default 0,
  change_pct numeric(10,3) not null default 0,
  source text not null default 'goldapi',
  status text not null default 'pending',
  created_at bigint not null default 0,
  decided_by text not null default '',
  decided_at bigint not null default 0
);
create index if not exists gold_price_pending_company_idx on public.gold_price_pending(company_id);
create index if not exists gold_price_pending_status_idx on public.gold_price_pending(company_id, status);

create table if not exists public.gold_portal_customers (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  token_hash text not null default '',
  verified integer not null default 0,
  created_at bigint not null default 0,
  last_seen_at bigint not null default 0,
  unique (company_id, phone)
);
create index if not exists gold_portal_customers_company_idx on public.gold_portal_customers(company_id);
create index if not exists gold_portal_customers_token_idx on public.gold_portal_customers(company_id, token_hash);
-- اسم شركة العميل: اختياري في بوابة الدهب (بيظهر للمحل جنب اسم العميل)،
-- ومطلوب في صفحة الشركات من دالة company-portal نفسها
alter table public.gold_portal_customers add column if not exists cust_company text not null default '';

alter table public.items add column if not exists portal_visible integer not null default 0;
alter table public.items add column if not exists portal_making_mode text not null default '';
alter table public.items add column if not exists portal_making_value numeric(14,2) not null default 0;

alter table public.gold_rates add column if not exists updated_at bigint not null default 0;
alter table public.gold_rates add column if not exists source text not null default 'manual';

-- إعدادات مشرف إضافية: رقم واتساب البوابة (بيتجاوز رقم تواصل الشركة لو
-- اتكتب)، رسالة ترحيب تظهر في أول البوابة، والأقسام اللي محتاجة تسجيل
-- (JSON array بمعرّفات الأقسام — الغائب = الكل محتاج تسجيل).
alter table public.gold_portal_settings add column if not exists whatsapp text not null default '';
-- روابط سوشيال المحل: بتظهر في البوابة بأيقوناتها، والفاضي منها بيختفي.
alter table public.gold_portal_settings add column if not exists social_facebook text not null default '';
-- سلوجان المحل: سطر أنيق تحت اسم المحل في أول البوابة (زي «Since 1999»).
alter table public.gold_portal_settings add column if not exists slogan text not null default '';
alter table public.gold_portal_settings add column if not exists social_instagram text not null default '';
alter table public.gold_portal_settings add column if not exists social_tiktok text not null default '';
alter table public.gold_portal_settings add column if not exists social_website text not null default '';
alter table public.gold_portal_settings add column if not exists social_location text not null default '';

-- إعلانات البوابة (صور وفيديوهات) بينشرها المشرف: ترتيب وتفعيل وانتهاء
-- ولينك اختياري عند الدوس. الفيديو بيشتغل صامت تلقائيًا في البوابة.
create table if not exists public.gold_portal_ads (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  media_type text not null default 'image',
  media_key text not null default '',
  title text not null default '',
  link_url text not null default '',
  sort_order integer not null default 0,
  active integer not null default 1,
  expires_at bigint not null default 0,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_portal_ads_company_idx on public.gold_portal_ads(company_id);
alter table public.gold_portal_settings add column if not exists welcome_msg text not null default '';
alter table public.gold_portal_settings add column if not exists gated_sections jsonb not null default '["dash","analytics","reco","alerts","calc","invoices","reserve"]'::jsonb;

-- توصيات جاهزة بينشرها المشرف للعملاء: عنوان ونص وصورة اختيارية وقطع أو
-- تصنيف مرتبط وجمهور (all = تظهر لأي زائر / registered = للمسجّلين بس)
-- وترتيب وتفعيل وتاريخ انتهاء اختياري (0 = مفيش انتهاء).
create table if not exists public.gold_portal_recos (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  image_key text not null default '',
  image_url text not null default '',
  category text not null default '',
  item_ids jsonb not null default '[]'::jsonb,
  audience text not null default 'all',
  sort_order integer not null default 0,
  active integer not null default 1,
  expires_at bigint not null default 0,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_portal_recos_company_idx on public.gold_portal_recos(company_id);

alter table public.gold_portal_settings enable row level security;
drop policy if exists "company scoped" on public.gold_portal_settings;
create policy "company scoped" on public.gold_portal_settings for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_settings;
create policy "owner read" on public.gold_portal_settings for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_settings;
create policy "owner update" on public.gold_portal_settings for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_settings;
create policy "owner delete" on public.gold_portal_settings for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_settings to anon, authenticated;

alter table public.gold_price_log enable row level security;
drop policy if exists "company scoped" on public.gold_price_log;
create policy "company scoped" on public.gold_price_log for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_price_log;
create policy "owner read" on public.gold_price_log for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_price_log;
create policy "owner update" on public.gold_price_log for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_price_log;
create policy "owner delete" on public.gold_price_log for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_price_log to anon, authenticated;

alter table public.gold_price_pending enable row level security;
drop policy if exists "company scoped" on public.gold_price_pending;
create policy "company scoped" on public.gold_price_pending for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_price_pending;
create policy "owner read" on public.gold_price_pending for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_price_pending;
create policy "owner update" on public.gold_price_pending for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_price_pending;
create policy "owner delete" on public.gold_price_pending for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_price_pending to anon, authenticated;

alter table public.gold_portal_customers enable row level security;
drop policy if exists "company scoped" on public.gold_portal_customers;
create policy "company scoped" on public.gold_portal_customers for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_customers;
create policy "owner read" on public.gold_portal_customers for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_customers;
create policy "owner update" on public.gold_portal_customers for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_customers;
create policy "owner delete" on public.gold_portal_customers for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_customers to anon, authenticated;

alter table public.gold_portal_recos enable row level security;
drop policy if exists "company scoped" on public.gold_portal_recos;
create policy "company scoped" on public.gold_portal_recos for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_recos;
create policy "owner read" on public.gold_portal_recos for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_recos;
create policy "owner update" on public.gold_portal_recos for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_recos;
create policy "owner delete" on public.gold_portal_recos for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_recos to anon, authenticated;

alter table public.gold_portal_ads enable row level security;
drop policy if exists "company scoped" on public.gold_portal_ads;
create policy "company scoped" on public.gold_portal_ads for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_ads;
create policy "owner read" on public.gold_portal_ads for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_ads;
create policy "owner update" on public.gold_portal_ads for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_ads;
create policy "owner delete" on public.gold_portal_ads for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_ads to anon, authenticated;

-- فروع المحل: بتظهر في البوابة بقسم «فروعنا» (اتجاهات/اتصال/واتساب لكل فرع).
create table if not exists public.gold_portal_branches (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  hours text not null default '',
  map_url text not null default '',
  lat double precision,
  lng double precision,
  sort_order integer not null default 0,
  active integer not null default 1,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_portal_branches_company_idx on public.gold_portal_branches(company_id);
alter table public.gold_portal_branches enable row level security;
drop policy if exists "company scoped" on public.gold_portal_branches;
create policy "company scoped" on public.gold_portal_branches for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_branches;
create policy "owner read" on public.gold_portal_branches for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_branches;
create policy "owner update" on public.gold_portal_branches for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_branches;
create policy "owner delete" on public.gold_portal_branches for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_branches to anon, authenticated;

-- ربط الفرع بمخزن فعلي: بضاعة الفرع هي أصناف المخزن ده، والقطعة بتظهر
-- في البوابة بفرع مخزنها. التحويلات بين الفروع بتتحرك على المخازن.
alter table public.gold_portal_branches add column if not exists warehouse_id bigint;

-- سجل تحويلات البضاعة بين الفروع/المخازن: مرسلة → مستلمة (أو ملغاة).
-- الكمية بتتخصم من المصدر وقت الإرسال وبتتضاف للمقصد وقت الاستلام بس،
-- فالمخزون عمره ما بيتحسب مرتين والقطعة في الطريق متسجلة هنا.
create table if not exists public.gold_branch_transfers (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  item_id bigint,
  item_name text not null default '',
  from_warehouse_id bigint,
  to_warehouse_id bigint,
  qty double precision not null default 0,
  status text not null default 'sent',
  note text not null default '',
  sent_by text not null default '',
  sent_at bigint not null default 0,
  received_by text not null default '',
  received_at bigint not null default 0,
  created_at bigint not null default 0
);
create index if not exists gold_branch_transfers_company_idx on public.gold_branch_transfers(company_id);
alter table public.gold_branch_transfers enable row level security;
drop policy if exists "company scoped" on public.gold_branch_transfers;
create policy "company scoped" on public.gold_branch_transfers for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_branch_transfers;
create policy "owner read" on public.gold_branch_transfers for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_branch_transfers;
create policy "owner update" on public.gold_branch_transfers for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_branch_transfers;
create policy "owner delete" on public.gold_branch_transfers for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_branch_transfers to anon, authenticated;

-- قوائم تشغيل فيديوهات المحل (بودكاست/مواقف/تعليمي…): المشرف بينشئ قوائم
-- مسماة وبيضيف حلقات — رفع فيديو (حد الحجم من سياسة التخزين، والكبير
-- بيتحط لينك) أو لينك يوتيوب/فيسبوك/تيك توك/خارجي، مع صورة مصغرة وترتيب
-- وتفعيل، واختيار «في الإعلانات» بيخلي لقطة الحلقة تظهر في شريط إعلانات
-- البوابة. العميل بيتفرج من مشغّل البوابة نفسه.
create table if not exists public.gold_portal_playlists (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  active integer not null default 1,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_portal_playlists_company_idx on public.gold_portal_playlists(company_id);
create table if not exists public.gold_portal_episodes (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  playlist_id bigint not null references public.gold_portal_playlists(id) on delete cascade,
  title text not null default '',
  source_type text not null default 'link',
  media_key text not null default '',
  link_url text not null default '',
  thumb_key text not null default '',
  thumb_url text not null default '',
  sort_order integer not null default 0,
  active integer not null default 1,
  in_ads integer not null default 0,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists gold_portal_episodes_company_idx on public.gold_portal_episodes(company_id);
create index if not exists gold_portal_episodes_playlist_idx on public.gold_portal_episodes(playlist_id);
alter table public.gold_portal_playlists enable row level security;
alter table public.gold_portal_episodes enable row level security;
drop policy if exists "company scoped" on public.gold_portal_playlists;
create policy "company scoped" on public.gold_portal_playlists for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_playlists;
create policy "owner read" on public.gold_portal_playlists for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_playlists;
create policy "owner update" on public.gold_portal_playlists for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_playlists;
create policy "owner delete" on public.gold_portal_playlists for delete to anon, authenticated
  using (public.is_owner());
drop policy if exists "company scoped" on public.gold_portal_episodes;
create policy "company scoped" on public.gold_portal_episodes for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.gold_portal_episodes;
create policy "owner read" on public.gold_portal_episodes for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.gold_portal_episodes;
create policy "owner update" on public.gold_portal_episodes for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.gold_portal_episodes;
create policy "owner delete" on public.gold_portal_episodes for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.gold_portal_playlists to anon, authenticated;
grant select, insert, update, delete on public.gold_portal_episodes to anon, authenticated;

-- مصدر أسعار تيليجرام: المحل بيضيف بوت لأسراره (نفس جدول الأسرار المقفول)،
-- وبيختار مصدر السعر ويربط جروب/قناة الأسعار. البوت بيبعت رسائل الأسعار
-- للويب هوك في دالة البوابة، والدالة بتحلّلها وبتطبق نفس قواعد الهامش وحد
-- الموافقة، وبتسجل المصدر telegram ومرجع الرسالة. رسالة مش مفهومة بتتسجل
-- في سجل الأسعار كتنبيه للمحل — السعر عمره ما بيتخمّن.
alter table public.gold_portal_secrets add column if not exists telegram_bot_token text not null default '';
alter table public.gold_portal_secrets add column if not exists telegram_webhook_secret text not null default '';
alter table public.gold_portal_settings add column if not exists price_source text not null default 'goldapi';
alter table public.gold_portal_settings add column if not exists telegram_chat_id text not null default '';
alter table public.gold_portal_settings add column if not exists telegram_last_update_id bigint not null default 0;
alter table public.gold_price_log add column if not exists ref text not null default '';

-- ضوابط GoldAPI.dev قبل النشر:
--   • goldapi_paid: المحل بيأكد إنه على خطة GoldAPI.dev مدفوعة — من غير
--     التأكيد ده رابط «الأسعار من goldapi.dev» بيظهر جنب أسعار البوابة
--     دايمًا (الشرط التجاري للخطة المجانية)، و goldapi_hide_attr بيفتح
--     إخفاء الرابط للمحل المدفوع بس، ودالة البوابة هي اللي بتطبّق ده.
--   • goldapi_last_fetch_at: وقت آخر جلب فعلي من GoldAPI.dev — الدالة
--     بترفض أي جلب جديد قبل دقيقة كاملة لكل محل (الخطة المجانية ١٠٠
--     طلب/ساعة)، والعملاء بيقرأوا السعر المتخزن بس وعمرهم ما بيطلبوا
--     المصدر مباشرة.
--   • هامش البيع الافتراضي ١٪ فوق سعر المصدر العالمي المحوّل (قبل
--     علاوة الصاغة) عشان يقارب سعر الرف — المحل يقدر يغيّره من إعداداته.
alter table public.gold_portal_settings add column if not exists goldapi_paid integer not null default 0;
alter table public.gold_portal_settings add column if not exists goldapi_hide_attr integer not null default 0;
alter table public.gold_portal_settings add column if not exists goldapi_last_fetch_at bigint not null default 0;
alter table public.gold_portal_settings alter column margin_pct set default 1;

-- قسم صفحة العملاء لكل شركة (بيتفعّل من لوحة صاحب التطبيق زي أقسام
-- الذهب): ضغطة العميل على لوجو المحل في شريط شركاء بوابة الدخول بتفتح
-- بوابته لو القسم شغّال، وبتوري رسالة «المحل ده لسه ملوش صفحة خاصة
-- بالعملاء» لو مقفول. التفعيل الأول مربوط بلحظة إضافة العمود بس — شركات
-- الذهب الحالية بتتفعّل، وإعادة تشغيل الملف ما تصفّرش اختيار صاحب التطبيق.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'companies' and column_name = 'module_portal'
  ) then
    alter table public.companies add column module_portal integer not null default 0;
    update public.companies set module_portal = 1 where business_type = 'gold';
  end if;
end $$;

grant usage, select on all sequences in schema public to anon, authenticated;

-- صلاحيات service_role: دوال البوابة (Edge Functions) بتشتغل بمفتاح
-- service_role وبتقرأ/تكتب جداول الشركات والبوابة بيه — من غير المنح ده
-- الدالة بترجع 403 (42501 permission denied for table companies) وصفحة
-- العملاء بتوقع قدام العميل. اتصلح لايف بـGRANT مباشر، والأسطر دي
-- بتكمله في ملفي الترحيل عشان أي نشر جديد يبقى كامل.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;`;
window.COMPANY_PORTAL_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: صفحة عملاء الشركات (بوابة الشركات) + حقل موقع الشركة (Inventory / Supabase)
-- شغّل الملف ده مرة واحدة في SQL Editor، وبعده انشر دالة company-portal
-- (supabase/functions/company-portal/index.ts) وحدّث دالتي gold-portal
-- وsupport-ai بنسختيهما الجديدتين في حزمة النشر. آمن للتشغيل المتكرر
-- (if not exists في كل خطوة، والزرع مشروط بعدم وجود إعدادات سابقة).
--
-- اللي بيضيفه:
--   • companies.website: موقع الشركة الإلكتروني — بيتحفظ من تبويب الشركة،
--     وبيتفتح من جوه التطبيق، وبيظهر في صفحة عملائها. SIGMA بتتزرع بموقعها
--     https://sigma-engineer.com/#home.
--   • companies.invoice_color: لون هوية الشركة اللي دالتا البوابة
--     بيقرأوه لتلوين صفحة العملاء — غيابه كان بيوقع البوابة بخطأ خام.
--   • companies.module_portal (لو مش موجود من ترحيل بوابة الدهب): قسم
--     صفحة العملاء لأي شركة — تفعيله من لوحة صاحب التطبيق بيخلي ضغطة العميل
--     على لوجو الشركة تفتح صفحتها، وSIGMA بتتفعّل مع الزرع.
--   • company_portal_settings: محتوى صفحة العملاء لكل شركة (نبذة وشعار
--     وصورة رئيسية وأرقام التواصل وكل قنوات التواصل والدعم الذكي).
--   • company_portal_products: كتالوج منتجات الصفحة (اسم وتصنيف ووصف
--     ومواصفات وصورة) — بيتعرض للعميل بالتوفر بس: لا أسعار بيع للجمهور ولا
--     تكلفة ولا كميات. وأصناف المخزون اللي المشرف علّمها portal_visible
--     بتظهر جنب الكتالوج بنفس القاعدة.
--   • company_portal_branches: فروع الشركة المعروضة للعملاء.
--   • company_portal_customers: عملاء الصفحة المسجّلون (اسم وموبايل وشركة
--     العميل وإيميل اختياري) — الجهاز بيحتفظ برمز عشوائي والجدول بيحفظ
--     بصمته SHA-256 بس، زي بوابة الدهب بالظبط.
--   • company_portal_requests: طلبات خدمة العملاء من الصفحة — كل طلب بيولّد
--     كمان إشعارًا داخل التطبيق لفريق الشركة (جدول notices) من دالة
--     company-portal، والعميل بيكمل طلبه على واتساب الشركة من زرار الصفحة.
--   • items.portal_desc: وصف تسويقي اختياري للصنف يظهر في صفحة العملاء.
--
-- الأمان: نفس نمط باقي جداول التطبيق — سياسة الشركة (company scoped بهيدر
-- x-company-code) + صلاحيات صاحب التطبيق. واجهة العميل العامة مش بتقرأ أي
-- جدول مباشرة: بتعدي على دالة company-portal اللي بترجّع الحقول المسموحة
-- بس — لا تكلفة ولا موردين ولا كميات مخزون ولا بيانات عملاء تانيين أبدًا.
-- من غير الترحيل ده التطبيق بيفتح عادي، وشاشة «صفحة العملاء» بس بتعرض
-- رسالة إن الترحيل لازم يتشغّل.
-- ============================================================================

-- ---------- موقع الشركة ----------
alter table public.companies add column if not exists website text not null default '';

-- لون هوية الشركة: دالتا بوابة العملاء (gold-portal وcompany-portal)
-- بتقرأ companies.invoice_color عشان تلوّن صفحة العملاء بهوية الشركة —
-- غيابه كان بيوقع البوابة بخطأ قاعدة بيانات خام قدام العميل. اتصلح لايف
-- بـALTER TABLE، والسطر ده بيكمله هنا عشان أي نشر جديد يبقى كامل.
alter table public.companies add column if not exists invoice_color text not null default '';

-- قسم صفحة العملاء (نفس كتلة ترحيل بوابة الدهب — بتتنفذ بس لو العمود
-- لسه مش موجود، فإعادة التشغيل عمرها ما تصفّر اختيار صاحب التطبيق)
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'companies' and column_name = 'module_portal'
  ) then
    alter table public.companies add column module_portal integer not null default 0;
    update public.companies set module_portal = 1 where business_type = 'gold';
  end if;
end $$;

-- وصف تسويقي للصنف في صفحة العملاء
alter table public.items add column if not exists portal_desc text not null default '';

-- ---------- إعدادات صفحة العملاء ----------
create table if not exists public.company_portal_settings (
  id bigint generated by default as identity primary key,
  company_id bigint not null unique references public.companies(id) on delete cascade,
  portal_enabled integer not null default 1,
  about text not null default '',
  slogan text not null default '',
  hero_image_url text not null default '',
  hero_credit text not null default '',
  phone text not null default '',
  mobile text not null default '',
  fax text not null default '',
  email text not null default '',
  whatsapp text not null default '',
  support_whatsapp text not null default '',
  website text not null default '',
  address text not null default '',
  social_facebook text not null default '',
  social_instagram text not null default '',
  social_tiktok text not null default '',
  social_linkedin text not null default '',
  social_location text not null default '',
  ai_enabled integer not null default 1,
  ai_welcome text not null default '',
  updated_by text not null default '',
  updated_at bigint not null default 0,
  created_at bigint not null default 0
);
create index if not exists company_portal_settings_company_idx on public.company_portal_settings(company_id);

-- ---------- كتالوج منتجات الصفحة ----------
create table if not exists public.company_portal_products (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  category text not null default '',
  description text not null default '',
  specs text not null default '',
  image_url text not null default '',
  image_key text not null default '',
  sort_order integer not null default 0,
  active integer not null default 1,
  created_by text not null default '',
  created_at bigint not null default 0,
  unique (company_id, name)
);
create index if not exists company_portal_products_company_idx on public.company_portal_products(company_id);

-- ---------- فروع الشركة ----------
create table if not exists public.company_portal_branches (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  hours text not null default '',
  map_url text not null default '',
  lat double precision,
  lng double precision,
  sort_order integer not null default 0,
  active integer not null default 1,
  created_by text not null default '',
  created_at bigint not null default 0
);
create index if not exists company_portal_branches_company_idx on public.company_portal_branches(company_id);

-- ---------- عملاء الصفحة المسجّلون ----------
create table if not exists public.company_portal_customers (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  cust_company text not null default '',
  token_hash text not null default '',
  verified integer not null default 0,
  created_at bigint not null default 0,
  last_seen_at bigint not null default 0,
  unique (company_id, phone)
);
create index if not exists company_portal_customers_company_idx on public.company_portal_customers(company_id);
create index if not exists company_portal_customers_token_idx on public.company_portal_customers(company_id, token_hash);

-- ---------- طلبات خدمة العملاء ----------
create table if not exists public.company_portal_requests (
  id bigint generated by default as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  customer_id bigint,
  name text not null default '',
  phone text not null default '',
  cust_company text not null default '',
  subject text not null default '',
  message text not null default '',
  status text not null default 'new',
  created_at bigint not null default 0,
  handled_by text not null default '',
  handled_at bigint not null default 0
);
create index if not exists company_portal_requests_company_idx on public.company_portal_requests(company_id);
create index if not exists company_portal_requests_status_idx on public.company_portal_requests(company_id, status);

-- ---------- سياسات الأمان (نفس نمط جداول التطبيق) ----------
alter table public.company_portal_settings enable row level security;
drop policy if exists "company scoped" on public.company_portal_settings;
create policy "company scoped" on public.company_portal_settings for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_settings;
create policy "owner read" on public.company_portal_settings for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_portal_settings;
create policy "owner update" on public.company_portal_settings for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_portal_settings;
create policy "owner delete" on public.company_portal_settings for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_portal_settings to anon, authenticated;

alter table public.company_portal_products enable row level security;
drop policy if exists "company scoped" on public.company_portal_products;
create policy "company scoped" on public.company_portal_products for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_products;
create policy "owner read" on public.company_portal_products for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_portal_products;
create policy "owner update" on public.company_portal_products for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_portal_products;
create policy "owner delete" on public.company_portal_products for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_portal_products to anon, authenticated;

alter table public.company_portal_branches enable row level security;
drop policy if exists "company scoped" on public.company_portal_branches;
create policy "company scoped" on public.company_portal_branches for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_branches;
create policy "owner read" on public.company_portal_branches for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_portal_branches;
create policy "owner update" on public.company_portal_branches for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_portal_branches;
create policy "owner delete" on public.company_portal_branches for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_portal_branches to anon, authenticated;

alter table public.company_portal_customers enable row level security;
drop policy if exists "company scoped" on public.company_portal_customers;
create policy "company scoped" on public.company_portal_customers for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_customers;
create policy "owner read" on public.company_portal_customers for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_portal_customers;
create policy "owner update" on public.company_portal_customers for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_portal_customers;
create policy "owner delete" on public.company_portal_customers for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_portal_customers to anon, authenticated;

alter table public.company_portal_requests enable row level security;
drop policy if exists "company scoped" on public.company_portal_requests;
create policy "company scoped" on public.company_portal_requests for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.company_portal_requests;
create policy "owner read" on public.company_portal_requests for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.company_portal_requests;
create policy "owner update" on public.company_portal_requests for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.company_portal_requests;
create policy "owner delete" on public.company_portal_requests for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.company_portal_requests to anon, authenticated;

-- ============================================================================
-- زرع SIGMA (الشركة رقم 1): موقعها في بيانات الشركة + تفعيل قسم صفحة
-- العملاء + محتوى صفحتها من موقعها الرسمي sigma-engineer.com (نبذة ومنتجات
-- وتواصل وصور من موقع الشركة نفسه باعتماد ظاهر في الصفحة). الزرع بيحصل مرة
-- واحدة بس: لو إعدادات صفحة SIGMA موجودة أصلًا (المشرف عدّلها) إعادة تشغيل
-- الملف مش بتلمس أي حاجة.
-- ============================================================================
do $$
begin
  if not exists (select 1 from public.company_portal_settings where company_id = 1) then
    update public.companies set website = 'https://sigma-engineer.com/#home'
      where id = 1 and (website is null or website = '');
    update public.companies set module_portal = 1 where id = 1;

    insert into public.company_portal_settings
      (company_id, portal_enabled, about, slogan, hero_image_url, hero_credit,
       phone, mobile, fax, email, whatsapp, support_whatsapp, website, address,
       ai_enabled, ai_welcome, updated_by, updated_at, created_at)
    values
      (1, 1,
       'سيجما للهندسة (Sigma Engineering) — شركة مصرية متخصصة في إلكترونيات القوى منذ عام 1988، ومصنعها في مدينة العبور منذ عام 2003. نصمم ونصنع في مصر حلول تنظيم الجهد، والطاقة المستمرة الصناعية، والقياس الكهربائي، وشحن السيارات الكهربائية الذكي — بجودة هندسية ودعم فني محلي.',
       'هندسة مصرية منذ 1988',
       'https://sigma-engineer.com/uploads/media/legacy-02.jpg',
       'الصور من موقع الشركة الرسمي sigma-engineer.com',
       '+20 2 4489 1645', '+20 105 022 0075', '+20 2 4489 1673',
       'info@sigma-engineer.com', '201050220075', '201050220075',
       'https://sigma-engineer.com/#home',
       'مدينة العبور، القاهرة، مصر',
       1,
       'أهلًا بيك في الدعم الفني لسيجما للهندسة — اسألني عن أي منتج أو مواصفة أو طريقة تواصل، وهجاوبك من بيانات الشركة.',
       'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint, (extract(epoch from now()) * 1000)::bigint);

    insert into public.company_portal_branches
      (company_id, name, address, phone, whatsapp, sort_order, active, created_by, created_at)
    values
      (1, 'المقر الرئيسي والمصنع', 'مدينة العبور، القاهرة، مصر', '+20 2 4489 1645', '201050220075', 1, 1,
       'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint);
  end if;
end $$;

-- كتالوج منتجات SIGMA من موقعها الرسمي (on conflict do nothing: تعديلات
-- المشرف على أي منتج بتفضل زي ما هي عند إعادة التشغيل)
insert into public.company_portal_products (company_id, name, category, description, specs, image_url, sort_order, active, created_by, created_at) values
  (1, 'IR Series', 'أنظمة الطاقة المستمرة الصناعية', 'مقومات ومحطات DC صناعية بتقنية الثايرستور للمحطات والمصانع وشركات البترول والاتصالات.', '48 / 110 / 220 VDC — من 15 إلى 250 أمبير — حماية IP54', 'https://sigma-engineer.com/uploads/media/legacy-03.jpg', 1, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Turbo Series', 'مثبتات جهد سيرفو', 'مثبتات جهد بتقنية السيرفو لتنظيم دقيق ومستقر للجهد في المنشآت الصناعية والتجارية.', 'من 10kVA إلى 2MVA — دقة تنظيم ±1%', 'https://sigma-engineer.com/uploads/media/legacy-04.jpg', 2, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Synergy Series', 'مثبتات جهد هجينة', 'مثبتات هجينة تجمع سرعة الاستجابة وكفاءة عالية لتشغيل اقتصادي موثوق.', 'من 3 إلى 100kVA — كفاءة تصل إلى 98%', 'https://sigma-engineer.com/uploads/media/legacy-05.jpg', 3, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Matrix Series', 'مثبتات جهد ستاتيكية', 'مثبتات ستاتيكية إلكترونية بالكامل من غير أجزاء متحركة — استجابة فورية وصيانة أقل.', 'حتى 300kVA — دقة تنظيم ±2%', 'https://sigma-engineer.com/uploads/media/legacy-07.jpg', 4, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Sigmatronic LINK', 'أنظمة DC معيارية', 'أنظمة طاقة مستمرة معيارية بوحدات قابلة للتبديل الساخن وتكرار N+1 لاستمرارية التشغيل.', '24 / 48 VDC — تبديل ساخن Hot-swap — تكرار N+1', 'https://sigma-engineer.com/uploads/media/legacy-08.jpg', 5, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Sigmatronic MR', 'شواحن بطاريات', 'شواحن بطاريات صناعية موثوقة لأنظمة الطوارئ والطاقة الاحتياطية.', 'من 10 إلى 40 أمبير — 12 / 24 VDC', 'https://sigma-engineer.com/uploads/media/legacy-09.jpg', 6, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Digital Panel Meters', 'عدادات لوحات رقمية', 'عدادات قياس رقمية للجهد والتيار للوحات التحكم والتوزيع، ببروتوكول اتصال Modbus.', 'AM-08 / VM-08 / AM-DC / VM-DC / DPM-09 / DPM-13 — RS-485 Modbus', 'https://sigma-engineer.com/uploads/media/legacy-11.jpg', 7, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Energy Meters', 'عدادات طاقة', 'عدادات طاقة لقياس ومراقبة استهلاك الكهرباء في المنشآت الصناعية والتجارية.', 'قياس ومراقبة الاستهلاك — تركيب لوحات', 'https://sigma-engineer.com/uploads/media/legacy-13.jpg', 8, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Industrial Inverters', 'إنفرترات صناعية', 'إنفرترات DC/AC صناعية لتحويل الطاقة المستمرة إلى مترددة للأحمال الحرجة.', 'دخل 24 / 48 / 110 VDC', '', 9, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint),
  (1, 'Smart EV Charging', 'شحن سيارات كهربائية ذكي', 'حلول شحن ذكية للمواقف المشتركة بإدارة أحمال وتوزيع عادل بين السيارات — تقنية مصرية مسجّلة.', 'براءات اختراع EG/P/2026/148 وPCT/EG2026/050005', '', 10, 1, 'ترحيل صفحة العملاء', (extract(epoch from now()) * 1000)::bigint)
on conflict (company_id, name) do nothing;

grant usage, select on all sequences in schema public to anon, authenticated;

-- صلاحيات service_role: دوال البوابة (Edge Functions) بتشتغل بمفتاح
-- service_role وبتقرأ/تكتب جداول الشركات والبوابة بيه — من غير المنح ده
-- الدالة بترجع 403 (42501 permission denied for table companies) وصفحة
-- العملاء بتوقع قدام العميل. اتصلح لايف بـGRANT مباشر، والأسطر دي
-- بتكمله في ملفي الترحيل عشان أي نشر جديد يبقى كامل.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;`;
window.COLLECTION_ACCOUNTS_MIGRATION_SQL = `-- ============================================================================
-- ترحيل: حسابات التحصيل (انستاباي / محفظة إلكترونية / حساب بنكي / كاش)
-- Inventory (Supabase) — شغّله مرة واحدة في SQL Editor بعد ترحيلي وضع المحل
-- (supabase-migration-shop.sql وsupabase-migration-shop-shifts.sql)، وقبل أو
-- بعد رفع index.html الجديد. آمن للتشغيل المتكرر (if not exists في كل خطوة،
-- وdrop policy if exists قبل create policy).
--
-- اللي بيضيفه:
--   • collection_accounts: سجل حسابات التحصيل بتاعة الشركة/المحل. كل حساب
--     له اسم ونوع (instapay / wallet / bank / cash) وعنوان أو رابط انستاباي
--     (handle) وصاحب الحساب: شخص باسمه (person + owner_name) أو الشركة
--     (company) أو صاحب المحل (owner)، وملحوظة وعلامة نشط. الإدارة من
--     «الإعدادات ← حسابات التحصيل» (وفي الدهب من قسم الحسابات).
--   • shop_payments.collection_account_id: الحساب اللي استقبل التحصيل من
--     العميل أو اتدفعت منه الدفعة للمورد.
--   • shop_documents.collection_account_id: الحساب اللي استقبل فلوس البيع
--     الكاش/التحويل (أو اتدفعت منه دفعة الشراء الكاش) في المحل والدهب.
-- دي نسبة/توثيق بس (attribution): مفيش أي رقم أو رصيد أو إجمالي بيتغير —
-- الفلوس زي ما هي، بس بقى معروف مين استقبلها على حسابه. الاختيار اختياري
-- دايمًا: الكاش من غير حساب بيبقى null زي النهاردة بالظبط.
-- الأمان: نفس نمط باقي جداول المحل — سياسة الشركة (company scoped بهيدر
-- x-company-code) + صلاحيات صاحب التطبيق للقراءة/التعديل/الحذف.
-- من غير الترحيل ده التطبيق بيفتح عادي وكل الشاشات شغّالة، وقسم «حسابات
-- التحصيل» بس بيعرض رسالة إن الترحيل لازم يتشغّل، وأي حفظ فيه اختيار حساب
-- بيتحفظ من غير النسبة لحد ما الترحيل يتنفذ.
-- ============================================================================

-- ---------- سجل حسابات التحصيل ----------
create table if not exists public.collection_accounts (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null default '',
  kind text not null default 'instapay'
    check (kind in ('instapay','wallet','bank','cash')),
  handle text not null default '',
  owner_type text not null default 'company'
    check (owner_type in ('person','company','owner')),
  owner_name text not null default '',
  note text not null default '',
  active integer not null default 1,
  created_at bigint not null default 0
);
create index if not exists collection_accounts_company_idx
  on public.collection_accounts(company_id, active);

alter table public.collection_accounts enable row level security;
drop policy if exists "company scoped" on public.collection_accounts;
create policy "company scoped" on public.collection_accounts for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.collection_accounts;
create policy "owner read" on public.collection_accounts for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner update" on public.collection_accounts;
create policy "owner update" on public.collection_accounts for update to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner delete" on public.collection_accounts;
create policy "owner delete" on public.collection_accounts for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.collection_accounts to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ---------- نسبة التحصيل/الدفع للحساب اللي استقبل أو دفع ----------
alter table if exists public.shop_payments
  add column if not exists collection_account_id bigint
  references public.collection_accounts(id) on delete set null;
create index if not exists shop_payments_collection_account_idx
  on public.shop_payments(company_id, collection_account_id);

alter table if exists public.shop_documents
  add column if not exists collection_account_id bigint
  references public.collection_accounts(id) on delete set null;
create index if not exists shop_documents_collection_account_idx
  on public.shop_documents(company_id, collection_account_id);
`;
window.PUSH_MIGRATION_SQL = `-- ============================================================================
-- ترحيل إشعارات الدفع (OneSignal) — Inventory — شغّله مرة واحدة في SQL Editor
-- ----------------------------------------------------------------------------
-- بينشئ جدول public.push_subscriptions (اشتراك دفع لكل جهاز عضو: معرّف
-- الاشتراك مرتبط بالعضو وشركته) + سياساته (مقصورة على شركة كود الدخول +
-- قراءة لصاحب التطبيق) + دالتين: get_push_app_id (قراءة الـ App ID العلني
-- للعملاء) و owner_set_push_app_id (ضبطه من لوحة صاحب التطبيق بس).
-- آمن للتشغيل المتكرر. التطبيق بيشتغل عادي من غير الترحيل ده — تسجيل
-- الاشتراكات بس هو اللي مش هيتم لحد ما يتنفذ.
-- ⚠️ مفتاح OneSignal REST API Key مش هنا وممنوع يتحط في أي ملف تطبيق —
--    هو سرّ على دالة push-send بس (supabase secrets set ONESIGNAL_REST_API_KEY).
-- ============================================================================

create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  member_id bigint,
  member_name text not null default '',
  player_id text not null,
  platform text not null default '',
  created_at bigint not null default 0,
  updated_at bigint not null default 0
);
create index if not exists push_subscriptions_company_idx on public.push_subscriptions(company_id);
create unique index if not exists push_subscriptions_company_player_uidx on public.push_subscriptions(company_id, player_id);

alter table public.push_subscriptions enable row level security;
drop policy if exists "company scoped" on public.push_subscriptions;
create policy "company scoped" on public.push_subscriptions for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
drop policy if exists "owner read" on public.push_subscriptions;
create policy "owner read" on public.push_subscriptions for select to anon, authenticated
  using (public.is_owner());
drop policy if exists "owner delete" on public.push_subscriptions;
create policy "owner delete" on public.push_subscriptions for delete to anon, authenticated
  using (public.is_owner());
grant select, insert, update, delete on public.push_subscriptions to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- قراءة الـ App ID للعملاء: الـ App ID معرّف علني ومش سر، لكنه محفوظ في
-- app_meta المقفول — الدالة بترجّع قيمته بس
create or replace function public.get_push_app_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select value from public.app_meta where key = 'onesignal_app_id'), '')
$$;
grant execute on function public.get_push_app_id() to anon, authenticated;

-- ضبط الـ App ID من لوحة صاحب التطبيق بس (is_owner) — قيمة فاضية = الدفع مقفول
create or replace function public.owner_set_push_app_id(p_app_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then return false; end if;
  insert into public.app_meta (key, value) values ('onesignal_app_id', coalesce(p_app_id, ''))
  on conflict (key) do update set value = excluded.value;
  return true;
end;
$$;
grant execute on function public.owner_set_push_app_id(text) to anon, authenticated;
`;
window.BILLING_MIGRATION_SQL = `-- =====================================================================
-- ترحيل الفوترة: باقات مخصصة + خصومات + فواتير — شغّله مرة واحدة في
-- SQL Editor في مشروع Supabase قبل رفع index.html الجديد، عشان قسم
-- «الباقات والخصومات» وفواتير لوحة صاحب التطبيق وقسم «فواتيري» عند
-- الشركات يشتغلوا. آمن للتشغيل المتكرر (if not exists / drop policy).
-- =====================================================================
create table if not exists public.plans (
  id bigint generated always as identity primary key,
  name text not null,
  price_monthly double precision not null default 0,
  price_yearly double precision not null default 0,
  max_warehouses integer not null default 3,
  max_members integer not null default 15,
  max_items integer not null default 2000,
  trial_days integer not null default 30,
  active integer not null default 1,
  created_at bigint not null
);
create table if not exists public.discounts (
  id bigint generated always as identity primary key,
  scope text not null default 'company',
  plan_key text not null default '',
  company_id bigint,
  kind text not null default 'percent',
  value double precision not null default 0,
  starts_on text not null default '',
  ends_on text not null default '',
  active integer not null default 1,
  created_at bigint not null
);
create table if not exists public.invoices (
  id bigint generated always as identity primary key,
  company_id bigint not null,
  number integer not null default 0,
  plan_label text not null default '',
  period text not null default 'monthly',
  price_before double precision not null default 0,
  discount_amount double precision not null default 0,
  discount_note text not null default '',
  total double precision not null default 0,
  status text not null default 'due',
  transfer_date text not null default '',
  transfer_proof_url text not null default '',
  created_at bigint not null
);
alter table public.plans enable row level security;
alter table public.discounts enable row level security;
alter table public.invoices enable row level security;
drop policy if exists "own plan read" on public.plans;
create policy "own plan read" on public.plans for select to anon, authenticated
  using (exists (select 1 from public.companies c where c.id = public.req_company_id() and c.plan = 'custom:' || public.plans.id::text));
drop policy if exists "invoices read own" on public.invoices;
create policy "invoices read own" on public.invoices for select to anon, authenticated
  using (company_id = public.req_company_id());
drop policy if exists "owner plans" on public.plans;
create policy "owner plans" on public.plans for all to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner discounts" on public.discounts;
create policy "owner discounts" on public.discounts for all to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner invoices" on public.invoices;
create policy "owner invoices" on public.invoices for all to anon, authenticated
  using (public.is_owner()) with check (public.is_owner());
grant select on public.plans, public.invoices to anon, authenticated;
grant select, insert, update, delete on public.plans, public.discounts, public.invoices to anon, authenticated;
`;
window.ENFORCEMENT_MIGRATION_SQL = `-- ============================================================================
-- ترحيل الإنفاذ على الخادم (مراجعة Instinct — ديسمبر 2026)
-- المشكلة: الصلاحيات كانت على الشاشة بس — أي حد معاه كود الشركة ومفتاح anon كان
-- يقدر يعدّل دور عضو أو حالته أو سجل عدّ مباشرة من الـ API، والتجربة المنتهية
-- كانت تنبيه أحمر وبس، والـ PIN كان بيتحفظ نصًا في المتصفح مع «حفظ الدخول».
-- الترحيل ده بينفّذ الفحص على الخادم نفسه:
--   ١) رموز جلسة آمنة: بعد دخول ناجح بالـ PIN الخادم بيصدر رمز جلسة عشوائي
--      وبيحفظ بصمته بس (session_token_hash) — العميل بيبعت الرمز في هيدر
--      x-member-token مع كل طلب، فالخادم يعرف مين المتصل فعلًا ودوره إيه.
--      الـ PIN وكلمة سر المالك لا يُحفظان أبدًا على الجهاز بعد كده.
--   ٢) تريجرات إنفاذ على members / items / count_records / signatures:
--      - تعديل دور/حالة عضو أو حذفه: محتاج صلاحية إدارة/اعتماد أعضاء فعلية
--        لحساب المتصل (أو جلسة صاحب التطبيق).
--      - أي تغيير في حقول العدّ أو سجلات العدّ: محتاج صلاحية عدّ فعلية،
--        وممنوع تمامًا بعد اكتمال توقيعات المحضر الأربعة (تجميد المحضر)،
--        وممنوع بعد انتهاء التجربة المجانية.
--      - التوقيع على المحضر: حساب الموقّع لازم يكون شايل دور التوقيع نفسه،
--        وشيل توقيع (إعادة فتح المحضر) لمشرف الجرد أو صاحب التطبيق بس.
--   ٣) وضع الإعداد الأولي (bootstrap) مستثنى: شركة لسه مفيهاش أي عضو معتمد
--      بتكمل إعدادها زي ما هي — الإنفاذ بيشتغل من أول اعتماد.
--   ٤) جلسات صاحب التطبيق في «الدخول المباشر» بتتبعت بهيدر x-owner-pw
--      فبتعدي من is_owner() زي عمليات اللوحة بالظبط.
-- آمن للتشغيل المتكرر: كل خطوة create or replace / add column if not exists /
-- drop trigger if exists — شغّله أي عدد من المرات من غير ما يكسر حاجة.
-- ⚠️ ترتيب النشر: ارفع index.html الجديد الأول وبعده شغّل الترحيل ده على طول —
-- النسخ القديمة معندهاش رموز جلسة فهتتمنع من تعديلات العدّ والأعضاء لحد ما
-- العضو يسجّل دخوله من جديد بالـ PIN (رسالة المنع نفسها بتقوله يعمل كده).
-- ============================================================================

-- ١) أعمدة رمز جلسة العضو (البصمة ووقت الانتهاء بس — الرمز نفسه لا يُحفظ)
alter table public.members add column if not exists session_token_hash text not null default '';
alter table public.members add column if not exists session_token_expires bigint not null default 0;

-- ٢) قراءة هيدرات الجلسة + بصمات الرموز
create or replace function public.req_member_token()
returns text language sql stable as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-member-token'
$$;
create or replace function public.member_token_digest(p_token text)
returns text language sql immutable as $$
  select encode(sha256(convert_to('jrd-token:' || coalesce(p_token, ''), 'UTF8')), 'hex')
$$;
create or replace function public.owner_token_digest(p_token text)
returns text language sql immutable as $$
  select encode(sha256(convert_to('jrd-otoken:' || coalesce(p_token, ''), 'UTF8')), 'hex')
$$;

-- ٣) رموز صاحب التطبيق: «حفظ الدخول» للوحة بيحفظ رمزًا آمنًا بدل كلمة السر
create or replace function public.owner_token_ok(p_token text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(p_token, '') <> '' and exists (
    select 1 from public.app_meta where key = 'owner_token' and value <> ''
      and value = public.owner_token_digest(p_token))
$$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_meta where key = 'owner_pw' and value <> '' and value = public.owner_digest(public.req_owner_pw()))
      or public.owner_token_ok(public.req_owner_pw())
$$;
create or replace function public.owner_check_credential(p_pw text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.owner_check_password(p_pw) or public.owner_token_ok(p_pw)
$$;
create or replace function public.owner_login_token(p_pw text)
returns text language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not public.owner_check_password(p_pw) then return null; end if;
  tok := encode(sha256(convert_to(random()::text || clock_timestamp()::text || random()::text, 'UTF8')), 'hex');
  insert into public.app_meta (key, value) values ('owner_token', public.owner_token_digest(tok))
  on conflict (key) do update set value = excluded.value;
  return tok;
end $$;
create or replace function public.owner_verify_token(p_token text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.owner_token_ok(p_token)
$$;
create or replace function public.owner_logout_token(p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if public.owner_token_ok(p_token) then
    update public.app_meta set value = '' where key = 'owner_token';
    return true;
  end if;
  return false;
end $$;
grant execute on function public.owner_check_credential(text) to anon, authenticated;
grant execute on function public.owner_login_token(text) to anon, authenticated;
grant execute on function public.owner_verify_token(text) to anon, authenticated;
grant execute on function public.owner_logout_token(text) to anon, authenticated;

-- ٤) رموز جلسة الأعضاء: إصدار بعد PIN صحيح، تحقق، وإلغاء عند الخروج
create or replace function public.member_login_token(p_member_id bigint, p_pin text)
returns text language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not exists (select 1 from public.members m
                 where m.id = p_member_id and m.company_id = public.req_company_id()
                   and m.status = 'approved' and m.pin <> '' and public.pin_matches(m.pin, p_pin)) then
    return null;
  end if;
  tok := encode(sha256(convert_to(random()::text || clock_timestamp()::text || p_member_id::text || random()::text, 'UTF8')), 'hex');
  update public.members
     set session_token_hash = public.member_token_digest(tok),
         session_token_expires = (extract(epoch from now()) * 1000)::bigint + 2592000000
   where id = p_member_id;
  return tok;
end $$;
create or replace function public.member_verify_token(p_member_id bigint, p_token text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m
                 where m.id = p_member_id and m.company_id = public.req_company_id()
                   and m.status = 'approved' and m.session_token_hash <> ''
                   and m.session_token_hash = public.member_token_digest(p_token)
                   and m.session_token_expires > (extract(epoch from now()) * 1000)::bigint)
$$;
create or replace function public.member_logout_token(p_member_id bigint, p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.members set session_token_hash = '', session_token_expires = 0
   where id = p_member_id and company_id = public.req_company_id()
     and session_token_hash <> '' and session_token_hash = public.member_token_digest(p_token);
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.member_login_token(bigint, text) to anon, authenticated;
grant execute on function public.member_verify_token(bigint, text) to anon, authenticated;
grant execute on function public.member_logout_token(bigint, text) to anon, authenticated;

-- ٥) هوية المتصل وصلاحياته الفعلية (نفس منطق الواجهة: تجاوز فردي أولًا، وبعده
--    أي دور من أدوار العضو — صف role_permissions بيعدّل الافتراضي لكل مفتاح،
--    والأدوار المخصصة من جدول custom_roles، وشركات الدهب بقيم GOLD الافتراضية)
create or replace function public.caller_member()
returns bigint language sql stable security definer set search_path = public as $$
  select m.id from public.members m
  where m.company_id = public.req_company_id()
    and m.status = 'approved'
    and m.session_token_hash <> ''
    and coalesce(public.req_member_token(), '') <> ''
    and m.session_token_hash = public.member_token_digest(public.req_member_token())
    and m.session_token_expires > (extract(epoch from now()) * 1000)::bigint
  limit 1
$$;
create or replace function public.caller_roles()
returns text[] language plpgsql stable security definer set search_path = public as $$
declare mid bigint; mrow public.members%rowtype; r text[] := '{}'; extra text[];
begin
  mid := public.caller_member();
  if mid is null then return r; end if;
  select * into mrow from public.members where id = mid;
  if coalesce(mrow.role, '') <> '' then r := array[mrow.role]; end if;
  begin
    select array(select jsonb_array_elements_text(mrow.roles::jsonb)) into extra;
    if extra is not null then select array(select distinct unnest(r || extra)) into r; end if;
  exception when others then null;
  end;
  return r;
end $$;
create or replace function public.builtin_perm(p_business_type text, p_role text, p_perm text)
returns boolean language sql immutable as $$
  select case
    when p_business_type = 'gold' then
      case p_role
        when 'manager' then p_perm in ('count','manageMembers','approveMembers','manageItems','manageWarehouses')
        when 'supervisor' then p_perm in ('approveMembers','manageItems')
        when 'accountant' then p_perm in ('count')
        when 'counter' then p_perm in ('count')
        else false end
    else
      case p_role
        when 'accountant' then p_perm in ('count')
        when 'manager' then p_perm in ('manageMembers','approveMembers','manageItems','manageWarehouses')
        when 'division_manager' then p_perm in ('manageItems','manageWarehouses')
        when 'storekeeper' then p_perm in ('count','manageItems')
        when 'counter' then p_perm in ('count')
        else false end
  end
$$;
create or replace function public.caller_has_perm(p_perm text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare mid bigint; mrow public.members%rowtype; roles text[]; rk text; rp text; bt text; is_gold boolean; v text;
begin
  mid := public.caller_member();
  if mid is null then return false; end if;
  select * into mrow from public.members where id = mid;
  begin
    if coalesce(mrow.perm_overrides, '') not in ('', '{}') then
      v := mrow.perm_overrides::jsonb ->> p_perm;
      if v is not null then return v = 'true'; end if;
    end if;
  exception when others then null;
  end;
  select business_type into bt from public.companies where id = mrow.company_id;
  is_gold := bt = 'gold';
  roles := public.caller_roles();
  foreach rk in array roles loop
    if rk ~ '^custom_[0-9]+$' then
      select perms into rp from public.custom_roles where company_id = mrow.company_id and key = rk limit 1;
      if rp is not null and rp <> '' then
        begin if coalesce((rp::jsonb ->> p_perm) = 'true', false) then return true; end if;
        exception when others then null; end;
      end if;
    else
      if not is_gold then
        rp := null;
        select perms into rp from public.role_permissions where company_id = mrow.company_id and role = rk limit 1;
        if rp is not null and rp <> '' and rp <> '{}' then
          begin
            v := rp::jsonb ->> p_perm;
            if v = 'true' then return true; end if;
            if v is not null then continue; end if;
          exception when others then null; end;
        end if;
      end if;
      if public.builtin_perm(bt, rk, p_perm) then return true; end if;
    end if;
  end loop;
  return false;
end $$;

-- ٦) حالات الشركة: تجربة منتهية؟ محضر مكتمل التوقيعات؟ لسه في الإعداد الأولي؟
--    (نفس حساب planInfo في الواجهة بالظبط: trial أو باقة مخصصة سعرها صفر،
--    والنهاية من trial_ends_at أو من تاريخ الإنشاء + أيام التجربة)
create or replace function public.company_trial_expired(p_company_id bigint)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare c public.companies%rowtype; prow public.plans%rowtype; is_trial boolean := false; days int := 30; ends bigint; found_plan boolean := false;
begin
  select * into c from public.companies where id = p_company_id;
  if not found then return false; end if;
  if c.plan = 'trial' then
    is_trial := true; days := 30;
  elsif c.plan like 'custom:%' then
    begin
      select * into prow from public.plans where id = substring(c.plan from 8)::bigint;
      found_plan := prow.id is not null;
    exception when others then found_plan := false; prow := null;
    end;
    if not found_plan then
      is_trial := true; days := 30;
    elsif prow.price_monthly = 0 then
      is_trial := true; days := greatest(coalesce(nullif(prow.trial_days, 0), 30), 0);
    end if;
  end if;
  if not is_trial then return false; end if;
  ends := coalesce(c.trial_ends_at, c.created_at + days::bigint * 86400000);
  return (extract(epoch from now()) * 1000)::bigint >= ends;
end $$;
create or replace function public.company_minutes_signed(p_company_id bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select (select count(distinct role) from public.signatures
          where company_id = p_company_id and role in ('counter','manager','accountant','cfo')) = 4
$$;
create or replace function public.company_in_bootstrap(p_company_id bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.members where company_id = p_company_id and status = 'approved')
$$;

-- ٧) تريجر الأعضاء: تعديل الدور/الأدوار محتاج «إدارة الأعضاء»، وتغيير الحالة
--    محتاج «إدارة الأعضاء» أو «اعتماد الأعضاء»، والحذف محتاج «إدارة الأعضاء» —
--    أو جلسة صاحب التطبيق. باقي الأعمدة (واتساب، مخزن، صورة...) حرة زي ما هي
create or replace function public.enforce_members_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_owner() then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if tg_op = 'DELETE' then
    if public.company_in_bootstrap(old.company_id) or public.caller_has_perm('manageMembers') then return old; end if;
    raise exception 'صلاحيات غير كافية: حذف عضو محتاج صلاحية «إدارة الأعضاء» — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
  end if;
  if (new.role is distinct from old.role) or (new.roles is distinct from old.roles) or (new.status is distinct from old.status) then
    if public.company_in_bootstrap(old.company_id) then return new; end if;
    if (new.role is distinct from old.role) or (new.roles is distinct from old.roles) then
      if not public.caller_has_perm('manageMembers') then
        raise exception 'صلاحيات غير كافية: تعديل دور عضو محتاج صلاحية «إدارة الأعضاء» — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
      end if;
    else
      if not (public.caller_has_perm('manageMembers') or public.caller_has_perm('approveMembers')) then
        raise exception 'صلاحيات غير كافية: تغيير حالة عضو محتاج صلاحية «اعتماد الأعضاء» — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists members_guard on public.members;
create trigger members_guard before update or delete on public.members
  for each row execute function public.enforce_members_guard();

-- عمود diff_barcode على الأصناف وسجلات العدّ: دالة حارس الأصناف تحت بتشير لعمود
-- الأصناف diff_barcode، ولو العمود مش موجود أي تحديث على الأصناف (حتى ترحيل اسم
-- عضو لأصنافه المُسندة وقت تعديل بياناته) بيقع بخطأ
-- record "new" has no field "diff_barcode" — إضافته هنا قبل تعريف الدالة بتخلي
-- الترحيل ده مكتفيًا ذاتيًا على أي قاعدة مهما كان عمرها.
alter table public.items add column if not exists diff_barcode text not null default '';
alter table public.count_records add column if not exists diff_barcode text not null default '';

-- ٨) تريجر الأصناف: أي تغيير في حقول العدّ/الفروقات بس هو اللي بيتحرس —
--    محتاج جلسة مالك أو (لسه المحضر مفتوح + التجربة سارية + صلاحية عدّ فعلية)
create or replace function public.enforce_items_counts_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_owner() then return new; end if;
  if (new.counted_qty is distinct from old.counted_qty)
     or (new.counted_by is distinct from old.counted_by)
     or (new.counted_at is distinct from old.counted_at)
     or (new.method is distinct from old.method)
     or (new.weight_note is distinct from old.weight_note)
     or (new.diff_reason is distinct from old.diff_reason)
     or (new.diff_counterpart_id is distinct from old.diff_counterpart_id)
     or (new.diff_permit_no is distinct from old.diff_permit_no)
     or (new.diff_pending is distinct from old.diff_pending)
     or (new.diff_photo_key is distinct from old.diff_photo_key)
     or (new.diff_barcode is distinct from old.diff_barcode) then
    if public.company_in_bootstrap(new.company_id) then return new; end if;
    if public.company_minutes_signed(new.company_id) then
      raise exception 'المحضر اتعتمد واتوقّع من الأربعة — العدّ مقفول. عشان تعدّل لازم مشرف الجرد يشيل توقيع من سلسلة الاعتماد الأول';
    end if;
    if public.company_trial_expired(new.company_id) then
      raise exception 'انتهت التجربة المجانية للشركة — العدّ متوقف لحد ما صاحب التطبيق يفعّل باقة مدفوعة';
    end if;
    if not (public.caller_has_perm('count') or public.caller_has_perm('manageItems') or public.caller_has_perm('manageWarehouses')) then
      raise exception 'صلاحيات غير كافية: تسجيل عدّ محتاج صلاحية «العدّ» — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists items_counts_guard on public.items;
create trigger items_counts_guard before update on public.items
  for each row execute function public.enforce_items_counts_guard();

-- ٩) تريجر سجلات العدّ: نفس قواعد الأصناف على الإضافة والتعديل والحذف
create or replace function public.enforce_count_records_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare cid bigint;
begin
  if public.is_owner() then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  cid := coalesce(new.company_id, old.company_id);
  if public.company_in_bootstrap(cid) then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if public.company_minutes_signed(cid) then
    raise exception 'المحضر اتعتمد واتوقّع من الأربعة — سجلات العدّ مقفولة. عشان تعدّل لازم مشرف الجرد يشيل توقيع من سلسلة الاعتماد الأول';
  end if;
  if public.company_trial_expired(cid) then
    raise exception 'انتهت التجربة المجانية للشركة — العدّ متوقف لحد ما صاحب التطبيق يفعّل باقة مدفوعة';
  end if;
  if not (public.caller_has_perm('count') or public.caller_has_perm('manageItems') or public.caller_has_perm('manageWarehouses')) then
    raise exception 'صلاحيات غير كافية: تسجيل عدّ محتاج صلاحية «العدّ» — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists count_records_guard on public.count_records;
create trigger count_records_guard before insert or update or delete on public.count_records
  for each row execute function public.enforce_count_records_guard();

-- ١٠) تريجر التوقيعات: الموقّع لازم يكون شايل دور التوقيع نفسه في حسابه،
--     وشيل توقيع (إعادة فتح المحضر) لمشرف الجرد/المشرف أو صاحب التطبيق بس
create or replace function public.enforce_signatures_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare roles text[];
begin
  if public.is_owner() then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    if public.company_in_bootstrap(new.company_id) then return new; end if;
    roles := public.caller_roles();
    if not (roles @> array[new.role]) then
      raise exception 'صلاحيات غير كافية: التوقيع على المحضر محتاج إن حسابك يكون شايل نفس دور التوقيع — سجّل دخولك بحسابك من شاشة اختيار الاسم الأول';
    end if;
    return new;
  end if;
  roles := public.caller_roles();
  if not (roles && array['manager','supervisor']) then
    raise exception 'صلاحيات غير كافية: شيل توقيع من سلسلة الاعتماد محتاج حساب مشرف الجرد';
  end if;
  return old;
end $$;
drop trigger if exists signatures_guard on public.signatures;
create trigger signatures_guard before insert or delete on public.signatures
  for each row execute function public.enforce_signatures_guard();
`;
try { if (typeof render === "function") render(); } catch(e){}
