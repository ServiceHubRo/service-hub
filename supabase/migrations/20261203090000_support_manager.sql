-- Support manager (Eduard, 3 Dec 2026): a level between the agent and the admin. Same account type as an
-- agent (role `support`, an `E-` ID, the second step of sign-in), with `profiles.support_level` 'agent' or
-- 'manager'; only an admin sets it. A manager does what an agent does and also gives a request to a
-- colleague (never to an admin), takes one from a colleague, answers the requests agents escalated to the
-- managers and gives them back, and sees the load of the team. An agent escalates to the managers while
-- there is one; a manager escalates to the admin. Legal hold, retention, accounts, exports, the Help Center
-- and the platform stay the admin's. Procedures (approve, publish) follow in C36b.

alter table public.profiles add column support_level text;
update public.profiles set support_level = 'agent' where role = 'support';
alter table public.profiles add constraint profiles_support_level_check
  check ((role = 'support' and support_level in ('agent', 'manager')) or (role <> 'support' and support_level is null));

-- The level follows the role: an account made an agent starts as an agent, one that stops being one has none.
create function public.profiles_support_level()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role = 'support' then
    new.support_level := coalesce(new.support_level, 'agent');
  else
    new.support_level := null;
  end if;
  return new;
end
$$;
create trigger profiles_support_level before insert or update of role, support_level on public.profiles
  for each row execute function public.profiles_support_level();

alter table public.suggestions add column escalated_to text check (escalated_to in ('manager', 'admin'));
update public.suggestions set escalated_to = 'admin' where escalated_at is not null;
-- An escalation without a destination goes to the admin (the safe side); no escalation, no destination.
create function public.suggestions_escalated_to()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.escalated_at is null then
    new.escalated_to := null;
  else
    new.escalated_to := coalesce(new.escalated_to, 'admin');
  end if;
  return new;
end
$$;
create trigger suggestions_escalated_to before insert or update of escalated_at, escalated_to on public.suggestions
  for each row execute function public.suggestions_escalated_to();
alter table public.suggestions add constraint suggestions_escalated_pair_check
  check ((escalated_at is null) = (escalated_to is null));

create function public.is_support_manager(p public.profiles)
returns boolean
language sql
immutable
set search_path = ''
as $$ select p.role = 'support' and p.support_level = 'manager' $$;

-- May this caller act on the request: everyone on one that is not escalated; on an escalated one the admin,
-- and a manager when it was escalated to the managers. An agent reads it only.
create function public.support_can_act(p_me public.profiles, s public.suggestions)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_me.role = 'admin' then true
    when s.escalated_at is null then true
    when p_me.role = 'support' and p_me.support_level = 'manager' then s.escalated_to = 'manager'
    else false end
$$;
revoke execute on function public.is_support_manager(public.profiles) from public, anon, authenticated;
revoke execute on function public.support_can_act(public.profiles, public.suggestions) from public, anon, authenticated;

-- Setting a level is a change of who may do what: kept with the security entries of the audit log.
insert into public.audit_action_classes (action, class, strip_keys) values ('set_support_level', 'security', '{}');

