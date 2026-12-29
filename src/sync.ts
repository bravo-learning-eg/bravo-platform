// طبقة المزامنة: بتحمّل بيانات المستخدم من Supabase، وبتحفظ أي تغيير في الشاشات على الجداول.
// الواجهة لسه بتشتغل على نفس شكل DB القديم، فالفرق بس في مكان التخزين.

import { rest } from './sb';
import type {
    Attempt,
    Code,
    Consent,
    DB,
    Enrollment,
    ExamResult,
    ImportedQuestion,
    Payment,
    Progress,
    User,
} from './store';

type Row = Record<string, unknown>;

export const EMPTY: DB = {
    users: [],
    codes: [],
    results: [],
    attempts: [],
    progress: [],
    payments: [],
    imported: [],
    consents: [],
    videos: {},
};

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const maybeText = (value: unknown): string | null => (typeof value === 'string' && value ? value : null);
const num = (value: unknown): number => (typeof value === 'number' ? value : Number(value) || 0);
const list = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);
const record = (value: unknown): Record<string, number> => {
    if (!value || typeof value !== 'object') return {};
    const out: Record<string, number> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) out[key] = num(item);
    return out;
};

function toUser(row: Row, enrollments: Enrollment[]): User {
    return {
        id: text(row.id),
        role: text(row.role) === 'teacher' ? 'teacher' : 'student',
        name: text(row.full_name),
        phone: text(row.phone),
        email: text(row.email),
        pass: '',
        stageId: maybeText(row.stage_id),
        subjects: list(row.subjects),
        payment: maybeText(row.payment),
        enrollments,
        deviceId: maybeText(row.device_id),
        pendingDevice: maybeText(row.pending_device),
        suspended: Boolean(row.suspended),
        suspendedAt: maybeText(row.suspended_at),
        lastLogin: maybeText(row.last_login),
        createdAt: text(row.created_at),
    };
}

export async function loadDb(): Promise<DB> {
    const safe = <T,>(promise: Promise<T[]>): Promise<T[]> => promise.catch(() => [] as T[]);
    const [users, enrollments, codes, results, attempts, progress, payments, consents, videos, questions] = await Promise.all([
        safe(rest.select<Row>('rt_users', 'select=*&order=created_at.asc')),
        safe(rest.select<Row>('rt_enrollments', 'select=*')),
        safe(rest.select<Row>('rt_codes', 'select=*&order=created_at.asc')),
        safe(rest.select<Row>('rt_results', 'select=*&order=at.asc')),
        safe(rest.select<Row>('rt_attempts', 'select=*&order=at.asc')),
        safe(rest.select<Row>('rt_progress', 'select=*')),
        safe(rest.select<Row>('rt_payments', 'select=*&order=at.asc')),
        safe(rest.select<Row>('rt_consents', 'select=*&order=at.asc')),
        safe(rest.select<Row>('rt_videos', 'select=*')),
        safe(rest.select<Row>('rt_questions', 'select=*')),
    ]);

    const byUser = new Map<string, Enrollment[]>();
    for (const row of enrollments) {
        const userId = text(row.user_id);
        const entry: Enrollment = {
            courseId: text(row.course_id),
            termId: maybeText(row.term_id) ?? undefined,
            active: Boolean(row.active),
            method: text(row.method),
            at: text(row.at),
        };
        byUser.set(userId, [...(byUser.get(userId) ?? []), entry]);
    }

    const db: DB = {
        users: users.map((row) => toUser(row, byUser.get(text(row.id)) ?? [])),
        codes: codes.map((row) => ({
            code: text(row.code),
            courseId: text(row.course_id),
            termId: maybeText(row.term_id) ?? undefined,
            createdAt: text(row.created_at),
            usedBy: maybeText(row.used_by),
            usedAt: maybeText(row.used_at),
        })),
        results: results.map((row) => ({
            id: text(row.id),
            userId: text(row.user_id),
            courseId: text(row.course_id),
            lessonId: text(row.lesson_id),
            lesson: text(row.lesson),
            score: num(row.score),
            total: num(row.total),
            at: text(row.at),
        })),
        attempts: attempts.map((row) => ({
            id: text(row.id),
            userId: text(row.user_id),
            kind: text(row.kind) === 'exam' ? 'exam' : 'practice',
            examId: maybeText(row.exam_id) ?? undefined,
            lessonId: maybeText(row.lesson_id) ?? undefined,
            title: text(row.title),
            answers: record(row.answers),
            score: num(row.score),
            total: num(row.total),
            at: text(row.at),
            written: (row.written as Record<string, string>) ?? {},
            selfGrades: (row.self_grades as Record<string, 'correct' | 'review'>) ?? {},
            byType: Object.fromEntries(
                Object.entries((row.by_type as Record<string, unknown>) ?? {}).map(([type, value]) => {
                    const item = (value ?? {}) as Row;
                    return [type, { c: num(item.c), n: num(item.n) }];
                }),
            ),
            byTopic: Object.fromEntries(
                Object.entries((row.by_topic as Record<string, unknown>) ?? {}).map(([topic, value]) => {
                    const item = (value ?? {}) as Row;
                    return [topic, { c: num(item.c), n: num(item.n) }];
                }),
            ),
        })),
        progress: progress.map((row) => ({
            userId: text(row.user_id),
            lessonId: text(row.lesson_id),
            seconds: num(row.seconds),
            answered: record(row.answered),
            updatedAt: text(row.updated_at),
        })),
        payments: payments.map((row) => ({
            id: text(row.id),
            userId: text(row.user_id),
            method: text(row.method),
            amount: num(row.amount),
            ref: text(row.ref),
            status: (text(row.status) as Payment['status']) || 'pending',
            at: text(row.at),
        })),
        consents: consents.map((row) => ({
            id: text(row.id),
            userId: text(row.user_id),
            name: text(row.name),
            at: text(row.at),
            ip: text(row.ip),
            device: text(row.device),
            version: text(row.version),
        })),
        videos: Object.fromEntries(videos.map((row) => [text(row.lesson_id), text(row.url)])),
        imported: questions.map((row) => ({
            id: text(row.id),
            lessonId: text(row.lesson_id),
            text: text(row.body),
            type: text(row.type) === 'tf' ? 'tf' : 'mcq',
            options: list(row.options),
            answer: num(row.answer),
            topicId: text(row.topic_id),
            difficulty: (text(row.difficulty) as ImportedQuestion['difficulty']) || 'medium',
            explanation: text(row.explanation),
        })),
    };

    resetSnapshot(db);
    return db;
}

