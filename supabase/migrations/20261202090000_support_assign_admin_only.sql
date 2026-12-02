-- Who gives a request to whom (Eduard, 2 Dec 2026: „nu îmi place ca un agent poate atribui o solicitare
-- mai departe. Doar eu ca admin trebuie să am această funcție. Agentul nu are drepturi în afară de
-- preluare solicitare și sugestii”). An agent still takes a request for self, answers, writes notes,
-- sets the state and escalates; giving a request to another person, or taking it from a colleague who
-- has it, is the admin's. Only these two functions change; assignments already made stay.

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

revoke execute on function public.support_take_request(uuid, uuid) from public, anon;
grant execute on function public.support_take_request(uuid, uuid) to authenticated;
revoke execute on function public.support_assign_request(uuid, uuid, uuid) from public, anon;
grant execute on function public.support_assign_request(uuid, uuid, uuid) to authenticated;

update public.schema_version set version = 130;
