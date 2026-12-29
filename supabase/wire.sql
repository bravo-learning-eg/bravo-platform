-- برافو - طبقة التشغيل (runtime layer) لواجهة المنصة
-- الغرض: الواجهة تتكلم مع Supabase فعليًا (Auth + REST) بدل التخزين المحلي،
-- من غير ما نعيد بناء الشاشات. المحتوى التعليمي (مقررات/وحدات/دروس/أسئلة) لسه
-- جاي من الملف الثابت لحد ما ننقله على جداول المحتوى الـ26 الأساسية.
-- كل جدول هنا محمي بـ RLS: الطالب بيشوف صفوفه، والمدرس (rt_is_staff) بيشوف الكل.

grant usage on schema public to anon, authenticated;

-- ─────────────────────────────── المستخدمون ───────────────────────────────
create table if not exists rt_users (
    id uuid primary key references auth.users(id) on delete cascade,
    role text not null default 'student' check (role in ('student', 'teacher')),
    full_name text not null default '',
    phone text unique,
    email text,
    stage_id text,
    subjects text[] not null default '{}',
    payment text,
    device_id text,
    pending_device text,
    suspended boolean not null default false,
    suspended_at timestamptz,
    last_login timestamptz,
    created_at timestamptz not null default now()
);

create table if not exists rt_enrollments (
    user_id uuid not null references rt_users(id) on delete cascade,
    course_id text not null,
    term_id text,
    active boolean not null default false,
    method text,
    at timestamptz not null default now(),
    primary key (user_id, course_id)
);

create table if not exists rt_codes (
    code text primary key,
    course_id text not null,
    term_id text,
    created_at timestamptz not null default now(),
    used_by uuid references rt_users(id) on delete set null,
    used_at timestamptz
);

create table if not exists rt_results (
    id text primary key,
    user_id uuid not null references rt_users(id) on delete cascade,
    course_id text,
    lesson_id text,
    lesson text,
    score int not null default 0,
    total int not null default 0,
    at timestamptz not null default now()
);

create table if not exists rt_attempts (
    id text primary key,
    user_id uuid not null references rt_users(id) on delete cascade,
    kind text not null default 'practice' check (kind in ('practice', 'exam')),
    exam_id text,
    lesson_id text,
    title text,
    answers jsonb not null default '{}'::jsonb,
    score int not null default 0,
    total int not null default 0,
    at timestamptz not null default now(),
    by_topic jsonb not null default '{}'::jsonb
);

create table if not exists rt_progress (
    user_id uuid not null references rt_users(id) on delete cascade,
    lesson_id text not null,
    seconds int not null default 0,
    answered jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    primary key (user_id, lesson_id)
);

create table if not exists rt_payments (
    id text primary key,
    user_id uuid not null references rt_users(id) on delete cascade,
    method text not null default 'center',
    amount numeric(8, 2) not null default 0,
    ref text,
    status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
    at timestamptz not null default now()
);

create table if not exists rt_consents (
    id text primary key,
    user_id uuid not null references rt_users(id) on delete cascade,
    name text,
    at timestamptz not null default now(),
    ip text,
    device text,
    version text
);

create table if not exists rt_videos (
    lesson_id text primary key,
    url text not null
);

create table if not exists rt_questions (
    id text primary key,
    lesson_id text not null,
    body text not null,
    type text not null default 'mcq' check (type in ('mcq', 'tf')),
    options jsonb not null default '[]'::jsonb,
    answer int not null default 0,
    topic_id text,
    difficulty text not null default 'medium',
    explanation text
);

-- ─────────────────────────────── الدوال ───────────────────────────────
create or replace function rt_is_staff() returns boolean
language sql stable security definer set search_path = public as $$
    select exists (select 1 from rt_users u where u.id = auth.uid() and u.role in ('teacher', 'admin'));
$$;

-- صف المستخدم بيتعمل تلقائيًا مع أي حساب Auth جديد
create or replace function rt_on_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare
    meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
    role_value text := case when meta->>'role' in ('teacher', 'student') then meta->>'role' else 'student' end;
    subject_list text[];
