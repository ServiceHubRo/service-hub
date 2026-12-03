-- C36a — the support manager (Eduard, 3 Dec 2026): a level between the agent and the admin. Who may set it,
-- what a manager may do that an agent may not (give a request to a colleague, take one from a colleague,
-- answer and give back what agents escalated to the managers, see the load of the team), what stays the
-- admin's, and where an escalation goes.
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

-- An agent, a second agent and a manager, appointed the real way, each with a live session.
select set_config('test.ag1', test.sign_up('c36a1@test.local', '{"role":"client","name":"Agent Unu","lang":"ro","terms_version":"2026-09"}')::text, true);
select set_config('test.ag2', test.sign_up('c36a2@test.local', '{"role":"client","name":"Agent Doi","lang":"ro","terms_version":"2026-09"}')::text, true);
select set_config('test.mg', test.sign_up('c36m@test.local', '{"role":"client","name":"Manager","lang":"ro","terms_version":"2026-09"}')::text, true);
select set_config('test.mg2', test.sign_up('c36m2@test.local', '{"role":"client","name":"Manager Doi","lang":"ro","terms_version":"2026-09"}')::text, true);
select test.login(test.id('admin'));
select public.admin_grant_support('c36a1@test.local', 'Test', test.rid()), public.admin_grant_support('c36a2@test.local', 'Test', test.rid()),
       public.admin_grant_support('c36m@test.local', 'Test', test.rid());
select test.logout();
insert into auth.sessions (id, user_id) values
  ('58000000-0000-4000-8000-000000000001', current_setting('test.ag1')::uuid),
  ('58000000-0000-4000-8000-000000000002', current_setting('test.ag2')::uuid),
  ('58000000-0000-4000-8000-000000000003', current_setting('test.mg')::uuid);
create function test.as_ag1() returns void language sql as $$ select test.login_session(current_setting('test.ag1')::uuid, '58000000-0000-4000-8000-000000000001') $$;
create function test.as_ag2() returns void language sql as $$ select test.login_session(current_setting('test.ag2')::uuid, '58000000-0000-4000-8000-000000000002') $$;
create function test.as_mg() returns void language sql as $$ select test.login_session(current_setting('test.mg')::uuid, '58000000-0000-4000-8000-000000000003') $$;
grant execute on function test.as_ag1(), test.as_ag2(), test.as_mg() to public;

-- ------------------------------------------------------------------ the level
select test.ok((select bool_and(support_level = 'agent') from public.profiles where role = 'support'), 'a new agent starts as an agent');
select test.ok((select bool_and(support_level is null) from public.profiles where role <> 'support'), 'only a support account has a level');
update public.profiles set support_level = 'agent' where id = test.id('client_a');
select test.ok((select support_level is null from public.profiles where id = test.id('client_a')), 'a level written on a client account is dropped');

-- Who sets it: only an admin, with a reason, to a known level, on an agent.
select test.as_ag1();
select test.fails(format($$select public.admin_set_support_level(%L, 'manager', 'Test', test.rid())$$, current_setting('test.ag1')), 'not_allowed', 'an agent cannot make itself a manager');
select test.fails($$update public.profiles set support_level = 'manager' where id = auth.uid()$$, 'permission denied', 'nor by writing the column');
select test.login(test.id('client_a'));
select test.fails(format($$select public.admin_set_support_level(%L, 'manager', 'Test', test.rid())$$, current_setting('test.ag1')), 'not_allowed', 'nor a client');
select test.login(test.id('admin'));
-- The appointment takes the level in one step.
select test.fails($$select public.admin_grant_support('nobody@test.local', 'Test', test.rid(), 'boss')$$, 'request_invalid', 'an appointment names agent or manager');
select test.eq((public.admin_grant_support('c36m2@test.local', 'Test', test.rid(), 'manager'))->>'level', 'manager', 'an account can be appointed manager at once');
select test.eq((select support_level from public.profiles where id = current_setting('test.mg2')::uuid), 'manager', 'and it is one');
select public.admin_revoke_support(current_setting('test.mg2')::uuid, 'Test', test.rid());
select test.ok((select support_level is null from public.profiles where id = current_setting('test.mg2')::uuid), 'withdrawing the role takes the level');
select test.fails(format($$select public.admin_set_support_level(%L, 'boss', 'Test', test.rid())$$, current_setting('test.mg')), 'request_invalid', 'a level is agent or manager');
select test.fails(format($$select public.admin_set_support_level(%L, 'manager', '  ', test.rid())$$, current_setting('test.mg')), 'reason_required', 'a reason is required');
select test.fails(format($$select public.admin_set_support_level(%L, 'manager', 'Test', test.rid())$$, test.id('client_a')), 'not_found', 'only for an agent account');
select set_config('test.rid_lvl', gen_random_uuid()::text, true);
select public.admin_set_support_level(current_setting('test.mg')::uuid, 'manager', 'Echipa are nevoie de un coordonator', current_setting('test.rid_lvl')::uuid);
select test.eq((public.admin_set_support_level(current_setting('test.mg')::uuid, 'manager', 'Echipa are nevoie de un coordonator', current_setting('test.rid_lvl')::uuid))->>'level',
  'manager', 'the same request id answers the first result');
