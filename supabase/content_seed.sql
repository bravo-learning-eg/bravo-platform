-- نقل المحتوى الدراسي من الملف الثابت إلى جداول المحتوى
alter table academic_stages add column if not exists slug text unique;
alter table academic_grades add column if not exists slug text unique;
alter table subjects add column if not exists slug text unique;
alter table academic_terms add column if not exists slug text unique;
alter table courses add column if not exists slug text unique;
alter table units add column if not exists slug text unique;
alter table lessons add column if not exists slug text unique;
alter table lessons add column if not exists points text[] not null default '{}';
alter table topics add column if not exists slug text unique;
alter table questions add column if not exists slug text unique;
alter table quizzes add column if not exists slug text unique;

update academic_stages set slug = 'prep' where id = '11111111-1111-1111-1111-111111111111';
update academic_grades set slug = 'p1' where id = '22222222-2222-2222-2222-222222222222';
update subjects set slug = 'social' where id = '33333333-3333-3333-3333-333333333333';
update academic_terms set slug = 't1' where id = '44444444-4444-4444-4444-444444444444';
update courses set slug = 'social-p1-t1' where id = '55555555-5555-5555-5555-555555555555';

-- الطالب لازم يقرأ الأسئلة المنشورة عشان يحل التدريبات والامتحانات
drop policy if exists questions_read_published on questions;
create policy questions_read_published on questions for select using (status = 'published');
drop policy if exists options_read_published on question_options;
create policy options_read_published on question_options for select using (
    exists (select 1 from questions q where q.id = question_id and q.status = 'published')
);
drop policy if exists question_topics_read on question_topics;
create policy question_topics_read on question_topics for select using (true);


-- المهارات

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k1', 'قراءة الخرائط')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k2', 'تحديد المواقع')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k3', 'تفسير الظواهر الطبيعية')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k4', 'فهم المصطلحات')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k5', 'تحليل السبب والنتيجة')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k6', 'المقارنة التاريخية')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k7', 'قراءة الجداول والأرقام')
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name) values
    ((select id from courses where slug = 'social-p1-t1'), 'k8', 'الاستنتاج')
on conflict (slug) do update set name = excluded.name;

insert into units (course_id, slug, title, sort_order) values
    ((select id from courses where slug = 'social-p1-t1'), 'u1', 'الوحدة الأولى: الموقع والمساحة', 1)
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u1'), 'l1', 'الموقع الفلكي والجغرافي', 'الموقع الفلكي بيتحدد بخطوط الطول ودوائر العرض، والموقع الجغرافي بيتحدد بالنسبة لليابس والمياه والدول اللي حوالينا.', 1, 18, true, array['الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.', 'الموقع الجغرافي = مكان الدولة بالنسبة لما حولها.', 'مصر في قلب العالم القديم وبين ثلاث قارات.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u1'), 'l2', 'قراءة الخريطة والرموز', 'الخريطة بتحتاج مفتاح يشرح رموزها، ومقياس رسم يحوّل المسافة على الورق لمسافة حقيقية.', 2, 22, true, array['مفتاح الخريطة بيشرح معنى كل رمز.', 'مقياس الرسم بيحوّل السنتيمتر لمسافة حقيقية.', 'شمال الخريطة هو الاتجاه الافتراضي.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u1'), 'l3', 'أهمية موقع مصر', 'موقع مصر بين قارات ثلاث وبحرين خلّى لها دور تجاري وحضاري كبير من قديم الزمن.', 3, 16, true, array['بتصل بين البحر المتوسط والبحر الأحمر.', 'قناة السويس أهم ممر ملاحي في العالم.', 'موقعها وسط العالم القديم سهّل التجارة.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into units (course_id, slug, title, sort_order) values
    ((select id from courses where slug = 'social-p1-t1'), 'u2', 'الوحدة الثانية: الجغرافيا الطبيعية', 2)
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u2'), 'l4', 'التضاريس وأشكال سطح الأرض', 'التضاريس هي أشكال سطح الأرض: جبال، هضاب، سهول، وأحواض، وكل شكل له تأثير على حياة السكان.', 1, 20, true, array['السهول أسهل مكان للزراعة والسكن.', 'الهضاب أراضي مرتفعة ومستوية.', 'الجبال بتأثر على المناخ والمياه.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u2'), 'l5', 'المناخ والعناصر', 'عناصر المناخ هي الحرارة والضغط والرياح والأمطار، وكل عنصر بيتأثر بالموقع وخطوط العرض.', 2, 19, true, array['الحرارة تقل كل ما بعدنا عن خط الاستواء.', 'الضغط الجوي بيفسّر اتجاه الرياح.', 'الأمطار بتحتاج بخار ماء وتكاثف.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u2'), 'l6', 'المياه والأنهار', 'نهر النيل هو شريان الحياة في مصر، ومياهه بتيجي من الهضبة الإثيوبية وبحيرة فيكتوريا.', 3, 17, true, array['النيل أطول أنهار العالم تقريبًا.', 'الفيضان بيخصّب الأرض.', 'السد العالي نظّم تدفق المياه.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into units (course_id, slug, title, sort_order) values
    ((select id from courses where slug = 'social-p1-t1'), 'u3', 'الوحدة الثالثة: التاريخ المصري القديم', 3)
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u3'), 'l7', 'الحضارة المصرية القديمة', 'الحضارة المصرية قامت على ضفاف النيل، وظهر فيها الكتابة الهيروغليفية والدولة المركزية.', 1, 21, true, array['الكتابة الهيروغليفية من أقدم الكتابات.', 'الوحدة بين القطرين بدأت على يد مينا.', 'الزراعة كانت أساس الاقتصاد.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

