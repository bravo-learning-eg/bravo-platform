-- صلاحيات قراءة المحتوى للطلاب والزوار، وكتابة للمدرس (RLS هو اللي بيحدد مين يكتب)
grant select on
    academic_stages, academic_grades, subjects, academic_terms, courses, units,
    lessons, lesson_videos, resources, topics, questions, question_options,
    question_topics, quizzes, quiz_questions
to anon, authenticated;

grant insert, update, delete on
    courses, units, lessons, lesson_videos, resources, topics, questions,
    question_options, question_topics, quizzes, quiz_questions
to authenticated;

-- المدرس بقى في rt_users، فالدالة لازم تقرأ منها
create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
    select exists (
        select 1 from rt_users u where u.id = auth.uid() and u.role in ('teacher', 'admin')
    );
$$;
