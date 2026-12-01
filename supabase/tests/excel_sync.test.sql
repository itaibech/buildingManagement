-- Monthly Excel sync (0041): apply_excel_sync is admin-only, validates every operation, protects manual, standing-order
-- and proof-bearing payments, updates amounts in place (a proof survives), runs all-or-nothing and writes one sync_runs
-- audit row per applied run. Own fixtures (year 2031, apartments 4101-4103) inside a rolled-back transaction.
begin;
create extension if not exists pgtap with schema extensions;

select plan(51);

-- ---------------------------------------------------------------- fixtures (as postgres)
insert into auth.users (id, email, aud, role) values
  ('a4100000-0000-0000-0000-000000000001', 'sync-admin@test.local', 'authenticated', 'authenticated'),
  ('a4100000-0000-0000-0000-000000000002', 'sync-res@test.local', 'authenticated', 'authenticated'),
  ('a4100000-0000-0000-0000-000000000003', 'sync-pending@test.local', 'authenticated', 'authenticated');
update public.profiles set role = 'admin', status = 'approved', full_name = 'מנהלת סנכרון'
  where user_id = 'a4100000-0000-0000-0000-000000000001';
update public.profiles set status = 'approved' where user_id = 'a4100000-0000-0000-0000-000000000002';
insert into public.apartments (id, number) values
  ('b4100000-0000-0000-0000-00000000000a', 4101),
  ('b4100000-0000-0000-0000-00000000000b', 4102),
  ('b4100000-0000-0000-0000-00000000000c', 4103);
insert into public.ev_chargers (apartment_id) values ('b4100000-0000-0000-0000-00000000000c');
insert into public.payments (id, apartment_id, paid_on, amount, method, note, source) values
  ('e4100000-0000-0000-0000-000000000001', 'b4100000-0000-0000-0000-00000000000a', '2031-01-01', 300, 'other', 'יובא מאקסל', 'import'),
  ('e4100000-0000-0000-0000-000000000002', 'b4100000-0000-0000-0000-00000000000a', '2031-02-01', 300, 'transfer', '', 'manual'),
  ('e4100000-0000-0000-0000-000000000003', 'b4100000-0000-0000-0000-00000000000a', '2031-03-01', 300, 'other', 'יובא מאקסל', 'import'),
  ('e4100000-0000-0000-0000-000000000004', 'b4100000-0000-0000-0000-00000000000a', '2031-04-01', 300, 'standing_order', 'הוראת קבע', 'auto'),
  ('e4100000-0000-0000-0000-000000000005', 'b4100000-0000-0000-0000-00000000000a', '2031-05-01', 300, 'other', 'יובא מאקסל', 'import'),
  ('e4100000-0000-0000-0000-000000000006', 'b4100000-0000-0000-0000-00000000000b', '2031-01-01', 300, 'other', 'יובא מאקסל', 'import'),
  ('e4100000-0000-0000-0000-000000000007', 'b4100000-0000-0000-0000-00000000000a', '2030-12-01', 300, 'other', 'יובא מאקסל', 'import');
insert into public.apartments (id, number, archived_at) values ('b4100000-0000-0000-0000-00000000000e', 4105, now());
insert into public.payments (id, apartment_id, paid_on, amount, method, note, source, settlement_id) values
  ('e4100000-0000-0000-0000-000000000008', 'b4100000-0000-0000-0000-00000000000a', '2031-07-01', 50, 'other', 'טעינת רכב חשמלי · יובא מאקסל', 'import', null),
  ('e4100000-0000-0000-0000-000000000009', 'b4100000-0000-0000-0000-00000000000a', '2031-08-01', 300, 'transfer', '', 'manual', gen_random_uuid());
