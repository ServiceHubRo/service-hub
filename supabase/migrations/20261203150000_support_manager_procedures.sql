-- Support manager, part two (Eduard, 3 Dec 2026): a manager approves and publishes the internal procedures
-- meant for agents, names the responsible of a category, and hears by email of a request escalated to the
-- managers. What stays the admin's: a critical procedure, the settings of a procedure (who reads it,
-- critical), archiving, who confirmed „Am citit”, and any procedure meant for admins. A manager never approves
-- its own draft.

-- May a manager decide on this procedure at all: meant for agents, not critical, not archived.
create function public.procedure_can_review(p public.procedures, p_me public.profiles)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_me.role = 'support' and p_me.support_level = 'manager'
     and p.visibility = 'support' and not p.critical and p.status <> 'archived'
$$;

-- May the caller approve this version: the admin any draft or version sent for approval; a manager a version
-- sent for approval that it did not write.
create function public.procedure_can_approve(p public.procedures, v public.procedure_versions, p_me public.profiles)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_me.role = 'admin' then v.status in ('draft', 'pending')
    when public.procedure_can_review(p, p_me) then v.status = 'pending' and v.author_id is distinct from p_me.id
    else false end
$$;

create function public.procedure_can_publish(p public.procedures, p_me public.profiles)
returns boolean
language sql
immutable
set search_path = ''
as $$ select p_me.role = 'admin' or public.procedure_can_review(p, p_me) $$;
revoke execute on function public.procedure_can_review(public.procedures, public.profiles) from public, anon, authenticated;
revoke execute on function public.procedure_can_approve(public.procedures, public.procedure_versions, public.profiles) from public, anon, authenticated;
revoke execute on function public.procedure_can_publish(public.procedures, public.profiles) from public, anon, authenticated;

create or replace function public.procedure_listed(p public.procedures, p_me public.profiles)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.procedure_can_read(p, p_me)
      or exists (select 1 from public.procedure_versions v
                 where v.procedure_id = p.id and v.status in ('draft', 'pending')
                   and public.procedure_can_edit(p, v.author_id, p_me))
      -- A manager (C36b) also sees what waits for its decision: a version sent for approval, an approved
      -- one not yet published.
      or (public.procedure_can_review(p, p_me)
          and exists (select 1 from public.procedure_versions v
                      where v.procedure_id = p.id
                        and (v.status = 'pending' or (v.status = 'approved' and p.published_version_id is distinct from v.id))))
$$;

create or replace function public.procedure_json(p public.procedures, p_me public.profiles, p_content boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_pub public.procedure_versions%rowtype;
  v_open public.procedure_versions%rowtype;
  v_readers int;
  v_done int;
  v_result jsonb;
begin
  select * into v_pub from public.procedure_versions v where v.id = p.published_version_id;
  select * into v_open from public.procedure_versions v where v.procedure_id = p.id and v.status in ('draft', 'pending');
  v_result := jsonb_build_object(
    'id', p.id, 'category', p.category, 'kind', p.kind, 'visibility', p.visibility, 'critical', p.critical,
    'support_categories', to_jsonb(p.support_categories), 'status', p.status,
    'created_at', p.created_at, 'updated_at', p.updated_at,
    'responsible', public.procedure_responsible_json(p.category),
    'published', case when v_pub.id is not null and public.procedure_can_read(p, p_me)
                      then public.procedure_version_json(v_pub, p_content) end,
    'open', case when v_open.id is not null
                      and (public.procedure_can_edit(p, v_open.author_id, p_me)
                           or (v_open.status = 'pending' and public.procedure_can_review(p, p_me)))
                 then public.procedure_version_json(v_open, p_content) end,
    -- May approve the version sent for approval (a manager never its own, never a critical procedure).
    'can_approve', v_open.id is not null and public.procedure_can_approve(p, v_open, p_me),
    -- May publish an approved version (the admin always, a manager for the procedures meant for agents).
    'can_publish', public.procedure_can_publish(p, p_me),
    -- May write the version in work, or start a new one when there is none.
    'can_edit', public.procedure_can_edit(p, coalesce(v_open.author_id, p_me.id), p_me),
    'ack_required', p.critical and p.status = 'published' and v_pub.id is not null,
    'acknowledged_at', (select a.acknowledged_at from public.procedure_acknowledgements a
                        where a.version_id = v_pub.id and a.user_id = p_me.id));
  if p_me.role = 'admin' and p.critical and v_pub.id is not null then
    select count(*), count(a.user_id) into v_readers, v_done
    from public.procedure_readers(p) r
    left join public.procedure_acknowledgements a on a.version_id = v_pub.id and a.user_id = r.id;
    v_result := v_result || jsonb_build_object('acks', jsonb_build_object('done', v_done, 'total', v_readers));
  end if;
  return v_result;
end
$$;

create or replace function public.staff_procedures()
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
  return jsonb_build_object(
    'me', jsonb_build_object('id', v_me.id, 'role', v_me.role, 'display_id', v_me.display_id, 'level', v_me.support_level),
    'categories', (
      select jsonb_agg(jsonb_build_object('key', k, 'responsible', public.procedure_responsible_json(k)) order by o)
      from unnest(array['access', 'accounts', 'bookings', 'complaints', 'billing', 'technical', 'notifications',
                        'personal_data', 'security', 'fraud', 'escalation']) with ordinality c(k, o)),
    'procedures', coalesce((
      select jsonb_agg(public.procedure_json(p, v_me, true) order by p.category, p.created_at)
      from public.procedures p where public.procedure_listed(p, v_me)), '[]'::jsonb),
    'support_categories', coalesce((
      select jsonb_agg(jsonb_build_object('key', c.key, 'name_ro', c.name_ro, 'name_en', c.name_en) order by c.position)
      from public.support_categories c), '[]'::jsonb),
    -- Who a category can be given to: the admin names anyone on the team, a manager the agents and managers.
    'team', case when v_me.role = 'admin' or public.is_support_manager(v_me) then coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'display_id', p.display_id, 'name', p.name, 'role', p.role)
                       order by p.role desc, p.display_id)
      from public.profiles p
      where (p.role = 'support' or (p.role = 'admin' and v_me.role = 'admin')) and not p.suspended and p.deleted_at is null), '[]'::jsonb) end);
