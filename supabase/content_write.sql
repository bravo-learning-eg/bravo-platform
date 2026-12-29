-- صلاحيات كتابة المحتوى للمدرس (RLS)
drop policy if exists lessons_write_staff on lessons;
create policy lessons_write_staff on lessons for all using (is_staff()) with check (is_staff());
drop policy if exists units_write_staff on units;
create policy units_write_staff on units for all using (is_staff()) with check (is_staff());
drop policy if exists courses_write_staff on courses;
create policy courses_write_staff on courses for all using (is_staff()) with check (is_staff());
drop policy if exists topics_write_staff on topics;
create policy topics_write_staff on topics for all using (is_staff()) with check (is_staff());
drop policy if exists quizzes_write_staff on quizzes;
create policy quizzes_write_staff on quizzes for all using (is_staff()) with check (is_staff());
drop policy if exists quizq_write_staff on quiz_questions;
create policy quizq_write_staff on quiz_questions for all using (is_staff()) with check (is_staff());
drop policy if exists videos_write_staff on lesson_videos;
create policy videos_write_staff on lesson_videos for all using (is_staff()) with check (is_staff());
drop policy if exists resources_write_staff on resources;
create policy resources_write_staff on resources for all using (is_staff()) with check (is_staff());
