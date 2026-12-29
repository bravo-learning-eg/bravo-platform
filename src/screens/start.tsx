import React, { useState } from 'react';
import { Link } from '../instinct';
import { COURSES, LEVELS, STAGES, SUBJECTS, courseFor, findLevel, findStage, findSubject, gradesOf } from '../catalog';
import { enrollmentOf } from '../store';
import { totalLessons } from '../content';
import type { Ctx } from '../ctx';
import { Chevron, Crumb, Empty, Field, Notice, Pill, SectionTitle, Steps, savedText } from '../ui';

export function Hero({ eyebrow, title, line, children }: { eyebrow: string; title: string; line?: string; children?: React.ReactNode }) {
    return (
        <section className="brv-hero">
            <p className="brv-hero-eyebrow">{eyebrow}</p>
            <h1 className="brv-hero-title">{title}</h1>
            {line ? <p className="brv-hero-line">{line}</p> : null}
            {children}
        </section>
    );
}

export function Home({ ctx }: { ctx: Ctx }) {
    const { user } = ctx;
    const [email, setEmail] = useState('student@bravo.app');
    const [pass, setPass] = useState('Bravo2026');
    const [error, setError] = useState('');

    if (!user) {
        const submit = () => {
            setError('');
            void ctx.login(email, pass).then((message) => setError(message ?? ''));
        };
        return (
            <>
                <Hero
                    eyebrow="برافو"
                    title="دروسك مع مستر محمد عبد النبي"
                    line="اختار مرحلتك ومادتك، فعّل كورسك، وابدأ من أي جهاز."
                />
                <div className="brv-panel">
                    <p className="brv-panel-title">دخول</p>
                    <div className="brv-form">
                        <Field label="الإيميل أو رقم الموبايل" value={email} onChange={setEmail} ltr onEnter={submit} />
                        <Field label="الباسورد" value={pass} onChange={setPass} type="password" ltr onEnter={submit} />
                    </div>
                    {error ? <Notice tone="bad">{error}</Notice> : null}
                    <button type="button" className="brv-cta" onClick={submit}>
                        دخول
                    </button>
                    <p className="brv-undercta">
                        <Link to="/register">طالب جديد؟ اعمل حساب</Link>
                    </p>
                    <p className="brv-hint">{savedText(ctx.savedMessage, ctx.ready)}</p>
                </div>
                <div className="brv-panel is-quiet">
                    <p className="brv-panel-title">حسابات التجربة</p>
                    <ul className="brv-kv">
                        <li><span>مدرس</span><bdi>teacher@bravo.app · Bravo2026</bdi></li>
                        <li><span>طالب</span><bdi>student@bravo.app · Bravo2026</bdi></li>
                        <li><span>كود كورس</span><bdi>BRAVO-4K2M-9XQP</bdi></li>
                        <li><span>جهازك</span><bdi>{ctx.device ? `BRAVO-${ctx.device.replace(/[^A-Za-z0-9]/g, '').slice(-4).toUpperCase()}` : '-'}</bdi></li>
                    </ul>
                    <button type="button" className="brv-ghost" onClick={ctx.toggleDevice}>
                        {ctx.other ? 'ارجع للجهاز الأول' : 'محاكاة جهاز تاني'}
                    </button>
                </div>
            </>
        );
    }

    const stage = user.stageId ? findStage(user.stageId) : null;
    const active = (user.enrollments ?? []).filter((entry) => entry.active);
    const course = active[0] ? COURSES.find((item) => item.id === active[0].courseId) : undefined;
    const subject = course ? findSubject(course.subjectId) : null;
    const results = ctx.db.results.filter((item) => item.userId === user.id);

    if (user.role === 'teacher') {
        return (
            <>
                <Hero eyebrow="لوحة المدرس" title={`أهلًا يا ${user.name.split(' ')[0]}`} line="الطلاب، الأكواد، النتايج، والتوقيعات.">
                    <Link to="/teacher" className="brv-cta">افتح لوحة المدرس</Link>
                </Hero>
            </>
        );
    }

    return (
        <>
            <Hero
                eyebrow={course ? 'أنت مسجل في' : 'برافو'}
                title={course ? `${subject?.label}` : `أهلًا يا ${user.name.split(' ')[0]}`}
                line={course ? `${stage?.label} · ${course.term}` : 'اختار مرحلتك الدراسية عشان تشوف كورساتك.'}
            >
                {course ? (
                    <Link to="/course" className="brv-cta">افتح كورسك</Link>
                ) : null}
            </Hero>

            <SectionTitle title="المراحل الدراسية" action={course ? { label: 'كل كورساتك', to: '/account' } : undefined} />
            <LevelPicker ctx={ctx} />

            {results.length ? (
                <>
                    <SectionTitle title="آخر نتايجك" action={{ label: 'حسابي', to: '/account' }} />
                    <ul className="brv-rows">
                        {results.slice(0, 3).map((result) => (
                            <li key={result.id} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{result.lesson}</span>
                                    <span className="brv-rowmeta">{result.at.slice(0, 10)}</span>
                                </span>
                                <Pill tone={result.score / result.total >= 0.6 ? 'ok' : 'warn'}>
                                    {result.score}/{result.total}
                                </Pill>
                            </li>
                        ))}
                    </ul>
                </>
            ) : null}
        </>
    );
}

