-- C36b — the support manager and the internal procedures: a manager reads what waits for its decision,
-- approves and publishes the procedures meant for agents (never its own draft, never a critical one, never
-- one meant for admins), names the responsible of a category (an agent or a manager, never an admin), and
-- cannot do what stays the admin's (settings, archiving, who confirmed). A request escalated to the managers
-- is mailed to them, one escalated to the admin to the admin.
begin;
select test.make_fleet();

create function test.login_session(p_uid uuid, p_sid uuid, p_aal text default 'aal2') returns void
language plpgsql as $$
begin
  perform test.login(p_uid, p_aal);
  perform set_config('request.jwt.claims',
    jsonb_build_object('sub', p_uid, 'role', 'authenticated', 'aal', p_aal, 'session_id', p_sid)::text, true);
end
$$;
grant execute on function test.login_session(uuid, uuid, text) to public;

create function test.c36_proc(p_title text) returns uuid
language sql security definer as $$
  select p.id from public.procedures p
  where exists (select 1 from public.procedure_versions v where v.procedure_id = p.id and v.content_ro->>'title' = p_title)
  limit 1
$$;
create function test.c36_open(p_proc uuid) returns uuid
language sql security definer as $$
  select v.id from public.procedure_versions v where v.procedure_id = p_proc and v.status in ('draft', 'pending')
$$;
create function test.c36_approved(p_proc uuid) returns uuid
language sql security definer as $$
  select v.id from public.procedure_versions v where v.procedure_id = p_proc and v.status = 'approved' order by v.version desc limit 1