insert into lessons (unit_id, slug, title, description, sort_order, estimated_minutes, is_published, points) values
    ((select id from units where slug = 'u3'), 'l8', 'مقارنة الأسرات والعصور', 'العصور المصرية القديمة اتقسمت: الدولة القديمة، الوسطى، الحديثة، وكل عصر له إنجازاته.', 2, 18, true, array['الدولة القديمة: الأهرامات.', 'الدولة الوسطى: تنظيم الري.', 'الدولة الحديثة: الإمبراطورية والفتوحات.']::text[])
on conflict (slug) do update set title = excluded.title, description = excluded.description, estimated_minutes = excluded.estimated_minutes, points = excluded.points, is_published = true;

-- أسئلة التدريبات

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q1', 'الموقع الفلكي بيتحدد بـ:', 'mcq', 'easy', 'الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'خطوط الطول ودوائر العرض', true, 0 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المساحة الكلية', false, 1 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عدد السكان', false, 2 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q1' and t.slug = 'k2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q2', 'الموقع الجغرافي معناه مكان الدولة بالنسبة لليابس والمياه والدول اللي حواليها.', 'tf', 'easy', 'ده تعريف الموقع الجغرافي بالظبط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q2' and t.slug = 'k2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q3', 'مصر بتتحط في قلب العالم القديم لأنها:', 'mcq', 'medium', 'موقع مصر بين آسيا وأفريقيا وأوروبا هو اللي بيديها أهمية الاتصال.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'بتصل بين ثلاث قارات', true, 0 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أكبر دولة في أفريقيا', false, 1 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عندها أطول نهر', false, 2 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q3' and t.slug = 'k8'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q1', 'الجزء اللي بيشرح معنى الرموز على الخريطة اسمه:', 'mcq', 'easy', 'مفتاح الخريطة هو اللي بيشرح الرموز.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مفتاح الخريطة', true, 0 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مقياس الرسم', false, 1 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عنوان الخريطة', false, 2 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q1' and t.slug = 'k1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q2', 'لو مقياس الرسم 1 سم = 10 كم، ومسافة على الخريطة 4 سم، تبقى المسافة الحقيقية:', 'mcq', 'medium', '4 × 10 = 40 كم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '40 كم', true, 0 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '4 كم', false, 1 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '14 كم', false, 2 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q2' and t.slug = 'k1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q3', 'الاتجاه الافتراضي لأعلى الخريطة هو الشمال.', 'tf', 'easy', 'اتفق عليها في رسم الخرائط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q3' and t.slug = 'k1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q1', 'الممر المائي اللي بيربط البحر المتوسط بالبحر الأحمر:', 'mcq', 'easy', 'قناة السويس هي الرابط بين البحرين.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قناة السويس', true, 0 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مضيق جبل طارق', false, 1 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', false, 2 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q1' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q2', 'أهم نتيجة لموقع مصر بين القارات:', 'mcq', 'medium', 'الموقع وسط العالم القديم سهّل التجارة.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهولة التجارة والاتصال', true, 0 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'كثرة الأمطار', false, 1 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قلة السكان', false, 2 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q2' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q3', 'موقع مصر بيأثر على أهميتها التجارية.', 'tf', 'easy', 'الموقع بيحدد الممرات والطرق التجارية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q3' and t.slug = 'k8'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q1', 'الأرض المرتفعة والمستوية تسمى:', 'mcq', 'easy', 'الهضبة مرتفعة وسطحها مستوي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'هضبة', true, 0 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهل', false, 1 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'وادي', false, 2 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q1' and t.slug = 'k4'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q2', 'أنسب شكل تضاريس للزراعة:', 'mcq', 'easy', 'السهول فيها تربة ومياه أسهل.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السهول', true, 0 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الجبال', false, 1 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهضاب', false, 2 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q2' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q3', 'التضاريس مالهاش تأثير على توزيع السكان.', 'tf', 'medium', 'التضاريس بتأثر على السكن والزراعة والمواصلات.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', false, 0 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', true, 1 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q3' and t.slug = 'k8'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q1', 'من عناصر المناخ:', 'mcq', 'easy', 'دي العناصر الأساسية للمناخ.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الحرارة والرياح والأمطار', true, 0 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'التربة والصخور', false, 1 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السكان والمدن', false, 2 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q1' and t.slug = 'k4'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q2', 'الحرارة بتقل كل ما اتجهنا:', 'mcq', 'medium', 'خطوط العرض بتحدد كمية الإشعاع.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو القطبين', true, 0 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو خط الاستواء', false, 1 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو الشرق', false, 2 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q2' and t.slug = 'k3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q3', 'الرياح بتحركها فروق الضغط الجوي.', 'tf', 'medium', 'الهواء بيتحرك من الضغط العالي للواطي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q3' and t.slug = 'k3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q1', 'أهم مصدر للمياه العذبة في مصر:', 'mcq', 'easy', 'النيل هو المصدر الرئيسي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', true, 0 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'البحر المتوسط', false, 1 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الأمطار', false, 2 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q1' and t.slug = 'k4'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q2', 'أهم فايدة لفيضان النيل زمان:', 'mcq', 'medium', 'الطمي كان بيخصّب الأرض.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تخصيب التربة', true, 0 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'زيادة الملوحة', false, 1 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تجفيف الأراضي', false, 2 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q2' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q3', 'السد العالي ساعد في تنظيم تدفق المياه على مدار السنة.', 'tf', 'medium', 'السد خزّن المياه ونظّم الصرف.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q3' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q1', 'الكتابة المصرية القديمة تسمى:', 'mcq', 'easy', 'الهيروغليفية هي كتابة المصري القديم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهيروغليفية', true, 0 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المسمارية', false, 1 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'اللاتينية', false, 2 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q1' and t.slug = 'k4'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q2', 'اللي وحّد القطرين في مصر القديمة:', 'mcq', 'medium', 'مينا وحّد الوجهين القبلي والبحري.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مينا', true, 0 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'رمسيس الثاني', false, 1 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أحمس', false, 2 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q2' and t.slug = 'k6'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q3', 'الزراعة كانت أساس اقتصاد مصر القديمة.', 'tf', 'easy', 'النيل والزراعة كانوا أساس الاقتصاد.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l7q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l7q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q3' and t.slug = 'k5'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l8'), 'l8q1', 'الأهرامات بترجع لعصر:', 'mcq', 'medium', 'الأهرامات من إنجازات الدولة القديمة.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الدولة القديمة', true, 0 from questions q
    where q.slug = 'l8q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الدولة الحديثة', false, 1 from questions q
    where q.slug = 'l8q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'العصر اليوناني', false, 2 from questions q
    where q.slug = 'l8q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l8q1' and t.slug = 'k6'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l8'), 'l8q2', 'أهم ما اتميّزت بيه الدولة الحديثة:', 'mcq', 'medium', 'الدولة الحديثة فيها توسع عسكري كبير.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الفتوحات والإمبراطورية', true, 0 from questions q
    where q.slug = 'l8q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'بناء الأهرامات', false, 1 from questions q
    where q.slug = 'l8q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'اختراع الكتابة', false, 2 from questions q
    where q.slug = 'l8q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l8q2' and t.slug = 'k6'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l8'), 'l8q3', 'تنظيم الري من إنجازات الدولة الوسطى.', 'tf', 'hard', 'الدولة الوسطى اهتمت بمشاريع الري.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l8q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l8q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l8q3' and t.slug = 'k6'