export function LevelPicker({ ctx }: { ctx: Ctx }) {
    return (
        <ul className="brv-tiles">
            {LEVELS.map((level) => (
                <li key={level.id}>
                    {level.live ? (
                        <Link
                            to="/grades"
                            className={`brv-tile${ctx.pick.levelId === level.id ? ' is-picked' : ''}`}
                            onClick={() => ctx.setPick({ levelId: level.id, stageId: null, subjectId: null })}
                        >
                            <span className="brv-tilenum">›</span>
                            <span className="brv-tilebody">
                                <span className="brv-tiletitle">{level.label}</span>
                                <span className="brv-tilemeta">{level.note}</span>
                            </span>
                            <Chevron />
                        </Link>
                    ) : (
                        <span className="brv-tile is-off">
                            <span className="brv-tilenum">-</span>
                            <span className="brv-tilebody">
                                <span className="brv-tiletitle">{level.label}</span>
                            </span>
                            <span className="brv-soon">قريبًا</span>
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

export function Grades({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const level = findLevel(ctx.pick.levelId ?? 'prep') ?? LEVELS[0];
    const grades = gradesOf(level.id);
    return (
        <>
            <Crumb items={[{ label: 'الرئيسية', to: '/' }, { label: level.label }]} />
            <h1 className="brv-page-title">صفوف {level.label}</h1>
            <p className="brv-page-sub">اختار صفك عشان تشوف المواد والكورسات.</p>
            <ul className="brv-tiles">
                {grades.map((stage) => (
                    <li key={stage.id}>
                        <Link
                            to="/subjects"
                            className={`brv-tile${ctx.pick.stageId === stage.id ? ' is-picked' : ''}`}
                            onClick={() => ctx.setPick({ levelId: level.id, stageId: stage.id, subjectId: null })}
                        >
                            <span className="brv-tilenum">{stage.num}</span>
                            <span className="brv-tilebody">
                                <span className="brv-tiletitle">{stage.label}</span>
                                <span className="brv-tilemeta">{stage.note}</span>
                            </span>
                            <Chevron />
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}

export function Start({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    return (
        <>
            <Crumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'اختيار المرحلة' }]} />
            <h1 className="brv-page-title">اختار مرحلتك</h1>
            <p className="brv-page-sub">كل مرحلة ليها صفوفها وموادها وكورساتها.</p>
            <LevelPicker ctx={ctx} />
        </>
    );
}

export function Subjects({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const stage = ctx.pick.stageId ? findStage(ctx.pick.stageId) : null;
    if (!stage) {
        return <Empty title="اختار صفك الأول" body="المواد بتختلف حسب السنة الدراسية." cta={{ label: 'اختار الصف', to: '/grades' }} />;
    }
    return (
        <>
            <Crumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'الصفوف', to: '/grades' }, { label: stage.label }]} />
            <h1 className="brv-page-title">مواد {stage.label}</h1>
            <p className="brv-page-sub">اختار المادة اللي عايز تشترك فيها.</p>
            <ul className="brv-subjects">
                {SUBJECTS.map((subject) => {
                    const course = courseFor(subject.id, stage.id);
                    const enrolled = course ? enrollmentOf(ctx.user, course.id) : undefined;
                    const inner = (
                        <>
                            <span className="brv-badge" style={{ background: subject.color }}>{subject.short}</span>
                            <span className="brv-subjectbody">
                                <span className="brv-subjecttitle">{subject.label}</span>
                                <span className="brv-subjectmeta">
                                    {subject.live ? `${totalLessons()} دروس · ${subject.note}` : subject.note}
                                    {enrolled && enrolled.active ? ' · مشترك' : ''}
                                </span>
                            </span>
                            {subject.live ? <Chevron /> : null}
                        </>
                    );
                    return (
                        <li key={subject.id}>
                            {subject.live ? (
                                <Link
                                    to="/courses"
                                    className="brv-subject"
                                    onClick={() => ctx.setPick({ stageId: stage.id, subjectId: subject.id })}
                                >
                                    {inner}
                                </Link>
                            ) : (
                                <span className="brv-subject is-off">{inner}</span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

export function Courses({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const stage = ctx.pick.stageId ? findStage(ctx.pick.stageId) : null;
    const subject = ctx.pick.subjectId ? findSubject(ctx.pick.subjectId) : null;
    if (!stage || !subject) {
        return <Empty title="اختار المادة الأول" body="الكورسات بتظهر بعد ما تختار صفك والمادة." cta={{ label: 'اختار الصف', to: '/grades' }} />;
    }
    const list = COURSES.filter((course) => course.subjectId === subject.id && course.stageId === stage.id);
    return (
        <>
            <Crumb
                items={[
                    { label: 'الصفوف', to: '/grades' },
                    { label: stage.label, to: '/subjects' },
                    { label: subject.label },
                ]}
            />
            <h1 className="brv-page-title">كورسات {subject.label}</h1>
            <p className="brv-page-sub">{stage.label} · الترم الأول</p>
            {list.length ? (
                <ul className="brv-courses">
                    {list.map((course) => {
                        const enrolled = enrollmentOf(ctx.user, course.id);
                        return (
                            <li key={course.id}>
                                <Link
                                    to="/course"
                                    className="brv-course"
                                    onClick={() => ctx.setPick({ stageId: stage.id, subjectId: subject.id })}
                                >
                                    <span className="brv-cover" style={{ background: `linear-gradient(135deg, ${subject.color}, #101a2e)` }}>
                                        <span className="brv-cover-short">{subject.short}</span>
                                        <span className="brv-cover-stage">{course.term}</span>
                                    </span>
                                    <span className="brv-course-body">
                                        <span className="brv-course-title">{subject.label} - {course.term}</span>
                                        <span className="brv-course-meta">{totalLessons()} دروس · امتحان بعد كل درس</span>
                                        <span className="brv-course-foot">
                                            <span className="brv-price">{course.price} جنيه</span>
                                            {enrolled && enrolled.active ? <Pill tone="ok">مفتوح</Pill> : <Pill tone="quiet">محتاج تفعيل</Pill>}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <Empty
                    title="مفيش كورس لسه"
                    body="كورسات المرحلة دي بتتنزل قبل بداية الترم. سجّل حسابك وهنبعتلك أول ما تنزل."
                    cta={{ label: 'ارجع للمواد', to: '/subjects' }}
                />
            )}
        </>
    );
}

export { Steps };
