-- 0041 monthly Excel sync ("סנכרון חודשי מאקסל"): the committee's workbook is compared in the browser with the year's
-- payments and EV charges, and the admin approves differences one by one. This migration only applies what was approved.
--   * apply_excel_sync(p_year, p_file_name, p_ops): admin-only, one transaction. p_ops is a JSON list of operations:
--       {op:'insert', kind:'fee'|'ev', apartment, month:'YYYY-MM-01', amount}       a new payment (source 'import')
--       {op:'update', id, apartment, from, amount, override?}                        a payment's amount, in place
--       {op:'delete', id, apartment, from, override?}                                a payment, only when approved
--       {op:'ev_charge', apartment, month:'YYYY-MM-01', amount}                      the imported EV charge of a month
--     Every operation is checked (the building, the apartment, the year, amounts >= 0, `from` = the current amount so a
--     stale preview fails); any bad operation rolls the whole run back.
--   * Protected rows: only source 'import' payments are updated or deleted, unless the operation sets override (then
--     'manual' and 'ev-import' too). Standing-order payments ('auto') are never touched: apply_standing_orders owns them.
--     A payment with a proof (proof_path) is never deleted; an update changes the amount in place, so the proof stays.
--   * New payments use source 'import' (no new source): a later full re-import (import_year) replaces them like any
--     imported row, so the two flows never count the same money twice.
--   * EV charges: the main workbook's EV charges (kind 'extra', label 'טעינת רכב חשמלי', source 'import'). Apartments
--     with a charger get their charges from meter readings, so they are refused.
--   * sync_runs: one audit row per applied run (who, when, the file name, counts, the operation list). Admins read it;
--     nobody writes it directly. No new permission key: the page and the RPC are admin-only.

-- ---------------------------------------------------------------- audit
create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null default public.default_building_id() references public.buildings on delete cascade,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_by_name text not null default '' check (char_length(created_by_name) <= 200),
  created_at timestamptz not null default now(),
  file_name text not null default '' check (char_length(file_name) <= 200),
  year int not null check (year between 2000 and 2100),
  counts jsonb not null default '{}'::jsonb,
  operations jsonb not null default '[]'::jsonb
);
create index sync_runs_building_created_idx on public.sync_runs (building_id, created_at desc);
alter table public.sync_runs enable row level security;
create policy sync_runs_admin_select on public.sync_runs for select to authenticated using (public.is_admin());
revoke all on public.sync_runs from public, anon, authenticated;
grant select on public.sync_runs to authenticated;

-- ---------------------------------------------------------------- helpers (called only by apply_excel_sync)
create function public.sync_fail(p_msg text) returns void
language plpgsql set search_path = ''
as $$
begin
  raise exception 'excel sync: %', p_msg using errcode = '22023';
end;
$$;

-- A JSON number in [0, 10,000,000] with at most 2 decimals, else the error.
create function public.sync_amount(p jsonb, p_what text) returns numeric
language plpgsql set search_path = ''
as $$
declare
  v numeric;
