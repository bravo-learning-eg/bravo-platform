import React, { useEffect, useMemo, useState } from 'react';
import { Link, useRouter } from '../instinct';
import {
    ASSESSMENTS, COURSE, EXAMS, LESSONS, REVIEWS, TYPE_LABELS, UNITS, findExam, findLesson, isOpenType, topicName,
    totalLessons, unitOf, type Question, type QuestionType,
} from '../content';
import { courseFor, findStage, findSubject } from '../catalog';
import {
    enrollmentOf, formatDate, lessonCompletion, levelLabel, newId, nowIso, overallLevel, pct, topicStats,
    type Attempt, type Progress,
} from '../store';
import type { Ctx } from '../ctx';
import { providerLabel, playerUrl } from '../video';
import { downloadWatermarkedPdf } from '../pdf';
import { CheckIcon, Chevron, Crumb, Empty, LockIcon, Notice, Pill, PlayIcon } from '../ui';

function useCourse(ctx: Ctx) {
    const stage = ctx.pick.stageId ?? ctx.user?.stageId ?? null;
    const subjectId = ctx.pick.subjectId ?? ctx.user?.subjects?.[0] ?? null;
    const course = stage && subjectId ? courseFor(subjectId, stage) : undefined;
    return { stage, subjectId, course };
}

function progressOf(db: { progress: Progress[] }, userId: string, lessonId: string) {
    return db.progress.find((item) => item.userId === userId && item.lessonId === lessonId);
}

function byTopicOf(questions: Question[], answers: Record<string, number>) {
    const out: Record<string, { c: number; n: number }> = {};
    for (const question of questions) {
        const row = out[question.topicId] ?? { c: 0, n: 0 };
        const correct = answers[question.id] === question.answer;
        out[question.topicId] = { c: row.c + (correct ? 1 : 0), n: row.n + 1 };
    }
    return out;
}

function unitOfQuestion(questionId: string) {
    const lesson = LESSONS.find((item) => item.practice.some((question) => question.id === questionId));
    return lesson ? unitOf(lesson.id) : undefined;
}

