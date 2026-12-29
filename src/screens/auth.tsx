import React, { useMemo, useState } from 'react';
import { Link } from '../instinct';
import { PAYMENTS, STAGES, SUBJECTS, courseFor, findPayment, findStage, findSubject } from '../catalog';
import { newId, nowIso, type User } from '../store';
import type { Ctx } from '../ctx';
import { CheckIcon, Crumb, Empty, Field, Notice, Pill, Steps } from '../ui';

const STEPS = ['بياناتك', 'كود التحقق', 'الدفع'];

export function Register({ ctx }: { ctx: Ctx }) {
    const [step, setStep] = useState(0);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [stageId, setStageId] = useState(ctx.pick.stageId ?? 'p1');
    const [subjects, setSubjects] = useState<string[]>(ctx.pick.subjectId ? [ctx.pick.subjectId] : ['social']);
    const [otp, setOtp] = useState('');
    const [entered, setEntered] = useState('');
    const [payment, setPayment] = useState('center');
    const [code, setCode] = useState('');
    const [agree, setAgree] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    const stage = findStage(stageId);
    const course = subjects[0] ? courseFor(subjects[0], stageId) : undefined;

    const toggleSubject = (id: string) => {
        setSubjects((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    };

    const next = () => {
        setError('');
        if (step === 0) {
            if (name.trim().length < 3) return setError('اكتب اسمك بالكامل.');
            if (!/^01\d{9}$/.test(phone)) return setError('رقم الموبايل لازم ١١ رقم ويبدأ بـ 01.');
            if (email && !/^\S+@\S+\.\S+$/.test(email)) return setError('الإيميل مش صحيح.');
            if (pass.length < 6) return setError('الباسورد ٦ حروف على الأقل.');
            if (ctx.db.users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase() && email)) {
                return setError('فيه حساب بالإيميل ده بالفعل.');
            }
            if (!subjects.length) return setError('اختار مادة واحدة على الأقل.');
            setOtp('1234');
            setStep(1);
            return;
        }
        if (step === 1) {
            if (entered.trim() !== otp) return setError('كود التحقق غلط. جرّب تاني.');
            setStep(2);
        }
    };

    const finish = async () => {
        setError('');
        if (!agree) return setError('لازم توافق على الشروط.');
        if (!course) return setError('الكورس مش متاح للمرحلة دي لسه.');
        if (payment === 'center') {
            const info = await ctx.lookupCode(code);
            if (!info.found || info.course_id !== course.id) return setError('الكود مش موجود أو مش لكورسك.');
            if (info.used && !info.mine) return setError('الكود ده مستخدم قبل كده.');
        }
        const problem = await ctx.register({
            name: name.trim(),
            phone,
            email: email.trim(),
            pass,
            stageId,
            subjects,
            payment,
            code: payment === 'center' ? code.trim().toUpperCase() : '',
        });
        if (problem) return setError(problem);
        ctx.setPick({ levelId: 'prep', stageId, subjectId: subjects[0] });
        setDone(true);
    };

    if (done) {
        return (
            <div className="brv-done">
                <span className="brv-donecheck"><CheckIcon /></span>
                <h1 className="brv-page-title">أهلًا يا {name.split(' ')[0]}</h1>
                <p className="brv-page-sub">
                    {payment === 'center'
                        ? 'حسابك اتعمل والكورس اتفتح. ابدأ بأول درس.'
                        : 'حسابك اتعمل. هيوصلك على واتساب تعليمات الدفع، والكورس بيفتح أول ما يتأكد.'}
                </p>
                <Link to="/course" className="file-button is-compact brv-btn" data-variant="primary">افتح كورسك</Link>
            </div>
        );
    }

    return (
        <>
            <Crumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'حساب جديد' }]} />
            <div className="brv-cardpage">
            <p className="brv-pillnote">المعاينة مجانية قبل الاشتراك</p>
            <h1 className="brv-page-title">اعمل حسابك في برافو</h1>
            <Steps labels={STEPS} current={step} />

            {step === 0 ? (
                <div className="brv-panel">
                    <div className="brv-form">
                        <Field label="الاسم بالكامل" value={name} onChange={setName} placeholder="محمد أحمد علي" />
                        <Field label="رقم الموبايل" value={phone} onChange={setPhone} prefix="+20" placeholder="1012345678" ltr inputMode="tel" hint="الرقم اللي هتستلم عليه كود التحقق." />
                        <Field label="الإيميل (اختياري)" value={email} onChange={setEmail} type="email" ltr placeholder="name@example.com" />
                        <Field label="الباسورد" value={pass} onChange={setPass} type="password" ltr hint="٦ حروف أو أرقام على الأقل." />
                    </div>
                    <p className="brv-blocktitle">المرحلة الدراسية</p>
                    <div className="brv-chips">
                        {STAGES.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`brv-chip${stageId === item.id ? ' is-on' : ''}`}
                                onClick={() => setStageId(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <p className="brv-blocktitle">المواد</p>
                    <div className="brv-chips">
                        {SUBJECTS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`brv-chip${subjects.includes(item.id) ? ' is-on' : ''}${item.live ? '' : ' is-off'}`}
                                onClick={() => toggleSubject(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <p className="brv-hint">تقدر تختار أكتر من مادة، والمواد اللي لسه مش متاحة هتتفعّل أول ما تنزل.</p>
                </div>
            ) : null}

            {step === 1 ? (
                <div className="brv-panel">
                    <p className="brv-panel-title">كود التحقق</p>
                    <p className="brv-prose">بعتنا كود ٤ أرقام على <bdi dir="ltr">+20 {phone}</bdi>. اكتبه تحت.</p>
                    <Notice tone="note">كود التحقق للتجربة هو <bdi>1234</bdi> - مفيش رسالة SMS فعلية في النسخة دي.</Notice>
                    <div className="brv-form">
                        <Field label="الكود" value={entered} onChange={setEntered} ltr inputMode="numeric" placeholder="1234" onEnter={next} />
                    </div>
                </div>
            ) : null}

            {step === 2 ? (
                <div className="brv-panel">
                    <p className="brv-panel-title">طريقة الدفع</p>
                    <p className="brv-prose">
                        {course
                            ? `${findSubject(course.subjectId)?.label} - ${stage?.label} · ${course.price} جنيه للترم`
                            : 'اختار مادة متاحة عشان تدفع.'}
                    </p>
                    <ul className="brv-pays">
                        {PAYMENTS.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className={`brv-pay${payment === item.id ? ' is-on' : ''}`}
                                    onClick={() => setPayment(item.id)}
                                >
                                    <span className="brv-paydot" aria-hidden="true" />
                                    <span className="brv-paybody">
                                        <span className="brv-paytitle">{item.label}</span>
                                        <span className="brv-paynote">{item.note}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                    {payment === 'center' ? (
                        <div className="brv-form">
                            <Field label="كود السنتر" value={code} onChange={setCode} ltr placeholder="BRAVO-XXXX-XXXX" hint="موجود على الكارت اللي اشتريته من السنتر." />
                        </div>
                    ) : (
                        <Notice tone="note">
                            في النسخة التجريبية مش هيتم خصم فلوس. الكورس بيفتح بكود السنتر أو بعد ربط بوابة الدفع.
                        </Notice>
                    )}
                    <label className="brv-check">
                        <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} />
                        <span>موافق على الشروط والقواعد.</span>
                    </label>
                    <p className="brv-hint">
                        <a href="/terms" target="_blank" rel="noreferrer">اقرأ الشروط كاملة</a> - بتفتح في تاب جديد من غير ما تفقد بياناتك.
                    </p>
                </div>
            ) : null}

            {error ? <Notice tone="bad">{error}</Notice> : null}

            <div className="brv-actions">
                {step > 0 ? (
                    <button type="button" className="brv-ghost" onClick={() => { setError(''); setStep(step - 1); }}>رجوع</button>
                ) : null}
                {step < 2 ? (
                    <button type="button" className="brv-cta" onClick={next}>كمّل</button>
                ) : (
                    <button type="button" className="brv-cta" onClick={finish}>اعمل الحساب</button>
                )}
            </div>
            <p className="brv-hint">عندك حساب؟ <Link to="/">ادخل من هنا</Link></p>
            </div>
        </>
    );
}

export function Checkout({ ctx }: { ctx: Ctx }) {
    const stageId = ctx.pick.stageId ?? ctx.user?.stageId ?? null;
    const subjectId = ctx.pick.subjectId ?? ctx.user?.subjects?.[0] ?? null;
    const course = stageId && subjectId ? courseFor(subjectId, stageId) : undefined;
    const subject = course ? findSubject(course.subjectId) : null;
    const [payment, setPayment] = useState(ctx.user?.payment ?? 'center');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك وبعدها فعّل الكورس." cta={{ label: 'دخول', to: '/' }} />;
    if (!course) return <Empty title="مفيش كورس" body="اختار المرحلة والمادة الأول." cta={{ label: 'اختار المرحلة', to: '/start' }} />;

    const pay = async () => {
        setError('');
        if (payment === 'center') {
            const info = await ctx.lookupCode(code);
            if (!info.found || info.course_id !== course.id) return setError('الكود مش موجود أو مش لكورسك.');
            if (info.used && !info.mine) return setError('الكود ده مستخدم قبل كده.');
            const problem = await ctx.redeemCode(code);
            if (problem) return setError(problem);
            await ctx.setPayment(payment);
            setDone(true);
            return;
        }
        ctx.saveDb({
            ...ctx.db,
            users: ctx.db.users.map((user) =>
                user.id === current.id
                    ? {
                          ...user,
                          payment,
                          enrollments: [
                              ...(user.enrollments ?? []).filter((entry2) => entry2.courseId !== course.id),
                              { courseId: course.id, active: false, method: payment, at: nowIso() },
                          ],
                      }
                    : user,
            ),
        });
        setDone(true);
    };

    if (done) {
        return (
            <>
                <div className="brv-done">
                    <span className="brv-donecheck"><CheckIcon /></span>
                    <h1 className="brv-page-title">تمام</h1>
                    <p className="brv-page-sub">
                        {payment === 'center'
                            ? 'الكورس اتفتح. ابدأ بأول درس.'
                            : 'سجلنا طلبك. هيوصلك على واتساب تعليمات الدفع، والكورس بيفتح أول ما يتأكد.'}
                    </p>
                    <Link to="/course" className="file-button is-compact brv-btn" data-variant="primary">افتح الكورس</Link>
                </div>
            </>
        );
    }

    return (
        <>
            <Crumb items={[{ label: 'الكورس', to: '/course' }, { label: 'تفعيل الاشتراك' }]} />
            <div className="brv-cardpage">
            <h1 className="brv-page-title">فعّل {subject?.label}</h1>
            <p className="brv-page-sub">{findStage(stageId)?.label} · {course.term} · {course.price} جنيه</p>
            <ul className="brv-pays">
                {PAYMENTS.map((item) => (
                    <li key={item.id}>
                        <button type="button" className={`brv-pay${payment === item.id ? ' is-on' : ''}`} onClick={() => setPayment(item.id)}>
                            <span className="brv-paydot" aria-hidden="true" />
                            <span className="brv-paybody">
                                <span className="brv-paytitle">{item.label}</span>
                                <span className="brv-paynote">{item.note}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            {payment === 'center' ? (
                <div className="brv-form">
                    <Field label="كود السنتر" value={code} onChange={setCode} ltr placeholder="BRAVO-XXXX-XXXX" onEnter={pay} />
                </div>
            ) : (
                <Notice tone="note">في النسخة التجريبية مش هيتم خصم فلوس. الفلوس بتتحرك في النسخة الحقيقية بعد ربط بوابة الدفع.</Notice>
            )}
            {error ? <Notice tone="bad">{error}</Notice> : null}
            <button type="button" className="brv-cta" onClick={pay}>{payment === 'center' ? 'فعّل بالكود' : 'سجّل الطلب'}</button>
            </div>
        </>
    );
}

export function Activate({ ctx }: { ctx: Ctx }) {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [ok, setOk] = useState('');
    const stageId = ctx.pick.stageId ?? ctx.user?.stageId ?? 'p1';
    const subjectId = ctx.pick.subjectId ?? ctx.user?.subjects?.[0] ?? 'social';
    const course = courseFor(subjectId, stageId);
    const label = useMemo(() => (course ? `${findSubject(course.subjectId)?.label} - ${findStage(stageId)?.label}` : ''), [course, stageId]);

    if (!ctx.user) return <Empty title="محتاج تدخل الأول" body="ادخل بحسابك." cta={{ label: 'دخول', to: '/' }} />;

    const submit = async () => {
        if (!course) return setError('اختار المرحلة والمادة الأول.');
        const info = await ctx.lookupCode(code);
        if (!info.found || info.course_id !== course.id) return setError('الكود مش موجود أو مش لكورسك.');
        if (info.used && !info.mine) return setError('الكود مستخدم قبل كده.');
        const problem = await ctx.redeemCode(code);
        if (problem) return setError(problem);
        setError('');
        setOk('الكورس اتفتح.');
    };

    return (
        <>
            <div className="brv-cardpage">
            <h1 className="brv-page-title">كود التفعيل</h1>
            <p className="brv-page-sub">{label}</p>
            <div className="brv-form">
                <Field label="الكود" value={code} onChange={setCode} ltr placeholder="BRAVO-XXXX-XXXX" onEnter={submit} />
            </div>
            {error ? <Notice tone="bad">{error}</Notice> : null}
            {ok ? <Notice tone="ok">{ok} <Link to="/course">افتح الكورس</Link></Notice> : null}
            <button type="button" className="brv-cta" onClick={submit}>فعّل</button>
            </div>
        </>
    );
}
