-- برافو - مخطط قاعدة البيانات (PostgreSQL / Supabase)
-- يطابق خطة المنصة: مرحلة ← صف ← مادة ← ترم ← مقرر ← وحدة ← درس، مع المهارات والتقارير.
-- كل الجداول محمية بـ RLS: الطالب بيشوف بياناته، والمدرس (وهو الأدمن حاليًا) بيشوف الكل.

create extension if not exists "pgcrypto";

-- ─────────────────────────────── المستخدمون ───────────────────────────────
create type user_role as enum ('student', 'teacher', 'admin');
create type user_status as enum ('active', 'suspended');

create table users (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    phone text unique,
    email text unique,
    password_hash text,
    role user_role not null default 'student',
    status user_status not null default 'active',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table student_profiles (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null unique references users(id) on delete cascade,
    academic_grade_id uuid,
    preferred_subject_id uuid,
    school_name text,
    guardian_phone text,
    created_at timestamptz not null default now()
);

create table devices (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    device_fingerprint text not null,
    device_name text,
    first_seen_at timestamptz not null default now(),
    last_seen_at timestamptz not null default now(),
    revoked_at timestamptz
);

-- جهاز نشط واحد لكل طالب
create unique index devices_one_active_per_user on devices(user_id) where revoked_at is null;

-- ─────────────────────────────── الهيكل الدراسي ───────────────────────────────
create table academic_stages (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    sort_order int not null default 0
);

create table academic_grades (
    id uuid primary key default gen_random_uuid(),
    stage_id uuid not null references academic_stages(id) on delete cascade,
    name text not null,
    sort_order int not null default 0
);

create table subjects (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    is_active boolean not null default true
);

create table academic_terms (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    academic_year text not null,
    starts_at date,
    ends_at date
);

create table courses (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    grade_id uuid not null references academic_grades(id),
    subject_id uuid not null references subjects(id),
    term_id uuid not null references academic_terms(id),
    teacher_id uuid references users(id),
    description text,
    status text not null default 'draft' check (status in ('draft', 'published')),
    created_at timestamptz not null default now()
);

create table units (
    id uuid primary key default gen_random_uuid(),
    course_id uuid not null references courses(id) on delete cascade,
    title text not null,
    description text,
    sort_order int not null default 0
);

create table lessons (
    id uuid primary key default gen_random_uuid(),
    unit_id uuid not null references units(id) on delete cascade,
    title text not null,
    description text,
    sort_order int not null default 0,
    estimated_minutes int,
    is_published boolean not null default false
);

-- ─────────────────────────────── المحتوى ───────────────────────────────
create type video_provider as enum ('drive', 'bunny', 'r2');

create table lesson_videos (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid not null references lessons(id) on delete cascade,
    title text,
    provider video_provider not null default 'drive',
    video_asset_id text not null,
    duration_seconds int,
    sort_order int not null default 0,
    is_published boolean not null default false
);

create table resources (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid references lessons(id) on delete cascade,
    course_id uuid references courses(id) on delete cascade,
    title text not null,
    file_url text not null,
    file_type text check (file_type in ('pdf', 'docx')),
    resource_type text check (resource_type in ('exam', 'summary', 'worksheet')),
    file_size bigint,
    is_downloadable boolean not null default true,
    watermark_required boolean not null default true,
    check (lesson_id is not null or course_id is not null)
);

create table topics (
    id uuid primary key default gen_random_uuid(),
    course_id uuid not null references courses(id) on delete cascade,
    lesson_id uuid references lessons(id) on delete set null,
    name text not null,
    description text,
    parent_topic_id uuid references topics(id) on delete set null
);

-- ─────────────────────────────── بنك الأسئلة ───────────────────────────────
create type question_type as enum ('mcq', 'tf');
create type question_difficulty as enum ('easy', 'medium', 'hard');
create type publish_status as enum ('draft', 'published');

create table questions (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid not null references lessons(id) on delete cascade,
    question_text text not null,
    question_type question_type not null default 'mcq',
    difficulty question_difficulty not null default 'medium',
    explanation text,
    default_points numeric(5, 2) not null default 1,
    status publish_status not null default 'published',
    created_at timestamptz not null default now()
);

create table question_options (
    id uuid primary key default gen_random_uuid(),
    question_id uuid not null references questions(id) on delete cascade,
    option_text text not null,
    is_correct boolean not null default false,
    sort_order int not null default 0
);

create table question_topics (
    question_id uuid not null references questions(id) on delete cascade,
    topic_id uuid not null references topics(id) on delete cascade,
    weight numeric(4, 2) not null default 1,
    primary key (question_id, topic_id)
);

-- ─────────────────────────────── التدريبات والامتحانات ───────────────────────────────
create type quiz_type as enum ('practice', 'mock_exam');

create table quizzes (
    id uuid primary key default gen_random_uuid(),
    course_id uuid not null references courses(id) on delete cascade,
    lesson_id uuid references lessons(id) on delete cascade,
    title text not null,
    quiz_type quiz_type not null default 'practice',
    duration_minutes int,
    total_points numeric(6, 2) not null default 0,
    pass_percentage int not null default 50,
    attempts_allowed int not null default 2,
    is_published boolean not null default false
);

create table quiz_questions (
    quiz_id uuid not null references quizzes(id) on delete cascade,
    question_id uuid not null references questions(id) on delete cascade,
    points numeric(5, 2) not null default 1,
    sort_order int not null default 0,
    primary key (quiz_id, question_id)
);

create type attempt_status as enum ('in_progress', 'submitted', 'expired');

create table attempts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    quiz_id uuid not null references quizzes(id) on delete cascade,
    started_at timestamptz not null default now(),
    submitted_at timestamptz,
    score numeric(6, 2),
    max_score numeric(6, 2),
    percentage numeric(5, 2),
    status attempt_status not null default 'in_progress',
    attempt_number int not null default 1
);

