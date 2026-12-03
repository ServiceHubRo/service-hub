-- Reverts support_manager: the nine functions as they were, then the manager level goes.

create or replace function public.support_guard(p_me profiles, s suggestions)
 RETURNS void
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
begin
  -- A3c2a: a held request does not exist for an agent.
  if p_me.role <> 'admin' and public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)) then
    perform public.fail('request_not_found');
  end if;
  if s.escalated_at is not null and p_me.role <> 'admin' then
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
  if s.escalated_at is not null and v_me.role <> 'admin' then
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
  -- admin's (Eduard, 2 Dec 2026).
  if v_me.role <> 'admin' and s.assigned_to is not null and s.assigned_to <> v_me.id and exists (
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
  -- Only an admin gives a request to someone (Eduard, 2 Dec 2026): an agent takes requests for self.
  if v_me.role <> 'admin' then
    perform public.fail('not_allowed');
  end if;
  select * into a from public.profiles where id = p_assignee;
  if not found or a.role not in ('support', 'admin') or a.suspended or a.deleted_at is not null then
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
  update public.suggestions
  set escalated_at = now(), escalated_by = v_me.id, escalation_reason = v_reason, assigned_to = null, assigned_at = null,
      updated_at = now()
  where id = s.id;
  perform public.staff_audit('escalate_request', 'suggestion', s.id::text,
    jsonb_build_object('assigned_to', (select display_id from public.profiles where id = s.assigned_to)),
    jsonb_build_object('escalated', true), v_reason);
  insert into public.notification_events (user_id, event, params, channels)
  values (null, 'support_escalated', jsonb_build_object(
    'request_id', s.id, 'title', public.support_request_label(s), 'category', s.category,
    'agent', v_me.display_id, 'reason', v_reason), array['email']);
  v_result := jsonb_build_object('id', s.id, 'escalated', true);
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
  v_reason text := nullif(btrim(p_reason), '');
  s public.suggestions%rowtype;
  v_to uuid;
  v_result jsonb;
begin
  perform public.require_admin();
  v_seen := public.request_begin(p_request_id, 'admin_return_request');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into s from public.suggestions where id = p_id for update;
  if not found then
    perform public.fail('request_not_found');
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
  set escalated_at = null, escalated_by = null, escalation_reason = null, assigned_to = v_to,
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
  select jsonb_build_object('id', p.id, 'display_id', p.display_id, 'name', p.name, 'role', p.role)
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
          'suspended', p.suspended,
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

drop function public.admin_grant_support(text, text, uuid, text);
create function public.admin_grant_support(p_account text, p_reason text, p_request_id uuid)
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
  update public.profiles set role = 'support', display_id = v_display where id = v.id;
  perform public.staff_audit('grant_support', 'profile', v.id::text,
    jsonb_build_object('role', v.role, 'display_id', v.display_id),
    jsonb_build_object('role', 'support', 'display_id', v_display), v_reason);
  v_result := jsonb_build_object('id', v.id, 'display_id', v_display);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;
revoke execute on function public.admin_grant_support(text, text, uuid) from public, anon;
grant execute on function public.admin_grant_support(text, text, uuid) to authenticated;

delete from public.audit_action_classes where action = 'set_support_level';
drop function public.support_team_load();
drop function public.admin_set_support_level(uuid, text, text, uuid);
drop function public.support_can_act(public.profiles, public.suggestions);
drop function public.is_support_manager(public.profiles);
alter table public.suggestions drop constraint suggestions_escalated_pair_check;
drop trigger suggestions_escalated_to on public.suggestions;
drop function public.suggestions_escalated_to();
alter table public.suggestions drop column escalated_to;
drop trigger profiles_support_level on public.profiles;
drop function public.profiles_support_level();
alter table public.profiles drop constraint profiles_support_level_check;
alter table public.profiles drop column support_level;

update public.schema_version set version = 131;
