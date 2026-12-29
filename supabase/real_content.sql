-- محتوى حقيقي من قناة مستر سوشيال (يوتيوب ستوديو)
-- 3 صفوف × 4 وحدات × دروسهم بالترتيب، والدروس المجدولة مخفية لحد ما تتنشر.

-- صفوف تانية وتالتة إعدادي
insert into academic_grades (stage_id, slug, name, sort_order) values
    ('11111111-1111-1111-1111-111111111111', 'p2', 'الصف الثاني الإعدادي', 2),
    ('11111111-1111-1111-1111-111111111111', 'p3', 'الصف الثالث الإعدادي', 3)
on conflict (slug) do nothing;

-- جدول ربط الدروس بالمهارات
create table if not exists lesson_topics (
    lesson_id uuid not null references lessons(id) on delete cascade,
    topic_id uuid not null references topics(id) on delete cascade,
    primary key (lesson_id, topic_id)
);
alter table lesson_topics enable row level security;
drop policy if exists lesson_topics_read on lesson_topics;
create policy lesson_topics_read on lesson_topics for select using (true);
drop policy if exists lesson_topics_write on lesson_topics;
create policy lesson_topics_write on lesson_topics for all using (is_staff()) with check (is_staff());
grant select on lesson_topics to anon, authenticated;
grant insert, update, delete on lesson_topics to authenticated;

-- المقررات


insert into courses (title, grade_id, subject_id, term_id, slug, status, description)
select 'الدراسات الاجتماعية - أولى إعدادي', g.id, s.id, t.id, 'social-p1-t1', 'published', 'الصف الأول الإعدادي - الترم الأول'
from academic_grades g, subjects s, academic_terms t
where g.slug = 'p1' and s.slug = 'social' and t.slug = 't1'
on conflict (slug) do update set title = excluded.title, status = 'published';

insert into courses (title, grade_id, subject_id, term_id, slug, status, description)
select 'الدراسات الاجتماعية - تانية إعدادي', g.id, s.id, t.id, 'social-p2-t1', 'published', 'الصف الثاني الإعدادي - الترم الأول'
from academic_grades g, subjects s, academic_terms t
where g.slug = 'p2' and s.slug = 'social' and t.slug = 't1'
on conflict (slug) do update set title = excluded.title, status = 'published';

insert into courses (title, grade_id, subject_id, term_id, slug, status, description)
select 'الدراسات الاجتماعية - تالتة إعدادي', g.id, s.id, t.id, 'social-p3-t1', 'published', 'الصف الثالث الإعدادي - الترم الأول'
from academic_grades g, subjects s, academic_terms t
where g.slug = 'p3' and s.slug = 'social' and t.slug = 't1'
on conflict (slug) do update set title = excluded.title, status = 'published';


-- تنظيف محتوى المقررات التلاتة قبل إدخال المحتوى الحقيقي
delete from units where course_id in (
    select id from courses where slug in ('social-p1-t1', 'social-p2-t1', 'social-p3-t1')
);
delete from topics where course_id in (
    select id from courses where slug in ('social-p1-t1', 'social-p2-t1', 'social-p3-t1')
);
delete from resources where course_id in (
    select id from courses where slug in ('social-p1-t1', 'social-p2-t1', 'social-p3-t1')
);