-- The admin sets the level of an agent's account (reason required, audited).
create function public.admin_set_support_level(p_user_id uuid, p_level text, p_reason text, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seen jsonb;
  v_reason text := nullif(btrim(p_reason), '');
  v public.profiles%rowtype;
  v_result jsonb;
begin
  perform public.require_admin();
  v_seen := public.request_begin(p_request_id, 'admin_set_support_level');
  if v_seen is not null then
    return v_seen;
  end if;
  if p_level is null or p_level not in ('agent', 'manager') then
    perform public.fail('request_invalid', jsonb_build_object('field', 'level'));
  end if;
  if v_reason is null then
    perform public.fail('reason_required');
  end if;
  if char_length(v_reason) > 500 then
    perform public.fail('reason_too_long');
  end if;
  select * into v from public.profiles where id = p_user_id for update;
  if not found or v.role <> 'support' then
    perform public.fail('not_found');
  end if;
  update public.profiles set support_level = p_level where id = v.id;
  perform public.staff_audit('set_support_level', 'profile', v.id::text,
    jsonb_build_object('level', v.support_level), jsonb_build_object('level', p_level), v_reason);
  v_result := jsonb_build_object('id', v.id, 'level', p_level);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;
revoke execute on function public.admin_set_support_level(uuid, text, text, uuid) from public, anon;
grant execute on function public.admin_set_support_level(uuid, text, text, uuid) to authenticated;

-- The load of the team (manager and admin): for each active agent and manager the requests they have open,
-- those whose author waits for an answer, and those that wait over 24 hours; and the requests nobody has.
create function public.support_team_load()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
begin
  v_me := public.require_staff();
  if v_me.role <> 'admin' and not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  return jsonb_build_object(
    'now', now(),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', p.id, 'display_id', p.display_id, 'name', p.name, 'level', p.support_level,
          'open', (select count(*) from public.suggestions s
                   where s.assigned_to = p.id and public.support_request_open(s.status)
                     and (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)))),
          'waiting', (select count(*) from public.suggestions s
                      where s.assigned_to = p.id and public.support_waiting_since(s) is not null
                        and (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)))),
          'over_24', (select count(*) from public.suggestions s
                      where s.assigned_to = p.id and public.support_waiting_since(s) <= now() - interval '24 hours'
                        and (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id))))
        ) order by p.display_id)
      from public.profiles p
      where p.role = 'support' and not p.suspended and p.deleted_at is null), '[]'::jsonb));
end
$$;
revoke execute on function public.support_team_load() from public, anon;
grant execute on function public.support_team_load() to authenticated;

-- The appointment takes the level (agent unless said otherwise): one atomic step.
drop function public.admin_grant_support(text, text, uuid);
create function public.admin_grant_support(p_account text, p_reason text, p_request_id uuid, p_level text default 'agent')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seen jsonb;
  v_key text := btrim(coalesce(p_account, ''));
  v_reason text := nullif(btrim(p_reason), '');
  v_id uuid;
  v public.profiles%rowtype;
  v_display text;
  v_result jsonb;
begin
  perform public.require_admin();
  if p_level is null or p_level not in ('agent', 'manager') then
    perform public.fail('request_invalid', jsonb_build_object('field', 'level'));
  end if;
  v_seen := public.request_begin(p_request_id, 'admin_grant_support');
  if v_seen is not null then
    return v_seen;
  end if;
  if v_reason is null then
    perform public.fail('reason_required');
  end if;
  if char_length(v_reason) > 500 then
    perform public.fail('reason_too_long');
  end if;
  select p.id into v_id
  from public.profiles p left join auth.users u on u.id = p.id
  where v_key <> '' and (upper(p.display_id) = upper(v_key) or lower(u.email) = lower(v_key))
  limit 1;
  if v_id is null then
    perform public.fail('not_found');
  end if;
  select * into v from public.profiles where id = v_id for update;
  if v.role = 'support' then
    perform public.fail('wrong_status', jsonb_build_object('role', v.role));
  end if;
  if v.role <> 'client' then
    perform public.fail('support_not_client');
  end if;
  if v.suspended or v.deleted_at is not null then
    perform public.fail('support_account_inactive');
  end if;
  if not exists (select 1 from auth.users u where u.id = v.id and u.email_confirmed_at is not null) then
    perform public.fail('support_email_unverified');
  end if;
  if exists (select 1 from public.cars c where c.owner_id = v.id)
     or exists (select 1 from public.bookings b where b.client_id = v.id)
     or exists (select 1 from public.threads t where t.client_id = v.id)
     or exists (select 1 from public.company_members m where m.user_id = v.id)
     or exists (select 1 from public.shop_staff st where st.user_id = v.id) then
    perform public.fail('support_account_has_data');
  end if;

  -- The same E- ID if the account was an agent before.
  v_display := case when v.display_id like 'E-%' then v.display_id
                    else public.format_sequence_id('E', nextval('public.display_id_support_seq')) end;
  update public.profiles set role = 'support', display_id = v_display, support_level = p_level where id = v.id;
  perform public.staff_audit('grant_support', 'profile', v.id::text,
    jsonb_build_object('role', v.role, 'display_id', v.display_id),
    jsonb_build_object('role', 'support', 'display_id', v_display, 'level', p_level), v_reason);
  v_result := jsonb_build_object('id', v.id, 'display_id', v_display, 'level', p_level);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;
