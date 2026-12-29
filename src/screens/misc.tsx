import React, { useState } from 'react';
import { CopyButton, Link } from '../instinct';
import { COURSES, PAYMENTS, TERMS, TERMS_VERSION, findPayment, findStage, findSubject } from '../catalog';
import { LESSONS, UNITS } from '../content';
import { rest } from '../sb';
import { formatDate, formatPhone, newCode, newId, nowIso, shortDevice, type Consent, type ImportedQuestion, type User } from '../store';
import type { Ctx } from '../ctx';
import { CheckIcon, Crumb, Empty, Field, Notice, Pill } from '../ui';

export function Terms({ ctx }: { ctx: Ctx }) {
    const [name, setName] = useState('');
    const [agree, setAgree] = useState(false);
    const [error, setError] = useState('');
    const [signed, setSigned] = useState<Consent | null>(null);

    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان توقّع الشروط." cta={{ label: 'دخول', to: '/' }} />;
    const existing = ctx.db.consents.filter((item) => item.userId === ctx.user!.id)[0] ?? null;
    const record = signed ?? existing;

    const submit = () => {
        if (name.trim().length < 3) return setError('اكتب اسمك بالكامل.');
        if (!agree) return setError('لازم توافق على الشروط الأول.');
        const consent: Consent = {
            id: newId('c'),
            userId: ctx.user!.id,
            name: name.trim(),
            at: nowIso(),
            ip: ctx.ip || 'مش متاح',
            device: shortDevice(ctx.device),
            version: TERMS_VERSION,
        };
        ctx.saveDb({ ...ctx.db, consents: [consent, ...ctx.db.consents] });
        setSigned(consent);
        setError('');
    };

    return (
        <>
            <h1 className="brv-page-title">الشروط والقواعد</h1>
            <p className="brv-page-sub">{TERMS_VERSION}</p>
            <div className="brv-terms">
                {TERMS.map((item) => (
                    <section key={item.heading} className="brv-term">
                        <p className="brv-termhead">{item.heading}</p>
                        <p className="brv-prose">{item.body}</p>
                    </section>
                ))}
            </div>

            {record ? (
                <div className="brv-doc">
                    <p className="brv-doctitle">إقرار استخدام منصة برافو</p>
                    <ul className="brv-kv">
                        <li><span>الاسم</span><bdi>{record.name}</bdi></li>
                        <li><span>التاريخ</span><bdi>{formatDate(record.at)}</bdi></li>
                        <li><span>IP</span><bdi>{record.ip}</bdi></li>
                        <li><span>الجهاز</span><bdi>{record.device}</bdi></li>
                        <li><span>النسخة</span><bdi>{record.version}</bdi></li>
                    </ul>
                    <p className="brv-prose">أقرّ أني قرأت الشروط والقواعد ووافقت عليها.</p>
                    <CopyButton
                        variant="secondary"
                        compact
                        label="انسخ الإقرار"
                        text={`إقرار استخدام منصة برافو\nالاسم: ${record.name}\nالتاريخ: ${formatDate(record.at)}\nIP: ${record.ip}\nالجهاز: ${record.device}\nالنسخة: ${record.version}`}
                    />
                    <p className="brv-hint">تصدير PDF بيتعمل من السيرفر في النسخة الحقيقية.</p>
                </div>
            ) : (
                <div className="brv-panel">
                    <p className="brv-panel-title">توقيعك</p>
                    <div className="brv-form">
                        <Field label="الاسم بالكامل" value={name} onChange={setName} placeholder="اكتب اسمك" />
                    </div>
                    <label className="brv-check">
                        <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} />
                        <span>قرأت الشروط والقواعد وموافق عليها.</span>
                    </label>
                    {error ? <Notice tone="bad">{error}</Notice> : null}
                    <button type="button" className="brv-cta" onClick={submit}>أوافق وأوقّع</button>
                </div>
            )}
        </>
    );
}

