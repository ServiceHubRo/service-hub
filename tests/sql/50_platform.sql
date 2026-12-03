-- Platform-wide guarantees: catalog, storage, realtime, schema version, and structural checks that
-- catch a forgotten RLS policy or grant in any future migration.
\set catalog `cat docs/service-catalog.json`
\set expected_version `sed -n 's/^export const EXPECTED_SCHEMA_VERSION[^=]*= \([0-9]*\);/\1/p' src/lib/schema.ts`
begin;
select set_config('test.catalog', :'catalog', true);
select set_config('test.expected_version', :'expected_version', true);

-- Schema version matches what the frontend expects (src/lib/schema.ts).
select test.eq(public.get_schema_version(), current_setting('test.expected_version')::int,
  'schema_version equals EXPECTED_SCHEMA_VERSION in src/lib/schema.ts');

-- Catalog: every category and service from docs/service-catalog.json, names in RO and EN.
select test.eq((select count(*) from public.service_categories),
               jsonb_array_length(current_setting('test.catalog')::jsonb->'categories')::bigint, 'all categories loaded');
select test.eq((select count(*) from public.services),
               jsonb_array_length(current_setting('test.catalog')::jsonb->'services')::bigint, 'all services loaded');
select test.eq(count(*), 0::bigint, 'every catalog service present with the same names and category')
from jsonb_array_elements(current_setting('test.catalog')::jsonb->'services') j
left join public.services s
  on s.id = j->>'id' and s.name_ro = j->>'ro' and s.name_en = j->>'en'
 and s.category_key = j->>'category' and s.icon = j->>'icon'
where s.id is null;
select test.eq(count(*), 151::bigint, 'all 151 services enabled (150 + constatare)') from public.services where enabled;

-- Platform settings defaults.
select test.eq(subscription_price_ron, 100.00::numeric(10,2), 'price 100 lei'),
       test.eq(trial_days, 90, 'trial 90 days'),
       test.eq(quote_expiry_days, 3, 'quotes expire after 3 days'),
       test.eq(report_price_ron, 29.00::numeric(10,2), 'report 29 lei'),
       test.eq(ranking_prior_avg, 4.30::numeric(3,2), 'prior average 4.3'),
       test.eq(ranking_prior_weight, 3.00::numeric(6,2), 'prior weight 3'),
       test.eq((limits->>'active_bookings_per_shop')::int, 3, 'limit per shop'),
       test.eq((limits->>'active_bookings_total')::int, 10, 'limit total'),
       test.eq((limits->>'new_bookings_per_24h')::int, 5, 'limit per 24 h'),
       test.eq((limits->>'messages_per_thread_per_hour')::int, 30, 'message limit'),
       test.eq((limits->>'review_window_days')::int, 60, 'review window'),
       test.eq((limits->>'quote_versions_max')::int, 20, 'quote versions')
from public.platform_settings;

-- Storage buckets.
select test.eq(public, true, 'logos bucket public'),
       test.eq(file_size_limit, 2097152::bigint, 'logos up to 2 MB')
from storage.buckets where id = 'logos';
select test.eq(public, false, 'reports bucket private') from storage.buckets where id = 'reports';

-- Realtime publication.
select test.eq(array_agg(tablename::text order by tablename),
               array['bookings', 'company_members', 'company_subscriptions', 'company_vehicles', 'history_reports', 'invoices', 'member_rights_versions', 'messages', 'no_show_disputes', 'notices', 'profiles', 'reviews', 'shops', 'subscriptions', 'support_signals', 'threads'],
               'realtime tables')
from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public';

-- Logo uploads: only members of that shop, only in the shop's folder; reports never from the browser.
select test.make_world();
select test.login(test.id('owner1'));
insert into storage.objects (bucket_id, name) values ('logos', test.id('shop1') || '/logo.png');
update storage.objects set metadata = '{"v":2}' where bucket_id = 'logos' and name = test.id('shop1') || '/logo.png';
select test.fails(format($$insert into storage.objects (bucket_id, name) values ('logos', '%s/logo.png')$$, test.id('shop2')),
  'row-level security', 'owner1 cannot upload into shop2''s folder');
select test.fails($$insert into storage.objects (bucket_id, name) values ('logos', 'logo.png')$$,
  'row-level security', 'logo must be inside a shop folder');
select test.fails($$insert into storage.objects (bucket_id, name) values ('logos', 'not-a-uuid/logo.png')$$,
  'row-level security', 'folder must be a shop id');
select test.fails(format($$insert into storage.objects (bucket_id, name) values ('reports', '%s/r.pdf')$$, test.id('shop1')),
  'row-level security', 'reports bucket is not writable from the browser');
select test.logout();
select test.login(test.id('staff1'));
select test.fails(format($$insert into storage.objects (bucket_id, name) values ('logos', '%s/logo-2.png')$$, test.id('shop1')),
  'row-level security', 'a colleague cannot change the logo (the owner''s setting)');
select test.eq(test.count($$select 1 from storage.objects where bucket_id = 'logos'$$), 1::bigint,
  'but sees the shop''s logo file');
