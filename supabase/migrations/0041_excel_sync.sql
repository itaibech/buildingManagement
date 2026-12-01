-- 0041 monthly Excel sync ("סנכרון חודשי מאקסל"): the committee's workbook is compared in the browser with the year's
-- payments and EV charges, and the admin approves differences one by one. This migration only applies what was approved.
--   * apply_excel_sync(p_run_key, p_year, p_file_name, p_checks, p_ops): admin-only, one transaction.
--       p_checks: [{apartment, month:'YYYY-MM-01', kind:'fee'|'ev', total}] the current total of every cell the preview
--         touches (all sources, auto included, landed by for_month else paid_on). Checked under the lock first; any
--         mismatch fails the run with 40001 ("the data changed since the preview").
--       p_ops: a JSON list of operations:
--         {op:'insert', kind, apartment, month:'YYYY-MM-01', amount}                 a new payment (source 'import')
--         {op:'update', kind, id, apartment, from, amount, override?}                a payment's amount, in place
--         {op:'delete', kind, id, apartment, from, override?}                        a payment, only when approved
--         {op:'ev_charge', apartment, month:'YYYY-MM-01', amount}                    the imported EV charge of a month
--     Every operation is checked: the building, a non-archived apartment, the month inside the year, amounts in
--     [0, 10M] with 2 decimals, `from` = the current amount, the row's kind (EV or fee) = the operation's kind, and no
--     payment named twice. Any bad operation rolls the whole run back.
--   * Idempotent: p_run_key is the client's key for one click. A second call with the same key (a retry, a double click)
--     changes nothing and returns the first run's result (sync_runs.run_key is unique).
--   * Protected rows: only source 'import' payments are updated or deleted, unless the operation sets override (then
--     'manual' and 'ev-import' too). Never a standing-order payment ('auto'), a settlement or a special-charge payment.
--     A payment with a proof (proof_path) is never deleted nor set to 0; an update changes the amount in place.
--   * Standing orders: a write to payments re-syncs them (0022 trigger, per statement). During a run the trigger is
--     deferred (transaction-local flag) and apply_standing_orders runs once at the end, so each standing-order month's
--     auto row becomes max(0, fee - fee-type payments), as the preview models it.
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
  run_key uuid not null unique,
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

-- ---------------------------------------------------------------- standing orders: deferred during a run
-- Same as 0022, except while apply_excel_sync runs (it calls apply_standing_orders once at the end).
create or replace function public.payments_standing_orders_resync() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if pg_trigger_depth() = 1 and coalesce(current_setting('app.excel_sync', true), '') <> 'on' then
    perform public.apply_standing_orders();
  end if;
  return null;
end;
$$;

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

-- The id of a non-archived apartment of the building by its number, else the error.
create function public.sync_apartment(p jsonb, b uuid) returns uuid
language plpgsql set search_path = ''
as $$
declare
  v uuid;
