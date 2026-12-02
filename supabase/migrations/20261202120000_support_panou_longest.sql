-- Panou for the support agent (Eduard, 2 Dec 2026): support_dashboard also answers the five requests
-- whose authors have waited longest (`longest`), for the list on Panou. Counters and `oldest` are unchanged.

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
  v_longest jsonb;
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

  -- Panou (agent): the five requests whose authors have waited longest, with what a row needs.
  select coalesce(jsonb_agg(x.item order by x.since, x.id), '[]'::jsonb)
  into v_longest
  from (
    select s.id, public.support_waiting_since(s) as since,
           jsonb_build_object(
             'id', s.id, 'title', public.support_request_label(s), 'category', s.category, 'status', s.status,
             'waiting_since', public.support_waiting_since(s),
             'escalated', s.escalated_at is not null,
             'assigned', case when s.assigned_to is not null then public.support_staff_ref(s.assigned_to) end,
             'author', jsonb_build_object('display_id', pr.display_id, 'name', pr.name, 'role', s.author_role),
             'shop_name', sh.name) as item
    from public.suggestions s
    left join public.profiles pr on pr.id = s.author_id
    left join public.shops sh on sh.id = s.shop_id
    where public.support_waiting_since(s) is not null
      and (v_me.role = 'admin' or not public.legal_hold_covers(s.id, coalesce(s.author_id, s.former_author_id)))
    order by public.support_waiting_since(s), s.id
    limit 5) x;

  return jsonb_build_object('me', v_me.id, 'now', now(), 'counts', v_counts, 'oldest', v_oldest, 'longest', v_longest);
end
$function$;

update public.schema_version set version = 131;