insert into topics (course_id, slug, name)
select c.id, 'p1-k1', 'قراءة الخرائط' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k2', 'تحديد المواقع' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k3', 'تفسير الظواهر الطبيعية' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k4', 'فهم المصطلحات' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k5', 'تحليل السبب والنتيجة' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k6', 'المقارنة التاريخية' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k7', 'قراءة الجداول والأرقام' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p1-k8', 'الاستنتاج' from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k1', 'قراءة الخرائط' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k2', 'تحديد المواقع' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k3', 'تفسير الظواهر الطبيعية' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k4', 'فهم المصطلحات' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k5', 'تحليل السبب والنتيجة' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k6', 'المقارنة التاريخية' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k7', 'قراءة الجداول والأرقام' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p2-k8', 'الاستنتاج' from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k1', 'قراءة الخرائط' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k2', 'تحديد المواقع' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k3', 'تفسير الظواهر الطبيعية' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k4', 'فهم المصطلحات' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k5', 'تحليل السبب والنتيجة' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k6', 'المقارنة التاريخية' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k7', 'قراءة الجداول والأرقام' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into topics (course_id, slug, name)
select c.id, 'p3-k8', 'الاستنتاج' from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set name = excluded.name;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p1-u1', 'الوحدة الأولى', 1 from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u1-l1', 'قارة إفريقيا (الموقع والكشوف الجغرافية)', 1, 20, true from units u where u.slug = 'p1-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'قارة إفريقيا (الموقع والكشوف الجغرافية)', 'drive', 'https://youtu.be/zvMUJ1YBweM', 1, true
from lessons l where l.slug = 'p1-u1-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u1-l1' and t.slug = 'p1-k1'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u1-l1' and t.slug = 'p1-k2'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u1-l2', 'مظاهر سطح قارة إفريقيا', 2, 20, true from units u where u.slug = 'p1-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'مظاهر سطح قارة إفريقيا', 'drive', 'https://youtu.be/49lwUZPl-cQ', 1, true
from lessons l where l.slug = 'p1-u1-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u1-l2' and t.slug = 'p1-k2'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u1-l2' and t.slug = 'p1-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u1-l3', 'نهر النيل والحضارات القديمة في إفريقيا', 3, 20, true from units u where u.slug = 'p1-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نهر النيل والحضارات القديمة في إفريقيا', 'drive', 'https://youtu.be/Wmm2AN6w_tA', 1, true
from lessons l where l.slug = 'p1-u1-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u1-l3' and t.slug = 'p1-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p1-u2', 'الوحدة الثانية', 2 from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u2-l1', 'المملكة القديمة', 1, 20, true from units u where u.slug = 'p1-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'المملكة القديمة', 'drive', 'https://youtu.be/HnEiUlOEEfM', 1, true
from lessons l where l.slug = 'p1-u2-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u2-l1' and t.slug = 'p1-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u2-l2', 'المملكة الوسطى', 2, 20, true from units u where u.slug = 'p1-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'المملكة الوسطى', 'drive', 'https://youtu.be/8cfcUPPcUS8', 1, true
from lessons l where l.slug = 'p1-u2-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u2-l2' and t.slug = 'p1-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u2-l3', 'المملكة الحديثة', 3, 20, true from units u where u.slug = 'p1-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'المملكة الحديثة', 'drive', 'https://youtu.be/2uyL3HTpsVU', 1, true
from lessons l where l.slug = 'p1-u2-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u2-l3' and t.slug = 'p1-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p1-u3', 'الوحدة الثالثة', 3 from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u3-l1', 'الغابات', 1, 20, true from units u where u.slug = 'p1-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الغابات', 'drive', 'https://youtu.be/PsDEeq9y2Sg', 1, true
from lessons l where l.slug = 'p1-u3-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u3-l1' and t.slug = 'p1-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u3-l2', 'الحشائش والصحاري الحارة', 2, 20, true from units u where u.slug = 'p1-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الحشائش والصحاري الحارة', 'drive', 'https://youtu.be/kNSeD30DpnY', 1, true
from lessons l where l.slug = 'p1-u3-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u3-l2' and t.slug = 'p1-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u3-l3', 'النظم البيئية المائية في إفريقيا', 3, 20, true from units u where u.slug = 'p1-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'النظم البيئية المائية في إفريقيا', 'drive', 'https://youtu.be/9lg2vRAsSH4', 1, true
from lessons l where l.slug = 'p1-u3-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u3-l3' and t.slug = 'p1-k3'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p1-u4', 'الوحدة الرابعة', 4 from courses c where c.slug = 'social-p1-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u4-l1', 'انتشار الإسلام في إفريقيا', 1, 20, true from units u where u.slug = 'p1-u4'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'انتشار الإسلام في إفريقيا', 'drive', 'https://youtu.be/5XXQUSTLa9E', 1, true
from lessons l where l.slug = 'p1-u4-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u4-l1' and t.slug = 'p1-k5'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u4-l1' and t.slug = 'p1-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p1-u4-l2', 'دور مصر الحضاري في قارة إفريقيا', 2, 20, true from units u where u.slug = 'p1-u4'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'دور مصر الحضاري في قارة إفريقيا', 'drive', 'https://youtu.be/-v1vdzE9_eA', 1, true
from lessons l where l.slug = 'p1-u4-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u4-l2' and t.slug = 'p1-k2'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u4-l2' and t.slug = 'p1-k5'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p1-u4-l2' and t.slug = 'p1-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p2-u1', 'الوحدة الأولى', 1 from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u1-l1', 'موقع ومظاهر سطح قارتي آسيا وأوروبا', 1, 20, true from units u where u.slug = 'p2-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'موقع ومظاهر سطح قارتي آسيا وأوروبا', 'drive', 'https://youtu.be/XNKPIGl8_Jk', 1, true
from lessons l where l.slug = 'p2-u1-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u1-l1' and t.slug = 'p2-k2'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u1-l1' and t.slug = 'p2-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u1-l2', 'المعادن ومصادر الطاقة في قارتي آسيا وأوروبا', 2, 20, true from units u where u.slug = 'p2-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'المعادن ومصادر الطاقة في قارتي آسيا وأوروبا', 'drive', 'https://youtu.be/Q3x8kgQpN3Y', 1, true
from lessons l where l.slug = 'p2-u1-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u1-l2' and t.slug = 'p2-k7'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u1-l3', 'تقييم ختامي على الوحدة الأولى', 3, 20, true from units u where u.slug = 'p2-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'تقييم ختامي على الوحدة الأولى', 'drive', 'https://youtu.be/No-RJGjVKG0', 1, true
from lessons l where l.slug = 'p2-u1-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u1-l3' and t.slug = 'p2-k4'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p2-u2', 'الوحدة الثانية', 2 from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u2-l1', 'نماذج للحضارات القديمة بالشرق الأدنى', 1, 20, true from units u where u.slug = 'p2-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نماذج للحضارات القديمة بالشرق الأدنى', 'drive', 'https://youtu.be/KFcGdvRcMmE', 1, true
from lessons l where l.slug = 'p2-u2-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u2-l1' and t.slug = 'p2-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u2-l2', 'نماذج لحضارات بلاد اليمن القديم', 2, 20, true from units u where u.slug = 'p2-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نماذج لحضارات بلاد اليمن القديم', 'drive', 'https://youtu.be/Xe7Obvm6kgU', 1, true
from lessons l where l.slug = 'p2-u2-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u2-l2' and t.slug = 'p2-k4'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u2-l3', 'نماذج للحضارات القديمة بالشرق الأقصى', 3, 20, true from units u where u.slug = 'p2-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نماذج للحضارات القديمة بالشرق الأقصى', 'drive', 'https://youtu.be/HErIVdFnDck', 1, true
from lessons l where l.slug = 'p2-u2-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u2-l3' and t.slug = 'p2-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u2-l4', 'الحضارة الإسلامية', 4, 20, true from units u where u.slug = 'p2-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الحضارة الإسلامية', 'drive', 'https://youtu.be/QC-b6-gk2-4', 1, true
from lessons l where l.slug = 'p2-u2-l4'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u2-l4' and t.slug = 'p2-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p2-u3', 'الوحدة الثالثة', 3 from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u3-l1', 'نُظم الغابات في آسيا وأوروبا', 1, 20, true from units u where u.slug = 'p2-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نُظم الغابات في آسيا وأوروبا', 'drive', 'https://youtu.be/L973Ev-AFSk', 1, true
from lessons l where l.slug = 'p2-u3-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u3-l1' and t.slug = 'p2-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u3-l2', 'نُظم الحشائش والنُظم الصحراوية في آسيا وأوروبا', 2, 20, true from units u where u.slug = 'p2-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'نُظم الحشائش والنُظم الصحراوية في آسيا وأوروبا', 'drive', 'https://youtu.be/QWJ8P5tpcEI', 1, true
from lessons l where l.slug = 'p2-u3-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u3-l2' and t.slug = 'p2-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u3-l3', 'النُّظُم البيئية المائية في آسيا وأوروبا', 3, 20, false from units u where u.slug = 'p2-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'النُّظُم البيئية المائية في آسيا وأوروبا', 'drive', 'https://youtu.be/JZjbF01N7eA', 1, false
from lessons l where l.slug = 'p2-u3-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u3-l3' and t.slug = 'p2-k3'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p2-u4', 'الوحدة الرابعة', 4 from courses c where c.slug = 'social-p2-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p2-u4-l1', 'الحضارة اليونانية', 1, 20, false from units u where u.slug = 'p2-u4'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الحضارة اليونانية', 'drive', 'https://youtu.be/icTHSmEHfZI', 1, false
from lessons l where l.slug = 'p2-u4-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p2-u4-l1' and t.slug = 'p2-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p3-u1', 'الوحدة الأولى', 1 from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u1-l1', 'موقع ومظاهر سطح قارات العالم الجديد', 1, 20, true from units u where u.slug = 'p3-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'موقع ومظاهر سطح قارات العالم الجديد', 'drive', 'https://youtu.be/MLoMAFkK-WU', 1, true
from lessons l where l.slug = 'p3-u1-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l1' and t.slug = 'p3-k2'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l1' and t.slug = 'p3-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u1-l2', 'الحضارات القديمة في الأمريكيتين', 2, 20, true from units u where u.slug = 'p3-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الحضارات القديمة في الأمريكيتين', 'drive', 'https://youtu.be/kJh6Kuhd1FU', 1, true
from lessons l where l.slug = 'p3-u1-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l2' and t.slug = 'p3-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u1-l3', 'الكشوف الجغرافية لقارات العالم الجديد', 3, 20, true from units u where u.slug = 'p3-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الكشوف الجغرافية لقارات العالم الجديد', 'drive', 'https://youtu.be/itpsqJYUkfs', 1, true
from lessons l where l.slug = 'p3-u1-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l3' and t.slug = 'p3-k1'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l3' and t.slug = 'p3-k2'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u1-l4', 'التقييم الختامي على الوحدة الأولى', 4, 20, true from units u where u.slug = 'p3-u1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'التقييم الختامي على الوحدة الأولى', 'drive', 'https://youtu.be/2pe4g-yFRH4', 1, true
from lessons l where l.slug = 'p3-u1-l4'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l4' and t.slug = 'p3-k4'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u1-l4' and t.slug = 'p3-k8'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p3-u2', 'الوحدة الثانية', 2 from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u2-l1', 'تولية محمد علي حكم مصر وتثبيت مبادئ حكمه', 1, 20, true from units u where u.slug = 'p3-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'تولية محمد علي حكم مصر وتثبيت مبادئ حكمه', 'drive', 'https://youtu.be/sKJZOkVyZTk', 1, true
from lessons l where l.slug = 'p3-u2-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u2-l1' and t.slug = 'p3-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u2-l2', 'محمد علي وبناء الدولة الحديثة في مصر', 2, 20, true from units u where u.slug = 'p3-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'محمد علي وبناء الدولة الحديثة في مصر', 'drive', 'https://youtu.be/HHwUUl7sII8', 1, true
from lessons l where l.slug = 'p3-u2-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u2-l2' and t.slug = 'p3-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u2-l3', 'مصر في عصر خلفاء محمد علي', 3, 20, true from units u where u.slug = 'p3-u2'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'مصر في عصر خلفاء محمد علي', 'drive', 'https://youtu.be/YD6Atr5NruM', 1, true
from lessons l where l.slug = 'p3-u2-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u2-l3' and t.slug = 'p3-k6'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p3-u3', 'الوحدة الثالثة', 3 from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u3-l1', 'الغابات والحشائش في العالم الجديد', 1, 20, true from units u where u.slug = 'p3-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الغابات والحشائش في العالم الجديد', 'drive', 'https://youtu.be/m0VtOA_PQqg', 1, true
from lessons l where l.slug = 'p3-u3-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u3-l1' and t.slug = 'p3-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u3-l2', 'النُظم البيئية الصحراوية والمائية بالعالم الجديد', 2, 20, true from units u where u.slug = 'p3-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'النُظم البيئية الصحراوية والمائية بالعالم الجديد', 'drive', 'https://youtu.be/75yk_pd2cU8', 1, true
from lessons l where l.slug = 'p3-u3-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u3-l2' and t.slug = 'p3-k3'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u3-l3', 'التغير المناخي وتأثيره على النُّظُم البيئية', 3, 20, false from units u where u.slug = 'p3-u3'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'التغير المناخي وتأثيره على النُّظُم البيئية', 'drive', 'https://youtu.be/PuxU7bCVerE', 1, false
from lessons l where l.slug = 'p3-u3-l3'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u3-l3' and t.slug = 'p3-k3'
on conflict do nothing;

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u3-l3' and t.slug = 'p3-k5'
on conflict do nothing;

