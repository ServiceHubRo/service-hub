-- Reverts support_assign_admin_only: the two functions as they were (A3a).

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

update public.schema_version set version = 129;