select test.eq((select support_level from public.profiles where id = current_setting('test.mg')::uuid), 'manager', 'the account is a manager');
select test.eq((select count(*) from public.admin_audit_log where action = 'set_support_level' and entity_id = current_setting('test.mg')
                  and reason = 'Echipa are nevoie de un coordonator' and after->>'level' = 'manager'), 1::bigint, 'the change is in the audit log with its reason');
select test.eq((select a->>'level' from jsonb_array_elements(public.admin_list_support_agents()->'agents') a where a->>'id' = current_setting('test.mg')),
  'manager', 'the team list shows the level');
select test.logout();

-- ------------------------------------------------------------------ giving a request to a colleague
select test.login(test.id('client_a'));
select set_config('test.r1', (public.create_support_request('technical', 'Nu pot adăuga o mașină', 'Butonul nu răspunde.', null, test.rid()))->>'id', true);
select set_config('test.r2', (public.create_support_request('technical', 'Nu primesc notificări', 'Nimic pe telefon.', null, test.rid()))->>'id', true);
select test.as_ag1();
select public.support_take_request(current_setting('test.r1')::uuid, test.rid());
select test.fails(format($$select public.support_assign_request(%L, %L, test.rid())$$, current_setting('test.r1'), current_setting('test.ag2')), 'not_allowed', 'an agent cannot give a request to a colleague');
select test.as_ag2();
select test.fails(format($$select public.support_take_request(%L, test.rid())$$, current_setting('test.r1')), 'request_assigned', 'nor take one from a colleague');
select test.as_mg();
select test.eq((public.support_assign_request(current_setting('test.r1')::uuid, current_setting('test.ag2')::uuid, test.rid()))->>'assigned_to',
  current_setting('test.ag2'), 'a manager gives a request to a colleague');
select test.fails(format($$select public.support_assign_request(%L, %L, test.rid())$$, current_setting('test.r1'), test.id('admin')), 'assignee_invalid', 'but not to an admin');
select test.eq((public.support_take_request(current_setting('test.r1')::uuid, test.rid()))->>'assigned_to', current_setting('test.mg'),
  'a manager takes a request from a colleague');
select test.login(test.id('admin'));
select test.eq((public.support_assign_request(current_setting('test.r1')::uuid, current_setting('test.mg')::uuid, test.rid()))->>'assigned_to',
  current_setting('test.mg'), 'the admin gives a request to a manager');
select test.logout();

-- ------------------------------------------------------------------ escalation: agent -> managers -> admin
select test.as_ag1();
select public.support_take_request(current_setting('test.r2')::uuid, test.rid());
select test.eq((public.support_escalate_request(current_setting('test.r2')::uuid, 'Nu știu cum se rezolvă', test.rid()))->>'escalated_to', 'manager',
  'an agent escalates to the managers while there is one');
select test.eq((public.support_get_request(current_setting('test.r2')::uuid))->>'escalated_to', 'manager', 'and the request says so');
select test.fails(format($$select public.support_reply_request(%L, 'Salut', null, test.rid())$$, current_setting('test.r2')), 'request_escalated', 'the agent can only read it');
select test.fails(format($$select public.support_add_note(%L, 'Notă', test.rid())$$, current_setting('test.r2')), 'request_escalated', 'no note either');
select test.eq((public.support_get_request(current_setting('test.r2')::uuid))->>'can_act', 'false', 'the screen is told it is read-only');
select test.fails(format($$select public.admin_return_request(%L, 'Test', test.rid())$$, current_setting('test.r2')), 'not_allowed', 'an agent cannot give it back');
select test.as_mg();
select test.eq((public.support_get_request(current_setting('test.r2')::uuid))->>'can_act', 'true', 'a manager may act on it');
select public.support_add_note(current_setting('test.r2')::uuid, 'Verific eu', test.rid());
select test.eq((public.admin_return_request(current_setting('test.r2')::uuid, 'Mergi mai departe cu pașii din procedură', test.rid()))->>'escalated', 'false',
  'a manager gives it back');