-- نسخة ثابتة من السؤال وقت الحل، عشان تعديل السؤال مايغيّرش نتيجة قديمة
create table attempt_answers (
    id uuid primary key default gen_random_uuid(),
    attempt_id uuid not null references attempts(id) on delete cascade,
    question_id uuid not null references questions(id),
    question_snapshot text not null,
    options_snapshot jsonb not null default '[]'::jsonb,
    selected_option_id uuid,
    is_correct boolean,
    earned_points numeric(5, 2) not null default 0,
    answered_at timestamptz not null default now(),
    unique (attempt_id, question_id)
);

-- ─────────────────────────────── التقدم والتقارير ───────────────────────────────
create table lesson_progress (
    user_id uuid not null references users(id) on delete cascade,
    lesson_id uuid not null references lessons(id) on delete cascade,
    video_watch_seconds int not null default 0,
    practice_answered int not null default 0,
    practice_total int not null default 0,
    completed_at timestamptz,
    updated_at timestamptz not null default now(),
    primary key (user_id, lesson_id)
);

create table student_topic_stats (
    user_id uuid not null references users(id) on delete cascade,
    course_id uuid not null references courses(id) on delete cascade,
    topic_id uuid not null references topics(id) on delete cascade,
    correct_count int not null default 0,
    wrong_count int not null default 0,
    total_attempts int not null default 0,
    mastery_score numeric(5, 2) not null default 0,
    updated_at timestamptz not null default now(),
    primary key (user_id, course_id, topic_id)
);

-- ─────────────────────────────── الاشتراكات والدفع ───────────────────────────────
create type subscription_status as enum ('active', 'expired', 'revoked');
create type code_status as enum ('active', 'disabled');
create type payment_status as enum ('pending', 'paid', 'failed', 'refunded');