begin
    select coalesce(array_agg(value), '{}') into subject_list
    from jsonb_array_elements_text(coalesce(meta->'subjects', '[]'::jsonb)) as t(value);

    insert into rt_users (id, role, full_name, phone, email, stage_id, subjects, payment)
    values (
        new.id,
        role_value,
        coalesce(nullif(meta->>'full_name', ''), split_part(coalesce(new.email, ''), '@', 1)),
        nullif(meta->>'phone', ''),
        new.email,
        nullif(meta->>'stage_id', ''),
        subject_list,
        nullif(meta->>'payment', '')
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists rt_users_after_signup on auth.users;
create trigger rt_users_after_signup after insert on auth.users
for each row execute function rt_on_signup();

-- الدخول بالرقم: بندور على الإيميل المرتبط بالموبايل (الواجهة بتدخل بـ Auth بالإيميل)
create or replace function rt_email_for_phone(p_phone text) returns text
language sql stable security definer set search_path = public as $$
    select email from rt_users where phone = p_phone limit 1;
$$;

-- ربط الجهاز: أول جهاز يرتبط، وأي جهاز تاني بيعلّق الحساب لحد ما المدرس يفكّه
create or replace function rt_bind_device(fingerprint text, device_name text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
    me rt_users;
begin
    if auth.uid() is null then raise exception 'NOT_AUTH'; end if;
    select * into me from rt_users where id = auth.uid();
    if me.id is null then raise exception 'NO_PROFILE'; end if;
    if me.suspended then
        return jsonb_build_object('status', 'suspended');
    end if;
    if me.device_id is null then
        update rt_users set device_id = fingerprint, last_login = now() where id = me.id;
        return jsonb_build_object('status', 'bound');
    end if;
    if me.device_id = fingerprint then
        update rt_users set last_login = now() where id = me.id;
        return jsonb_build_object('status', 'ok');
    end if;
    update rt_users set suspended = true, suspended_at = now(), pending_device = fingerprint where id = me.id;
    insert into audit_logs (actor_id, action, target_table, target_id, payload)
    values (me.id, 'device_mismatch', 'rt_users', me.id, jsonb_build_object('attempt', fingerprint));
    return jsonb_build_object('status', 'mismatch');
end;
$$;

-- فتح حساب مقفول من لوحة المدرس
create or replace function rt_unlock_device(target_user uuid, keep_device boolean default true)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
    if not rt_is_staff() then raise exception 'NOT_ALLOWED'; end if;
    update rt_users
       set suspended = false,
           suspended_at = null,
           device_id = case when keep_device then device_id else null end,
           pending_device = null
     where id = target_user;
    insert into audit_logs (actor_id, action, target_table, target_id)
    values (auth.uid(), 'unlock_device', 'rt_users', target_user);
    return jsonb_build_object('status', 'unlocked');
end;
$$;

-- التحقق من كود قبل استخدامه (من غير ما نكشف باقي الأكواد)
create or replace function rt_lookup_code(raw text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
    found rt_codes;
begin
    select * into found from rt_codes where code = upper(trim(raw));
    if found.code is null then return jsonb_build_object('found', false); end if;
    return jsonb_build_object(
        'found', true,
        'course_id', found.course_id,
        'term_id', found.term_id,
        'used', found.used_by is not null,
        'mine', found.used_by is not null and found.used_by = auth.uid()
    );
end;
$$;

-- تفعيل الكود: قفل الصف + فتح الاشتراك في نفس المعاملة
create or replace function rt_redeem_code(raw text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
    found rt_codes;
begin
    if auth.uid() is null then raise exception 'NOT_AUTH'; end if;
    select * into found from rt_codes where code = upper(trim(raw)) for update;
    if found.code is null then return jsonb_build_object('ok', false, 'error', 'CODE_NOT_FOUND'); end if;
    if found.used_by is not null and found.used_by <> auth.uid() then
        return jsonb_build_object('ok', false, 'error', 'CODE_USED');
    end if;
    update rt_codes set used_by = auth.uid(), used_at = coalesce(used_at, now()) where code = found.code;
    insert into rt_enrollments (user_id, course_id, term_id, active, method, at)
    values (auth.uid(), found.course_id, found.term_id, true, 'center', now())
    on conflict (user_id, course_id) do update set active = true, method = 'center';
    insert into audit_logs (actor_id, action, target_table, target_id)
    values (auth.uid(), 'redeem_code', 'rt_codes', null);
    return jsonb_build_object('ok', true, 'course_id', found.course_id, 'term_id', found.term_id);
end;
$$;

-- ─────────────────────────────── RLS ───────────────────────────────
alter table rt_users enable row level security;
alter table rt_enrollments enable row level security;
alter table rt_codes enable row level security;
alter table rt_results enable row level security;
alter table rt_attempts enable row level security;
alter table rt_progress enable row level security;
alter table rt_payments enable row level security;
alter table rt_consents enable row level security;
alter table rt_videos enable row level security;
alter table rt_questions enable row level security;

drop policy if exists rt_users_read on rt_users;
create policy rt_users_read on rt_users for select using (id = auth.uid() or rt_is_staff());
drop policy if exists rt_users_update on rt_users;
create policy rt_users_update on rt_users for update using (id = auth.uid() or rt_is_staff()) with check (id = auth.uid() or rt_is_staff());

drop policy if exists rt_enrollments_own on rt_enrollments;
create policy rt_enrollments_own on rt_enrollments for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());

drop policy if exists rt_codes_staff on rt_codes;
create policy rt_codes_staff on rt_codes for all using (rt_is_staff()) with check (rt_is_staff());

drop policy if exists rt_results_own on rt_results;
create policy rt_results_own on rt_results for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());
drop policy if exists rt_attempts_own on rt_attempts;
create policy rt_attempts_own on rt_attempts for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());
drop policy if exists rt_progress_own on rt_progress;
create policy rt_progress_own on rt_progress for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());
drop policy if exists rt_payments_own on rt_payments;
create policy rt_payments_own on rt_payments for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());
drop policy if exists rt_consents_own on rt_consents;
create policy rt_consents_own on rt_consents for all using (user_id = auth.uid() or rt_is_staff()) with check (user_id = auth.uid() or rt_is_staff());