select test.logout();
select test.login(test.id('client_a'));
select test.fails(format($$insert into storage.objects (bucket_id, name) values ('logos', '%s/x.png')$$, test.id('shop1')),
  'row-level security', 'a client cannot upload shop logos');
-- (Deleting is checked through the real Storage API: Supabase refuses direct deletes in SQL.)
update storage.objects set metadata = '{"hacked":true}' where bucket_id = 'logos';
select test.logout();
select test.login(test.id('owner2'));
update storage.objects set metadata = '{"hacked":true}' where bucket_id = 'logos';
select test.eq(test.count($$select 1 from storage.objects where bucket_id = 'logos'$$), 0::bigint,
  'another shop cannot even list shop1''s logo files');
select test.logout();
select test.eq(count(*) filter (where metadata ? 'hacked'), 0::bigint, 'client and other shop could not change logos'),
       test.eq(count(*), 1::bigint, 'the owner''s logo still there')
from storage.objects where bucket_id = 'logos';

-- ------------------------------------------------------------------ structural checks
-- Every table in public has Row Level Security on.
select test.eq(string_agg(c.relname, ', '), null, 'tables without RLS')
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity;

-- Every security definer function pins its search_path.
select test.eq(string_agg(p.proname, ', '), null, 'security definer functions without search_path')
from pg_proc p
where p.pronamespace = 'public'::regnamespace and p.prosecdef
  and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%');

-- Signed-out visitors reach only the catalog and the schema version.
select test.eq(string_agg(distinct table_name::text, ', ' order by table_name::text), 'service_categories, services',
  'tables readable by anon')
from information_schema.role_table_grants
where grantee = 'anon' and table_schema = 'public';
select test.eq(count(*), 0::bigint, 'anon has no write grants')
from information_schema.role_table_grants
where grantee = 'anon' and table_schema = 'public' and privilege_type <> 'SELECT';
select test.eq(count(*), 0::bigint, 'anon has no column write grants')
from information_schema.column_privileges
where grantee = 'anon' and table_schema = 'public' and privilege_type <> 'SELECT';

-- Functions callable from the API are an explicit list (a new RPC must be granted on purpose).
select test.eq(
  string_agg(p.proname, ', ' order by p.proname) filter (where has_function_privilege('anon', p.oid, 'execute')),
  'check_client_invite_code, check_referral_code, email_domain_blocked, format_sequence_id, get_company_invite, get_schema_version, get_staff_invite, invite_preview, is_valid_cui, is_valid_iban, is_valid_postal_code, is_valid_regcom, is_valid_vin, normalize_code, public_pricing, shop_link_preview, try_uuid, verify_report',
  'functions callable by anon')