create table activation_codes (
    id uuid primary key default gen_random_uuid(),
    code_hash text not null unique,
    term_id uuid not null references academic_terms(id),
    grade_id uuid references academic_grades(id),
    duration_days int not null default 90,
    max_uses int not null default 1,
    used_count int not null default 0,
    expires_at timestamptz,
    status code_status not null default 'active',
    created_by uuid references users(id),
    created_at timestamptz not null default now()
);

-- الاشتراك على مستوى الترم: كود واحد بيفتح كل مقررات الترم
create table subscriptions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    term_id uuid not null references academic_terms(id),
    activation_code_id uuid references activation_codes(id),
    starts_at timestamptz not null default now(),
    expires_at timestamptz,
    status subscription_status not null default 'active',
    created_at timestamptz not null default now(),
    unique (user_id, term_id)
);

create table payments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    amount numeric(8, 2) not null,
    method text not null check (method in ('vodafone', 'instapay', 'cash', 'center')),
    reference text,
    status payment_status not null default 'pending',
    confirmed_by uuid references users(id),
    paid_at timestamptz,
    created_at timestamptz not null default now()
);

create table audit_logs (
    id uuid primary key default gen_random_uuid(),
    actor_id uuid references users(id),
    action text not null,
    target_table text,
    target_id uuid,
    payload jsonb,
    ip inet,
    created_at timestamptz not null default now()
);

-- ─────────────────────────────── الدوال ───────────────────────────────
create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
    select exists (
        select 1 from users u where u.id = auth.uid() and u.role in ('teacher', 'admin')
    );
$$;

-- تفعيل كود: كل الخطوات في معاملة واحدة، ومقفول عشان مايتفعّلش مرتين
create or replace function redeem_code(raw_code text)
returns subscriptions
language plpgsql security definer set search_path = public as $$
declare
    hashed text := encode(digest(raw_code, 'sha256'), 'hex');
    found activation_codes;
    sub subscriptions;
begin
    select * into found from activation_codes where code_hash = hashed for update;
    if found.id is null then raise exception 'CODE_NOT_FOUND'; end if;
    if found.status <> 'active' then raise exception 'CODE_DISABLED'; end if;
    if found.expires_at is not null and found.expires_at < now() then raise exception 'CODE_EXPIRED'; end if;
    if found.used_count >= found.max_uses then raise exception 'CODE_USED_UP'; end if;

    insert into subscriptions (user_id, term_id, activation_code_id, starts_at, expires_at, status)
    values (auth.uid(), found.term_id, found.id, now(), now() + (found.duration_days || ' days')::interval, 'active')
    on conflict (user_id, term_id) do update
        set expires_at = greatest(subscriptions.expires_at, excluded.expires_at), status = 'active'
    returning * into sub;

    update activation_codes set used_count = used_count + 1 where id = found.id;
    insert into audit_logs (actor_id, action, target_table, target_id)
    values (auth.uid(), 'redeem_code', 'activation_codes', found.id);
    return sub;
end;
$$;

-- ربط الجهاز: أول جهاز بيرتبط، وأي جهاز تاني بيعلّق الحساب لحد ما المدرس يفكّه
create or replace function bind_device(fingerprint text, name text default null)
returns devices
language plpgsql security definer set search_path = public as $$
declare
    active devices;
    created devices;
begin
    select * into active from devices where user_id = auth.uid() and revoked_at is null;

    if active.id is not null and active.device_fingerprint = fingerprint then
        update devices set last_seen_at = now() where id = active.id;
        return active;
    end if;

    if active.id is not null then
        update users set status = 'suspended', updated_at = now() where id = auth.uid();
        insert into audit_logs (actor_id, action, target_table, target_id, payload)
        values (auth.uid(), 'device_mismatch', 'devices', active.id, jsonb_build_object('attempt', fingerprint));
        raise exception 'DEVICE_MISMATCH';
    end if;

    insert into devices (user_id, device_fingerprint, device_name)
    values (auth.uid(), fingerprint, name) returning * into created;
    return created;
end;
$$;