on conflict do nothing;

-- اختبارات التدريب والامتحانات

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l1', 'تدريب: الموقع الفلكي والجغرافي', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l1'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l1' and q.slug = 'l1q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l1' and q.slug = 'l1q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l1' and q.slug = 'l1q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l2', 'تدريب: قراءة الخريطة والرموز', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l2'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l2' and q.slug = 'l2q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l2' and q.slug = 'l2q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l2' and q.slug = 'l2q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l3', 'تدريب: أهمية موقع مصر', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l3'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l3' and q.slug = 'l3q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l3' and q.slug = 'l3q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l3' and q.slug = 'l3q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l4', 'تدريب: التضاريس وأشكال سطح الأرض', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l4'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l4' and q.slug = 'l4q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l4' and q.slug = 'l4q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l4' and q.slug = 'l4q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l5', 'تدريب: المناخ والعناصر', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l5'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l5' and q.slug = 'l5q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l5' and q.slug = 'l5q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l5' and q.slug = 'l5q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l6', 'تدريب: المياه والأنهار', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l6'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l6' and q.slug = 'l6q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l6' and q.slug = 'l6q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l6' and q.slug = 'l6q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l7', 'تدريب: الحضارة المصرية القديمة', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l7'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l7' and q.slug = 'l7q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l7' and q.slug = 'l7q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l7' and q.slug = 'l7q3'
on conflict do nothing;