insert into units (course_id, slug, title, sort_order)
select c.id, 'p3-u4', 'الوحدة الرابعة', 4 from courses c where c.slug = 'social-p3-t1'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u4-l1', 'الثورة العربية وبداية الاحتلال البريطاني لمصر', 1, 20, false from units u where u.slug = 'p3-u4'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'الثورة العربية وبداية الاحتلال البريطاني لمصر', 'drive', 'https://youtu.be/NtrROFkKXkQ', 1, false
from lessons l where l.slug = 'p3-u4-l1'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u4-l1' and t.slug = 'p3-k6'
on conflict do nothing;

insert into lessons (unit_id, slug, title, sort_order, estimated_minutes, is_published)
select u.id, 'p3-u4-l2', 'كفاح الحركة الوطنية وبناء الوعي الوطني', 2, 20, false from units u where u.slug = 'p3-u4'
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into lesson_videos (lesson_id, title, provider, video_asset_id, sort_order, is_published)
select l.id, 'كفاح الحركة الوطنية وبناء الوعي الوطني', 'drive', 'https://youtu.be/wFNfcbTCpoI', 1, false
from lessons l where l.slug = 'p3-u4-l2'
  and not exists (select 1 from lesson_videos v where v.lesson_id = l.id);

insert into lesson_topics (lesson_id, topic_id)
select l.id, t.id from lessons l, topics t
where l.slug = 'p3-u4-l2' and t.slug = 'p3-k6'
on conflict do nothing;


-- فيديوهات «تعالوا نراجع» في قسم ملفات المراجعة
insert into resources (course_id, title, file_url, resource_type, file_type)
select c.id, v.title, v.url, 'summary', null
from courses c,
     (values
        ('social-p1-t1', 'تعالوا نراجع - انتشار الإسلام في إفريقيا', 'https://youtu.be/lm0xhPnhFyU'),
        ('social-p1-t1', 'تعالوا نراجع - دور مصر الحضاري في قارة إفريقيا', 'https://youtu.be/j9Vd-RCO0H0'),
        ('social-p3-t1', 'تعالوا نراجع - كفاح الحركة الوطنية وبناء الوعي الوطني (لسه مجدول)', 'https://youtu.be/onCv_XEF1LU')
     ) as v(course_slug, title, url)
where c.slug = v.course_slug
  and not exists (select 1 from resources r where r.course_id = c.id and r.title = v.title);