revoke execute on function public.admin_grant_support(text, text, uuid, text) from public, anon;
grant execute on function public.admin_grant_support(text, text, uuid, text) to authenticated;

-- ---------------------------------------------------------------- the existing functions (each as it was, with the C36a change)

create or replace function public.support_guard(p_me profiles, s suggestions)
 RETURNS void
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
begin
  -- A3c2a: a held request does not exist for an agent (or a manager). An escalated request is read-only
  -- for whoever it was not escalated to (support_can_act).
  if p_me.role <> 'admin' and public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)) then
    perform public.fail('request_not_found');
  end if;
  if not public.support_can_act(p_me, s) then
    perform public.fail('request_escalated');
  end if;
  if s.status = 'closed' then
    perform public.fail('request_closed');
  end if;
end
$function$;

create or replace function public.support_add_note(p_id uuid, p_body text, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_seen jsonb;
  v_me public.profiles%rowtype;
  v_body text := btrim(coalesce(p_body, ''));
  s public.suggestions%rowtype;
  n public.suggestion_notes%rowtype;
  v_result jsonb;
begin
  v_me := public.require_staff();
  v_seen := public.request_begin(p_request_id, 'support_add_note');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
  end if;
  if v_me.role <> 'admin' and public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)) then
    perform public.fail('request_not_found');
  end if;
  -- An escalated request stays read-only for an agent; a closed one keeps taking notes (follow-up).
  if not public.support_can_act(v_me, s) then
    perform public.fail('request_escalated');
  end if;
  if v_body = '' or char_length(v_body) > 4000 then
    perform public.fail('request_invalid', jsonb_build_object('field', 'body'));
  end if;
  insert into public.suggestion_notes (suggestion_id, author_id, author_display_id, body)
  values (s.id, v_me.id, v_me.display_id, v_body)
  returning * into n;
  update public.suggestions set updated_at = now() where id = s.id;
  perform public.staff_audit('add_request_note', 'suggestion', s.id::text, null, jsonb_build_object('note_id', n.id));
  v_result := jsonb_build_object('id', n.id, 'created_at', n.created_at);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$function$;

