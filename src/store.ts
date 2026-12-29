export type Role = 'teacher' | 'student';

export type Enrollment = { courseId: string; termId?: string; active: boolean; method: string; at: string };

export type User = {
    id: string;
    role: Role;
    name: string;
    phone: string;
    email: string;
    pass: string;
    stageId: string | null;
    subjects: string[];
    payment: string | null;
    enrollments: Enrollment[];
    deviceId: string | null;
    pendingDevice: string | null;
    suspended: boolean;
    suspendedAt: string | null;
    lastLogin: string | null;
    createdAt: string;
};

export type Code = { code: string; courseId: string; termId?: string; createdAt: string; usedBy: string | null; usedAt: string | null };

export type Attempt = {
    id: string;
    userId: string;
    kind: 'practice' | 'exam';
    examId?: string;
    lessonId?: string;
    title: string;
    answers: Record<string, number>;
    score: number;
    total: number;
    at: string;
    byTopic: Record<string, { c: number; n: number }>;
    // إجابات الأسئلة المفتوحة + تقييم الطالب لنفسه + إحصاء لكل نوع سؤال
    written?: Record<string, string>;
    selfGrades?: Record<string, 'correct' | 'review'>;
    byType?: Record<string, { c: number; n: number }>;
};

export type Progress = {
    userId: string;
    lessonId: string;
    seconds: number;
    answered: Record<string, number>;
    updatedAt: string;
};

export type ImportedQuestion = {
    id: string;
    lessonId: string;
    text: string;
    type: 'mcq' | 'tf';
    options: string[];
    answer: number;
    topicId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    explanation: string;
};

export type Payment = {
    id: string;
    userId: string;
    method: string;
    amount: number;
    ref: string;
    status: 'pending' | 'confirmed' | 'rejected';
    at: string;
};

export type ExamResult = {
    id: string;
    userId: string;
    courseId: string;
    lessonId: string;
    lesson: string;
    score: number;
    total: number;
    at: string;
};

export type Consent = {
    id: string;
    userId: string;
    name: string;
    at: string;
    ip: string;
    device: string;
    version: string;
};

export type DB = {
    users: User[];
    codes: Code[];
    results: ExamResult[];
    attempts: Attempt[];
    progress: Progress[];
    payments: Payment[];
    imported?: ImportedQuestion[];
    consents: Consent[];
    videos: Record<string, string>;
};

export type Session = { userId: string | null };

export type DeviceState = { id: string; other: boolean };

export type Selection = { levelId: string | null; stageId: string | null; subjectId: string | null };

const base = {
    phone: '',
    email: '',
    stageId: 'p1',
    subjects: ['social'],
    payment: null,
    enrollments: [],
    deviceId: null,
    pendingDevice: null,
    suspended: false,
    suspendedAt: null,
    lastLogin: null,
};