// ─────────────────────────────── الحفظ ───────────────────────────────

type Def = {
    table: string;
    rows: (db: DB) => Row[];
    keyOf: (row: Row) => string;
    filter: (row: Row) => string;
    allowDelete: boolean;
};

const toIso = (value: string | null | undefined) => (value ? value : null);

const defs: Def[] = [
    {
        table: 'rt_users',
        allowDelete: false,
        rows: (db) =>
            db.users.map((user) => ({
                id: user.id,
                role: user.role,
                full_name: user.name,
                phone: user.phone || null,
                email: user.email || null,
                stage_id: user.stageId,
                subjects: user.subjects ?? [],
                payment: user.payment,
                device_id: user.deviceId,
                pending_device: user.pendingDevice,
                suspended: Boolean(user.suspended),
                suspended_at: toIso(user.suspendedAt),
                last_login: toIso(user.lastLogin),
                created_at: toIso(user.createdAt),
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
    {
        table: 'rt_enrollments',
        allowDelete: true,
        rows: (db) =>
            db.users.flatMap((user) =>
                (user.enrollments ?? []).map((entry) => ({
                    user_id: user.id,
                    course_id: entry.courseId,
                    term_id: entry.termId ?? null,
                    active: Boolean(entry.active),
                    method: entry.method,
                    at: toIso(entry.at),
                })),
            ),
        keyOf: (row) => `${text(row.user_id)}|${text(row.course_id)}`,
        filter: (row) => `user_id=eq.${text(row.user_id)}&course_id=eq.${text(row.course_id)}`,
    },
    {
        table: 'rt_codes',
        allowDelete: false,
        rows: (db) =>
            db.codes.map((code) => ({
                code: code.code,
                course_id: code.courseId,
                term_id: code.termId ?? null,
                created_at: toIso(code.createdAt),
                used_by: code.usedBy,
                used_at: toIso(code.usedAt),
            })),
        keyOf: (row) => text(row.code),
        filter: (row) => `code=eq.${text(row.code)}`,
    },
    {
        table: 'rt_results',
        allowDelete: true,
        rows: (db) =>
            db.results.map((item) => ({
                id: item.id,
                user_id: item.userId,
                course_id: item.courseId,
                lesson_id: item.lessonId,
                lesson: item.lesson,
                score: item.score,
                total: item.total,
                at: toIso(item.at),
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
    {
        table: 'rt_attempts',
        allowDelete: true,
        rows: (db) =>
            db.attempts.map((item) => ({
                id: item.id,
                user_id: item.userId,
                kind: item.kind,
                exam_id: item.examId ?? null,
                lesson_id: item.lessonId ?? null,
                title: item.title,
                answers: item.answers ?? {},
                score: item.score,
                total: item.total,
                at: toIso(item.at),
                by_topic: item.byTopic ?? {},
                written: item.written ?? {},
                self_grades: item.selfGrades ?? {},
                by_type: item.byType ?? {},
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
    {
        table: 'rt_progress',
        allowDelete: true,
        rows: (db) =>
            db.progress.map((item) => ({
                user_id: item.userId,
                lesson_id: item.lessonId,
                seconds: item.seconds,
                answered: item.answered ?? {},
                updated_at: toIso(item.updatedAt),
            })),
        keyOf: (row) => `${text(row.user_id)}|${text(row.lesson_id)}`,
        filter: (row) => `user_id=eq.${text(row.user_id)}&lesson_id=eq.${text(row.lesson_id)}`,
    },
    {
        table: 'rt_payments',
        allowDelete: true,
        rows: (db) =>
            db.payments.map((item) => ({
                id: item.id,
                user_id: item.userId,
                method: item.method,
                amount: item.amount,
                ref: item.ref,
                status: item.status,
                at: toIso(item.at),
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
    {
        table: 'rt_consents',
        allowDelete: true,
        rows: (db) =>
            db.consents.map((item) => ({
                id: item.id,
                user_id: item.userId,
                name: item.name,
                at: toIso(item.at),
                ip: item.ip,
                device: item.device,
                version: item.version,
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
    {
        table: 'rt_videos',
        allowDelete: true,
        rows: (db) => Object.entries(db.videos ?? {}).map(([lessonId, url]) => ({ lesson_id: lessonId, url })),
        keyOf: (row) => text(row.lesson_id),
        filter: (row) => `lesson_id=eq.${text(row.lesson_id)}`,
    },
    {
        table: 'rt_questions',
        allowDelete: true,
        rows: (db) =>
            (db.imported ?? []).map((item) => ({
                id: item.id,
                lesson_id: item.lessonId,
                body: item.text,
                type: item.type,
                options: item.options ?? [],
                answer: item.answer,
                topic_id: item.topicId,
                difficulty: item.difficulty,
                explanation: item.explanation,
            })),
        keyOf: (row) => text(row.id),
        filter: (row) => `id=eq.${text(row.id)}`,
    },
];

const snapshot = new Map<string, Map<string, { json: string; row: Row }>>();

function resetSnapshot(db: DB) {
    snapshot.clear();
    for (const def of defs) {
        const map = new Map<string, { json: string; row: Row }>();
        for (const row of def.rows(db)) map.set(def.keyOf(row), { json: JSON.stringify(row), row });
        snapshot.set(def.table, map);
    }
}

export async function pushDb(next: DB): Promise<void> {
    const failures: string[] = [];
    for (const def of defs) {
        const previous = snapshot.get(def.table) ?? new Map();
        const rows = def.rows(next);
        const changed: Row[] = [];
        const current = new Map<string, { json: string; row: Row }>();
        for (const row of rows) {
            const key = def.keyOf(row);
            const json = JSON.stringify(row);
            current.set(key, { json, row });
            const before = previous.get(key);
            if (!before || before.json !== json) changed.push(row);
        }
        const removed = def.allowDelete ? [...previous.entries()].filter(([key]) => !current.has(key)) : [];
        try {
            if (changed.length) await rest.upsert(def.table, changed);
            for (const [, item] of removed) await rest.remove(def.table, def.filter(item.row));
            snapshot.set(def.table, current);
        } catch (error) {
            failures.push(`${def.table}: ${(error as Error).message}`);
        }
    }
    if (failures.length) throw new Error(failures.join(' · '));
}