export function Account({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك." cta={{ label: 'دخول', to: '/' }} />;
    const user = ctx.user;
    const results = ctx.db.results.filter((item) => item.userId === user.id);
    const consent = ctx.db.consents.filter((item) => item.userId === user.id)[0] ?? null;
    const stage = user.stageId ? findStage(user.stageId) : null;
    const payment = findPayment(user.payment);

    return (
        <>
            <h1 className="brv-page-title">حسابي</h1>
            <p className="brv-page-sub">{user.email || formatPhone(user.phone)}</p>
            <ul className="brv-kv is-panel">
                <li><span>الاسم</span><bdi>{user.name}</bdi></li>
                <li><span>الموبايل</span><bdi dir="ltr">{formatPhone(user.phone)}</bdi></li>
                <li><span>المرحلة</span><bdi>{stage?.label ?? '-'}</bdi></li>
                <li><span>المواد</span><bdi>{user.subjects.map((id) => findSubject(id)?.label ?? id).join(' · ') || '-'}</bdi></li>
                <li><span>طريقة الدفع</span><bdi>{payment?.label ?? '-'}</bdi></li>
                <li><span>الجهاز</span><bdi>{shortDevice(user.deviceId)}</bdi></li>
                <li><span>الشروط</span><bdi>{consent ? `موقّعة - ${formatDate(consent.at)}` : 'لسه'}</bdi></li>
            </ul>
            <div className="brv-actions">
                {consent ? null : <Link to="/terms" className="brv-ghost">وقّع الشروط</Link>}
                <Link to="/activate" className="brv-ghost">عندك كود؟ فعّل اشتراك</Link>
            </div>

            <p className="brv-blocktitle">اشتراكاتك</p>
            {user.enrollments.length ? (
                <ul className="brv-rows">
                    {user.enrollments.map((entry) => {
                        const course = COURSES.find((item) => item.id === entry.courseId);
                        return (
                            <li key={entry.courseId} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">
                                        {course ? `${findSubject(course.subjectId)?.label} - ${findStage(course.stageId)?.label}` : entry.courseId}
                                    </span>
                                    <span className="brv-rowmeta">{findPayment(entry.method)?.label ?? entry.method} · {formatDate(entry.at)}</span>
                                </span>
                                <Pill tone={entry.active ? 'ok' : 'warn'}>{entry.active ? 'مفتوح' : 'مستني تأكيد'}</Pill>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <Empty title="مشترك في حاجة لسه" body="اختار كورس وفعّله بكود السنتر." cta={{ label: 'اختار كورس', to: '/start' }} />
            )}

            <p className="brv-blocktitle">نتايجك</p>
            {results.length ? (
                <ul className="brv-rows">
                    {results.map((result) => (
                        <li key={result.id} className="brv-row">
                            <span className="brv-rowbody">
                                <span className="brv-rowtitle">{result.lesson}</span>
                                <span className="brv-rowmeta">{formatDate(result.at)}</span>
                            </span>
                            <Pill tone={result.score / result.total >= 0.6 ? 'ok' : 'warn'}>{result.score}/{result.total}</Pill>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="brv-prose">مفيش نتايج لسه.</p>
            )}
        </>
    );
}

const TABS = ['students', 'payments', 'codes', 'results', 'content', 'questions', 'consents', 'videos'];

export function Teacher({ ctx, tab, setTab }: { ctx: Ctx; tab: string; setTab: (value: string) => void }) {
    const [count, setCount] = useState(5);
    const [courseId, setCourseId] = useState('social-p1-t1');
    const [draft, setDraft] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState('');

    if (!ctx.user || ctx.user.role !== 'teacher') {
        return <Empty title="الصفحة للمدرس" body="ادخل بحساب المدرس: teacher@bravo.app" cta={{ label: 'دخول', to: '/' }} />;
    }

    const students = ctx.db.users.filter((item) => item.role === 'student');
    const suspended = students.filter((item) => item.suspended);

    const generate = () => {
        const fresh = Array.from({ length: Math.min(20, Math.max(1, count)) }, () => ({
            code: newCode(),
            courseId,
            createdAt: nowIso(),
            usedBy: null,
            usedAt: null,
        }));
        ctx.saveDb({ ...ctx.db, codes: [...fresh, ...ctx.db.codes] });
        setNotice(`اتولدت ${fresh.length} أكواد.`);
    };

    const saveVideos = () => {
        ctx.saveDb({ ...ctx.db, videos: { ...ctx.db.videos, ...draft } });
        setNotice('لينكات الفيديو اتحفظت.');
    };

    const patch = (id: string, values: Partial<User>) => ctx.patchUser(id, values);

    return (
        <>
            <h1 className="brv-page-title">لوحة المدرس</h1>
            <p className="brv-page-sub">{students.length} طالب · {suspended.length} حساب مقفول</p>
            <div className="brv-tabs" role="tablist">
                {[
                    ['students', 'الطلاب'],
                    ['payments', 'المدفوعات'],
                    ['codes', 'الأكواد'],
                    ['results', 'النتايج'],
                    ['content', 'الدروس والأسئلة'],
                    ['questions', 'بنك الأسئلة'],
                    ['consents', 'التوقيعات'],
                    ['videos', 'الفيديوهات'],
                ].map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        role="tab"
                        aria-selected={tab === value}
                        className={`brv-tab${tab === value ? ' is-on' : ''}`}
                        onClick={() => setTab(value)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {notice ? <Notice tone="ok">{notice}</Notice> : null}

            {tab === 'payments' ? <PaymentsTab ctx={ctx} setNotice={setNotice} /> : null}
            {tab === 'content' ? <ContentTab ctx={ctx} setNotice={setNotice} /> : null}
            {tab === 'questions' ? <QuestionsTab ctx={ctx} setNotice={setNotice} /> : null}
            {tab === 'students' ? (
                <ul className="brv-rows">
                    {students.map((student) => {
                        const enrollment = student.enrollments[0];
                        const course = enrollment ? COURSES.find((item) => item.id === enrollment.courseId) : undefined;
                        return (
                            <li key={student.id} className="brv-row is-stacked">
                                <div className="brv-rowhead">
                                    <span className="brv-rowtitle">{student.name}</span>
                                    <Pill tone={student.suspended ? 'bad' : enrollment?.active ? 'ok' : 'warn'}>
                                        {student.suspended ? 'مقفول' : enrollment?.active ? 'مشترك' : 'مستني دفع'}
                                    </Pill>
                                </div>
                                <span className="brv-rowmeta">
                                    <bdi dir="ltr">{formatPhone(student.phone)}</bdi> · {findStage(student.stageId ?? '')?.label ?? '-'} · {course ? findSubject(course.subjectId)?.label : '-'} · {findPayment(student.payment)?.label ?? '-'}
                                </span>
                                <span className="brv-rowmeta">الجهاز {shortDevice(student.deviceId)}{student.pendingDevice ? ` · محاولة من ${shortDevice(student.pendingDevice)}` : ''}</span>
                                <div className="brv-actions">
                                    {student.suspended ? (
                                        <button
                                            type="button"
                                            className="brv-mini is-primary"
                                            onClick={() => {
                                                patch(student.id, {
                                                    suspended: false,
                                                    suspendedAt: null,
                                                    deviceId: student.pendingDevice ?? student.deviceId,
                                                    pendingDevice: null,
                                                });
                                                setNotice(`اتفتح حساب ${student.name}.`);
                                            }}
                                        >
                                            افك القفل
                                        </button>
                                    ) : null}
                                    <button
                                        type="button"
                                        className="brv-mini"
                                        onClick={() => {
                                            patch(student.id, { deviceId: null, pendingDevice: null });
                                            setNotice(`اتفك ربط جهاز ${student.name}.`);
                                        }}
                                    >
                                        افصل الجهاز
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : null}

            {tab === 'codes' ? (
                <>
                    <div className="brv-inline">
                        <label className="brv-inlinefield">
                            <span>عدد الأكواد</span>
                            <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
                                {[1, 5, 10, 20].map((value) => <option key={value} value={value}>{value}</option>)}
                            </select>
                        </label>
                        <label className="brv-inlinefield">
                            <span>الكورس</span>
                            <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                                {COURSES.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {findSubject(course.subjectId)?.label} - {findStage(course.stageId)?.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button type="button" className="brv-cta is-compact" onClick={generate}>ولّد</button>
                    </div>
                    <ul className="brv-rows">
                        {ctx.db.codes.map((item) => {
                            const owner = ctx.db.users.find((user) => user.id === item.usedBy);
                            return (
                                <li key={item.code} className="brv-row">
                                    <span className="brv-code" dir="ltr">{item.code}</span>
                                    <span className="brv-rowmeta">{owner ? owner.name : formatDate(item.createdAt)}</span>
                                    <Pill tone={owner ? 'quiet' : 'ok'}>{owner ? 'مستخدم' : 'متاح'}</Pill>
                                </li>
                            );
                        })}
                    </ul>
                </>
            ) : null}

            {tab === 'results' ? (
                <ul className="brv-rows">
                    {ctx.db.results.map((result) => {
                        const student = ctx.db.users.find((user) => user.id === result.userId);
                        return (
                            <li key={result.id} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{student?.name ?? '-'}</span>
                                    <span className="brv-rowmeta">{result.lesson} · {formatDate(result.at)}</span>
                                </span>
                                <Pill tone={result.score / result.total >= 0.6 ? 'ok' : 'warn'}>{result.score}/{result.total}</Pill>
                            </li>
                        );
                    })}
                </ul>
            ) : null}

            {tab === 'consents' ? (
                <ul className="brv-rows">
                    {ctx.db.consents.map((item) => (
                        <li key={item.id} className="brv-row is-stacked">
                            <span className="brv-rowtitle">{item.name}</span>
                            <span className="brv-rowmeta"><bdi>{formatDate(item.at)}</bdi> · <bdi>IP {item.ip}</bdi> · <bdi>{item.version}</bdi></span>
                        </li>
                    ))}
                </ul>
            ) : null}

            {tab === 'videos' ? (
                <>
                    <p className="brv-prose">حط لينك اليوتيوب غير المدرج لكل درس.</p>
                    <ul className="brv-rows">
                        {LESSONS.map((lesson) => (
                            <li key={lesson.id} className="brv-row is-stacked">
                                <span className="brv-rowtitle">{lesson.title}</span>
                                <input
                                    className="brv-input"
                                    dir="ltr"
                                    placeholder="https://youtu.be/..."
                                    value={draft[lesson.id] ?? ctx.db.videos[lesson.id] ?? ''}
                                    onChange={(event) => setDraft({ ...draft, [lesson.id]: event.target.value })}
                                />
                            </li>
                        ))}
                    </ul>
                    <button type="button" className="brv-cta" onClick={saveVideos}>احفظ اللينكات</button>
                </>
            ) : null}
        </>
    );
}


type DbCourse = { id: string; slug: string; title: string };
type DbUnit = { id: string; slug: string; title: string; sort_order: number; course_id: string };
type DbLesson = { id: string; slug: string; title: string; unit_id: string; is_published: boolean; sort_order: number };

function ContentTab({ ctx, setNotice }: { ctx: Ctx; setNotice: (value: string) => void }) {
    const [units, setUnits] = useState<DbUnit[]>([]);
    const [lessons, setLessons] = useState<DbLesson[]>([]);
    const [unitId, setUnitId] = useState('');
    const [title, setTitle] = useState('');
    const [minutes, setMinutes] = useState('20');
    const [summary, setSummary] = useState('');
    const [lessonId, setLessonId] = useState('');
    const [qText, setQText] = useState('');
    const [qOptions, setQOptions] = useState(['', '', '']);
    const [qAnswer, setQAnswer] = useState('0');
    const [qTopic, setQTopic] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
    const [courses, setCourses] = useState<DbCourse[]>([]);
    const [courseId, setCourseId] = useState('');

    const refresh = async () => {
        try {
            const [unitRows, lessonRows, questionRows, courseRows] = await Promise.all([
                rest.select<DbUnit>('units', 'select=id,slug,title,sort_order,course_id&order=sort_order.asc'),
                rest.select<DbLesson>('lessons', 'select=id,slug,title,unit_id,is_published,sort_order&order=sort_order.asc'),
                rest.select<{ id: string; lesson_id: string }>('questions', 'select=id,lesson_id'),
                rest.select<DbCourse>('courses', 'select=id,slug,title&order=created_at.asc'),
            ]);
            setCourses(courseRows);
            if (!courseId && courseRows[0]) setCourseId(courseRows[0].id);
            setUnits(unitRows);
            setLessons(lessonRows);
            const counts: Record<string, number> = {};
            for (const row of questionRows) counts[row.lesson_id] = (counts[row.lesson_id] ?? 0) + 1;
            setQuestionCounts(counts);
            if (!unitId && unitRows[0]) setUnitId(unitRows[0].id);
            if (!lessonId && lessonRows[0]) setLessonId(lessonRows[0].id);
        } catch (problem) {
            setError(`تعذر تحميل المحتوى: ${(problem as Error).message}`);
        }
    };

    React.useEffect(() => {
        void refresh();
    }, []);

    const addLesson = async () => {
        setError('');
        if (title.trim().length < 3) return setError('اكتب عنوان الدرس.');
        if (!unitId) return setError('اختار الوحدة.');
        setBusy(true);
        try {
            const slug = `l-${Date.now().toString(36)}`;
            await rest.upsert('lessons', [
                {
                    unit_id: unitId,
                    slug,
                    title: title.trim(),
                    description: summary.trim(),
                    estimated_minutes: Number(minutes) || 20,
                    is_published: true,
                    sort_order: lessons.filter((item) => item.unit_id === unitId).length + 1,
                },
            ]);
            setTitle('');
            setSummary('');
            await refresh();
            await ctx.reloadContent();
            setNotice('الدرس اتضاف وظهر للطلاب.');
        } catch (problem) {
            setError(`تعذر إضافة الدرس: ${(problem as Error).message}`);
        } finally {
            setBusy(false);
        }
    };

    const addQuestion = async () => {
        setError('');
        if (!lessonId) return setError('اختار الدرس.');
        if (qText.trim().length < 5) return setError('اكتب نص السؤال.');
        const options = qOptions.map((item) => item.trim()).filter(Boolean);
        if (options.length < 2) return setError('محتاج اختيارين على الأقل.');
        setBusy(true);
        try {
            const slug = `q-${Date.now().toString(36)}`;
            const inserted = await rest.upsertReturn('questions', [
                {
                    lesson_id: lessonId,
                    slug,
                    question_text: qText.trim(),
                    question_type: options.length === 2 && qOptions[2].trim() === '' ? 'tf' : 'mcq',
                    difficulty: 'medium',
                    explanation: '',
                    status: 'published',
                },
            ]);
            const questionId = inserted?.[0]?.id as string | undefined;
            if (!questionId) throw new Error('السؤال ماتسجلش.');
            await rest.upsert(
                'question_options',
                options.map((option, index) => ({
                    question_id: questionId,
                    option_text: option,
                    is_correct: String(index) === qAnswer,
                    sort_order: index,
                })),
            );
            if (qTopic) {
                await rest.upsert('question_topics', [{ question_id: questionId, topic_id: qTopic }]);
            }
            setQText('');
            setQOptions(['', '', '']);
            await ctx.reloadContent();
            setNotice('السؤال اتضاف وبقى في تدريب الدرس.');
        } catch (problem) {
            setError(`تعذر إضافة السؤال: ${(problem as Error).message}`);
        } finally {
            setBusy(false);
        }
    };

    const togglePublish = async (lesson: DbLesson) => {
        setError('');
        setBusy(true);
        const next = !lesson.is_published;
        try {
            await rest.patch('lessons', `id=eq.${lesson.id}`, { is_published: next });
            await rest.patch('lesson_videos', `lesson_id=eq.${lesson.id}`, { is_published: next }).catch(() => undefined);
            await refresh();
            await ctx.reloadContent();
            setNotice(next ? `الدرس «${lesson.title}» اتنشر وظهر للطلاب.` : `الدرس «${lesson.title}» اتخفى من الطلاب.`);
        } catch (problem) {
            setError(`تعذر تغيير حالة الدرس: ${(problem as Error).message}`);
        } finally {
            setBusy(false);
        }
    };

    const missingQuestions = lessons.filter((lesson) => (questionCounts[lesson.id] ?? 0) === 0).length;

    return (
        <>
            <p className="brv-prose">الدروس والأسئلة هنا بتتكتب في قاعدة البيانات وبتظهر للطالب على طول.</p>

            <div className="brv-panel">
                <p className="brv-panel-title">الدروس وحالتها</p>
                <p className="brv-rowmeta">
                    {lessons.length} درس · {lessons.filter((lesson) => lesson.is_published).length} منشور · {missingQuestions} درس محتاج أسئلة
                </p>
                <label className="brv-field">
                    <span className="brv-label">المقرر</span>
                    <select className="brv-input" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                        {courses.map((course) => (
                            <option key={course.id} value={course.id}>{course.title}</option>
                        ))}
                    </select>
                </label>
                {units.filter((unit) => !courseId || unit.course_id === courseId).map((unit) => {
                    const unitLessons = lessons
                        .filter((lesson) => lesson.unit_id === unit.id)
                        .sort((a, b) => a.sort_order - b.sort_order);
                    if (!unitLessons.length) return null;
                    return (
                        <div key={unit.id}>
                            <p className="brv-unittitle">{unit.title}</p>
                            <ul className="brv-rows">
                                {unitLessons.map((lesson) => {
                                    const count = questionCounts[lesson.id] ?? 0;
                                    return (
                                        <li key={lesson.id} className="brv-row">
                                            <span className="brv-rowbody">
                                                <span className="brv-rowtitle">{lesson.title}</span>
                                                <span className="brv-rowmeta">
                                                    {count} سؤال في البنك{count === 0 ? ' · محتاج أسئلة' : ''}
                                                </span>
                                            </span>
                                            <Pill tone={lesson.is_published ? 'quiet' : 'bad'}>
                                                {lesson.is_published ? 'منشور' : 'مخفي'}
                                            </Pill>
                                            <button
                                                type="button"
                                                className={`brv-mini${lesson.is_published ? '' : ' is-primary'}`}
                                                onClick={() => togglePublish(lesson)}
                                                disabled={busy}
                                            >
                                                {lesson.is_published ? 'إخفاء الدرس' : 'نشر الدرس'}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </div>
            {error ? <Notice tone="bad">{error}</Notice> : null}

            <div className="brv-panel">
                <p className="brv-panel-title">درس جديد</p>
                <div className="brv-form">
                    <label className="brv-field">
                        <span className="brv-label">الوحدة</span>
                        <select className="brv-input" value={unitId} onChange={(event) => setUnitId(event.target.value)}>
                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>{unit.title}</option>
                            ))}
                        </select>
                    </label>
                    <Field label="عنوان الدرس" value={title} onChange={setTitle} />
                    <Field label="مدة الدرس بالدقايق" value={minutes} onChange={setMinutes} ltr />
                    <Field label="ملخص الدرس" value={summary} onChange={setSummary} />
                </div>
                <button type="button" className="brv-cta" onClick={addLesson} disabled={busy}>ضيف الدرس</button>
            </div>

            <div className="brv-panel">
                <p className="brv-panel-title">سؤال جديد</p>
                <div className="brv-form">
                    <label className="brv-field">
                        <span className="brv-label">الدرس</span>
                        <select className="brv-input" value={lessonId} onChange={(event) => setLessonId(event.target.value)}>
                            {lessons.map((lesson) => (
                                <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
                            ))}
                        </select>
                    </label>
                    <Field label="نص السؤال" value={qText} onChange={setQText} />
                    <Field label="الاختيار الأول" value={qOptions[0]} onChange={(value) => setQOptions([value, qOptions[1], qOptions[2]])} />
                    <Field label="الاختيار الثاني" value={qOptions[1]} onChange={(value) => setQOptions([qOptions[0], value, qOptions[2]])} />
                    <Field label="الاختيار الثالث (اختياري)" value={qOptions[2]} onChange={(value) => setQOptions([qOptions[0], qOptions[1], value])} />
                    <Field label="رقم الاختيار الصح (0 أو 1 أو 2)" value={qAnswer} onChange={setQAnswer} ltr />
                </div>
                <button type="button" className="brv-cta" onClick={addQuestion} disabled={busy}>ضيف السؤال</button>
            </div>
        </>
    );
}

export { CheckIcon };


function PaymentsTab({ ctx, setNotice }: { ctx: Ctx; setNotice: (value: string) => void }) {
    const rows = ctx.db.payments ?? [];
    const name = (id: string) => ctx.db.users.find((item) => item.id === id)?.name ?? id;

    const confirm = (id: string) => {
        const payment = rows.find((item) => item.id === id);
        if (!payment) return;
        ctx.saveDb({
            ...ctx.db,
            payments: rows.map((item) => (item.id === id ? { ...item, status: 'confirmed' } : item)),
            users: ctx.db.users.map((item) => {
                if (item.id !== payment.userId) return item;
                const rest = (item.enrollments ?? []).filter((entry) => entry.courseId !== 'social-p1-t1');
                return {
                    ...item,
                    enrollments: [...rest, { courseId: 'social-p1-t1', termId: 't1', active: true, method: payment.method, at: nowIso() }],
                };
            }),
        });
        setNotice('الدفع اتأكد والاشتراك اتفعّل.');
    };

    return (
        <>
            <p className="brv-page-sub">فودافون كاش وإنستاباي - التفعيل بعد ما تتأكد من التحويل بإيدك.</p>
            {rows.length ? (
                <ul className="brv-rows">
                    {rows.map((payment) => (
                        <li key={payment.id} className="brv-row is-stacked">
                            <div className="brv-rowhead">
                                <span className="brv-rowtitle">{name(payment.userId)}</span>
                                <Pill tone={payment.status === 'confirmed' ? 'ok' : 'warn'}>
                                    {payment.status === 'confirmed' ? 'متأكد' : 'مستني تأكيد'}
                                </Pill>
                            </div>
                            <span className="brv-payline">
                                <bdi>{name(payment.userId)}</bdi>
                                <bdi>{payment.amount} جنيه</bdi>
                                <bdi dir="ltr">{payment.ref}</bdi>
                                <bdi>{payment.method === 'vodafone' ? 'فودافون كاش' : 'إنستاباي'}</bdi>
                            </span>
                            <span className="brv-rowmeta">{formatDate(payment.at)}</span>
                            {payment.status === 'pending' ? (
                                <button type="button" className="brv-mini is-primary" onClick={() => confirm(payment.id)}>أكّد التفعيل</button>
                            ) : null}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="brv-prose">مفيش مدفوعات مستنية.</p>
            )}
        </>
    );
}

function QuestionsTab({ ctx, setNotice }: { ctx: Ctx; setNotice: (value: string) => void }) {
    const [raw, setRaw] = useState('');
    const [errors, setErrors] = useState<string[]>([]);
    const [fileName, setFileName] = useState('');
    const imported = ctx.db.imported ?? [];

    const run = () => {
        const problems: string[] = [];
        const rows: ImportedQuestion[] = [];
        const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        lines.forEach((line, index) => {
            const cells = line.split(line.includes('\t') ? '\t' : ',').map((cell) => cell.trim());
            const [lessonId, text, type, options, answer, topicId, difficulty, explanation] = cells;
            if (index === 0 && /lesson/i.test(lessonId ?? '')) return;
            if (!findLesson(lessonId)) {
                problems.push(`سطر ${index + 1}: الدرس ${lessonId ?? ''} مش موجود.`);
                return;
            }
            if (!text) {
                problems.push(`سطر ${index + 1}: نص السؤال فاضي.`);
                return;
            }
            const opts = (options ?? '').split(';').map((item) => item.trim()).filter(Boolean);
            const answerIndex = Number(answer);
            if (opts.length < 2 || Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex >= opts.length) {
                problems.push(`سطر ${index + 1}: الاختيارات أو رقم الإجابة غلط.`);
                return;
            }
            rows.push({
                id: newId('q'),
                lessonId,
                text,
                type: type === 'tf' ? 'tf' : 'mcq',
                options: opts,
                answer: answerIndex,
                topicId: topicId || 'k4',
                difficulty: difficulty === 'easy' || difficulty === 'hard' ? difficulty : 'medium',
                explanation: explanation || '',
            });
        });
        setErrors(problems);
        if (rows.length) {
            ctx.saveDb({ ...ctx.db, imported: [...rows, ...imported] });
            setNotice(`اتضاف ${rows.length} سؤال من الملف.`);
            setRaw('');
        }
    };

    return (
        <>
            <p className="brv-page-sub">
                الصق صفوف من إكسل أو ارفع ملف CSV. الترتيب: كود الدرس، نص السؤال، النوع (mcq أو tf)، الاختيارات مفصولة بفاصلة منقوطة، رقم الإجابة الصح من الصفر، كود المهارة، الصعوبة، الشرح.
            </p>
            <div className="brv-form">
                <label className="brv-field">
                    <span className="brv-label">صفوف الأسئلة</span>
                    <textarea
                        className="brv-input brv-textarea"
                        dir="ltr"
                        rows={6}
                        value={raw}
                        onChange={(event) => setRaw(event.target.value)}
                        placeholder={'l1,Capital of Egypt?,mcq,Cairo;Alexandria;Giza,0,k2,easy,Cairo is the capital of Egypt'}
                    />
                </label>
                <label className="brv-field">
                    <span className="brv-label">أو ارفع ملف CSV</span>
                    <span className="brv-filepick">
                        <input
                            className="brv-fileinput"
                            type="file"
                            accept=".csv,.tsv,.txt"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                setFileName(file ? file.name : '');
                                if (!file) return;
                                file.text().then((text) => setRaw(text));
                            }}
                        />
                        <span className="file-button is-compact brv-btn" data-variant="secondary">اختيار ملف</span>
                        <span className="brv-rowmeta">{fileName || 'مفيش ملف مختار'}</span>
                    </span>
                </label>
            </div>
            {errors.length ? <Notice tone="bad">{errors.slice(0, 4).join(' ')}</Notice> : null}
            <button type="button" className="brv-cta" onClick={run}>استورد الأسئلة</button>
            <section className="brv-block">
                <p className="brv-blocktitle">الأسئلة المستوردة ({imported.length})</p>
                {imported.length ? (
                    <ul className="brv-rows">
                        {imported.slice(0, 12).map((item) => (
                            <li key={item.id} className="brv-row is-stacked">
                                <span className="brv-rowtitle">{item.text}</span>
                                <span className="brv-rowmeta">{findLesson(item.lessonId)?.title ?? item.lessonId} · {item.options[item.answer]}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="brv-prose">لسه مفيش أسئلة مستوردة.</p>
                )}
            </section>
        </>
    );
}