from pg_proc p where p.pronamespace = 'public'::regnamespace;
select test.eq(
  string_agg(p.proname, ', ' order by p.proname) filter (
    where has_function_privilege('authenticated', p.oid, 'execute')
      and not has_function_privilege('anon', p.oid, 'execute')),
  'accept_company_invite, acknowledge_no_show_notice, admin_account_activity, admin_audit_privacy_report, admin_create_category, admin_create_service, '
  || 'admin_decide_no_show_dispute, admin_decide_review, admin_decide_suspect_review, admin_end_admin_sessions, admin_end_my_other_sessions, admin_export, '
  || 'admin_extend_company_trial, admin_extend_trial, admin_force_cancel, admin_get_booking, admin_get_client, admin_get_legal_hold, admin_get_settings, admin_get_shop, '
  || 'admin_grant_report_credit, admin_grant_support, admin_help_delete_article, admin_help_delete_category, admin_help_get_article, admin_help_list, '
  || 'admin_help_move, admin_help_save_article, admin_help_save_category, admin_help_set_article_status, admin_list_admins, admin_list_audit, '
  || 'admin_list_bookings, admin_list_catalog, admin_list_clients, admin_list_company_checks, admin_list_failed_fleet_events, admin_list_fleet_companies, '
  || 'admin_list_history_reports, admin_list_legal_holds, admin_list_no_show_disputes, admin_list_notices, admin_list_retention_jobs, admin_list_reviews, '
  || 'admin_list_service_areas, admin_list_shops, admin_list_subscriptions, admin_list_suggestions, admin_list_support_agents, admin_list_suspect_reviews, '
  || 'admin_move_catalog_item, admin_notice_preview, admin_overview, admin_pending_reports, admin_place_legal_hold, admin_procedure_acknowledgements, admin_procedure_approve, '
  || 'admin_procedure_archive, admin_procedure_publish, admin_procedure_set_responsible, admin_procedure_set_settings, admin_release_legal_hold, '
  || 'admin_retention_preview, admin_retry_fleet_event, admin_return_request, admin_review_legal_hold, admin_revoke_support, admin_security_events, admin_send_notice, '
  || 'admin_set_account_suspended, admin_set_admin_suspended, admin_set_area_mode, admin_set_company_plan, admin_set_notification_text, '
  || 'admin_set_retention_job, admin_set_service_reminder, admin_set_shop_suspended, admin_set_subscription_price, admin_set_subscription_status, '
  || 'admin_set_suggestion_status, admin_set_support_level, admin_support_stats, admin_team_admins, admin_update_category, admin_update_fleet_plan, admin_update_service, '
  || 'admin_update_settings, admin_update_shop, admin_vehicle_duplicates, admin_verify_phone, admin_void_history_report, admin_withdraw_notice, '
  || 'booking_thread, caller_can_write, can_read_booking, can_read_booking_money, can_read_notice, can_read_shop, can_read_thread, cancel_booking, '
  || 'cancel_email_change, check_phone_code, claim_booking, client_no_show_count, company_role, complete_job, complete_signup, confirm_booking, '
  || 'confirm_vehicle_intake, create_booking, create_company, create_support_request, decide_quote, decline_booking, dispute_no_show, export_my_data, '
  || 'fleet_add_reading, fleet_archive_vehicle, fleet_assign_driver, fleet_bookable_vehicles, fleet_can, fleet_cancel_booking, fleet_correct_reading, '
  || 'fleet_decide_quote, fleet_delete_expense, fleet_delete_maintenance, fleet_file_begin, fleet_file_can_write, fleet_file_ticket_ok, fleet_fuel_stats, '
  || 'fleet_ignore_job_odometer, fleet_issue_can_read, fleet_issue_can_report, fleet_issue_detail, fleet_issue_path, fleet_issue_photo_can_delete, '
  || 'fleet_issue_photo_can_read, fleet_issue_photo_can_upload, fleet_log_export, fleet_mark_expense, fleet_mark_maintenance_done, fleet_overview, '
  || 'fleet_plan_summary, fleet_report, fleet_report_issue, fleet_request_quote_changes, fleet_role_can, fleet_save_expense, fleet_save_maintenance, '
  || 'fleet_save_vehicle, fleet_set_unavailable, fleet_subscription, fleet_update_issue, get_availability, get_company, get_my_support_request, get_shop_page, '
  || 'get_shop_setup, help_center, help_send_feedback, history_report_preview, invite_company_member, invite_staff, is_admin, is_booking_shop_member, '
  || 'is_shop_member, is_shop_owner, is_shop_public, is_support_request_author, join_area_waitlist, join_slot_waitlist, last_odometer_for_booking, '
  || 'leave_area_waitlist, leave_slot_waitlist, list_company_members, list_imported_jobs, list_my_shop_reviews, list_service_areas, list_shop_bookings, list_shop_history, '
  || 'list_shop_staff, list_threads, mark_no_show, mark_thread_read, merge_cars, my_client_referrals, my_companies, my_company_bookings, my_fleet_access, '
  || 'my_imported_jobs, my_member_id, my_no_show_summary, my_phone_verification, my_quote_numbering, my_referrals, my_shop_id, my_subscription_offers, '
  || 'my_support_requests, new_client_offers, phone_digits, plate_norm, plate_valid, remove_company_member, replace_quote, reply_my_support_request, '
  || 'reply_review, report_review, reschedule_booking, review_window_days, save_native_push_token, save_push_subscription, save_shop_hours, save_vehicle_intake, '
  || 'search_card_extras, search_cities, search_shops, send_message, send_quote, set_booking_history_share, set_company_member_rights, '
  || 'set_company_member_role, set_company_rules, set_quote_next_number, set_shop_services, shop_cancel_booking, shop_create_booking, shop_decide_quote, '
  || 'shop_import_add, shop_import_begin, shop_import_undo, shop_offers, shop_reports, shop_vehicle_file, shop_writable, staff_procedure_acknowledge, '
  || 'staff_procedure_create, staff_procedure_get, staff_procedure_new_version, staff_procedure_save, staff_procedure_step, staff_procedures, '
  || 'start_inspection, start_work, submit_review, submit_suggestion, support_add_note, support_assign_request, support_categories_for_me, '
  || 'support_dashboard, support_escalate_request, support_get_account, support_get_request, support_inbox, support_list_requests, support_list_staff, '
  || 'support_list_suggestion_reviews, support_list_suggestions, support_procedures_for_request, support_reply_request, support_review_suggestion_text, '
  || 'support_search_accounts, support_set_request_status, support_set_suggestion_status, support_signal_reader, support_signal_team_visible, '
  || 'support_take_request, support_team_load, toggle_favorite, touch_last_active, transfer_company_admin, update_company, withdraw_quote',
  'functions callable only when signed in')
from pg_proc p where p.pronamespace = 'public'::regnamespace;

-- Nobody gets UPDATE on a whole table: browser updates are always column-scoped.
select test.eq(string_agg(distinct table_name::text, ', '), null, 'tables with full-row update for authenticated')
from information_schema.role_table_grants
where grantee = 'authenticated' and table_schema = 'public' and privilege_type in ('UPDATE', 'INSERT', 'TRUNCATE', 'REFERENCES', 'TRIGGER');

rollback;