-- Standing orders (0022): apartment 4104 pays by standing order from January 2026, fee 300 (months up to now get auto rows).
update public.buildings set billing_start = '2026-01-01';
delete from public.apartment_fee_overrides;
delete from public.fee_schedule;
insert into public.fee_schedule (amount, effective_from) values (300, '2026-01-01');
insert into public.apartments (id, number) values ('b4100000-0000-0000-0000-00000000000d', 4104);
insert into public.apartment_billing (apartment_id, payment_method, standing_order_from)
  values ('b4100000-0000-0000-0000-00000000000d', 'standing_order', '2026-01-01');
insert into public.payments (id, apartment_id, paid_on, amount, method, note, source) values
  ('e4100000-0000-0000-0000-000000000010', 'b4100000-0000-0000-0000-00000000000d', '2026-03-01', 150, 'other', 'יובא מאקסל', 'import');
update public.payments set proof_path = 'e4100000-0000-0000-0000-000000000003/0b9a54c4-3e1f-4b8e-9f0a-2c6d1e7f8a90.pdf'
  where id = 'e4100000-0000-0000-0000-000000000003';

-- ---------------------------------------------------------------- catalog and grants
select has_table('public', 'sync_runs', 'sync_runs exists');
select ok((select relrowsecurity from pg_class where oid = 'public.sync_runs'::regclass), 'sync_runs: RLS on');
select ok(not has_function_privilege('anon', 'public.apply_excel_sync(uuid, int, text, jsonb, jsonb)', 'execute'), 'anon: cannot call the RPC');
select ok(not has_function_privilege('authenticated', 'public.sync_apply_op(jsonb, uuid, int)', 'execute'), 'helpers are internal');
select ok(not has_table_privilege('authenticated', 'public.sync_runs', 'insert'), 'nobody writes sync_runs directly');
select ok(not has_table_privilege('anon', 'public.sync_runs', 'select'), 'anon: cannot read sync_runs');
select ok((select prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'public.apply_excel_sync(uuid, int, text, jsonb, jsonb)'::regprocedure),
  'the RPC is security definer with an empty search_path');

-- ---------------------------------------------------------------- residents and pending users are refused
set local role authenticated;
set local request.jwt.claims = '{"sub":"a4100000-0000-0000-0000-000000000002","role":"authenticated"}';
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x.xlsx', '[]', '[{"op":"insert","kind":"fee","apartment":4101,"month":"2031-06-01","amount":300}]')$$,
  '42501', null, 'resident: refused');
select is((select count(*) from public.sync_runs), 0::bigint, 'resident: reads no sync runs');
set local request.jwt.claims = '{"sub":"a4100000-0000-0000-0000-000000000003","role":"authenticated"}';
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x.xlsx', '[]', '[{"op":"insert","kind":"fee","apartment":4101,"month":"2031-06-01","amount":300}]')$$,
  '42501', null, 'pending: refused');