create or replace function public.support_take_request(p_id uuid, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seen jsonb;
  v_me public.profiles%rowtype;
  s public.suggestions%rowtype;
  v_status text;
  v_result jsonb;
begin
  v_me := public.require_staff();
  v_seen := public.request_begin(p_request_id, 'support_take_request');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
  end if;
  perform public.support_guard(v_me, s);
  -- An agent takes a request nobody has, or one already theirs; moving it from a colleague is the
  -- admin's and the manager's (Eduard, 2 and 3 Dec 2026).
  if v_me.role <> 'admin' and not public.is_support_manager(v_me) and s.assigned_to is not null and s.assigned_to <> v_me.id and exists (
    select 1 from public.profiles o
    where o.id = s.assigned_to and o.role in ('support', 'admin') and not o.suspended and o.deleted_at is null
  ) then
    perform public.fail('request_assigned');
  end if;
  v_status := case when s.status = 'new' and s.category <> 'suggestions' then 'in_progress' else s.status end;
  update public.suggestions set assigned_to = v_me.id, assigned_at = now(), status = v_status, updated_at = now()
  where id = s.id;
  perform public.staff_audit('take_request', 'suggestion', s.id::text,
    jsonb_build_object('assigned_to', (select display_id from public.profiles where id = s.assigned_to), 'request_status', s.status),
    jsonb_build_object('assigned_to', v_me.display_id, 'request_status', v_status));
  v_result := jsonb_build_object('id', s.id, 'status', v_status, 'assigned_to', v_me.id);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

create or replace function public.support_assign_request(p_id uuid, p_assignee uuid, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seen jsonb;
  v_me public.profiles%rowtype;
  s public.suggestions%rowtype;
  a public.profiles%rowtype;
  v_result jsonb;
begin
  v_me := public.require_staff();
  v_seen := public.request_begin(p_request_id, 'support_assign_request');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
  end if;
  perform public.support_guard(v_me, s);
  -- Only an admin or a manager gives a request to someone (Eduard, 2 and 3 Dec 2026): an agent takes
  -- requests for self.
  if v_me.role <> 'admin' and not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  select * into a from public.profiles where id = p_assignee;
  -- A manager gives requests to the team, never to an admin.
  if not found or a.role not in ('support', 'admin') or a.suspended or a.deleted_at is not null
     or (a.role = 'admin' and v_me.role <> 'admin') then
    perform public.fail('assignee_invalid');
  end if;
  update public.suggestions set assigned_to = a.id, assigned_at = now(), updated_at = now() where id = s.id;
  perform public.staff_audit('assign_request', 'suggestion', s.id::text,
    jsonb_build_object('assigned_to', (select display_id from public.profiles where id = s.assigned_to)),
    jsonb_build_object('assigned_to', a.display_id));
  v_result := jsonb_build_object('id', s.id, 'assigned_to', a.id);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

create or replace function public.support_escalate_request(p_id uuid, p_reason text, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seen jsonb;
  v_me public.profiles%rowtype;
  v_reason text := nullif(btrim(p_reason), '');
  s public.suggestions%rowtype;
  v_to text;
  v_result jsonb;
begin
  v_me := public.require_staff();
  if v_me.role <> 'support' then
    perform public.fail('not_allowed');
  end if;
  v_seen := public.request_begin(p_request_id, 'support_escalate_request');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
  end if;
  perform public.support_guard(v_me, s);
  if v_reason is null then
    perform public.fail('reason_required');
  end if;
  if char_length(v_reason) > 500 then
    perform public.fail('reason_too_long');
  end if;
  -- An agent escalates to the managers while there is one, otherwise to the admin; a manager always to
  -- the admin (Eduard, 3 Dec 2026).
  v_to := case
    when public.is_support_manager(v_me) then 'admin'
    when exists (select 1 from public.profiles m where m.role = 'support' and m.support_level = 'manager'
                   and not m.suspended and m.deleted_at is null) then 'manager'
    else 'admin' end;
  update public.suggestions
  set escalated_at = now(), escalated_to = v_to, escalated_by = v_me.id, escalation_reason = v_reason, assigned_to = null, assigned_at = null,
      updated_at = now()
  where id = s.id;
  perform public.staff_audit('escalate_request', 'suggestion', s.id::text,
    jsonb_build_object('assigned_to', (select display_id from public.profiles where id = s.assigned_to)),
    jsonb_build_object('escalated', true, 'escalated_to', v_to), v_reason);
  -- The admin hears of a request escalated to the admin by email; one escalated to the managers shows in
  -- their Panou.
  if v_to = 'admin' then
    insert into public.notification_events (user_id, event, params, channels)
    values (null, 'support_escalated', jsonb_build_object(
      'request_id', s.id, 'title', public.support_request_label(s), 'category', s.category,
      'agent', v_me.display_id, 'reason', v_reason), array['email']);
  end if;
  v_result := jsonb_build_object('id', s.id, 'escalated', true, 'escalated_to', v_to);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

create or replace function public.admin_return_request(p_id uuid, p_reason text, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_seen jsonb;
  v_me public.profiles%rowtype;
  v_reason text := nullif(btrim(p_reason), '');
  s public.suggestions%rowtype;
  v_to uuid;
  v_result jsonb;
begin
  -- The admin gives back any escalated request; a manager the ones escalated to the managers.
  v_me := public.require_staff();
  if v_me.role = 'admin' then
    perform public.require_admin();
  elsif not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  v_seen := public.request_begin(p_request_id, 'admin_return_request');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
  end if;
  if v_me.role <> 'admin' then
    perform public.support_guard(v_me, s);
  end if;
  -- A3c2a: an agent cannot see a held request, so it is not given back to one.
  if public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)) then
    perform public.fail('legal_hold');
  end if;
  if s.escalated_at is null then
    perform public.fail('wrong_status', jsonb_build_object('escalated', false));
  end if;
  if v_reason is null then
    perform public.fail('reason_required');
  end if;
  if char_length(v_reason) > 500 then
    perform public.fail('reason_too_long');
  end if;
  select p.id into v_to from public.profiles p
  where p.id = s.escalated_by and p.role = 'support' and not p.suspended and p.deleted_at is null;
  update public.suggestions
  set escalated_at = null, escalated_to = null, escalated_by = null, escalation_reason = null, assigned_to = v_to,
      assigned_at = case when v_to is not null then now() end, updated_at = now()
  where id = s.id;
  perform public.staff_audit('return_request', 'suggestion', s.id::text,
    jsonb_build_object('escalated', true, 'escalation_reason', s.escalation_reason),
    jsonb_build_object('escalated', false, 'assigned_to', (select display_id from public.profiles where id = v_to)), v_reason);
  v_result := jsonb_build_object('id', s.id, 'escalated', false, 'assigned_to', v_to);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$function$;

create or replace function public.support_get_request(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v jsonb;
  v_me public.profiles%rowtype;
  s public.suggestions%rowtype;
begin
  v_me := public.require_staff();
  select * into s from public.suggestions where id = p_id;
  -- A3c2a: a held request does not exist for an agent (nothing logged, nothing read).
  if found and v_me.role <> 'admin' and public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)) then
    perform public.fail('request_not_found');
  end if;
  v := public.support_get_request_a3a(p_id);
  v := v || jsonb_build_object('files', public.support_request_files(p_id, v_me.role = 'admin'));
  -- Whether this caller may act on it (an escalated request is read-only for whoever it was not escalated to).
  v := v || jsonb_build_object('escalated_to', s.escalated_to, 'can_act', public.support_can_act(v_me, s));
  if v_me.role = 'admin' then
    -- The holds on it, and who wrote it when the account is gone.
    v := v || jsonb_build_object(
      'legal_holds', public.legal_holds_for_request(p_id),
      'former_author', case when s.author_id is null and s.former_author_id is not null then (
          select jsonb_build_object('display_id', x.display_id, 'role', x.role)
          from public.legal_hold_subjects x where x.user_id = s.former_author_id) end);
  end if;
  return v;
end
$function$;

create or replace function public.support_staff_ref(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', p.id, 'display_id', p.display_id, 'name', p.name, 'role', p.role, 'level', p.support_level)
  from public.profiles p where p.id = p_id
$$;

create or replace function public.admin_list_support_agents()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return jsonb_build_object(
    'agents', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', p.id, 'display_id', p.display_id, 'name', p.name, 'email', public.account_email(p.id),
          'suspended', p.suspended, 'level', p.support_level,
          'mfa_ready', exists (select 1 from auth.mfa_factors f where f.user_id = p.id and f.status = 'verified'),
          'granted_at', (select max(a.created_at) from public.admin_audit_log a
                         where a.action = 'grant_support' and a.entity_id = p.id::text),
          'last_active_at', public.last_seen(p.id)
        ) order by p.display_id)
      from public.profiles p
      where p.role = 'support' and p.deleted_at is null), '[]'::jsonb),
    'former', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', r.entity_id, 'display_id', coalesce(p.display_id, r.before->>'display_id'), 'name', p.name,
          'revoked_at', r.created_at, 'reason', r.reason, 'by', r.actor_display_id
        ) order by r.created_at desc)
      from (
        select distinct on (a.entity_id) a.*
        from public.admin_audit_log a
        where a.action = 'revoke_support'
        order by a.entity_id, a.created_at desc
      ) r
      left join public.profiles p on p.id::text = r.entity_id
      where p.id is null or p.role <> 'support'), '[]'::jsonb));
end
$$;

update public.schema_version set version = 132;
