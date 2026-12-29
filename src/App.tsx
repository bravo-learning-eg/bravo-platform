import React, { useCallback, useEffect, useState } from 'react';
import { Closing, FileCard, NavLink, Route, Routes, useLocalState } from './instinct';
import { nowIso, type DB, type DeviceState, type Selection, type User } from './store';
import { EMPTY, loadDb, pushDb } from './sync';
import { loadContent } from './contentDb';
import { auth, rest, signOut } from './sb';
import type { Ctx, RegisterInput } from './ctx';
import { Empty, savedText } from './ui';
import { courseFor } from './catalog';
import { Courses, Grades, Home, Start, Subjects } from './screens/start';
import { AssessmentScreen, Assessments, CoursePage, Exam, ExamLibrary, LessonScreen, Practice, SummaryScreen } from './screens/learn';
import { Report } from './screens/report';
import { Activate, Checkout, Register } from './screens/auth';
import { Account, Teacher, Terms } from './screens/misc';

export function App() {
    const [db, setDb] = useState<DB>(EMPTY);
    const [userId, setUserId] = useState<string | null>(null);
    const [ready, setReady] = useState(false);
    const [, setContentVersion] = useState(0);
    const [message, setMessage] = useState('');
    const [deviceRaw, setDeviceRaw] = useLocalState('bravo.device.v5', { id: '', other: false });
    const [pickRaw, setPickRaw] = useLocalState('bravo.pick.v5', { levelId: 'prep', stageId: null, subjectId: null });

    const device = (deviceRaw as DeviceState) ?? { id: '', other: false };
    const pick = (pickRaw as Selection) ?? { levelId: 'prep', stageId: null, subjectId: null };

    const [lessonId, setLessonId] = useState('l1');
    const [examId, setExamId] = useState('x1');
    const [tab, setTab] = useState('students');
    const [ip, setIp] = useState('');

    useEffect(() => {
        if (deviceRaw?.ready && !device.id) {
            setDeviceRaw({ id: `dev-${Math.random().toString(36).slice(2, 10)}`, other: false });
        }
    }, [deviceRaw?.ready, device.id]);

    useEffect(() => {
        let alive = true;
        fetch('https://api.ipify.org?format=json')
            .then((response) => response.json())
            .then((data: { ip?: string }) => {
                if (alive && data && typeof data.ip === 'string') setIp(data.ip);
            })
            .catch(() => undefined);
        return () => {
            alive = false;
        };
    }, []);

    const currentDevice = device.id ? (device.other ? `${device.id}-b` : device.id) : '';

    // أول ما المنصة تفتح: نرجّع الجلسة من Supabase ونحمّل بيانات المستخدم
    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const content = await loadContent('p1');
                if (alive && content) setContentVersion((value) => value + 1);
                const restored = await auth.restore();
                if (alive && restored) {
                    const loaded = await loadDb();
                    if (!alive) return;
                    setDb(loaded);
                    setUserId(restored);
                }
            } catch (error) {
                if (alive) setMessage(`تعذر تحميل البيانات: ${(error as Error).message}`);
            } finally {
                if (alive) setReady(true);
            }
        })();
        return () => {
            alive = false;
        };
    }, []);

    const reload = useCallback(async () => {
        const loaded = await loadDb();
        setDb(loaded);
    }, []);

    const reloadContent = useCallback(async () => {
        const me = db.users.find((u) => u.id === userId);
        await loadContent(pick.stageId ?? me?.stageId ?? 'p1', me?.role === 'teacher');
        setContentVersion((value) => value + 1);
        await reload();
    }, [reload, pick.stageId]);

    // لما الطالب يغيّر الصف، بنجيب مقرر الصف ده
    useEffect(() => {
        if (!ready) return;
        let alive = true;
        (async () => {
            const me = db.users.find((u) => u.id === userId);
            const ok = await loadContent(pick.stageId ?? me?.stageId ?? 'p1', me?.role === 'teacher');
            if (alive && ok) setContentVersion((value) => value + 1);
        })();
        return () => {
            alive = false;
        };
    }, [pick.stageId, ready]);

    const saveDb = useCallback((next: DB) => {
        setDb(next);
        setMessage('بيتحفظ…');
        pushDb(next)
            .then(() => setMessage('اتحفظ على سيرفر برافو'))
            .catch((error: Error) => setMessage(`مش اتحفظ: ${error.message}`));
    }, []);

    const patchUser = (id: string, patch: Partial<User>) =>
        saveDb({ ...db, users: db.users.map((item) => (item.id === id ? { ...item, ...patch } : item)) });

    const user = db.users.find((item) => item.id === userId) ?? null;

    // بعد أي دخول/تسجيل: نحمّل البيانات، ونربط الجهاز للطالب
    const afterAuth = async (id: string): Promise<string | null> => {
        const loaded = await loadDb();
        const me = loaded.users.find((item) => item.id === id) ?? null;
        if (!me) {
            signOut();
            return 'الحساب اتعمل بس بياناته لسه مش جاهزة. جرّب تدخل تاني بعد لحظة.';
        }
        if (me.role === 'student') {
            let fingerprint = currentDevice;
            if (!fingerprint) {
                fingerprint = `dev-${Math.random().toString(36).slice(2, 10)}`;
                setDeviceRaw({ id: fingerprint, other: false });
            }
            const result = await rest.rpc<{ status: string }>('rt_bind_device', {
                fingerprint,
                device_name: (navigator.userAgent || '').slice(0, 80),
            });
            if (result?.status === 'mismatch') {
                signOut();
                setDb(loaded);
                return 'الحساب اتقفل: فيه دخول من جهاز تاني. المدرس يقدر يفتحه من لوحته.';
            }
            if (result?.status === 'suspended') {
                signOut();
                setDb(loaded);
                return 'الحساب مقفول. المدرس لازم يفتحه الأول.';
            }
        }
        const fresh = await loadDb();
        setDb(fresh);
        setUserId(id);
        if (me.stageId) {
            setPickRaw({ levelId: 'prep', stageId: me.stageId, subjectId: me.subjects[0] ?? null });
        } else if (me.role === 'teacher') {
            // المدرس مش مربوط بصف، فبنخليه يبدأ من أولى إعدادي
            setPickRaw({ levelId: 'prep', stageId: pickRaw?.stageId ?? 'p1', subjectId: pickRaw?.subjectId ?? 'social' });
        }
        if (me.role === 'teacher' && !window.location.hash.includes('/teacher')) {
            window.location.hash = '/teacher';
        }
        return null;
    };

    const login = async (identifier: string, pass: string): Promise<string | null> => {
        const clean = identifier.trim();
        try {
            let email = clean.toLowerCase();
            if (/^01\d{9}$/.test(clean)) {
                const found = await rest.rpc<string | null>('rt_email_for_phone', { p_phone: clean });
                if (!found) return 'مفيش حساب بالرقم ده.';
                email = found;
            }
            const id = await auth.signIn(email, pass);
            if (!id) return 'تعذر الدخول.';
            return await afterAuth(id);
        } catch (error) {
            const text = (error as Error).message;
            if (/invalid login credentials/i.test(text)) return 'الباسورد أو البيانات غلط.';
            if (/email not confirmed/i.test(text)) return 'الإيميل محتاج تأكيد الأول.';
            return `تعذر الدخول: ${text}`;
        }
    };

    const register = async (input: RegisterInput): Promise<string | null> => {
        const email = input.email || `${input.phone}@bravo.local`;
        const course = courseFor(input.subjects[0] ?? 'social', input.stageId);
        try {
            const id = await auth.signUp(email, input.pass, {
                role: 'student',
                full_name: input.name,
                phone: input.phone,
                stage_id: input.stageId,
                subjects: input.subjects,
                payment: input.payment,
            });
            if (!id) return 'تعذر إنشاء الحساب.';
            if (input.code && course) {
                const result = await rest.rpc<{ ok: boolean; error?: string }>('rt_redeem_code', { raw: input.code });
                if (!result?.ok) {
                    await rest.upsert('rt_enrollments', [
                        { user_id: id, course_id: course.id, term_id: 't1', active: false, method: input.payment, at: nowIso() },
                    ]);
                }
            } else if (course) {
                await rest.upsert('rt_enrollments', [
                    { user_id: id, course_id: course.id, term_id: 't1', active: false, method: input.payment, at: nowIso() },
                ]);
            }
            return await afterAuth(id);
        } catch (error) {
            const text = (error as Error).message;
            if (/already registered|already been registered|User already registered/i.test(text)) return 'فيه حساب بالإيميل ده بالفعل.';
            return `تعذر إنشاء الحساب: ${text}`;
        }
    };

    const redeemCode = async (code: string): Promise<string | null> => {
        try {
            const result = await rest.rpc<{ ok: boolean; error?: string }>('rt_redeem_code', { raw: code.trim().toUpperCase() });
            if (!result?.ok) {
                return result?.error === 'CODE_USED' ? 'الكود ده مستخدم قبل كده.' : 'الكود مش موجود أو مش لكورسك.';
            }
            await reload();
            return null;
        } catch (error) {
            return `تعذر تفعيل الكود: ${(error as Error).message}`;
        }
    };

    const setPayment = async (method: string) => {
        if (!userId) return;
        try {
            await rest.upsert('rt_users', [{ id: userId, payment: method }]);
            await reload();
        } catch (error) {
            setMessage(`تعذر حفظ طريقة الدفع: ${(error as Error).message}`);
        }
    };

    const lookupCode = async (code: string) => {
        try {
            const info = await rest.rpc<{ found: boolean; course_id?: string; term_id?: string; used?: boolean; mine?: boolean }>(
                'rt_lookup_code',
                { raw: code.trim().toUpperCase() },
            );
            return info ?? { found: false };
        } catch {
            return { found: false };
        }
    };

    const ctx: Ctx = {
        db,
        user,
        device: currentDevice,
        other: device.other,
        ip,
        pick,
        setPick: (next) => setPickRaw(next),
        lessonId,
        setLessonId,
        examId,
        setExamId,
        saveDb,
        patchUser,
        login,
        register,
        redeemCode,
        lookupCode,
        reload,
        reloadContent,
        setPayment,
        logout: () => {
            signOut();
            setUserId(null);
            setDb(EMPTY);
            setTab('students');
            setMessage('');
        },
        toggleDevice: () => setDeviceRaw({ id: device.id, other: !device.other }),
        ready,
        savedMessage: message,
    };

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="brv-bar">
                <NavLink to="/" end className="brv-brand"><span className="brv-mark" aria-hidden="true">ب</span>برافو</NavLink>
                <nav className="brv-nav" aria-label="أقسام المنصة">
                    {user?.role === 'teacher' ? <NavLink to="/teacher">لوحة المدرس</NavLink> : null}
                    {user ? <NavLink to="/course">كورساتي</NavLink> : null}
                    {user ? <NavLink to="/account">حسابي</NavLink> : null}
                    {user ? <NavLink to="/terms">الشروط</NavLink> : null}
                    {!user ? <NavLink to="/register">حساب جديد</NavLink> : null}
                </nav>
                {user ? (
                    <button type="button" className="brv-signout" onClick={ctx.logout}>خروج</button>
                ) : null}
            </div>

            <div className="brv-main">
                <Routes>
                    <Route path="/" element={<Home ctx={ctx} />} />
                    <Route path="/start" element={<Start ctx={ctx} />} />
                    <Route path="/grades" element={<Grades ctx={ctx} />} />
                    <Route path="/subjects" element={<Subjects ctx={ctx} />} />
                    <Route path="/courses" element={<Courses ctx={ctx} />} />
                    <Route path="/course" element={<CoursePage ctx={ctx} />} />
                    <Route path="/lesson" element={<LessonScreen ctx={ctx} />} />
                    <Route path="/lesson/*" element={<LessonScreen ctx={ctx} />} />
                    <Route path="/summary" element={<SummaryScreen ctx={ctx} />} />
                    <Route path="/summary/*" element={<SummaryScreen ctx={ctx} />} />
                    <Route path="/assessments" element={<Assessments ctx={ctx} />} />
                    <Route path="/assessment/*" element={<AssessmentScreen ctx={ctx} />} />
                    <Route path="/practice" element={<Practice ctx={ctx} />} />
                    <Route path="/exams" element={<ExamLibrary ctx={ctx} />} />
                    <Route path="/report" element={<Report ctx={ctx} />} />
                    <Route path="/exam" element={<Exam ctx={ctx} />} />
                    <Route path="/register" element={<Register ctx={ctx} />} />
                    <Route path="/checkout" element={<Checkout ctx={ctx} />} />
                    <Route path="/activate" element={<Activate ctx={ctx} />} />
                    <Route path="/terms" element={<Terms ctx={ctx} />} />
                    <Route path="/account" element={<Account ctx={ctx} />} />
                    <Route path="/teacher" element={<Teacher ctx={ctx} tab={tab} setTab={setTab} />} />
                    <Route path="*" element={<Empty title="الصفحة مش موجودة" body="الرابط ده مش موجود. ارجع للرئيسية واختار من القائمة." cta={{ label: 'الرئيسية', to: '/' }} />} />
                </Routes>
            </div>

            <Closing>
                نسخة تجريبية - البيانات بتتحفظ على سيرفر برافو (Supabase) وبتفتح من أي جهاز. {savedText(ctx.savedMessage, ctx.ready)}
                {typeof __BUILD__ !== 'undefined' ? <span className="brv-rowmeta"> · نسخة {__BUILD__}</span> : null}
            </Closing>
        </FileCard>
    );
}