select test.logout();
select test.eq((select assigned_to from public.suggestions where id = current_setting('test.r2')::uuid), current_setting('test.ag1')::uuid, 'to the agent who escalated it');
select test.ok((select escalated_to is null and escalated_at is null from public.suggestions where id = current_setting('test.r2')::uuid), 'nothing is left of the escalation');
select test.as_mg();
select test.eq(test.error_params(format($$select public.admin_return_request(%L, 'Test', test.rid())$$, current_setting('test.r2')))->>'escalated', 'false', 'only an escalated one can be given back');

-- A manager escalates to the admin; then the managers can only read it.
select test.as_mg();
select test.eq((public.support_escalate_request(current_setting('test.r1')::uuid, 'Cere o decizie de la admin', test.rid()))->>'escalated_to', 'admin',
  'a manager escalates to the admin');
select test.fails(format($$select public.support_reply_request(%L, 'Salut', null, test.rid())$$, current_setting('test.r1')), 'request_escalated', 'and then only reads it');
select test.fails(format($$select public.admin_return_request(%L, 'Test', test.rid())$$, current_setting('test.r1')), 'request_escalated', 'cannot give it back');
select test.eq((public.support_get_request(current_setting('test.r1')::uuid))->>'can_act', 'false', 'the screen is told so');
select test.login(test.id('admin'));
select test.eq((public.support_get_request(current_setting('test.r1')::uuid))->>'can_act', 'true', 'the admin acts on any escalated request');
select test.eq((public.admin_return_request(current_setting('test.r1')::uuid, 'Rezolvat de admin', test.rid()))->>'escalated', 'false', 'and gives it back');
select test.logout();

-- With no manager the escalation goes to the admin.
select test.login(test.id('admin'));
select public.admin_set_support_level(current_setting('test.mg')::uuid, 'agent', 'Test', test.rid());
select test.logout();
select test.login(test.id('client_a'));
select set_config('test.r3', (public.create_support_request('technical', 'Altă problemă', 'Text.', null, test.rid()))->>'id', true);
select test.as_ag1();
select public.support_take_request(current_setting('test.r3')::uuid, test.rid());
select test.eq((public.support_escalate_request(current_setting('test.r3')::uuid, 'Nu știu', test.rid()))->>'escalated_to', 'admin', 'with no manager an agent escalates to the admin');
select test.login(test.id('admin'));
select public.admin_set_support_level(current_setting('test.mg')::uuid, 'manager', 'Test', test.rid());
select test.logout();

-- ------------------------------------------------------------------ the load of the team
select test.as_ag1();
select test.fails($$select public.support_team_load()$$, 'not_allowed', 'an agent does not see the load of the team');
select test.login(test.id('client_a'));
select test.fails($$select public.support_team_load()$$, 'not_allowed', 'nor a client');
select test.as_mg();
select test.eq(jsonb_array_length(public.support_team_load()->'members'), 3, 'a manager sees every active member of the team');
select set_config('test.load_ag1', (select m->>'open' from jsonb_array_elements(public.support_team_load()->'members') m where m->>'id' = current_setting('test.ag1')), true);
select test.logout();
select test.eq(current_setting('test.load_ag1')::int,
  (select count(*)::int from public.suggestions s where s.assigned_to = current_setting('test.ag1')::uuid and public.support_request_open(s.status)),
  'the open requests of a member');
select test.login(test.id('admin'));
select test.eq(jsonb_array_length(public.support_team_load()->'members'), 3, 'the admin too');
select test.logout();

-- ------------------------------------------------------------------ what stays the admin's
select test.as_mg();
select test.fails($$select public.admin_grant_support('x@test.local', 'Test', test.rid())$$, 'not_allowed', 'a manager does not appoint agents');
select test.fails(format($$select public.admin_revoke_support(%L, 'Test', test.rid())$$, current_setting('test.ag1')), 'not_allowed', 'nor withdraw them');
select test.fails(format($$select public.admin_set_support_level(%L, 'manager', 'Test', test.rid())$$, current_setting('test.ag1')), 'not_allowed', 'nor set a level');
select test.fails($$select public.admin_list_legal_holds('active')$$, 'not_allowed', 'a manager sees no legal hold');
select test.fails($$select public.admin_list_support_agents()$$, 'not_allowed', 'nor the administration of the team');
select test.fails($$select public.admin_support_stats(current_date - 30, current_date)$$, 'not_allowed', 'nor the retention statistics');
select test.logout();

rollback;
