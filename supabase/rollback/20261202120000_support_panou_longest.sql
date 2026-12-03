-- Reverts support_panou_longest: support_dashboard without the `longest` list (as in A3c2b1).

create or replace function public.support_dashboard()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_me public.profiles%rowtype;
  v_counts jsonb;
  v_oldest jsonb;
begin
  v_me := public.require_staff();
  select jsonb_build_object(
      'new', count(*) filter (where s.status = 'new'),
      'in_progress', count(*) filter (where s.status = 'in_progress'),
      'waiting_user', count(*) filter (where s.status = 'waiting_user'),
      'resolved', count(*) filter (where s.status = 'resolved'),
      'closed', count(*) filter (where s.status = 'closed'),
      'escalated', count(*) filter (where s.escalated_at is not null and public.support_request_open(s.status)),
      'unassigned', count(*) filter (where s.assigned_to is null and s.escalated_at is null and public.support_request_open(s.status)),
      'mine', count(*) filter (where s.assigned_to = v_me.id and public.support_request_open(s.status)),
      'over_24', count(*) filter (where public.support_waiting_since(s) <= now() - interval '24 hours'),
      'over_48', count(*) filter (where public.support_waiting_since(s) <= now() - interval '48 hours'))
  into v_counts
  from public.suggestions s
  where (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)));
  if v_me.role = 'admin' then
    v_counts := v_counts || jsonb_build_object(
      'holds_due', (select count(*) from public.legal_holds where released_at is null and review_due_at <= now()));
  end if;
  v_counts := v_counts || jsonb_build_object(
    'reviews', (select count(*) from public.suggestions_anonymous where text_state = 'pending'),
    'reviews_soon', (select count(*) from public.suggestions_anonymous where text_state = 'pending'
                       and review_due_at <= now() + interval '7 days'));

  select jsonb_build_object(
      'id', s.id, 'title', public.support_request_label(s), 'waiting_since', public.support_waiting_since(s),
      'escalated', s.escalated_at is not null,
      'assigned', case when s.assigned_to is not null then public.support_staff_ref(s.assigned_to) end)
  into v_oldest
  from public.suggestions s
  where public.support_waiting_since(s) is not null
    and (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)))
  order by public.support_waiting_since(s), s.id
  limit 1;

  return jsonb_build_object('me', v_me.id, 'now', now(), 'counts', v_counts, 'oldest', v_oldest);
end
$function$;

update public.schema_version set version = 130;