export function CoursePage({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const { stage, course } = useCourse(ctx);
    const subject = course ? findSubject(course.subjectId) : null;
    const stageInfo = stage ? findStage(stage) : null;
    const enrolled = course ? enrollmentOf(ctx.user, course.id, COURSE.termId) : undefined;
    const open = ctx.user.role === 'teacher' || Boolean(enrolled?.active);

    const rows = UNITS.map((unit) => {
        const lessons = unit.lessons.map((lesson) => ({
            lesson,
            value: lessonCompletion(progressOf(ctx.db, ctx.user!.id, lesson.id), lesson.id, lesson.minutes, lesson.practice.length),
        }));
        const done = lessons.filter((item) => item.value >= 100).length;
        const value = Math.round(lessons.reduce((sum, item) => sum + item.value, 0) / (lessons.length || 1));
        return { unit, lessons, done, value };
    });
    const courseValue = Math.round(rows.reduce((sum, item) => sum + item.value, 0) / (rows.length || 1));
    const next = rows.flatMap((item) => item.lessons).find((item) => item.value < 100)?.lesson;

    if (!course || !subject) {
        return <Empty title="مفيش كورس مفتوح" body="اختار مرحلتك ومادتك الأول." cta={{ label: 'اختار المرحلة', to: '/start' }} />;
    }

    return (
        <>
            <Crumb
                items={[
                    { label: 'المرحلة', to: '/start' },
                    { label: stageInfo?.label ?? '', to: '/subjects' },
                    { label: subject.label, to: '/courses' },
                    { label: course.term },
                ]}
            />
            <section className="brv-hero">
                <p className="brv-hero-eyebrow">{COURSE.grade} · {COURSE.term}</p>
                <h1 className="brv-hero-title">{subject.label}</h1>
                <p className="brv-hero-line">{UNITS.length} وحدات · {totalLessons()} دروس · تقدمك {courseValue}%</p>
                <div className="brv-progress"><span style={{ width: `${courseValue}%` }} /></div>
                <div className="brv-actions">
                    {next ? (
                        <Link to={`/lesson/${next.id}`} className="file-button brv-btn" data-variant="primary" onClick={() => ctx.setLessonId(next.id)}>
                            استكمل: {next.title}
                        </Link>
                    ) : (
                        <Link to="/exams" className="file-button brv-btn" data-variant="primary">روح للامتحانات</Link>
                    )}
                    <Link to="/report" className="brv-ghost">تقرير الأداء</Link>
                </div>
            </section>

            {!open ? (
                <div className="brv-locked">
                    <LockIcon />
                    <div>
                        <p className="brv-locked-title">المحتوى متاح للمعاينة</p>
                        <p className="brv-locked-body">شوف الوحدات والدروس والملخصات. الفيديوهات والتدريبات والامتحانات بتفتح بعد الاشتراك.</p>
                    </div>
                    <Link to="/checkout" className="file-button is-compact brv-btn" data-variant="primary">اشترك وافتح</Link>
                </div>
            ) : null}

            {rows.map((row, unitIndex) => (
                <section key={row.unit.id} className="brv-unit">
                    <div className="brv-unithead">
                        <span className="brv-unitnum">{unitIndex + 1}</span>
                        <div>
                            <p className="brv-unittitle">{row.unit.title}</p>
                            <p className="brv-unitmeta">{row.lessons.length} دروس · إنجاز {row.value}%</p>
                        </div>
                    </div>
                    <ul className="brv-rows">
                        {row.lessons.map(({ lesson, value }, lessonIndex) => (
                            <li key={lesson.id} className={`brv-row is-lesson${open ? '' : ' is-locked'}`}>
                                <span className={`brv-lessonmark${value >= 100 ? ' is-done' : ''}`}>
                                    {value >= 100 ? <CheckIcon /> : lessonIndex + 1}
                                </span>
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{lesson.title}</span>
                                    <span className="brv-rowmeta">{lesson.minutes} دقيقة · {lesson.practice.length} أسئلة تدريب · إنجاز {value}%</span>
                                </span>
                                <Link
                                    to={`/lesson/${lesson.id}`}
                                    className="brv-rowgo"
                                    onClick={() => ctx.setLessonId(lesson.id)}
                                    aria-label={`افتح ${lesson.title}`}
                                >
                                    {open ? <Chevron /> : <LockIcon />}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            {REVIEWS.length ? (
                <section className="brv-unit">
                    <div className="brv-unithead">
                        <span className="brv-unitnum">★</span>
                        <div>
                            <p className="brv-unittitle">ملفات المراجعة</p>
                            <p className="brv-unitmeta">فيديوهات «تعالوا نراجع»</p>
                        </div>
                    </div>
                    <ul className="brv-rows">
                        {REVIEWS.map((review) => (
                            <li key={review.url} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{review.title}</span>
                                    <span className="brv-rowmeta">فيديو مراجعة</span>
                                </span>
                                <a className="brv-rowgo" href={review.url} target="_blank" rel="noreferrer" aria-label={review.title}>
                                    <PlayIcon />
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </>
    );
}

export function LessonScreen({ ctx }: { ctx: Ctx }) {
    const [descOpen, setDescOpen] = useState(false);
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const { course } = useCourse(ctx);
    // الرابط ممكن يبقى /lesson/<slug> عشان الدرس يفتح من لينك مباشر أو بعد تحديث الصفحة
    const routeSlug = useRouter().path.split('/')[2] ?? '';
    const lesson = findLesson(routeSlug || ctx.lessonId) ?? UNITS[0]?.lessons[0] ?? findLesson('l1');
    const subject = course ? findSubject(course.subjectId) : null;
    const enrolled = course ? enrollmentOf(ctx.user, course.id, COURSE.termId) : undefined;
    const open = ctx.user.role === 'teacher' || Boolean(enrolled?.active);

    if (!lesson) return <Empty title="الدرس مش موجود" body="ارجع للكورس واختار درس." cta={{ label: 'الكورس', to: '/course' }} />;

    const unit = unitOf(lesson.id);
    const url = (ctx.db.videos ?? {})[lesson.id] ?? lesson.video ?? '';
    const progress = progressOf(ctx.db, ctx.user.id, lesson.id);
    const completion = lessonCompletion(progress, lesson.id, lesson.minutes, lesson.practice.length);
    const topics = Array.from(new Set(lesson.practice.map((question) => question.topicId)));
    const stats = topicStats(ctx.db.attempts, ctx.user.id);
    const lastPractice = [...ctx.db.attempts].reverse().find((item) => item.userId === ctx.user!.id && item.lessonId === lesson.id);

    const watch = () => {
        const existing = progressOf(ctx.db, ctx.user.id, lesson.id);
        const next: Progress = {
            userId: ctx.user!.id,
            lessonId: lesson.id,
            seconds: lesson.minutes * 60,
            answered: existing?.answered ?? {},
            updatedAt: nowIso(),
        };
        ctx.saveDb({
            ...ctx.db,
            progress: [...ctx.db.progress.filter((item) => !(item.userId === ctx.user!.id && item.lessonId === lesson.id)), next],
        });
    };

    return (
        <>
            <Crumb
                items={[
                    { label: 'الخريطة', to: '/course' },
                    { label: unit?.title ?? '', to: '/course' },
                    { label: lesson.title },
                ]}
            />
            <h1 className="brv-page-title">{lesson.title}</h1>
            <p className="brv-page-sub">{lesson.minutes} دقيقة · إنجازك في الدرس {completion}%</p>
            {lesson.skills?.length ? (
                <p className="brv-rowmeta">المهارات: {lesson.skills.join(' · ')}</p>
            ) : null}
            <div className="brv-progress"><span style={{ width: `${completion}%` }} /></div>

            {!open ? (
                <div className="brv-locked">
                    <LockIcon />
                    <div>
                        <p className="brv-locked-title">الفيديو والتدريب مقفولين</p>
                        <p className="brv-locked-body">الملخص والنقاط المهمة معروضة للمعاينة. افتحهم بعد تفعيل الاشتراك.</p>
                    </div>
                    <Link to="/checkout" className="file-button is-compact brv-btn" data-variant="primary">اشترك وافتح</Link>
                </div>
            ) : url ? (
                <div className="brv-video">
                    <div className="brv-player" style={{ padding: 0, overflow: 'hidden' }}>
                        <iframe
                            title={lesson.title}
                            src={playerUrl(url)}
                            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                            allowFullScreen
                        />
                    </div>
                    <p className="brv-rowmeta">الفيديو بيتشغّل جوه المنصة · التحميل مقفول</p>
                    <div className="brv-actions">
                        <button type="button" className="brv-ghost" onClick={watch}>علّم المشاهدة كمكتملة</button>
                    </div>
                </div>
            ) : (
                <div className="brv-placeholder">
                    <PlayIcon />
                    <p>فيديو الدرس بيتحط من لوحة المدرس ← «الفيديوهات».</p>
                    <button type="button" className="brv-ghost" onClick={watch}>علّم المشاهدة كمكتملة</button>
                </div>
            )}

            {lesson.summary ? (
                <section className="brv-block">
                    <p className="brv-blocktitle">عن الدرس</p>
                    <p className={`brv-prose brv-desc${lesson.summary.length > 200 && !descOpen ? ' is-clamped' : ''}`}>{lesson.summary}</p>
                    {lesson.summary.length > 200 ? (
                        <button type="button" className="brv-linkbtn" onClick={() => setDescOpen((value) => !value)}>
                            {descOpen ? 'أقل' : 'اقرأ المزيد'}
                        </button>
                    ) : null}
                </section>
            ) : null}

            {lesson.pdf ? (
                <section className="brv-block">
                    <p className="brv-blocktitle">ملفات الدرس</p>
                    <ul className="brv-rows">
                        <li className="brv-row">
                            <span className="brv-lessonmark"><CheckIcon /></span>
                            <span className="brv-rowbody">
                                <span className="brv-rowtitle">{lesson.pdf.title}</span>
                                <span className="brv-rowmeta">PDF · {lesson.pdf.size} · التحميل بعلامة مائية باسمك</span>
                            </span>
                            <button
                                type="button"
                                className="file-button is-compact brv-btn"
                                data-variant="primary"
                                onClick={() => downloadWatermarkedPdf({
                                    title: lesson.pdf!.title.replace(/\.pdf$/i, ''),
                                    student: ctx.user!.name,
                                    lines: [lesson.title, '', ...lesson.points],
                                })}
                            >
                                تحميل PDF
                            </button>
                        </li>
                    </ul>
                </section>
            ) : null}

            {lesson.points?.length ? (
                <section className="brv-block">
                    <p className="brv-blocktitle">النقاط المهمة</p>
                    <ul className="brv-points">
                        {lesson.points.map((point) => (
                            <li key={point}><CheckIcon /><span>{point}</span></li>
                        ))}
                    </ul>
                </section>
            ) : null}

            <section className="brv-block">
                <p className="brv-blocktitle">مهارات الدرس ومستواك</p>
                <ul className="brv-rows">
                    {topics.map((topicId) => {
                        const stat = stats.find((item) => item.topicId === topicId);
                        const value = stat?.mastery ?? 0;
                        const level = levelLabel(value);
                        return (
                            <li key={topicId} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{topicName(topicId)}</span>
                                    <span className="brv-rowmeta">{stat ? `${stat.c} صح من ${stat.n}` : 'لسه محلتش أسئلة في المهارة دي'}</span>
                                </span>
                                <Pill tone={stat ? level.tone : 'mid'}>{stat ? `${value}%` : '-'}</Pill>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <div className="brv-examcta">
                <div>
                    <p className="brv-examcta-title">ملخص الدرس</p>
                    <p className="brv-examcta-meta">
                        {lesson.summaryPoints?.length ? `${lesson.summaryPoints.length} نقطة مختصرة` : 'كروت قصيرة بأهم نقط الدرس'}
                    </p>
                </div>
                <Link to={`/summary/${lesson.id}`} className="file-button is-compact brv-btn" data-variant="primary">افتح الملخص</Link>
            </div>

            <div className="brv-examcta">
                <div>
                    <p className="brv-examcta-title">تدريب الدرس</p>
                    <p className="brv-examcta-meta">
                        {lesson.practice.length} أسئلة · تصحيح فوري وشرح بعد كل سؤال
                        {lastPractice ? ` · آخر نتيجة ${pct(lastPractice.score, lastPractice.total)}%` : ''}
                    </p>
                </div>
                {open ? (
                    <Link to="/practice" className="file-button is-compact brv-btn" data-variant="primary">ابدأ التدريب</Link>
                ) : (
                    <Link to="/checkout" className="file-button is-compact brv-btn" data-variant="primary">افتح بالاشتراك</Link>
                )}
            </div>
        </>
    );
}

export function Practice({ ctx }: { ctx: Ctx }) {
    const [lessonId, setLessonId] = useState(ctx.lessonId);
    const lesson = findLesson(lessonId) ?? UNITS[0]?.lessons[0] ?? findLesson('l1');
    const [type, setType] = useState<QuestionType | 'all'>('all');
    const [count, setCount] = useState(10);
    const [stage, setStage] = useState<'setup' | 'run' | 'done'>('setup');
    const [pool, setPool] = useState<Question[]>([]);
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [written, setWritten] = useState<Record<string, string>>({});
    const [grades, setGrades] = useState<Record<string, 'correct' | 'review'>>({});
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});
    const [draft, setDraft] = useState('');
    const [zoom, setZoom] = useState('');
    const [attempt, setAttempt] = useState<Attempt | null>(null);

    if (!ctx.user) {
        return <Empty title="مفيش تدريب" body="ادخل بحسابك الأول." cta={{ label: 'دخول', to: '/' }} />;
    }
    if (!lesson) {
        return <Empty title="مفيش تدريب" body="اختار درس من الخريطة الأول." cta={{ label: 'الخريطة', to: '/course' }} />;
    }

    const extra = (ctx.db.imported ?? []).filter((item) => item.lessonId === lesson.id);
    const all: Question[] = [
        ...lesson.practice,
        ...extra.map((item) => ({
            id: item.id, type: item.type, text: item.text, options: item.options, answer: item.answer,
            topicId: item.topicId, difficulty: item.difficulty, explanation: item.explanation,
        })),
    ];
    const ofType = (value: QuestionType | 'all') => all.filter((item) => value === 'all' || item.type === value);

    const start = () => {
        const picked = ofType(type);
        const shuffled = [...picked].sort(() => Math.random() - 0.5).slice(0, Math.max(1, Math.min(count, picked.length)));
        if (!shuffled.length) return;
        setPool(shuffled);
        setIndex(0);
        setAnswers({});
        setWritten({});
        setGrades({});
        setRevealed({});
        setDraft('');
        setAttempt(null);
        setStage('run');
    };

    const finish = () => {
        const closed = pool.filter((item) => !isOpenType(item.type));
        const openItems = pool.filter((item) => isOpenType(item.type));
        const score = closed.filter((item) => answers[item.id] === item.answer).length
            + openItems.filter((item) => grades[item.id] === 'correct').length;
        const byTopic: Record<string, { c: number; n: number }> = {};
        const byType: Record<string, { c: number; n: number }> = {};
        for (const item of pool) {
            const good = isOpenType(item.type) ? grades[item.id] === 'correct' : answers[item.id] === item.answer;
            if (item.topicId) {
                const topicCell = byTopic[item.topicId] ?? { c: 0, n: 0 };
                byTopic[item.topicId] = { c: topicCell.c + (good ? 1 : 0), n: topicCell.n + 1 };
            }
            const typeCell = byType[item.type] ?? { c: 0, n: 0 };
            byType[item.type] = { c: typeCell.c + (good ? 1 : 0), n: typeCell.n + 1 };
        }
        const record: Attempt = {
            id: newId('a'),
            userId: ctx.user!.id,
            kind: 'practice',
            lessonId: lesson.id,
            title: `تدريب: ${lesson.title}`,
            answers,
            score,
            total: pool.length,
            at: nowIso(),
            byTopic,
            written,
            selfGrades: grades,
            byType,
        };
        const existing = progressOf(ctx.db, ctx.user.id, lesson.id);
        const progress: Progress = {
            userId: ctx.user!.id,
            lessonId: lesson.id,
            seconds: existing?.seconds ?? 0,
            answered: { ...(existing?.answered ?? {}), ...answers },
            updatedAt: nowIso(),
        };
        ctx.saveDb({
            ...ctx.db,
            attempts: [...ctx.db.attempts, record],
            progress: [...ctx.db.progress.filter((item) => !(item.userId === ctx.user!.id && item.lessonId === lesson.id)), progress],
        });
        setAttempt(record);
        setStage('done');
    };

    if (stage === 'setup') {
        const types: (QuestionType | 'all')[] = ['all', 'tf', 'mcq', 'explain', 'evidence', 'results', 'map', 'compare', 'relationship', 'meaning', 'list', 'correct', 'infer', 'complete'];
        const chosenCount = ofType(type).length;
        return (
            <>
                <Crumb items={[{ label: 'الخريطة', to: '/course' }, { label: 'التدريب' }]} />
                <h1 className="brv-page-title">تدريب</h1>
                <p className="brv-page-sub">اختار الدرس ونوع الأسئلة وعددها، وابدأ.</p>

                <section className="brv-block">
                    <p className="brv-blocktitle">الدرس</p>
                    <select className="brv-select" value={lesson.id} onChange={(event) => setLessonId(event.target.value)}>
                        {UNITS.flatMap((unit) => unit.lessons).map((item) => (
                            <option key={item.id} value={item.id}>{item.title}</option>
                        ))}
                    </select>
                </section>

                <section className="brv-block">
                    <p className="brv-blocktitle">نوع الأسئلة</p>
                    <div className="brv-typegrid">
                        {types.map((value) => {
                            const total = ofType(value).length;
                            return (
                                <button
                                    key={value}
                                    type="button"
                                    className={`brv-typebtn${type === value ? ' is-active' : ''}`}
                                    onClick={() => setType(value)}
                                >
                                    <span className="brv-typelabel">{value === 'all' ? 'كل الأنواع' : TYPE_LABELS[value]}</span>
                                    <span className="brv-typemeta">{total} سؤال</span>
                                </button>
                            );
                        })}
                    </div>
                    {!chosenCount ? <Notice tone="bad">مفيش أسئلة من النوع ده في الدرس ده لحد دلوقتي.</Notice> : null}
                </section>

                <section className="brv-block">
                    <p className="brv-blocktitle">عدد الأسئلة</p>
                    <div className="brv-actions">
                        {[5, 10, 15].map((value) => (
                            <button
                                key={value}
                                type="button"
                                className={`brv-ghost${count === value ? ' is-active' : ''}`}
                                onClick={() => setCount(value)}
                            >
                                {value}
                            </button>
                        ))}
                    </div>
                </section>

                <div className="brv-actions">
                    <button type="button" className="brv-cta" disabled={!chosenCount} onClick={start}>ابدأ التدريب</button>
                </div>
            </>
        );
    }

    if (stage === 'done' && attempt) {
        const openItems = pool.filter((item) => isOpenType(item.type));
        const wrong = pool.filter((item) => (isOpenType(item.type) ? grades[item.id] !== 'correct' : answers[item.id] !== item.answer));
        const topics = Object.entries(attempt.byTopic).map(([topicId, value]) => ({
            topicId,
            mastery: Math.round(((value.c + 2) / (value.n + 4)) * 100),
        }));
        return (
            <>
                <Crumb items={[{ label: lesson.title, to: `/lesson/${lesson.id}` }, { label: 'نتيجة التدريب' }]} />
                <h1 className="brv-page-title">نتيجة التدريب</h1>
                <div className={`brv-score is-${pct(attempt.score, attempt.total) >= 50 ? 'ok' : 'bad'}`}>
                    <span className="brv-scorevalue">{attempt.score}/{attempt.total}</span>
                    <span className="brv-scorenote">{pct(attempt.score, attempt.total)}% - {pct(attempt.score, attempt.total) >= 50 ? 'تمام، كمّل' : 'محتاج مراجعة'}</span>
                </div>
                {openItems.length ? (
                    <Notice tone="info">الأسئلة المفتوحة ({openItems.length}) محسوبة بتقييمك لنفسك بعد ما شفت الإجابة النموذجية.</Notice>
                ) : null}
                <section className="brv-block">
                    <p className="brv-blocktitle">الأنواع</p>
                    <ul className="brv-rows">
                        {Object.entries(attempt.byType ?? {}).map(([typeId, value]) => (
                            <li key={typeId} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{TYPE_LABELS[typeId as QuestionType] ?? typeId}</span>
                                    <span className="brv-rowmeta">{value.c} صح من {value.n}</span>
                                </span>
                                <Pill tone={value.c === value.n ? 'ok' : 'warn'}>{Math.round((value.c / (value.n || 1)) * 100)}%</Pill>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className="brv-block">
                    <p className="brv-blocktitle">المهارات</p>
                    <ul className="brv-rows">
                        {topics.map((item) => (
                            <li key={item.topicId} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{topicName(item.topicId)}</span>
                                    <span className="brv-rowmeta">{item.mastery >= 85 ? 'متقن' : item.mastery >= 70 ? 'جيد' : 'محتاج مراجعة'}</span>
                                </span>
                                <Pill tone={levelLabel(item.mastery).tone}>{item.mastery}%</Pill>
                            </li>
                        ))}
                    </ul>
                </section>
                {wrong.length ? (
                    <section className="brv-block">
                        <p className="brv-blocktitle">أسئلة محتاجة مراجعة</p>
                        <ul className="brv-rows">
                            {wrong.map((item) => (
                                <li key={item.id} className="brv-row is-stacked">
                                    <span className="brv-rowtitle">{item.text}</span>
                                    <span className="brv-rowmeta">
                                        {isOpenType(item.type) ? (item.modelAnswer ? `الإجابة النموذجية: ${item.modelAnswer}` : 'الإجابة في الكتاب') : `الصح: ${item.options[item.answer]}`}
                                        {item.source ? ` · ${item.source}` : ''}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
                <div className="brv-actions">
                    <button type="button" className="brv-ghost" onClick={() => setStage('setup')}>أعد التدريب</button>
                    <Link to={`/lesson/${lesson.id}`} className="file-button is-compact brv-btn" data-variant="primary">رجوع للدرس</Link>
                </div>
            </>
        );
    }

    const question = pool[index];
    if (!question) return <Empty title="مفيش أسئلة" body="ارجع واختار نوع تاني." cta={{ label: 'التدريب', to: '/practice' }} />;
    const chosen = answers[question.id];
    const open = isOpenType(question.type);
    const shown = revealed[question.id];

    return (
        <>
            <Crumb items={[{ label: lesson.title, to: `/lesson/${lesson.id}` }, { label: 'التدريب' }]} />
            <div className="brv-rowhead">
                <h1 className="brv-page-title">تدريب: {lesson.title}</h1>
                <span className="brv-rowmeta">سؤال {index + 1} من {pool.length}</span>
            </div>
            <div className="brv-progress"><span style={{ width: `${Math.round(((index + 1) / pool.length) * 100)}%` }} /></div>

            <section className="brv-question">
                <p className="brv-question-text"><span className="brv-qnum">{index + 1}</span>{question.text}</p>
                <p className="brv-rowmeta">{TYPE_LABELS[question.type] ?? question.type}{question.source ? ` · ${question.source}` : ''}</p>

                {question.image ? (
                    <figure className="brv-qimage">
                        <img src={question.image} alt="صورة السؤال" onClick={() => setZoom(question.image ?? '')} />
                        <figcaption className="brv-rowmeta">اضغط على الصورة لتكبيرها</figcaption>
                    </figure>
                ) : null}

                {open ? (
                    <>
                        <textarea
                            className="brv-answerbox"
                            placeholder="اكتب إجابتك هنا…"
                            value={written[question.id] ?? draft}
                            onChange={(event) => { setDraft(event.target.value); setWritten({ ...written, [question.id]: event.target.value }); }}
                            rows={4}
                        />
                        {!shown ? (
                            (written[question.id] ?? '').trim() ? (
                                <button
                                    type="button"
                                    className="brv-cta"
                                    onClick={() => setRevealed({ ...revealed, [question.id]: true })}
                                >
                                    شوف الإجابة النموذجية
                                </button>
                            ) : (
                                <div className="brv-actions">
                                    <button
                                        type="button"
                                        className="brv-ghost"
                                        onClick={() => setRevealed({ ...revealed, [question.id]: true })}
                                    >
                                        مش عارف — وريني الإجابة
                                    </button>
                                </div>
                            )
                        ) : (
                            <>
                                <Notice tone="info">
                                    {question.modelAnswer || question.explanation
                                        ? `الإجابة النموذجية: ${question.modelAnswer || question.explanation}`
                                        : 'الإجابة في الكتاب، راجع الصفحة وصحّح إجابتك بنفسك.'}
                                    {question.source ? <span className="brv-rowmeta"> · {question.source}</span> : null}
                                </Notice>
                                <div className="brv-actions">
                                    <button
                                        type="button"
                                        className={`brv-ghost${grades[question.id] === 'correct' ? ' is-active' : ''}`}
                                        onClick={() => setGrades({ ...grades, [question.id]: 'correct' })}
                                    >
                                        إجابتي صح
                                    </button>
                                    <button
                                        type="button"
                                        className={`brv-ghost${grades[question.id] === 'review' ? ' is-active' : ''}`}
                                        onClick={() => setGrades({ ...grades, [question.id]: 'review' })}
                                    >
                                        محتاج مراجعة
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <>
                        <div className="brv-options">
                            {question.options.map((option, optionIndex) => {
                                const isChosen = chosen === optionIndex;
                                const state = chosen === undefined ? '' : optionIndex === question.answer ? ' is-correct' : isChosen ? ' is-wrong' : '';
                                return (
                                    <button
                                        key={option}
                                        type="button"
                                        className={`brv-option${isChosen ? ' is-chosen' : ''}${state}`}
                                        onClick={() => setAnswers({ ...answers, [question.id]: optionIndex })}
                                    >
                                        <span className="brv-optiondot" aria-hidden="true" />
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                        {chosen !== undefined ? (
                            <Notice tone={chosen === question.answer ? 'ok' : 'bad'}>
                                {chosen === question.answer ? 'صح. ' : 'غلط. '}
                                {question.correction ? `${question.correction} ` : ''}
                                {question.explanation}
                                <span className="brv-rowmeta"> · المهارة: {topicName(question.topicId)}</span>
                                {question.source ? <span className="brv-rowmeta"> · {question.source}</span> : null}
                            </Notice>
                        ) : null}
                    </>
                )}
            </section>

            {zoom ? (
                <div className="brv-lightbox" role="dialog" onClick={() => setZoom('')}>
                    <img src={zoom} alt="صورة السؤال مكبّرة" />
                    <button type="button" className="brv-lightbox-close" onClick={() => setZoom('')}>إغلاق</button>
                </div>
            ) : null}

            <div className="brv-actions">
                <button type="button" className="brv-ghost" disabled={index === 0} onClick={() => { setIndex(index - 1); setDraft(''); }}>السابق</button>
                {index < pool.length - 1 ? (
                    <button
                        type="button"
                        className="brv-cta"
                        disabled={open ? !grades[question.id] : chosen === undefined}
                        onClick={() => { setIndex(index + 1); setDraft(''); }}
                    >
                        التالي
                    </button>
                ) : (
                    <button type="button" className="brv-cta" onClick={finish}>إنهاء التدريب</button>
                )}
            </div>
        </>
    );
}

export function SummaryScreen({ ctx }: { ctx: Ctx }) {
    const routeSlug = useRouter().path.split('/')[2] ?? '';
    const lesson = findLesson(routeSlug || ctx.lessonId) ?? UNITS[0]?.lessons[0] ?? findLesson('l1');
    if (!lesson) return <Empty title="الملخص مش موجود" body="ارجع للكورس واختار درس." cta={{ label: 'الكورس', to: '/course' }} />;
    const cards = lesson.summaryPoints?.length ? lesson.summaryPoints : lesson.points;
    return (
        <>
            <Crumb items={[{ label: lesson.title, to: `/lesson/${lesson.id}` }, { label: 'ملخص الدرس' }]} />
            <h1 className="brv-page-title">ملخص الدرس</h1>
            <p className="brv-page-sub">{lesson.title}</p>
            {cards.length ? (
                <div className="brv-summarygrid">
                    {cards.map((point, position) => (
                        <div className="brv-summarycard" key={point}>
                            <span className="brv-summarynum">{position + 1}</span>
                            <p className="brv-summarytext">{point}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="brv-placeholder">
                    <p>ملخص الدرس بيتحط من لوحة المدرس قريب.</p>
                </div>
            )}
            <div className="brv-actions">
                <Link to={`/lesson/${lesson.id}`} className="brv-ghost">رجوع للدرس</Link>
                <Link to="/practice" className="file-button brv-btn" data-variant="primary">تدريب على الدرس</Link>
            </div>
        </>
    );
}

export function ExamLibrary({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;
    const mine = ctx.db.attempts.filter((item) => item.userId === ctx.user!.id && item.kind === 'exam');

    return (
        <>
            <Crumb items={[{ label: 'الكورس', to: '/course' }, { label: 'الامتحانات' }]} />
            <h1 className="brv-page-title">مكتبة الامتحانات</h1>
            <p className="brv-page-sub">امتحانات كاملة بعد التسليم بس بيظهر التصحيح · {COURSE.term}</p>
            <ul className="brv-rows">
                {EXAMS.map((exam) => {
                    const tries = mine.filter((item) => item.examId === exam.id);
                    const best = tries.length ? Math.max(...tries.map((item) => pct(item.score, item.total))) : null;
                    return (
                        <li key={exam.id} className="brv-row is-stacked">
                            <span className="brv-rowtitle">{exam.title}</span>
                            <span className="brv-rowmeta">
                                {exam.questions.length} سؤال · {exam.minutes} دقيقة · النجاح {exam.passPct}% · محاولات {tries.length}/{exam.attempts}
                                {best !== null ? ` · أعلى نتيجة ${best}%` : ''}
                            </span>
                            <span className="brv-rowmeta">{exam.covers}</span>
                            {tries.length < exam.attempts ? (
                                <Link
                                    to="/exam"
                                    className="file-button is-compact brv-btn"
                                    data-variant="primary"
                                    onClick={() => ctx.setExamId(exam.id)}
                                >
                                    ابدأ الامتحان
                                </Link>
                            ) : (
                                <Pill tone="mid">خلصت المحاولات</Pill>
                            )}
                        </li>
                    );
                })}
            </ul>
            <section className="brv-block">
                <p className="brv-blocktitle">ملفات للمراجعة</p>
                <ul className="brv-rows">
                    <li className="brv-row"><span className="brv-rowbody"><span className="brv-rowtitle">مراجعة الوحدة الأولى.pdf</span><span className="brv-rowmeta">PDF · 1.2 ميجا</span></span></li>
                    <li className="brv-row"><span className="brv-rowbody"><span className="brv-rowtitle">مراجعة الوحدة الثانية.pdf</span><span className="brv-rowmeta">PDF · 980 كيلوبايت</span></span></li>
                </ul>
            </section>
        </>
    );
}

export function Exam({ ctx }: { ctx: Ctx }) {
    const exam = findExam(ctx.examId) ?? EXAMS[0];
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [flags, setFlags] = useState<Record<string, boolean>>({});
    const [index, setIndex] = useState(0);
    const [left, setLeft] = useState(exam.minutes * 60);
    const [submitted, setSubmitted] = useState<Attempt | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        setAnswers({});
        setFlags({});
        setIndex(0);
        setLeft(exam.minutes * 60);
        setSubmitted(null);
        setError('');
    }, [exam.id, exam.minutes]);

    const questions = exam.questions;
    const answeredCount = questions.filter((question) => answers[question.id] !== undefined).length;

    const submit = (auto = false) => {
        if (!ctx.user) return;
        const missing = questions.filter((question) => answers[question.id] === undefined).length;
        if (!auto && missing) {
            setError(`فاضل ${missing} سؤال من غير إجابة. اضغط تسليم تاني لو مصرّ.`);
            return;
        }
        const score = questions.filter((question) => answers[question.id] === question.answer).length;
        const record: Attempt = {
            id: newId('a'),
            userId: ctx.user.id,
            kind: 'exam',
            examId: exam.id,
            title: exam.title,
            answers,
            score,
            total: questions.length,
            at: nowIso(),
            byTopic: byTopicOf(questions, answers),
        };
        ctx.saveDb({
            ...ctx.db,
            attempts: [...ctx.db.attempts, record],
            results: [
                {
                    id: newId('r'),
                    userId: ctx.user.id,
                    courseId: COURSE.id,
                    lessonId: 'exam',
                    lesson: exam.title,
                    score,
                    total: questions.length,
                    at: nowIso(),
                },
                ...ctx.db.results,
            ],
        });
        setSubmitted(record);
    };

    useEffect(() => {
        if (submitted) return;
        if (left <= 0) {
            submit(true);
            return;
        }
        const timer = setTimeout(() => setLeft((value) => value - 1), 1000);
        return () => clearTimeout(timer);
    });

    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تكمل." cta={{ label: 'دخول', to: '/' }} />;

    if (submitted) {
        const value = pct(submitted.score, submitted.total);
        const passed = value >= exam.passPct;
        const previous = ctx.db.attempts.filter((item) => item.userId === ctx.user!.id && item.kind === 'exam' && item.examId === exam.id && item.id !== submitted.id);
        const units = UNITS.map((unit) => {
            const inUnit = questions.filter((question) => unitOfQuestion(question.id)?.id === unit.id);
            const right = inUnit.filter((question) => answers[question.id] === question.answer).length;
            return { unit, total: inUnit.length, right };
        }).filter((row) => row.total > 0);
        const topics = Object.entries(submitted.byTopic).map(([topicId, item]) => ({
            topicId,
            mastery: Math.round(((item.c + 2) / (item.n + 4)) * 100),
        }));
        return (
            <>
                <Crumb items={[{ label: 'الامتحانات', to: '/exams' }, { label: 'النتيجة' }]} />
                <h1 className="brv-page-title">نتيجة الامتحان</h1>
                <div className={`brv-score is-${passed ? 'ok' : 'bad'}`}>
                    <span className="brv-scorevalue">{submitted.score}/{submitted.total}</span>
                    <span className="brv-scorenote">{value}% - {passed ? 'ناجح' : 'محتاج مراجعة'}</span>
                </div>
                <section className="brv-block">
                    <p className="brv-blocktitle">أدائك حسب الوحدة</p>
                    <ul className="brv-rows">
                        {units.map((row) => (
                            <li key={row.unit.id} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{row.unit.title}</span>
                                    <span className="brv-rowmeta">{row.right} من {row.total}</span>
                                </span>
                                <Pill tone={levelLabel(pct(row.right, row.total)).tone}>{pct(row.right, row.total)}%</Pill>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className="brv-block">
                    <p className="brv-blocktitle">أدائك حسب المهارة</p>
                    <ul className="brv-rows">
                        {topics.map((item) => (
                            <li key={item.topicId} className="brv-row">
                                <span className="brv-rowbody"><span className="brv-rowtitle">{topicName(item.topicId)}</span></span>
                                <Pill tone={levelLabel(item.mastery).tone}>{item.mastery}%</Pill>
                            </li>
                        ))}
                    </ul>
                </section>
                {previous.length ? (
                    <section className="brv-block">
                        <p className="brv-blocktitle">مقارنة بمحاولاتك السابقة</p>
                        <ul className="brv-rows">
                            {previous.map((item) => (
                                <li key={item.id} className="brv-row">
                                    <span className="brv-rowbody">
                                        <span className="brv-rowtitle">{pct(item.score, item.total)}%</span>
                                        <span className="brv-rowmeta">{formatDate(item.at)}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
                <section className="brv-block">
                    <p className="brv-blocktitle">مراجعة الإجابات</p>
                    <ul className="brv-rows">
                        {questions.map((question) => {
                            const correct = answers[question.id] === question.answer;
                            return (
                                <li key={question.id} className="brv-row is-stacked">
                                    <span className="brv-rowtitle">{question.text}</span>
                                    <span className="brv-rowmeta">
                                        إجابتك: {question.options[answers[question.id]] ?? '-'} · الصح: {question.options[question.answer]}
                                    </span>
                                    <span className="brv-rowmeta">{question.explanation}</span>
                                    <Pill tone={correct ? 'ok' : 'bad'}>{correct ? 'صح' : 'غلط'}</Pill>
                                </li>
                            );
                        })}
                    </ul>
                </section>
                <div className="brv-actions">
                    <Link to="/report" className="brv-ghost">تقرير الأداء</Link>
                    <Link to="/exams" className="file-button is-compact brv-btn" data-variant="primary">رجوع للامتحانات</Link>
                </div>
            </>
        );
    }

    const question = questions[index];
    const minutes = Math.floor(left / 60);
    const seconds = left % 60;

    return (
        <>
            <div className="brv-rowhead">
                <h1 className="brv-page-title">{exam.title}</h1>
                <span className="brv-timer">{minutes}:{String(seconds).padStart(2, '0')}</span>
            </div>
            <section className="brv-paper">
                <p className="brv-paper-brand">برافو - منصة تعليمية</p>
                <h2 className="brv-paper-title">{COURSE.name} - {COURSE.grade}</h2>
                <div className="brv-paper-meta">
                    <span>الاسم: {ctx.user.name}</span>
                    <span>الترم: {COURSE.term}</span>
                    <span>الزمن: {exam.minutes} دقيقة</span>
                    <span>الدرجة النهائية: {questions.length}</span>
                </div>
                <p className="brv-paper-note">
                    تعليمات: جاوب كل الأسئلة. لكل سؤال درجة واحدة. مفيش تصحيح قبل التسليم. التسليم تلقائي لما الوقت يخلص.
                </p>
            </section>
            <p className="brv-page-sub">أجبت {answeredCount} من {questions.length} · بيتحفظ تلقائي</p>
            <div className="brv-progress"><span style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }} /></div>

            <section className="brv-question">
                <p className="brv-question-text"><span className="brv-qnum">{index + 1}</span>{question.text}<span className="brv-qmark">درجة واحدة</span></p>
                <div className="brv-options">
                    {question.options.map((option, optionIndex) => (
                        <button
                            key={option}
                            type="button"
                            className={`brv-option${answers[question.id] === optionIndex ? ' is-chosen' : ''}`}
                            onClick={() => setAnswers({ ...answers, [question.id]: optionIndex })}
                        >
                            <span className="brv-optiondot" aria-hidden="true" />
                            {option}
                        </button>
                    ))}
                </div>
                <button type="button" className="brv-ghost" onClick={() => setFlags({ ...flags, [question.id]: !flags[question.id] })}>
                    {flags[question.id] ? 'شيل علامة المراجعة' : 'علّم للمراجعة'}
                </button>
            </section>

            <div className="brv-qgrid">
                {questions.map((item, itemIndex) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`brv-qdot${answers[item.id] !== undefined ? ' is-answered' : ''}${flags[item.id] ? ' is-flagged' : ''}${itemIndex === index ? ' is-current' : ''}`}
                        onClick={() => setIndex(itemIndex)}
                    >
                        {itemIndex + 1}
                    </button>
                ))}
            </div>

            {error ? <Notice tone="bad">{error}</Notice> : null}

            <div className="brv-actions">
                <button type="button" className="brv-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>السابق</button>
                {index < questions.length - 1 ? (
                    <button type="button" className="brv-cta" onClick={() => setIndex(index + 1)}>التالي</button>
                ) : (
                    <button type="button" className="brv-cta" onClick={() => submit(false)}>سلّم الامتحان</button>
                )}
            </div>
            {index < questions.length - 1 ? (
                <button type="button" className="brv-ghost" onClick={() => submit(false)}>سلّم الامتحان دلوقتي</button>
            ) : null}
        </>
    );
}

export function Assessments({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تشوف التقييمات." cta={{ label: 'دخول', to: '/' }} />;
    const books = ASSESSMENTS.filter((item) => item.kind === 'book');
    const mocks = ASSESSMENTS.filter((item) => item.kind === 'mock');
    const row = (item: (typeof ASSESSMENTS)[number]) => (
        <li key={item.id} className="brv-row">
            <span className="brv-rowbody">
                <span className="brv-rowtitle">{item.title}</span>
                <span className="brv-rowmeta">{item.questions.length} سؤال · {item.minutes} دقيقة · النجاح {item.passPct}%</span>
            </span>
            <Link to={`/assessment/${item.id}`} className="file-button is-compact brv-btn" data-variant="primary">ابدأ</Link>
        </li>
    );
    return (
        <>
            <Crumb items={[{ label: 'الخريطة', to: '/course' }, { label: 'التقييمات' }]} />
            <h1 className="brv-page-title">التقييمات</h1>
            <p className="brv-page-sub">تقييمات الكتاب ونماذج الامتحانات — الدرجة بتظهر في آخر التقييم.</p>

            <section className="brv-block">
                <p className="brv-blocktitle">كتاب التقييمات</p>
                {books.length ? <ul className="brv-rows">{books.map(row)}</ul> : <p className="brv-rowmeta">مفيش تقييمات مضافة لحد دلوقتي.</p>}
            </section>

            <section className="brv-block">
                <p className="brv-blocktitle">نماذج امتحانات</p>
                {mocks.length ? <ul className="brv-rows">{mocks.map(row)}</ul> : <p className="brv-rowmeta">نماذج الامتحانات هتتضاف قريب.</p>}
            </section>
        </>
    );
}

export function AssessmentScreen({ ctx }: { ctx: Ctx }) {
    const routeId = useRouter().path.split('/')[2] ?? '';
    const assessment = ASSESSMENTS.find((item) => item.id === routeId) ?? ASSESSMENTS[0];
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [written, setWritten] = useState<Record<string, string>>({});
    const [grades, setGrades] = useState<Record<string, 'correct' | 'review'>>({});
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});
    const [zoom, setZoom] = useState('');
    const [done, setDone] = useState(false);

    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تحل التقييم." cta={{ label: 'دخول', to: '/' }} />;
    if (!assessment) return <Empty title="مفيش تقييمات" body="لسه مفيش تقييم متاح لكورسك." cta={{ label: 'الكورس', to: '/course' }} />;

    const questions = assessment.questions;
    const closed = questions.filter((item) => !isOpenType(item.type));
    const openItems = questions.filter((item) => isOpenType(item.type));
    const score = closed.filter((item) => answers[item.id] === item.answer).length + openItems.filter((item) => grades[item.id] === 'correct').length;

    if (done) {
        const percent = pct(score, questions.length);
        return (
            <>
                <Crumb items={[{ label: 'التقييمات', to: '/assessments' }, { label: assessment.title }]} />
                <h1 className="brv-page-title">{assessment.title}</h1>
                <div className={`brv-score is-${percent >= assessment.passPct ? 'ok' : 'bad'}`}>
                    <span className="brv-scorevalue">{score}/{questions.length}</span>
                    <span className="brv-scorenote">{percent}% - {percent >= assessment.passPct ? 'ناجح' : 'محتاج مراجعة'}</span>
                </div>
                <div className="brv-actions">
                    <Link to="/assessments" className="file-button is-compact brv-btn" data-variant="primary">كل التقييمات</Link>
                </div>
            </>
        );
    }

    const question = questions[index];
    if (!question) return <Empty title="التقييم فاضي" body="مفيش أسئلة في التقييم ده." cta={{ label: 'التقييمات', to: '/assessments' }} />;
    const chosen = answers[question.id];
    const open = isOpenType(question.type);
    const shown = revealed[question.id];

    return (
        <>
            <Crumb items={[{ label: 'التقييمات', to: '/assessments' }, { label: assessment.title }]} />
            <div className="brv-rowhead">
                <h1 className="brv-page-title">{assessment.title}</h1>
                <span className="brv-rowmeta">سؤال {index + 1} من {questions.length}</span>
            </div>
            <div className="brv-progress"><span style={{ width: `${Math.round(((index + 1) / questions.length) * 100)}%` }} /></div>

            <section className="brv-question">
                <p className="brv-question-text"><span className="brv-qnum">{index + 1}</span>{question.text}</p>
                <p className="brv-rowmeta">{TYPE_LABELS[question.type] ?? question.type}{question.source ? ` · ${question.source}` : ''}</p>
                {question.image ? (
                    <figure className="brv-qimage">
                        <img src={question.image} alt="صورة السؤال" onClick={() => setZoom(question.image ?? '')} />
                        <figcaption className="brv-rowmeta">اضغط على الصورة لتكبيرها</figcaption>
                    </figure>
                ) : null}

                {open ? (
                    <>
                        <textarea
                            className="brv-answerbox"
                            placeholder="اكتب إجابتك هنا…"
                            rows={4}
                            value={written[question.id] ?? ''}
                            onChange={(event) => setWritten({ ...written, [question.id]: event.target.value })}
                        />
                        {!shown ? (
                            (written[question.id] ?? '').trim() ? (
                                <button
                                    type="button"
                                    className="brv-cta"
                                    onClick={() => setRevealed({ ...revealed, [question.id]: true })}
                                >
                                    شوف الإجابة النموذجية
                                </button>
                            ) : (
                                <div className="brv-actions">
                                    <button
                                        type="button"
                                        className="brv-ghost"
                                        onClick={() => setRevealed({ ...revealed, [question.id]: true })}
                                    >
                                        مش عارف — وريني الإجابة
                                    </button>
                                </div>
                            )
                        ) : (
                            <>
                                <Notice tone="info">
                                    {question.modelAnswer
                                        ? `الإجابة النموذجية: ${question.modelAnswer}`
                                        : 'الإجابة في الكتاب، راجع الصفحة وصحّح إجابتك بنفسك.'}
                                    {question.source ? <span className="brv-rowmeta"> · {question.source}</span> : null}
                                </Notice>
                                <div className="brv-actions">
                                    <button type="button" className={`brv-ghost${grades[question.id] === 'correct' ? ' is-active' : ''}`} onClick={() => setGrades({ ...grades, [question.id]: 'correct' })}>إجابتي صح</button>
                                    <button type="button" className={`brv-ghost${grades[question.id] === 'review' ? ' is-active' : ''}`} onClick={() => setGrades({ ...grades, [question.id]: 'review' })}>محتاج مراجعة</button>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <>
                        <div className="brv-options">
                            {question.options.map((option, optionIndex) => {
                                const isChosen = chosen === optionIndex;
                                const state = chosen === undefined ? '' : optionIndex === question.answer ? ' is-correct' : isChosen ? ' is-wrong' : '';
                                return (
                                    <button key={option} type="button" className={`brv-option${isChosen ? ' is-chosen' : ''}${state}`} onClick={() => setAnswers({ ...answers, [question.id]: optionIndex })}>
                                        <span className="brv-optiondot" aria-hidden="true" />
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                        {chosen !== undefined ? (
                            <Notice tone={chosen === question.answer ? 'ok' : 'bad'}>
                                {chosen === question.answer ? 'صح. ' : 'غلط. '}
                                {question.correction ? `${question.correction} ` : ''}
                                {question.source ? <span className="brv-rowmeta"> · {question.source}</span> : null}
                            </Notice>
                        ) : null}
                    </>
                )}
            </section>

            {zoom ? (
                <div className="brv-lightbox" role="dialog" onClick={() => setZoom('')}>
                    <img src={zoom} alt="صورة السؤال مكبّرة" />
                    <button type="button" className="brv-lightbox-close" onClick={() => setZoom('')}>إغلاق</button>
                </div>
            ) : null}

            <div className="brv-actions">
                <button type="button" className="brv-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>السابق</button>
                {index < questions.length - 1 ? (
                    <button type="button" className="brv-cta" disabled={open ? !grades[question.id] : chosen === undefined} onClick={() => setIndex(index + 1)}>التالي</button>
                ) : (
                    <button type="button" className="brv-cta" onClick={() => setDone(true)}>إنهاء التقييم</button>
                )}
            </div>
        </>
    );
}