-- ---------------------------------------------------------------- admin: a normal run
set local request.jwt.claims = '{"sub":"a4100000-0000-0000-0000-000000000001","role":"authenticated"}';
select is(public.apply_excel_sync(gen_random_uuid(), 2031, 'נובמבר.xlsx', '[]', '[
  {"op":"insert","kind":"fee","apartment":4101,"month":"2031-06-01","amount":330},
  {"op":"insert","kind":"ev","apartment":4101,"month":"2031-06-01","amount":103.5},
  {"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000001","apartment":4101,"from":300,"amount":330},
  {"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000003","apartment":4101,"from":300,"amount":360},
  {"op":"delete","kind":"fee","id":"e4100000-0000-0000-0000-000000000005","apartment":4101,"from":300},
  {"op":"ev_charge","apartment":4101,"month":"2031-06-01","amount":103.5}
]') - 'run_id', '{"inserted":2,"updated":2,"deleted":1,"ev_charges":1}'::jsonb, 'admin: the run applies and counts each kind');
select is((select row(amount, source, note)::text from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000a'
  and paid_on = '2031-06-01' and note = 'יובא מאקסל'), '(330.00,import,"יובא מאקסל")', 'insert: a new import payment');
select is((select count(*) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000a'
  and paid_on = '2031-06-01' and note like 'טעינת רכב חשמלי%'), 1::bigint, 'insert: an EV payment with the EV note');
select is((select amount from public.payments where id = 'e4100000-0000-0000-0000-000000000001'), 330.00, 'update: amount changed in place');
select is((select row(amount, proof_path)::text from public.payments where id = 'e4100000-0000-0000-0000-000000000003'),
  '(360.00,e4100000-0000-0000-0000-000000000003/0b9a54c4-3e1f-4b8e-9f0a-2c6d1e7f8a90.pdf)', 'update: the proof stays on the same row');
select is((select count(*) from public.payments where id = 'e4100000-0000-0000-0000-000000000005'), 0::bigint, 'delete: approved import row removed');
select is((select count(*) from public.charges where apartment_id = 'b4100000-0000-0000-0000-00000000000a' and month = '2031-06-01'
  and kind = 'extra' and label = 'טעינת רכב חשמלי' and source = 'import' and amount = 103.5), 1::bigint, 'ev_charge: inserted');
select is((select row(file_name, year, created_by, created_by_name, jsonb_array_length(operations))::text from public.sync_runs),
  '(נובמבר.xlsx,2031,a4100000-0000-0000-0000-000000000001,"מנהלת סנכרון",6)', 'audit: who, file, year and the operation list');

-- ev_charge is an upsert: the second run replaces the month's charge, 0 removes it.
select lives_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'b.xlsx', '[]', '[{"op":"ev_charge","apartment":4101,"month":"2031-06-01","amount":150}]')$$, 'ev_charge: second run');
select is((select string_agg(amount::text, ',') from public.charges where apartment_id = 'b4100000-0000-0000-0000-00000000000a'
  and month = '2031-06-01' and kind = 'extra'), '150.00', 'ev_charge: replaced, not added');
select lives_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'c.xlsx', '[]', '[{"op":"ev_charge","apartment":4101,"month":"2031-06-01","amount":0}]')$$, 'ev_charge: zero');
select is((select count(*) from public.charges where apartment_id = 'b4100000-0000-0000-0000-00000000000a' and month = '2031-06-01'
  and kind = 'extra'), 0::bigint, 'ev_charge: zero removes it');

-- ---------------------------------------------------------------- protected rows
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000002","apartment":4101,"from":300,"amount":330}]')$$,
  '22023', null, 'manual: not updated without override');
select lives_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000002","apartment":4101,"from":300,"amount":330,"override":true}]')$$,
  'manual: updated with an explicit override');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000004","apartment":4101,"from":300,"amount":0,"override":true}]')$$,
  '22023', null, 'standing order: never changed, even with override');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"delete","kind":"fee","id":"e4100000-0000-0000-0000-000000000003","apartment":4101,"from":360,"override":true}]')$$,
  '22023', null, 'proof: a payment with a proof is never deleted');

-- ---------------------------------------------------------------- validation
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000001","apartment":4101,"from":300,"amount":400}]')$$,
  '22023', null, 'stale: the amount changed since the preview');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"insert","kind":"fee","apartment":4101,"month":"2032-01-01","amount":300}]')$$,
  '22023', null, 'a month outside the year');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"insert","kind":"fee","apartment":4101,"month":"2031-06-01","amount":-5}]')$$,
  '22023', null, 'a negative amount');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"insert","kind":"fee","apartment":9999,"month":"2031-06-01","amount":5}]')$$,
  '22023', null, 'an unknown apartment');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000006","apartment":4101,"from":300,"amount":5}]')$$,
  '22023', null, 'a payment of another apartment');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000007","apartment":4101,"from":300,"amount":5}]')$$,
  '22023', null, 'a payment of another year');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"ev_charge","apartment":4103,"month":"2031-06-01","amount":5}]')$$,
  '22023', null, 'EV charges of an apartment with a charger are refused');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000006","apartment":4102,"from":300,"amount":5},
  {"op":"delete","kind":"fee","id":"e4100000-0000-0000-0000-000000000006","apartment":4102,"from":300}]')$$, '22023', null, 'a payment named twice');

