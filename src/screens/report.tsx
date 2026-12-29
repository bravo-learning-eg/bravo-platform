import React from 'react';
import { Link } from '../instinct';
import { LESSONS, TOPICS, topicName } from '../content';
import { levelLabel, overallLevel, pct, topicStats } from '../store';
import type { Ctx } from '../ctx';
import { Crumb, Empty, Notice, Pill } from '../ui';

export function Report({ ctx }: { ctx: Ctx }) {
    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك عشان تشوف تقريرك." cta={{ label: 'دخول', to: '/' }} />;

    const mine = ctx.db.attempts.filter((item) => item.userId === ctx.user!.id);
    const stats = topicStats(mine, ctx.user.id);
    const answered = stats.reduce((sum, item) => sum + item.n, 0);
    const exams = mine.filter((item) => item.kind === 'exam').length;
    const overall = overallLevel(mine, ctx.user.id);
    const level = levelLabel(overall);
    const ready = answered >= 20 && stats.length >= 3 && exams >= 1;

    const strong = stats.filter((item) => item.mastery >= 85 && item.n >= 5);
    const weak = stats.filter((item) => item.mastery < 50 && item.n >= 5);

    const lessonsFor = (topicId: string) => LESSONS.filter((lesson) => lesson.practice.some((question) => question.topicId === topicId));

    return (
        <>
            <Crumb items={[{ label: 'الكورس', to: '/course' }, { label: 'تقرير الأداء' }]} />
            <h1 className="brv-page-title">تقرير الأداء</h1>
            <p className="brv-page-sub">التقرير بيتبني من إجاباتك على التدريبات والامتحانات، مش من عدد الفيديوهات اللي شفتها.</p>

            {!ready ? (
                <Notice tone="mid">
                    لسه بدري على التقرير: محتاج {answered < 20 ? `${20 - answered} سؤال كمان` : 'أسئلة على 3 مهارات مختلفة'}
                    {exams < 1 ? ' وامتحان شامل واحد على الأقل' : ''} عشان الأرقام تبقى موثوقة.
                </Notice>
            ) : null}

            <div className={`brv-score is-${level.tone === 'bad' ? 'bad' : 'ok'}`}>
                <span className="brv-scorevalue">{overall}%</span>
                <span className="brv-scorenote">عدد الأسئلة: {answered} · عدد الامتحانات: {exams} · مستواك العام - {level.label}</span>
            </div>

            <section className="brv-block">
                <p className="brv-blocktitle">مستواك في كل مهارة</p>
                <ul className="brv-rows">
                    {TOPICS.map((topic) => {
                        const stat = stats.find((item) => item.topicId === topic.id);
                        const value = stat?.mastery ?? 0;
                        const tone = stat ? levelLabel(value).tone : 'mid';
                        return (
                            <li key={topic.id} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{topic.name}</span>
                                    <span className="brv-rowmeta">
                                        {stat ? `${stat.c} صح من ${stat.n}` : 'لسه مفيش بيانات'}
                                        {stat ? ` · ${value >= 85 ? 'استمر' : value >= 70 ? 'مراجعة بسيطة' : value >= 50 ? 'تدريب إضافي' : 'أعد شرح الدرس'}` : ''}
                                    </span>
                                </span>
                                <Pill tone={tone}>{stat ? `${value}%` : '-'}</Pill>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="brv-block">
                <p className="brv-blocktitle">نقاط قوتك</p>
                {strong.length ? (
                    <ul className="brv-rows">
                        {strong.map((item) => (
                            <li key={item.topicId} className="brv-row">
                                <span className="brv-rowbody"><span className="brv-rowtitle">{topicName(item.topicId)}</span></span>
                                <Pill tone="ok">{item.mastery}%</Pill>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="brv-prose">لسه مفيش مهارة وصلت 85% على 5 أسئلة على الأقل. كمّل تدريبات وهتظهر.</p>
                )}
            </section>

            <section className="brv-block">
                <p className="brv-blocktitle">نقاط الضعف</p>
                {weak.length ? (
                    <ul className="brv-rows">
                        {weak.map((item) => (
                            <li key={item.topicId} className="brv-row is-stacked">
                                <span className="brv-rowtitle">{topicName(item.topicId)} - {item.mastery}%</span>
                                <span className="brv-rowmeta">
                                    راجع: {lessonsFor(item.topicId).map((lesson) => lesson.title).join(' · ') || 'دروس المهارة'}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="brv-prose">مفيش مهارة تحت 50% على 5 أسئلة. تمام.</p>
                )}
            </section>

            <section className="brv-block">
                <p className="brv-blocktitle">خطة التحسين</p>
                <ul className="brv-rows">
                    {(weak.length ? weak : stats.filter((item) => item.mastery < 70)).slice(0, 3).map((item) => {
                        const lesson = lessonsFor(item.topicId)[0];
                        return (
                            <li key={item.topicId} className="brv-row">
                                <span className="brv-rowbody">
                                    <span className="brv-rowtitle">{lesson ? lesson.title : topicName(item.topicId)}</span>
                                    <span className="brv-rowmeta">راجع الدرس ثم حل تدريبه - {topicName(item.topicId)}</span>
                                </span>
                                {lesson ? (
                                    <Link to="/lesson" className="file-button is-compact brv-btn" data-variant="primary" onClick={() => ctx.setLessonId(lesson.id)}>
                                        افتح
                                    </Link>
                                ) : null}
                            </li>
                        );
                    })}
                    {!weak.length && stats.filter((item) => item.mastery < 70).length === 0 ? (
                        <li className="brv-row"><span className="brv-rowbody"><span className="brv-rowtitle">مفيش حاجة مطلوبة دلوقتي</span><span className="brv-rowmeta">كمّل الدروس الجديدة</span></span></li>
                    ) : null}
                </ul>
            </section>

            <div className="brv-actions">
                <Link to="/exams" className="brv-ghost">الامتحانات</Link>
                <Link to="/course" className="file-button is-compact brv-btn" data-variant="primary">خريطة المنهج</Link>
            </div>
        </>
    );
}