insert into quizzes (course_id, lesson_id, slug, title, quiz_type, is_published, total_points, duration_minutes)
select c.id, l.id, 'practice-l8', 'تدريب: مقارنة الأسرات والعصور', 'practice', true, 3, null
from courses c, lessons l where c.slug = 'social-p1-t1' and l.slug = 'l8'
on conflict (slug) do update set title = excluded.title;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'practice-l8' and q.slug = 'l8q1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'practice-l8' and q.slug = 'l8q2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'practice-l8' and q.slug = 'l8q3'
on conflict do nothing;

insert into quizzes (course_id, slug, title, quiz_type, is_published, total_points, duration_minutes, pass_percentage, attempts_allowed)
select c.id, 'exam-x1', 'امتحان شامل - الوحدتين الأولى والتانية', 'mock_exam', true, 20, 30, 50, 2
from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, duration_minutes = excluded.duration_minutes;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q1', 'الموقع الفلكي بيتحدد بـ:', 'mcq', 'easy', 'الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'خطوط الطول ودوائر العرض', true, 0 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المساحة الكلية', false, 1 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عدد السكان', false, 2 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q1' and t.slug = 'k2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l1q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q2', 'الموقع الجغرافي معناه مكان الدولة بالنسبة لليابس والمياه والدول اللي حواليها.', 'tf', 'easy', 'ده تعريف الموقع الجغرافي بالظبط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q2' and t.slug = 'k2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l1q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q3', 'مصر بتتحط في قلب العالم القديم لأنها:', 'mcq', 'medium', 'موقع مصر بين آسيا وأفريقيا وأوروبا هو اللي بيديها أهمية الاتصال.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'بتصل بين ثلاث قارات', true, 0 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أكبر دولة في أفريقيا', false, 1 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عندها أطول نهر', false, 2 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l1q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q1', 'الجزء اللي بيشرح معنى الرموز على الخريطة اسمه:', 'mcq', 'easy', 'مفتاح الخريطة هو اللي بيشرح الرموز.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مفتاح الخريطة', true, 0 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مقياس الرسم', false, 1 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عنوان الخريطة', false, 2 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q1' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 3 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l2q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q2', 'لو مقياس الرسم 1 سم = 10 كم، ومسافة على الخريطة 4 سم، تبقى المسافة الحقيقية:', 'mcq', 'medium', '4 × 10 = 40 كم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '40 كم', true, 0 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '4 كم', false, 1 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '14 كم', false, 2 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q2' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 4 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l2q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q3', 'الاتجاه الافتراضي لأعلى الخريطة هو الشمال.', 'tf', 'easy', 'اتفق عليها في رسم الخرائط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q3' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 5 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l2q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q1', 'الممر المائي اللي بيربط البحر المتوسط بالبحر الأحمر:', 'mcq', 'easy', 'قناة السويس هي الرابط بين البحرين.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قناة السويس', true, 0 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مضيق جبل طارق', false, 1 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', false, 2 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q1' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 6 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l3q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q2', 'أهم نتيجة لموقع مصر بين القارات:', 'mcq', 'medium', 'الموقع وسط العالم القديم سهّل التجارة.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهولة التجارة والاتصال', true, 0 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'كثرة الأمطار', false, 1 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قلة السكان', false, 2 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 7 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l3q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q3', 'موقع مصر بيأثر على أهميتها التجارية.', 'tf', 'easy', 'الموقع بيحدد الممرات والطرق التجارية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 8 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l3q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q1', 'الأرض المرتفعة والمستوية تسمى:', 'mcq', 'easy', 'الهضبة مرتفعة وسطحها مستوي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'هضبة', true, 0 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهل', false, 1 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'وادي', false, 2 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 9 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l4q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q2', 'أنسب شكل تضاريس للزراعة:', 'mcq', 'easy', 'السهول فيها تربة ومياه أسهل.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السهول', true, 0 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الجبال', false, 1 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهضاب', false, 2 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 10 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l4q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q3', 'التضاريس مالهاش تأثير على توزيع السكان.', 'tf', 'medium', 'التضاريس بتأثر على السكن والزراعة والمواصلات.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', false, 0 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', true, 1 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 11 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l4q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q1', 'من عناصر المناخ:', 'mcq', 'easy', 'دي العناصر الأساسية للمناخ.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الحرارة والرياح والأمطار', true, 0 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'التربة والصخور', false, 1 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السكان والمدن', false, 2 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 12 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l5q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q2', 'الحرارة بتقل كل ما اتجهنا:', 'mcq', 'medium', 'خطوط العرض بتحدد كمية الإشعاع.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو القطبين', true, 0 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو خط الاستواء', false, 1 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو الشرق', false, 2 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q2' and t.slug = 'k3'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 13 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l5q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q3', 'الرياح بتحركها فروق الضغط الجوي.', 'tf', 'medium', 'الهواء بيتحرك من الضغط العالي للواطي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q3' and t.slug = 'k3'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 14 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l5q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q1', 'أهم مصدر للمياه العذبة في مصر:', 'mcq', 'easy', 'النيل هو المصدر الرئيسي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', true, 0 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'البحر المتوسط', false, 1 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الأمطار', false, 2 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 15 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l6q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q2', 'أهم فايدة لفيضان النيل زمان:', 'mcq', 'medium', 'الطمي كان بيخصّب الأرض.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تخصيب التربة', true, 0 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'زيادة الملوحة', false, 1 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تجفيف الأراضي', false, 2 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 16 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l6q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q3', 'السد العالي ساعد في تنظيم تدفق المياه على مدار السنة.', 'tf', 'medium', 'السد خزّن المياه ونظّم الصرف.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q3' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 17 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l6q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q1', 'الكتابة المصرية القديمة تسمى:', 'mcq', 'easy', 'الهيروغليفية هي كتابة المصري القديم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهيروغليفية', true, 0 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المسمارية', false, 1 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'اللاتينية', false, 2 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 18 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l7q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q2', 'اللي وحّد القطرين في مصر القديمة:', 'mcq', 'medium', 'مينا وحّد الوجهين القبلي والبحري.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مينا', true, 0 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'رمسيس الثاني', false, 1 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أحمس', false, 2 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q2' and t.slug = 'k6'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 19 from quizzes z, questions q
where z.slug = 'exam-x1' and q.slug = 'l7q2'
on conflict do nothing;