drop policy if exists rt_videos_read on rt_videos;
create policy rt_videos_read on rt_videos for select using (true);
drop policy if exists rt_videos_staff on rt_videos;
create policy rt_videos_staff on rt_videos for all using (rt_is_staff()) with check (rt_is_staff());

drop policy if exists rt_questions_read on rt_questions;
create policy rt_questions_read on rt_questions for select using (true);
drop policy if exists rt_questions_staff on rt_questions;
create policy rt_questions_staff on rt_questions for all using (rt_is_staff()) with check (rt_is_staff());

-- ─────────────────────────────── الصلاحيات ───────────────────────────────
grant select, insert, update, delete on
    rt_users, rt_enrollments, rt_codes, rt_results, rt_attempts,
    rt_progress, rt_payments, rt_consents, rt_videos, rt_questions
to authenticated;

grant execute on function rt_is_staff(), rt_email_for_phone(text), rt_lookup_code(text), rt_redeem_code(text), rt_bind_device(text, text), rt_unlock_device(uuid, boolean) to authenticated;
grant execute on function rt_email_for_phone(text) to anon;

-- ─────────────────────────────── أكواد تجريبية ───────────────────────────────
insert into rt_codes (code, course_id, term_id)
values
    ('BRAVO-2026-DEMO', 'social-p1-t1', 't1'),
    ('BRAVO-4K2M-9XQP', 'social-p1-t1', 't1'),
    ('BRAVO-7HTR-3WNC', 'social-p1-t1', 't1')
on conflict (code) do nothing;
