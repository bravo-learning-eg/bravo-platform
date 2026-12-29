-- بيانات تجريبية للعرض على طبقة التشغيل
insert into rt_enrollments (user_id, course_id, term_id, active, method, at) values
    ((select id from rt_users where email = 'student@bravo.app'), 'social-p1-t1', 't1', true, 'center', now() - interval '2 days'),
    ((select id from rt_users where email = 'sara@bravo.app'), 'social-p2-t1', 't1', false, 'vodafone', now() - interval '1 day')
on conflict (user_id, course_id) do update set active = excluded.active, method = excluded.method;

update rt_users set device_id = 'seed-device-a', pending_device = 'seed-device-b',
       suspended = true, suspended_at = now() - interval '5 hours',
       last_login = now() - interval '6 hours'
 where email = 'sara@bravo.app';

update rt_users set last_login = now() - interval '3 hours' where email = 'student@bravo.app';

insert into rt_results (id, user_id, course_id, lesson_id, lesson, score, total, at) values
    ('r-1', (select id from rt_users where email = 'student@bravo.app'), 'social-p1-t1', 'l1', 'الموقع الفلكي والجغرافي', 3, 4, now() - interval '2 hours'),
    ('r-2', (select id from rt_users where email = 'sara@bravo.app'), 'social-p2-t1', 'l4', 'الغلاف الصخري والزلازل', 2, 4, now() - interval '7 hours')
on conflict (id) do nothing;

insert into rt_attempts (id, user_id, kind, exam_id, lesson_id, title, answers, score, total, at, by_topic) values
    ('a-1', (select id from rt_users where email = 'student@bravo.app'), 'practice', null, 'l1', 'تدريب: الموقع الفلكي والجغرافي', '{"l1q1":0,"l1q2":0,"l1q3":0}', 3, 3, now() - interval '2 hours 10 minutes', '{"k2":{"c":2,"n":2},"k8":{"c":1,"n":1}}'),
    ('a-2', (select id from rt_users where email = 'student@bravo.app'), 'practice', null, 'l2', 'تدريب: قراءة الخريطة والرموز', '{"l2q1":0,"l2q2":1,"l2q3":0}', 2, 3, now() - interval '100 minutes', '{"k1":{"c":2,"n":3}}'),
    ('a-3', (select id from rt_users where email = 'student@bravo.app'), 'exam', 'x1', null, 'امتحان شامل - الوحدتين الأولى والتانية', '{}', 13, 20, now() - interval '80 minutes', '{"k1":{"c":3,"n":5},"k2":{"c":4,"n":4},"k3":{"c":1,"n":4},"k4":{"c":2,"n":2},"k5":{"c":2,"n":3},"k8":{"c":1,"n":2}}'),
    ('a-4', (select id from rt_users where email = 'student@bravo.app'), 'practice', null, 'l5', 'تدريب: المناخ والعناصر', '{"l5q1":0,"l5q2":1,"l5q3":0}', 2, 3, now() - interval '60 minutes', '{"k4":{"c":1,"n":1},"k3":{"c":1,"n":2}}')
on conflict (id) do nothing;

insert into rt_progress (user_id, lesson_id, seconds, answered, updated_at) values
    ((select id from rt_users where email = 'student@bravo.app'), 'l1', 1080, '{"l1q1":0,"l1q2":0,"l1q3":0}', now() - interval '2 hours'),
    ((select id from rt_users where email = 'student@bravo.app'), 'l2', 900, '{"l2q1":0,"l2q2":1,"l2q3":0}', now() - interval '100 minutes'),
    ((select id from rt_users where email = 'student@bravo.app'), 'l3', 400, '{}', now() - interval '90 minutes')
on conflict (user_id, lesson_id) do update set seconds = excluded.seconds, answered = excluded.answered;

insert into rt_payments (id, user_id, method, amount, ref, status, at) values
    ('p-1', (select id from rt_users where email = 'sara@bravo.app'), 'vodafone', 150, 'VF-8842139', 'pending', now() - interval '1 day')
on conflict (id) do nothing;

insert into rt_consents (id, user_id, name, at, ip, device, version) values
    ('c-1', (select id from rt_users where email = 'sara@bravo.app'), 'سارة أحمد', now() - interval '1 day', '156.160.12.34', 'BRAVO-ICEA', 'نسخة ١.١ - ٢٩ ديسمبر ٢٠٢٦')
on conflict (id) do nothing;

update rt_codes set used_by = (select id from rt_users where email = 'student@bravo.app'), used_at = now() - interval '2 days'
 where code = 'BRAVO-2026-DEMO';