insert into quizzes (course_id, slug, title, quiz_type, is_published, total_points, duration_minutes, pass_percentage, attempts_allowed)
select c.id, 'exam-x2', 'امتحان شامل - الترم كامل', 'mock_exam', true, 20, 30, 50, 2
from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, duration_minutes = excluded.duration_minutes;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q1', 'الموقع الفلكي بيتحدد بـ:', 'mcq', 'easy', 'الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'خطوط الطول ودوائر العرض', true, 0 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المساحة الكلية', false, 1 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عدد السكان', false, 2 from questions q
    where q.slug = 'l1q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q1' and t.slug = 'k2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 0 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l1q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q2', 'الموقع الجغرافي معناه مكان الدولة بالنسبة لليابس والمياه والدول اللي حواليها.', 'tf', 'easy', 'ده تعريف الموقع الجغرافي بالظبط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l1q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q2' and t.slug = 'k2'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 1 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l1q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l1'), 'l1q3', 'مصر بتتحط في قلب العالم القديم لأنها:', 'mcq', 'medium', 'موقع مصر بين آسيا وأفريقيا وأوروبا هو اللي بيديها أهمية الاتصال.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'بتصل بين ثلاث قارات', true, 0 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أكبر دولة في أفريقيا', false, 1 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عندها أطول نهر', false, 2 from questions q
    where q.slug = 'l1q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l1q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 2 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l1q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q1', 'الجزء اللي بيشرح معنى الرموز على الخريطة اسمه:', 'mcq', 'easy', 'مفتاح الخريطة هو اللي بيشرح الرموز.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مفتاح الخريطة', true, 0 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مقياس الرسم', false, 1 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'عنوان الخريطة', false, 2 from questions q
    where q.slug = 'l2q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q1' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 3 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l2q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q2', 'لو مقياس الرسم 1 سم = 10 كم، ومسافة على الخريطة 4 سم، تبقى المسافة الحقيقية:', 'mcq', 'medium', '4 × 10 = 40 كم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '40 كم', true, 0 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '4 كم', false, 1 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, '14 كم', false, 2 from questions q
    where q.slug = 'l2q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q2' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 4 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l2q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l2'), 'l2q3', 'الاتجاه الافتراضي لأعلى الخريطة هو الشمال.', 'tf', 'easy', 'اتفق عليها في رسم الخرائط.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l2q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l2q3' and t.slug = 'k1'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 5 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l2q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q1', 'الممر المائي اللي بيربط البحر المتوسط بالبحر الأحمر:', 'mcq', 'easy', 'قناة السويس هي الرابط بين البحرين.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قناة السويس', true, 0 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مضيق جبل طارق', false, 1 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', false, 2 from questions q
    where q.slug = 'l3q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q1' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 6 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l3q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q2', 'أهم نتيجة لموقع مصر بين القارات:', 'mcq', 'medium', 'الموقع وسط العالم القديم سهّل التجارة.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهولة التجارة والاتصال', true, 0 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'كثرة الأمطار', false, 1 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'قلة السكان', false, 2 from questions q
    where q.slug = 'l3q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 7 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l3q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l3'), 'l3q3', 'موقع مصر بيأثر على أهميتها التجارية.', 'tf', 'easy', 'الموقع بيحدد الممرات والطرق التجارية.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l3q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l3q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 8 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l3q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q1', 'الأرض المرتفعة والمستوية تسمى:', 'mcq', 'easy', 'الهضبة مرتفعة وسطحها مستوي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'هضبة', true, 0 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'سهل', false, 1 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'وادي', false, 2 from questions q
    where q.slug = 'l4q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 9 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l4q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q2', 'أنسب شكل تضاريس للزراعة:', 'mcq', 'easy', 'السهول فيها تربة ومياه أسهل.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السهول', true, 0 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الجبال', false, 1 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهضاب', false, 2 from questions q
    where q.slug = 'l4q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 10 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l4q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l4'), 'l4q3', 'التضاريس مالهاش تأثير على توزيع السكان.', 'tf', 'medium', 'التضاريس بتأثر على السكن والزراعة والمواصلات.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', false, 0 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', true, 1 from questions q
    where q.slug = 'l4q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l4q3' and t.slug = 'k8'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 11 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l4q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q1', 'من عناصر المناخ:', 'mcq', 'easy', 'دي العناصر الأساسية للمناخ.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الحرارة والرياح والأمطار', true, 0 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'التربة والصخور', false, 1 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'السكان والمدن', false, 2 from questions q
    where q.slug = 'l5q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 12 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l5q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q2', 'الحرارة بتقل كل ما اتجهنا:', 'mcq', 'medium', 'خطوط العرض بتحدد كمية الإشعاع.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو القطبين', true, 0 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو خط الاستواء', false, 1 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نحو الشرق', false, 2 from questions q
    where q.slug = 'l5q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q2' and t.slug = 'k3'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 13 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l5q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l5'), 'l5q3', 'الرياح بتحركها فروق الضغط الجوي.', 'tf', 'medium', 'الهواء بيتحرك من الضغط العالي للواطي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l5q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l5q3' and t.slug = 'k3'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 14 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l5q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q1', 'أهم مصدر للمياه العذبة في مصر:', 'mcq', 'easy', 'النيل هو المصدر الرئيسي.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'نهر النيل', true, 0 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'البحر المتوسط', false, 1 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الأمطار', false, 2 from questions q
    where q.slug = 'l6q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 15 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l6q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q2', 'أهم فايدة لفيضان النيل زمان:', 'mcq', 'medium', 'الطمي كان بيخصّب الأرض.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تخصيب التربة', true, 0 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'زيادة الملوحة', false, 1 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'تجفيف الأراضي', false, 2 from questions q
    where q.slug = 'l6q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q2' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 16 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l6q2'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l6'), 'l6q3', 'السد العالي ساعد في تنظيم تدفق المياه على مدار السنة.', 'tf', 'medium', 'السد خزّن المياه ونظّم الصرف.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'صح', true, 0 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'غلط', false, 1 from questions q
    where q.slug = 'l6q3'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l6q3' and t.slug = 'k5'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 17 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l6q3'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q1', 'الكتابة المصرية القديمة تسمى:', 'mcq', 'easy', 'الهيروغليفية هي كتابة المصري القديم.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'الهيروغليفية', true, 0 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'المسمارية', false, 1 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'اللاتينية', false, 2 from questions q
    where q.slug = 'l7q1'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q1' and t.slug = 'k4'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 18 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l7q1'
on conflict do nothing;

insert into questions (lesson_id, slug, question_text, question_type, difficulty, explanation, status) values
    ((select id from lessons where slug = 'l7'), 'l7q2', 'اللي وحّد القطرين في مصر القديمة:', 'mcq', 'medium', 'مينا وحّد الوجهين القبلي والبحري.', 'published')
on conflict (slug) do update set question_text = excluded.question_text, explanation = excluded.explanation;
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'مينا', true, 0 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 0);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'رمسيس الثاني', false, 1 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 1);
insert into question_options (question_id, option_text, is_correct, sort_order)
    select q.id, 'أحمس', false, 2 from questions q
    where q.slug = 'l7q2'
      and not exists (select 1 from question_options o where o.question_id = q.id and o.sort_order = 2);
insert into question_topics (question_id, topic_id)
    select q.id, t.id from questions q, topics t
    where q.slug = 'l7q2' and t.slug = 'k6'
on conflict do nothing;

insert into quiz_questions (quiz_id, question_id, sort_order)
select z.id, q.id, 19 from quizzes z, questions q
where z.slug = 'exam-x2' and q.slug = 'l7q2'
on conflict do nothing;