create or replace function unlock_device(target_user uuid, new_fingerprint text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
    if not is_staff() then raise exception 'NOT_ALLOWED'; end if;
    update devices set revoked_at = now() where user_id = target_user and revoked_at is null;
    update users set status = 'active', updated_at = now() where id = target_user;
    if new_fingerprint is not null then
        insert into devices (user_id, device_fingerprint) values (target_user, new_fingerprint);
    end if;
    insert into audit_logs (actor_id, action, target_table, target_id)
    values (auth.uid(), 'unlock_device', 'users', target_user);
end;
$$;

-- ─────────────────────────────── RLS ───────────────────────────────
alter table users enable row level security;
alter table student_profiles enable row level security;
alter table devices enable row level security;
alter table courses enable row level security;
alter table units enable row level security;
alter table lessons enable row level security;
alter table lesson_videos enable row level security;
alter table resources enable row level security;
alter table topics enable row level security;
alter table questions enable row level security;
alter table question_options enable row level security;
alter table question_topics enable row level security;
alter table quizzes enable row level security;
alter table quiz_questions enable row level security;
alter table attempts enable row level security;
alter table attempt_answers enable row level security;
alter table lesson_progress enable row level security;
alter table student_topic_stats enable row level security;
alter table activation_codes enable row level security;
alter table subscriptions enable row level security;
alter table payments enable row level security;
alter table audit_logs enable row level security;

create policy users_self on users for select using (id = auth.uid() or is_staff());
create policy users_update_self on users for update using (id = auth.uid() or is_staff());
create policy profile_self on student_profiles for all using (user_id = auth.uid() or is_staff());
create policy devices_self on devices for select using (user_id = auth.uid() or is_staff());

create policy catalog_read on courses for select using (status = 'published' or is_staff());
create policy units_read on units for select using (true);
create policy lessons_read on lessons for select using (is_published or is_staff());
create policy videos_read on lesson_videos for select using (is_published or is_staff());
create policy resources_read on resources for select using (true);
create policy topics_read on topics for select using (true);

create policy questions_staff on questions for all using (is_staff());
create policy options_staff on question_options for all using (is_staff());
create policy question_topics_staff on question_topics for all using (is_staff());
create policy quizzes_read on quizzes for select using (is_published or is_staff());
create policy quiz_questions_read on quiz_questions for select using (true);

create policy attempts_self on attempts for all using (user_id = auth.uid() or is_staff());
create policy answers_self on attempt_answers for all using (
    exists (select 1 from attempts a where a.id = attempt_id and (a.user_id = auth.uid() or is_staff()))
);
create policy progress_self on lesson_progress for all using (user_id = auth.uid() or is_staff());
create policy topic_stats_self on student_topic_stats for select using (user_id = auth.uid() or is_staff());

create policy codes_staff on activation_codes for all using (is_staff());
create policy subs_self on subscriptions for select using (user_id = auth.uid() or is_staff());
create policy payments_self on payments for select using (user_id = auth.uid() or is_staff());
create policy payments_insert on payments for insert with check (user_id = auth.uid());
create policy payments_confirm on payments for update using (is_staff());
create policy audit_staff on audit_logs for select using (is_staff());

-- ─────────────────────────────── بيانات البداية ───────────────────────────────
insert into academic_stages (id, name, sort_order) values
    ('11111111-1111-1111-1111-111111111111', 'المرحلة الإعدادية', 2);

insert into academic_grades (id, stage_id, name, sort_order) values
    ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'الصف الأول الإعدادي', 1);

insert into subjects (id, name) values
    ('33333333-3333-3333-3333-333333333333', 'الدراسات الاجتماعية');

insert into academic_terms (id, name, academic_year) values
    ('44444444-4444-4444-4444-444444444444', 'الترم الأول', '2026-2027');

insert into courses (id, title, grade_id, subject_id, term_id, status) values
    ('55555555-5555-5555-5555-555555555555', 'الدراسات الاجتماعية - أولى إعدادي', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', 'published');