$$;
create function test.c36_status(p_proc uuid) returns text
language sql security definer as $$ select status from public.procedures where id = p_proc $$;
create function test.content(p jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('title', 'Procedură manager', 'applies_when', 'Când apare situația de test.',
    'purpose', 'Ca testul să verifice procedura.', 'steps', jsonb_build_array('Primul pas.', 'Al doilea pas.'),
    'escalation', 'Escaladează când pașii nu ajung.') || p
$$;
grant execute on all functions in schema test to public;

select set_config('test.ag', test.sign_up('c36pa@test.local', '{"role":"client","name":"Agent Proc","lang":"ro","terms_version":"2026-09"}')::text, true);
select set_config('test.mg', test.sign_up('c36pm@test.local', '{"role":"client","name":"Manager Proc","lang":"ro","terms_version":"2026-09"}')::text, true);
select test.login(test.id('admin'));
select public.admin_grant_support('c36pa@test.local', 'Test', test.rid());
select public.admin_grant_support('c36pm@test.local', 'Test', test.rid(), 'manager');
select test.logout();
insert into auth.sessions (id, user_id) values
  ('61000000-0000-4000-8000-000000000001', current_setting('test.ag')::uuid),
  ('61000000-0000-4000-8000-000000000002', current_setting('test.mg')::uuid);
create function test.as_ag() returns void language sql as $$ select test.login_session(current_setting('test.ag')::uuid, '61000000-0000-4000-8000-000000000001') $$;
create function test.as_mg() returns void language sql as $$ select test.login_session(current_setting('test.mg')::uuid, '61000000-0000-4000-8000-000000000002') $$;
grant execute on function test.as_ag(), test.as_mg() to public;

-- ------------------------------------------------------------------ an agent's draft, sent for approval
select test.as_ag();
select test.ok((public.staff_procedure_create('{"category": "access"}', test.content(), null, test.rid())) is not null, 'an agent proposes a procedure');
select set_config('test.p1', test.c36_proc('Procedură manager')::text, true);
select public.staff_procedure_step(test.c36_open(current_setting('test.p1')::uuid), 'submit', test.rid());
select test.fails(format($$select public.admin_procedure_approve(%L, false, test.rid())$$, test.c36_open(current_setting('test.p1')::uuid)),
  'not_allowed', 'an agent never approves');

select test.as_mg();
select test.eq(jsonb_array_length(public.staff_procedures()->'procedures'), 1, 'a manager sees the version waiting for its decision');
select test.eq((public.staff_procedure_get(current_setting('test.p1')::uuid))->>'can_approve', 'true', 'and may approve it');
select test.eq(jsonb_array_length(public.staff_procedure_get(current_setting('test.p1')::uuid)->'versions'), 1, 'it reads the version');
select test.ok(public.staff_procedures()->'team' is not null and public.staff_procedures()->'team' <> 'null'::jsonb, 'a manager gets the team list to name responsibles');
select test.ok(not exists (select 1 from jsonb_array_elements(public.staff_procedures()->'team') t where t->>'role' = 'admin'), 'without the admins');
select test.eq((public.admin_procedure_approve(test.c36_open(current_setting('test.p1')::uuid), true, test.rid()))->>'published', 'true',
  'a manager approves and publishes a procedure meant for agents');
select test.logout();
select test.eq(test.c36_status(current_setting('test.p1')::uuid), 'published', 'it is published');
select test.as_ag();
select test.eq(jsonb_array_length(public.staff_procedures()->'procedures'), 1, 'and the agent reads it');
select test.logout();

-- ------------------------------------------------------------------ what a manager does not approve
-- Its own draft.
select test.as_mg();
select public.staff_procedure_create('{"category": "bookings"}', test.content('{"title": "Procedura managerului"}'), null, test.rid());
select set_config('test.p2', test.c36_proc('Procedura managerului')::text, true);
select public.staff_procedure_step(test.c36_open(current_setting('test.p2')::uuid), 'submit', test.rid());
select test.fails(format($$select public.admin_procedure_approve(%L, false, test.rid())$$, test.c36_open(current_setting('test.p2')::uuid)),
  'not_allowed', 'a manager never approves its own draft');
select test.logout();
-- A critical one and one meant for admins (set the way the admin would: settings are the admin's).
select test.as_ag();
select public.staff_procedure_create('{"category": "billing"}', test.content('{"title": "Procedură critică"}'), null, test.rid());
select public.staff_procedure_create('{"category": "security"}', test.content('{"title": "Procedură pentru admin"}'), null, test.rid());
select set_config('test.p3', test.c36_proc('Procedură critică')::text, true);
select set_config('test.p4', test.c36_proc('Procedură pentru admin')::text, true);
select public.staff_procedure_step(test.c36_open(current_setting('test.p3')::uuid), 'submit', test.rid());
select public.staff_procedure_step(test.c36_open(current_setting('test.p4')::uuid), 'submit', test.rid());
select test.logout();
update public.procedures set critical = true, kind = 'exceptional' where id = current_setting('test.p3')::uuid;
update public.procedures set visibility = 'admin' where id = current_setting('test.p4')::uuid;
select test.as_mg();
select test.fails(format($$select public.admin_procedure_approve(%L, false, test.rid())$$, test.c36_open(current_setting('test.p3')::uuid)),
  'not_allowed', 'nor a critical procedure');
select test.fails(format($$select public.admin_procedure_approve(%L, false, test.rid())$$, test.c36_open(current_setting('test.p4')::uuid)),
  'not_allowed', 'nor one meant for admins');
select test.fails(format($$select public.staff_procedure_get(%L)$$, current_setting('test.p3')), 'procedure_not_found', 'a critical procedure waiting for the admin is not even listed to it');
select test.login(test.id('admin'));
select test.ok((public.admin_procedure_approve(test.c36_open(current_setting('test.p2')::uuid), false, test.rid())) is not null, 'the admin approves the manager''s draft');
select test.ok((public.admin_procedure_approve(test.c36_open(current_setting('test.p3')::uuid), true, test.rid())) is not null, 'and the critical one');
select test.logout();

-- ------------------------------------------------------------------ publishing, settings, archiving, confirmations
select test.as_mg();
select test.eq((public.admin_procedure_publish(test.c36_approved(current_setting('test.p2')::uuid), test.rid()))->>'status',
  'published', 'a manager publishes an approved version of a procedure meant for agents');
select test.fails(format($$select public.admin_procedure_archive(%L, true, test.rid())$$, current_setting('test.p1')), 'not_allowed', 'a manager does not archive');
select test.fails(format($$select public.admin_procedure_set_settings(%L, '{"critical": true}', test.rid())$$, current_setting('test.p1')), 'not_allowed', 'nor change the settings');
select test.fails(format($$select public.admin_procedure_acknowledgements(%L)$$, current_setting('test.p3')), 'not_allowed', 'nor see who confirmed');
select test.fails(format($$select public.admin_procedure_publish(test.c36_approved(%L), test.rid())$$, current_setting('test.p3')),
  'not_allowed', 'nor publish a critical one');

-- ------------------------------------------------------------------ the responsible of a category
select test.eq((public.admin_procedure_set_responsible('access', current_setting('test.ag')::uuid, test.rid()))->'responsible'->'user'->>'id',
  current_setting('test.ag'), 'a manager names an agent responsible for a category');
select test.fails(format($$select public.admin_procedure_set_responsible('access', %L, test.rid())$$, test.id('admin')), 'assignee_invalid', 'never an admin');
select test.ok((public.admin_procedure_set_responsible('access', null, test.rid())) is not null, 'and removes one');
select test.as_ag();
select test.fails(format($$select public.admin_procedure_set_responsible('access', %L, test.rid())$$, current_setting('test.ag')), 'not_allowed', 'an agent names nobody');
select test.logout();

-- ------------------------------------------------------------------ the escalation email
select test.login(test.id('client_a'));
select set_config('test.r1', (public.create_support_request('technical', 'Nu primesc notificări', 'Nimic.', null, test.rid()))->>'id', true);
select test.as_ag();
select public.support_take_request(current_setting('test.r1')::uuid, test.rid());
select public.support_escalate_request(current_setting('test.r1')::uuid, 'Nu știu', test.rid());
select test.logout();
select test.eq((select count(*) from public.notification_events where event = 'support_escalated_manager' and user_id = current_setting('test.mg')::uuid
                  and params->>'request_id' = current_setting('test.r1')), 1::bigint, 'a request escalated to the managers is mailed to the manager');
select test.eq((select count(*) from public.notification_events where event = 'support_escalated' and params->>'request_id' = current_setting('test.r1')),
  0::bigint, 'and not to the admin');
select test.as_mg();
select public.admin_return_request(current_setting('test.r1')::uuid, 'Revine la agent', test.rid());
select public.support_escalate_request(current_setting('test.r1')::uuid, 'Cere decizia adminului', test.rid());
select test.logout();
select test.eq((select count(*) from public.notification_events where event = 'support_escalated' and params->>'request_id' = current_setting('test.r1')),
  1::bigint, 'one escalated by a manager is mailed to the admin');
select test.eq((select count(*) from public.notification_events where event = 'support_escalated_manager' and params->>'request_id' = current_setting('test.r1')),
  1::bigint, 'and the managers hear nothing more');

rollback;