begin
  if p is null or jsonb_typeof(p) <> 'number' then perform public.sync_fail('apartment: not a number'); end if;
  select a.id into v from public.apartments a
  where a.building_id = b and a.number = (p #>> '{}')::numeric and a.archived_at is null;
  if v is null then perform public.sync_fail('apartment ' || (p #>> '{}') || ' not found or archived'); end if;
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

create function public.sync_kind(p jsonb) returns text
language plpgsql set search_path = ''
as $$
begin
  if p is null or (p #>> '{}') is null or (p #>> '{}') not in ('fee', 'ev') then perform public.sync_fail('bad kind'); end if;
  return p #>> '{}';
end;
$$;

-- A payment's kind as the app sees it: EV when it came from the EV meter import or carries the EV note.
create function public.sync_payment_kind(p_source text, p_note text) returns text
language sql immutable set search_path = ''
as $$
  select case when p_source = 'ev-import' or coalesce(p_note, '') like 'טעינת רכב חשמלי%' then 'ev' else 'fee' end;
$$;

-- The current total of one cell: every payment of the apartment landed in that month (for_month, else paid_on), by kind.
create function public.sync_cell_total(p_apartment uuid, p_month date, p_kind text) returns numeric
language sql stable set search_path = ''
as $$
  select coalesce(sum(p.amount), 0) from public.payments p
  where p.apartment_id = p_apartment
    and coalesce(p.for_month, date_trunc('month', p.paid_on::timestamp)::date) = p_month
    and public.sync_payment_kind(p.source, p.note) = p_kind;
$$;

-- Every check's total still matches the database, else 40001.
create function public.sync_check(p_checks jsonb, b uuid, p_year int) returns void
language plpgsql set search_path = ''
as $$
declare
  c jsonb;
begin
  for c in select x from jsonb_array_elements(p_checks) x loop
    if public.sync_cell_total(public.sync_apartment(c -> 'apartment', b), public.sync_month(c -> 'month', p_year), public.sync_kind(c -> 'kind'))
       <> public.sync_amount(c -> 'total', 'total') then
      raise exception 'excel sync: stale (the data changed since the preview)' using errcode = '40001';
    end if;
  end loop;
end;
$$;

-- The payment an update / delete names, locked, after the building, apartment, year, kind, source and stale checks.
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
  if public.sync_payment_kind(r.source, r.note) <> public.sync_kind(e -> 'kind') then perform public.sync_fail('payment of another kind'); end if;
  if r.amount <> public.sync_amount(e -> 'from', 'from') then perform public.sync_fail('the payment changed since the preview'); end if;
  if r.source = 'auto' then perform public.sync_fail('standing-order payments are never changed'); end if;
  if r.settlement_id is not null or r.special_id is not null then perform public.sync_fail('settlement and special payments are never changed'); end if;
  if r.source <> 'import' and not (v_override and r.source in ('manual', 'ev-import')) then
    perform public.sync_fail('only imported payments can change without override');
  end if;
  return r;
end;
$$;

create function public.sync_insert(e jsonb, b uuid, p_year int) returns void
language plpgsql set search_path = ''
as $$
declare
  v_kind text := public.sync_kind(e -> 'kind');
  v_amount numeric := public.sync_amount(e -> 'amount', 'amount');
begin
  if v_amount = 0 then perform public.sync_fail('insert: amount must be positive'); end if;
  insert into public.payments (building_id, apartment_id, paid_on, amount, method, note, source)
  values (b, public.sync_apartment(e -> 'apartment', b), public.sync_month(e -> 'month', p_year), v_amount, 'other',
    case v_kind when 'ev' then 'טעינת רכב חשמלי · יובא מאקסל' else 'יובא מאקסל' end, 'import');
end;
$$;

create function public.sync_ev_charge(e jsonb, b uuid, p_year int) returns void
language plpgsql set search_path = ''
as $$
declare
  v_apt uuid := public.sync_apartment(e -> 'apartment', b);
  v_month date := public.sync_month(e -> 'month', p_year);
  v_amount numeric := public.sync_amount(e -> 'amount', 'amount');
begin
  if exists (select 1 from public.ev_chargers c where c.apartment_id = v_apt) then
    perform public.sync_fail('EV charges of an apartment with a charger come from its readings');
  end if;
  delete from public.charges c where c.apartment_id = v_apt and c.month = v_month and c.kind = 'extra'
    and c.label = 'טעינת רכב חשמלי' and c.source = 'import';
  if v_amount > 0 then
    insert into public.charges (building_id, apartment_id, month, amount, kind, label, source)
    values (b, v_apt, v_month, v_amount, 'extra', 'טעינת רכב חשמלי', 'import');
  end if;
end;
$$;

-- One operation; returns the counter it adds to.
create function public.sync_apply_op(e jsonb, b uuid, p_year int) returns text
language plpgsql set search_path = ''
as $$
declare
  r public.payments;
  v_amount numeric;
begin
  case e ->> 'op'
  when 'insert' then
    perform public.sync_insert(e, b, p_year);
    return 'inserted';
  when 'update' then
    r := public.sync_payment(e, b, p_year);
    v_amount := public.sync_amount(e -> 'amount', 'amount');
    if r.proof_path is not null and v_amount = 0 then perform public.sync_fail('a payment with a proof is never set to 0'); end if;
    update public.payments set amount = v_amount where id = r.id;
    return 'updated';
  when 'delete' then
    r := public.sync_payment(e, b, p_year);
    if r.proof_path is not null then perform public.sync_fail('a payment with a proof is never deleted'); end if;
    delete from public.payments where id = r.id;
    return 'deleted';
  when 'ev_charge' then
    perform public.sync_ev_charge(e, b, p_year);
    return 'ev_charges';
  else
    perform public.sync_fail('unknown operation');
  end case;
  return null;
end;
$$;

-- Shape checks of the arguments.
create function public.sync_validate(p_run_key uuid, p_year int, p_file_name text, p_checks jsonb, p_ops jsonb) returns void
language plpgsql set search_path = ''
as $$
begin
  if p_run_key is null then perform public.sync_fail('run key missing'); end if;
  if p_year is null or p_year not between 2000 and 2100 then perform public.sync_fail('bad year'); end if;
  if p_file_name is null or char_length(p_file_name) > 200 then perform public.sync_fail('bad file name'); end if;
  if jsonb_typeof(p_ops) is distinct from 'array' or jsonb_array_length(p_ops) not between 1 and 5000 then
    perform public.sync_fail('operations: 1 to 5000');
  end if;
  if jsonb_typeof(p_checks) is distinct from 'array' or jsonb_array_length(p_checks) > 5000 then
    perform public.sync_fail('checks: up to 5000');
  end if;
  if exists (select 1 from jsonb_array_elements(p_ops) x where jsonb_typeof(x) <> 'object')
     or exists (select 1 from jsonb_array_elements(p_checks) x where jsonb_typeof(x) <> 'object') then
    perform public.sync_fail('every operation and check is an object');
  end if;
  if (select count(x ->> 'id') <> count(distinct x ->> 'id') from jsonb_array_elements(p_ops) x) then
    perform public.sync_fail('a payment appears twice');
  end if;
end;
$$;

-- ---------------------------------------------------------------- the RPC
create function public.apply_excel_sync(p_run_key uuid, p_year int, p_file_name text, p_checks jsonb, p_ops jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  b constant uuid := public.default_building_id();
  e jsonb;
  k text;
  n jsonb := '{"inserted":0,"updated":0,"deleted":0,"ev_charges":0}'::jsonb;
  prior public.sync_runs;
begin
  if not public.is_admin() then
    raise exception 'Only admins can sync' using errcode = '42501';
  end if;
  perform public.sync_validate(p_run_key, p_year, p_file_name, p_checks, p_ops);
  -- One writer at a time, shared with import_year, so a sync and an import can't interleave.
  perform pg_advisory_xact_lock(hashtext('public.import_year'));
  select * into prior from public.sync_runs s where s.run_key = p_run_key;
  if prior.id is not null then
    return prior.counts || jsonb_build_object('run_id', prior.id, 'replayed', true);
  end if;
  perform public.sync_check(p_checks, b, p_year);
  perform set_config('app.excel_sync', 'on', true);
  for e in select x from jsonb_array_elements(p_ops) x loop
    k := public.sync_apply_op(e, b, p_year);
    n := jsonb_set(n, array[k], to_jsonb((n ->> k)::int + 1));
  end loop;
  perform set_config('app.excel_sync', 'off', true);
  perform public.apply_standing_orders();
  insert into public.sync_runs (building_id, run_key, created_by, created_by_name, file_name, year, counts, operations)
  select b, p_run_key, auth.uid(), left(coalesce(nullif(p.full_name, ''), p.email, ''), 200), p_file_name, p_year, n, p_ops
  from (select 1) one left join public.profiles p on p.user_id = auth.uid()
  returning id into prior.id;
  return n || jsonb_build_object('run_id', prior.id);
end;
$$;

revoke execute on function public.sync_fail(text) from public, anon, authenticated;
revoke execute on function public.sync_amount(jsonb, text) from public, anon, authenticated;
revoke execute on function public.sync_apartment(jsonb, uuid) from public, anon, authenticated;
revoke execute on function public.sync_month(jsonb, int) from public, anon, authenticated;
revoke execute on function public.sync_kind(jsonb) from public, anon, authenticated;
revoke execute on function public.sync_payment_kind(text, text) from public, anon, authenticated;
revoke execute on function public.sync_cell_total(uuid, date, text) from public, anon, authenticated;
revoke execute on function public.sync_check(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_payment(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_insert(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_ev_charge(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_apply_op(jsonb, uuid, int) from public, anon, authenticated;
revoke execute on function public.sync_validate(uuid, int, text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.apply_excel_sync(uuid, int, text, jsonb, jsonb) from public, anon;
grant execute on function public.apply_excel_sync(uuid, int, text, jsonb, jsonb) to authenticated;