export const SEED: DB = {
    users: [
        {
            ...base,
            id: 'u-teacher',
            role: 'teacher',
            name: 'محمد عبد النبي',
            phone: '01118000648',
            email: 'teacher@bravo.app',
            pass: 'Bravo2026',
            stageId: null,
            subjects: [],
            createdAt: '2026-12-29T10:00:00.000Z',
        },
        {
            ...base,
            id: 'u-1',
            role: 'student',
            name: 'طالب تجريبي',
            phone: '01012345678',
            email: 'student@bravo.app',
            pass: 'Bravo2026',
            stageId: 'p1',
            subjects: ['social'],
            payment: 'center',
            enrollments: [{ courseId: 'social-p1-t1', termId: 't1', active: true, method: 'center', at: '2026-12-29T10:06:00.000Z' }],
            createdAt: '2026-12-29T10:05:00.000Z',
        },
        {
            ...base,
            id: 'u-2',
            role: 'student',
            name: 'سارة أحمد',
            phone: '01123456789',
            email: 'sara@bravo.app',
            pass: 'Bravo2026',
            stageId: 'p2',
            subjects: ['social'],
            payment: 'wallet',
            enrollments: [{ courseId: 'social-p2-t1', termId: 't1', active: false, method: 'vodafone', at: '2026-12-28T18:10:00.000Z' }],
            deviceId: 'seed-device-a',
            pendingDevice: 'seed-device-b',
            suspended: true,
            suspendedAt: '2026-12-29T09:40:00.000Z',
            lastLogin: '2026-12-29T09:12:00.000Z',
            createdAt: '2026-12-28T18:00:00.000Z',
        },
    ],
    codes: [
        { code: 'BRAVO-2026-DEMO', courseId: 'social-p1-t1', termId: 't1', createdAt: '2026-12-29T10:00:00.000Z', usedBy: 'u-1', usedAt: '2026-12-29T10:06:00.000Z' },
        { code: 'BRAVO-4K2M-9XQP', courseId: 'social-p1-t1', termId: 't1', createdAt: '2026-12-29T10:00:00.000Z', usedBy: null, usedAt: null },
        { code: 'BRAVO-7HTR-3WNC', courseId: 'social-p1-t1', termId: 't1', createdAt: '2026-12-29T10:00:00.000Z', usedBy: null, usedAt: null },
    ],
    results: [
        { id: 'r-1', userId: 'u-1', courseId: 'social-p1-t1', lessonId: 'l1', lesson: 'الموقع الفلكي والجغرافي', score: 3, total: 4, at: '2026-12-29T10:20:00.000Z' },
        { id: 'r-2', userId: 'u-2', courseId: 'social-p2-t1', lessonId: 'l4', lesson: 'الغلاف الصخري والزلازل', score: 2, total: 4, at: '2026-12-29T09:30:00.000Z' },
    ],
    attempts: [
        {
            id: 'a-1', userId: 'u-1', kind: 'practice', lessonId: 'l1', title: 'تدريب: الموقع الفلكي والجغرافي',
            answers: { l1q1: 0, l1q2: 0, l1q3: 0 }, score: 3, total: 3, at: '2026-12-29T10:12:00.000Z',
            byTopic: { k2: { c: 2, n: 2 }, k8: { c: 1, n: 1 } },
        },
        {
            id: 'a-2', userId: 'u-1', kind: 'practice', lessonId: 'l2', title: 'تدريب: قراءة الخريطة والرموز',
            answers: { l2q1: 0, l2q2: 1, l2q3: 0 }, score: 2, total: 3, at: '2026-12-29T10:26:00.000Z',
            byTopic: { k1: { c: 2, n: 3 } },
        },
        {
            id: 'a-3', userId: 'u-1', kind: 'exam', examId: 'x1', title: 'امتحان شامل - الوحدتين الأولى والتانية',
            answers: {}, score: 13, total: 20, at: '2026-12-29T10:40:00.000Z',
            byTopic: { k1: { c: 3, n: 5 }, k2: { c: 4, n: 4 }, k3: { c: 1, n: 4 }, k4: { c: 2, n: 2 }, k5: { c: 2, n: 3 }, k8: { c: 1, n: 2 } },
        },
        {
            id: 'a-4', userId: 'u-1', kind: 'practice', lessonId: 'l5', title: 'تدريب: المناخ والعناصر',
            answers: { l5q1: 0, l5q2: 1, l5q3: 0 }, score: 2, total: 3, at: '2026-12-29T10:52:00.000Z',
            byTopic: { k4: { c: 1, n: 1 }, k3: { c: 1, n: 2 } },
        },
    ],
    progress: [
        { userId: 'u-1', lessonId: 'l1', seconds: 1080, answered: { l1q1: 0, l1q2: 0, l1q3: 0 }, updatedAt: '2026-12-29T10:13:00.000Z' },
        { userId: 'u-1', lessonId: 'l2', seconds: 900, answered: { l2q1: 0, l2q2: 1, l2q3: 0 }, updatedAt: '2026-12-29T10:27:00.000Z' },
        { userId: 'u-1', lessonId: 'l3', seconds: 400, answered: {}, updatedAt: '2026-12-29T10:30:00.000Z' },
    ],
    payments: [
        { id: 'p-1', userId: 'u-2', method: 'vodafone', amount: 150, ref: 'VF-8842139', status: 'pending', at: '2026-12-28T18:10:00.000Z' },
    ],
    consents: [
        {
            id: 'c-1',
            userId: 'u-2',
            name: 'سارة أحمد',
            at: '2026-12-28T18:04:00.000Z',
            ip: '156.160.12.34',
            device: 'BRAVO-ICEA',
            version: 'نسخة ١.١ - ٢٩ ديسمبر ٢٠٢٦',
        },
    ],
    videos: {},
};