begin
  if p is null or jsonb_typeof(p) <> 'number' then perform public.sync_fail(p_what || ': not a number'); end if;
  v := (p #>> '{}')::numeric;
  if v < 0 or v > 10000000 or v <> round(v, 2) then perform public.sync_fail(p_what || ': out of range'); end if;
  return v;
end;
$$;

-- The apartment id of a number in the building, else the error.
create function public.sync_apartment(p jsonb, b uuid) returns uuid
language plpgsql set search_path = ''
as $$
declare
  v uuid;
begin
  if p is null or jsonb_typeof(p) <> 'number' then perform public.sync_fail('apartment: not a number'); end if;
  select a.id into v from public.apartments a where a.building_id = b and a.number = (p #>> '{}')::numeric;
  if v is null then perform public.sync_fail('apartment ' || (p #>> '{}') || ' not found'); end if;
  return v;
end;
$$;

-- The first of a month inside the year, else the error.
create function public.sync_month(p jsonb, p_year int) returns date
language plpgsql set search_path = ''
as $$
declare
  v date;
begin
  if jsonb_typeof(p) is distinct from 'string' or (p #>> '{}') !~ '^\d{4}-\d{2}-01$' then perform public.sync_fail('month: bad format'); end if;
  v := (p #>> '{}')::date;
  if extract(year from v) <> p_year then perform public.sync_fail('month outside the year'); end if;
  return v;
end;
$$;

-- The payment an update / delete names, locked, after the building, apartment, year, source and stale checks.
create function public.sync_payment(e jsonb, b uuid, p_year int) returns public.payments
language plpgsql set search_path = ''
as $$
declare
  r public.payments;
  v_override boolean := coalesce((e ->> 'override')::boolean, false);
begin
  if (e ->> 'id') is null or (e ->> 'id') !~ '^[0-9a-f-]{36}$' then perform public.sync_fail('id: bad format'); end if;
  select * into r from public.payments p where p.id = (e ->> 'id')::uuid and p.building_id = b for update;
  if r.id is null then perform public.sync_fail('payment not found'); end if;
  if r.apartment_id <> public.sync_apartment(e -> 'apartment', b) then perform public.sync_fail('payment of another apartment'); end if;
  if extract(year from coalesce(r.for_month, r.paid_on)) <> p_year then perform public.sync_fail('payment outside the year'); end if;
  if r.amount <> public.sync_amount(e -> 'from', 'from') then perform public.sync_fail('the payment changed since the preview'); end if;
  if r.source = 'auto' then perform public.sync_fail('standing-order payments are never changed'); end if;
  if r.source <> 'import' and not (v_override and r.source in ('manual', 'ev-import')) then
    perform public.sync_fail('only imported payments can change without override');
  end if;
  return r;
end;
$$;

-- One operation; returns the counter it adds to.
create function public.sync_apply_op(e jsonb, b uuid, p_year int) returns text
language plpgsql set search_path = ''
as $$
declare
  r public.payments;
  v_apt uuid;
  v_month date;
  v_amount numeric;
begin
  case e ->> 'op'
  when 'insert' then
    if (e ->> 'kind') is null or (e ->> 'kind') not in ('fee', 'ev') then perform public.sync_fail('insert: bad kind'); end if;
    v_apt := public.sync_apartment(e -> 'apartment', b);
    v_month := public.sync_month(e -> 'month', p_year);
    v_amount := public.sync_amount(e -> 'amount', 'amount');
    if v_amount = 0 then perform public.sync_fail('insert: amount must be positive'); end if;
    insert into public.payments (building_id, apartment_id, paid_on, amount, method, note, source)
    values (b, v_apt, v_month, v_amount, 'other',
      case e ->> 'kind' when 'ev' then 'טעינת רכב חשמלי · יובא מאקסל' else 'יובא מאקסל' end, 'import');
    return 'inserted';
  when 'update' then
    r := public.sync_payment(e, b, p_year);
    update public.payments set amount = public.sync_amount(e -> 'amount', 'amount') where id = r.id;
    return 'updated';
  when 'delete' then
    r := public.sync_payment(e, b, p_year);
    if r.proof_path is not null then perform public.sync_fail('a payment with a proof is never deleted'); end if;
    delete from public.payments where id = r.id;
    return 'deleted';
  when 'ev_charge' then
    v_apt := public.sync_apartment(e -> 'apartment', b);
    v_month := public.sync_month(e -> 'month', p_year);
    v_amount := public.sync_amount(e -> 'amount', 'amount');
    if exists (select 1 from public.ev_chargers c where c.apartment_id = v_apt) then
      perform public.sync_fail('EV charges of an apartment with a charger come from its readings');
    end if;
    delete from public.charges c where c.apartment_id = v_apt and c.month = v_month and c.kind = 'extra'
      and c.label = 'טעינת רכב חשמלי' and c.source = 'import';
    if v_amount > 0 then
      insert into public.charges (building_id, apartment_id, month, amount, kind, label, source)
      values (b, v_apt, v_month, v_amount, 'extra', 'טעינת רכב חשמלי', 'import');
    end if;
    return 'ev_charges';
  else
    perform public.sync_fail('unknown operation');
  end case;
  return null;
end;
$$;

-- ---------------------------------------------------------------- the RPC
create function public.apply_excel_sync(p_year int, p_file_name text, p_ops jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  b constant uuid := public.default_building_id();
  e jsonb;
  k text;
  n jsonb := '{"inserted":0,"updated":0,"deleted":0,"ev_charges":0}'::jsonb;
  v_run uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can sync' using errcode = '42501';
  end if;
  if p_year is null or p_year not between 2000 and 2100 then perform public.sync_fail('bad year'); end if;
  if p_file_name is null or char_length(p_file_name) > 200 then perform public.sync_fail('bad file name'); end if;
  if jsonb_typeof(p_ops) is distinct from 'array' or jsonb_array_length(p_ops) not between 1 and 5000 then
    perform public.sync_fail('operations: 1 to 5000');
  end if;
  if (select count(x ->> 'id') <> count(distinct x ->> 'id') from jsonb_array_elements(p_ops) x) then
    perform public.sync_fail('a payment appears twice');
  end if;
  -- One writer at a time, shared with import_year, so a sync and an import can't interleave.
  perform pg_advisory_xact_lock(hashtext('public.import_year'));
  for e in select x from jsonb_array_elements(p_ops) x loop
    if jsonb_typeof(e) <> 'object' then perform public.sync_fail('operation: not an object'); end if;
    k := public.sync_apply_op(e, b, p_year);
    n := jsonb_set(n, array[k], to_jsonb((n ->> k)::int + 1));
  end loop;
  insert into public.sync_runs (building_id, created_by, created_by_name, file_name, year, counts, operations)
  select b, auth.uid(), left(coalesce(nullif(p.full_name, ''), p.email, ''), 200), p_file_name, p_year, n, p_ops
  from (select 1) one left join public.profiles p on p.user_id = auth.uid()
  returning id into v_run;
  return n || jsonb_build_object('run_id', v_run);
end;
$$;

revoke execute on function public.sync_fail(text) from public, anon, authenticated;
revoke execute on function public.sync_amount(jsonb, text) from public, anon, authenticated;
revoke execute on function public.sync_apartment(jsonb, uuid) from public, anon, authenticated;
revoke execute on function public.sync_month(jsonb, int) from public, anon, authenticated;
revoke execute on function public.sync_payment(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_apply_op(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.apply_excel_sync(int, text, jsonb) from public, anon;
grant execute on function public.apply_excel_sync(int, text, jsonb) to authenticated;