end
$$;

create or replace function public.staff_procedure_get(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
  p public.procedures%rowtype;
begin
  v_me := public.require_staff();
  select * into p from public.procedures x where x.id = p_id;
  if p.id is null or not public.procedure_listed(p, v_me) then
    perform public.fail('procedure_not_found');
  end if;
  return public.procedure_json(p, v_me, true) || jsonb_build_object(
    'versions', coalesce((
      select jsonb_agg(public.procedure_version_json(v, true) order by v.version desc)
      from public.procedure_versions v
      where v.procedure_id = p.id
        and (v_me.role = 'admin'
             or (v.status = 'approved' and v.published_at is not null and public.procedure_can_read(p, v_me))
             or (v.status in ('draft', 'pending') and public.procedure_can_edit(p, v.author_id, v_me))
             or (v.status in ('pending', 'approved') and public.procedure_can_review(p, v_me)))), '[]'::jsonb));
end
$$;

create or replace function public.admin_procedure_approve(p_version_id uuid, p_publish boolean, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
  v_seen jsonb;
  v public.procedure_versions%rowtype;
  p public.procedures%rowtype;
  v_result jsonb;
begin
  -- The admin, or a manager for the procedures meant for agents (C36b).
  v_me := public.require_staff();
  if v_me.role = 'admin' then
    v_me := public.require_admin();
  elsif not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  v_seen := public.request_begin(p_request_id, 'admin_procedure_approve');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into v from public.procedure_versions x where x.id = p_version_id for update;
  if v.id is null then
    perform public.fail('procedure_not_found');
  end if;
  select * into p from public.procedures x where x.id = v.procedure_id for update;
  if v_me.role <> 'admin' and not public.procedure_can_approve(p, v, v_me) then
    perform public.fail('not_allowed');
  end if;
  if v.status = 'approved' then
    perform public.fail('version_locked');
  end if;
  update public.procedure_versions x set
    status = 'approved', submitted_at = coalesce(x.submitted_at, now()),
    approved_by = v_me.id, approved_by_display_id = v_me.display_id, approved_at = now(), updated_at = now()
  where x.id = v.id
  returning * into v;
  perform public.staff_audit('approve_procedure', 'procedure', p.id::text, null,
    jsonb_build_object('title', v.content_ro->>'title', 'version', v.version, 'author', v.author_display_id));
  if coalesce(p_publish, false) then
    perform public.procedure_publish(p, v, v_me);
  end if;
  v_result := jsonb_build_object('id', p.id, 'version_id', v.id, 'version', v.version, 'published', coalesce(p_publish, false));
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

create or replace function public.admin_procedure_publish(p_version_id uuid, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
  v_seen jsonb;
  v public.procedure_versions%rowtype;
  p public.procedures%rowtype;
  v_result jsonb;
begin
  v_me := public.require_staff();
  if v_me.role = 'admin' then
    v_me := public.require_admin();
  elsif not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  v_seen := public.request_begin(p_request_id, 'admin_procedure_publish');
  if v_seen is not null then
    return v_seen;
  end if;
  select * into v from public.procedure_versions x where x.id = p_version_id;
  if v.id is null then
    perform public.fail('procedure_not_found');
  end if;
  select * into p from public.procedures x where x.id = v.procedure_id for update;
  if v_me.role <> 'admin' and not public.procedure_can_publish(p, v_me) then
    perform public.fail('not_allowed');
  end if;
  -- Only an approved version is published; the one already shown is not published again.
  if v.status <> 'approved' or (p.status = 'published' and p.published_version_id = v.id) then
    perform public.fail('wrong_status');
  end if;
  perform public.procedure_publish(p, v, v_me);
  v_result := jsonb_build_object('id', p.id, 'version_id', v.id, 'version', v.version, 'status', 'published');
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

create or replace function public.admin_procedure_set_responsible(p_category text, p_user uuid, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.profiles%rowtype;
  v_seen jsonb;
  v_user public.profiles%rowtype;
  v_old public.procedure_responsibilities%rowtype;
  v_result jsonb;
begin
  -- The admin, or a manager (C36b), who names agents and managers, never an admin.
  v_me := public.require_staff();
  if v_me.role = 'admin' then
    v_me := public.require_admin();
  elsif not public.is_support_manager(v_me) then
    perform public.fail('not_allowed');
  end if;
  v_seen := public.request_begin(p_request_id, 'admin_procedure_set_responsible');
  if v_seen is not null then
    return v_seen;
  end if;
  if not public.procedure_category_ok(p_category) then
    perform public.fail('field_invalid', jsonb_build_object('field', 'proc_category'));
  end if;
  select * into v_old from public.procedure_responsibilities r where r.category = p_category for update;
  if p_user is null then
    if v_old.category is null then
      perform public.fail('wrong_status');
    end if;
    delete from public.procedure_responsibilities r where r.category = p_category;
  else
    select * into v_user from public.profiles x where x.id = p_user;
    if v_user.id is null or v_user.role not in ('support', 'admin') or v_user.suspended or v_user.deleted_at is not null
       or (v_user.role = 'admin' and v_me.role <> 'admin') then
      perform public.fail('assignee_invalid');
    end if;
    insert into public.procedure_responsibilities (category, user_id, user_display_id, assigned_by, assigned_by_display_id, assigned_at)
    values (p_category, v_user.id, v_user.display_id, v_me.id, v_me.display_id, now())
    on conflict (category) do update set user_id = excluded.user_id, user_display_id = excluded.user_display_id,
      assigned_by = excluded.assigned_by, assigned_by_display_id = excluded.assigned_by_display_id, assigned_at = excluded.assigned_at;
  end if;
  perform public.staff_audit('set_procedure_responsible', 'procedure_category', p_category,
    case when v_old.category is not null then jsonb_build_object('responsible', v_old.user_display_id) end,
    case when p_user is not null then jsonb_build_object('responsible', v_user.display_id) end);
  v_result := jsonb_build_object('category', p_category, 'responsible', public.procedure_responsible_json(p_category));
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
  -- The admin hears of a request escalated to the admin by email; the managers of one escalated to them.
  if v_to = 'admin' then
    insert into public.notification_events (user_id, event, params, channels)
    values (null, 'support_escalated', jsonb_build_object(
      'request_id', s.id, 'title', public.support_request_label(s), 'category', s.category,
      'agent', v_me.display_id, 'reason', v_reason), array['email']);
  else
    -- Escalated to the managers (C36b): each active manager gets an email.
    insert into public.notification_events (user_id, event, params, channels)
    select m.id, 'support_escalated_manager', jsonb_build_object(
      'request_id', s.id, 'title', public.support_request_label(s), 'category', s.category,
      'agent', v_me.display_id, 'reason', v_reason), array['email']
    from public.profiles m
    where m.role = 'support' and m.support_level = 'manager' and not m.suspended and m.deleted_at is null and m.id <> v_me.id;
  end if;
  v_result := jsonb_build_object('id', s.id, 'escalated', true, 'escalated_to', v_to);
  perform public.request_finish(p_request_id, v_result);
  return v_result;
end
$$;

update public.schema_version set version = 133;