export function newId(prefix: string): string {
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `${prefix}-${Date.now().toString(36)}${random}`;
}

export function newCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const block = () => Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
    return `BRAVO-${block()}-${block()}`;
}

export function shortDevice(id: string | null): string {
    if (!id) return '-';
    return `BRAVO-${id.replace(/[^A-Za-z0-9]/g, '').slice(-4).toUpperCase()}`;
}

export function formatDate(iso: string | null): string {
    if (!iso) return '-';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} - ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatPhone(phone: string): string {
    if (!phone) return '-';
    return phone.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3');
}

export function nowIso(): string {
    return new Date().toISOString();
}

export function pct(score: number, total: number): number {
    return total ? Math.round((score / total) * 100) : 0;
}

export function enrollmentOf(user: User | null, courseId: string, termId?: string): Enrollment | undefined {
    if (!user) return undefined;
    const list = user.enrollments ?? [];
    return list.find((entry) => entry.courseId === courseId)
        ?? (termId ? list.find((entry) => entry.termId === termId) : undefined);
}

export function topicStats(attempts: Attempt[], userId: string) {
    const mine = attempts.filter((item) => item.userId === userId).slice(-5);
    const totals: Record<string, { c: number; n: number }> = {};
    for (const attempt of mine) {
        for (const [topicId, value] of Object.entries(attempt.byTopic ?? {})) {
            const row = totals[topicId] ?? { c: 0, n: 0 };
            totals[topicId] = { c: row.c + value.c, n: row.n + value.n };
        }
    }
    return Object.entries(totals).map(([topicId, value]) => ({
        topicId,
        c: value.c,
        n: value.n,
        mastery: Math.round(((value.c + 2) / (value.n + 4)) * 100),
    }));
}

export function levelLabel(value: number): { label: string; tone: 'ok' | 'mid' | 'bad' } {
    if (value >= 85) return { label: 'متقن', tone: 'ok' };
    if (value >= 70) return { label: 'جيد', tone: 'ok' };
    if (value >= 50) return { label: 'متوسط', tone: 'mid' };
    return { label: 'يحتاج دعم', tone: 'bad' };
}

export function lessonCompletion(progress: Progress | undefined, lessonId: string, minutes: number, totalQuestions: number): number {
    const seconds = progress?.seconds ?? 0;
    const answered = Object.keys(progress?.answered ?? {}).length;
    const v = Math.min(1, minutes ? seconds / (minutes * 60) : 0);
    const p = totalQuestions ? Math.min(1, answered / totalQuestions) : 0;
    return Math.round((0.4 * v + 0.6 * p) * 100);
}

export function overallLevel(attempts: Attempt[], userId: string): number {
    const mine = attempts.filter((item) => item.userId === userId);
    const practice = mine.filter((item) => item.kind === 'practice');
    const exams = mine.filter((item) => item.kind === 'exam');
    const avg = (list: Attempt[]) => (list.length ? list.reduce((sum, item) => sum + pct(item.score, item.total), 0) / list.length : 0);
    if (!mine.length) return 0;
    return Math.round(avg(practice) * 0.5 + avg(exams) * 0.4 + avg(practice) * 0.1);
}
