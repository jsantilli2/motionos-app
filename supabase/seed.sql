-- MotionOS Demo Seed Data
-- Run this AFTER schema.sql and after you have signed up with your email.
-- Replace 'YOUR_USER_ID_HERE' with your actual user ID from Supabase Auth.
-- You can find your user ID in Supabase Dashboard > Authentication > Users.

-- To use: copy your user ID from the Supabase dashboard, then find-and-replace
-- 'YOUR_USER_ID_HERE' with that ID, then run this in the SQL Editor.

-- Settings
INSERT INTO public.user_settings (user_id, focus_duration, break_duration, wake_time, work_start_time)
VALUES ('YOUR_USER_ID_HERE', 25, 5, '07:00', '09:00')
ON CONFLICT (user_id) DO NOTHING;

-- Sample daily plans (last 7 days)
INSERT INTO public.daily_plans (user_id, date, must_task, should_task, extra_task) VALUES
('YOUR_USER_ID_HERE', CURRENT_DATE, 'File Q1 tax estimates', 'Review bank statements', 'Organize receipts folder'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, 'Respond to accountant email', 'Match 20 transactions', 'Update spreadsheet'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, 'Send missing documents', 'Review 2023 return draft', 'Back up files')
ON CONFLICT (user_id, date) DO NOTHING;

-- Sample morning check-ins
INSERT INTO public.morning_checkins (user_id, date, sleep_quality, physical_energy, mental_clarity, anxiety_tension, shame_self_attack, meds_taken, protocol_completed, checklist_state) VALUES
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, 3, 3, 2, 4, 3, true, true, '{"meds_taken":true,"water":true,"protein":true,"light":true,"movement":false,"no_inbox_before_first_block":true,"no_wandering":false}'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, 4, 4, 4, 2, 2, true, true, '{"meds_taken":true,"water":true,"protein":true,"light":true,"movement":true,"no_inbox_before_first_block":true,"no_wandering":true}'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 3, 2, 2, 2, 4, 4, true, false, '{"meds_taken":true,"water":true,"protein":false,"light":false,"movement":false,"no_inbox_before_first_block":false,"no_wandering":false}')
ON CONFLICT (user_id, date) DO NOTHING;

-- Sample timer sessions
INSERT INTO public.timer_sessions (user_id, date, started_at, ended_at, planned_duration, actual_duration, result, note, before_noon) VALUES
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, (CURRENT_DATE - 1 + TIME '09:15:00')::timestamptz, (CURRENT_DATE - 1 + TIME '09:40:00')::timestamptz, 25, 25, 'completed', 'Started filing. Got through half.', true),
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, (CURRENT_DATE - 1 + TIME '10:00:00')::timestamptz, (CURRENT_DATE - 1 + TIME '10:25:00')::timestamptz, 25, 25, 'completed', 'Finished filing section.', true),
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, (CURRENT_DATE - 1 + TIME '14:00:00')::timestamptz, (CURRENT_DATE - 1 + TIME '14:12:00')::timestamptz, 25, 12, 'partial', 'Lost focus after 12 min.', false),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, (CURRENT_DATE - 2 + TIME '09:30:00')::timestamptz, (CURRENT_DATE - 2 + TIME '09:55:00')::timestamptz, 25, 25, 'completed', 'Sent all missing docs.', true),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, (CURRENT_DATE - 2 + TIME '10:30:00')::timestamptz, (CURRENT_DATE - 2 + TIME '10:55:00')::timestamptz, 25, 25, 'completed', 'Reviewed return draft.', true)
ON CONFLICT DO NOTHING;

-- Sample avoidance logs
INSERT INTO public.avoidance_logs (user_id, date, avoided_task, substitute_behavior, trigger_category, emotion_state, time_of_day, note) VALUES
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, 'Review bank statements', 'Reorganized Notion workspace', 'system-redesign', 'anxious', 'afternoon', 'Felt overwhelmed by the number of transactions'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, 'Call accountant', 'Scrolled Twitter for 30 min', 'dread', 'ashamed', 'morning', 'Kept putting it off'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 3, 'Open tax folder', 'Researched new productivity apps', 'input-seeking', 'scattered', 'morning', 'Classic avoidance pattern')
ON CONFLICT DO NOTHING;

-- Sample evening check-ins
INSERT INTO public.evening_checkins (user_id, date, physical_energy, mental_clarity, anxiety_tension, shame_self_attack, did_start, did_finish_ugly_thing, did_protect_first_block, what_helped, what_derailed) VALUES
('YOUR_USER_ID_HERE', CURRENT_DATE - 1, 2, 2, 3, 3, true, true, true, 'Timer helped. Having a clear Must task.', 'Inbox checking after lunch broke the flow.'),
('YOUR_USER_ID_HERE', CURRENT_DATE - 2, 3, 3, 2, 2, true, true, true, 'Morning protocol. Body doubling with partner.', 'Nothing major — solid day.')
ON CONFLICT (user_id, date) DO NOTHING;