-- ---------------------------------------------------------------- all or nothing
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"insert","kind":"fee","apartment":4102,"month":"2031-07-01","amount":300},
  {"op":"bogus"}]')$$, '22023', null, 'a bad operation fails the run');
select is((select count(*) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000b' and paid_on = '2031-07-01'),
  0::bigint, 'rollback: the valid insert of the failed run is not there');
select is((select count(*) from public.sync_runs), 4::bigint, 'audit: one row per applied run, none for failed runs');


-- ---------------------------------------------------------------- review fixes: kinds, settlements, proofs, archived
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000008","apartment":4101,"from":50,"amount":60}]')$$,
  '22023', null, 'kind: an EV payment is not changed as a fee');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000009","apartment":4101,"from":300,"amount":0,"override":true}]')$$,
  '22023', null, 'override: a settlement payment is refused');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000003","apartment":4101,"from":360,"amount":0}]')$$,
  '22023', null, 'proof: a payment with a proof is never set to 0');
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[]', '[{"op":"insert","kind":"fee","apartment":4105,"month":"2031-06-01","amount":300}]')$$,
  '22023', null, 'archived apartments are refused');

-- ---------------------------------------------------------------- staleness and idempotency
select throws_ok($$select public.apply_excel_sync(gen_random_uuid(), 2031, 'x', '[{"apartment":4102,"month":"2031-01-01","kind":"fee","total":250}]',
  '[{"op":"insert","kind":"fee","apartment":4102,"month":"2031-02-01","amount":300}]')$$, '40001', null, 'stale: a cell total that changed fails the run');
select is((select count(*) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000b' and paid_on = '2031-02-01'),
  0::bigint, 'stale: nothing applied');
select is(public.apply_excel_sync('f4100000-0000-0000-0000-000000000001', 2031, 'k.xlsx', '[{"apartment":4102,"month":"2031-02-01","kind":"fee","total":0}]',
  '[{"op":"insert","kind":"fee","apartment":4102,"month":"2031-02-01","amount":300}]') ->> 'inserted', '1', 'checks that match: the run applies');
select is(public.apply_excel_sync('f4100000-0000-0000-0000-000000000001', 2031, 'k.xlsx', '[{"apartment":4102,"month":"2031-02-01","kind":"fee","total":0}]',
  '[{"op":"insert","kind":"fee","apartment":4102,"month":"2031-02-01","amount":300}]') ->> 'replayed', 'true', 'the same run key again: a no-op returning the first result');
select is((select count(*) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000b' and paid_on = '2031-02-01'),
  1::bigint, 'idempotent: one payment, not two');

-- ---------------------------------------------------------------- standing orders
select is((select coalesce(sum(amount), 0) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000d' and paid_on = '2026-03-01'), 300::numeric, 'standing order: import 150 + auto 150 = the fee');
select lives_ok($$select public.apply_excel_sync(gen_random_uuid(), 2026, 's.xlsx', '[{"apartment":4104,"month":"2026-03-01","kind":"fee","total":300}]',
  '[{"op":"update","kind":"fee","id":"e4100000-0000-0000-0000-000000000010","apartment":4104,"from":150,"amount":450}]')$$,
  'standing order: the workbook''s 1.5x fee is applied');
select is((select coalesce(sum(amount), 0) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000d' and paid_on = '2026-03-01'), 450::numeric, 'standing order: the month lands at the workbook amount');
select is((select coalesce(sum(amount), 0) from public.payments where apartment_id = 'b4100000-0000-0000-0000-00000000000d' and paid_on = '2026-03-01' and source = 'auto'), 0::numeric, 'standing order: the auto row is recomputed away once, at the end');
select is((select count(*) from public.sync_runs), 6::bigint, 'audit: replays and failed runs add no row');

select * from finish();
rollback;
