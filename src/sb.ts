// Supabase client (REST + Auth) — مفيش أي مكتبات خارجية، كله fetch.
// القيم بتتقرأ من متغيرات البيئة وقت البناء (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
// وفيها قيمة افتراضية لمشروع برافو على Supabase.

const env = ((import.meta as unknown as { env?: Record<string, string> }).env ?? {});

export const SUPABASE_URL = env.VITE_SUPABASE_URL || 'https://utfqdnegkxayhkclrtqz.supabase.co';
export const SUPABASE_KEY = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_wnIGPLh2ziIRxfogGunIEQ_AkT4XUaY';

const STORE_KEY = 'bravo.sb.session.v1';

type SessionBody = { access_token?: string; refresh_token?: string; user?: { id?: string } };

let access: string | null = null;
let refresh: string | null = null;
let currentUserId: string | null = null;

export function userId(): string | null {
    return currentUserId;
}

export function isSignedIn(): boolean {
    return Boolean(access);
}

function saveSession() {
    try {
        if (access && refresh && currentUserId) {
            localStorage.setItem(STORE_KEY, JSON.stringify({ access, refresh, currentUserId }));
        } else {
            localStorage.removeItem(STORE_KEY);
        }
    } catch {
        /* التخزين المحلي ممكن يكون مقفول — مش مشكلة */
    }
}

function apply(body: SessionBody) {
    access = body.access_token ?? null;
    refresh = body.refresh_token ?? refresh;
    currentUserId = body.user?.id ?? currentUserId;
    saveSession();
}

export function signOut() {
    access = null;
    refresh = null;
    currentUserId = null;
    saveSession();
}

async function call(path: string, init: RequestInit = {}) {
    const headers: Record<string, string> = {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${access ?? SUPABASE_KEY}`,
        'Content-Type': 'application/json',
    };
    const res = await fetch(`${SUPABASE_URL}${path}`, {
        ...init,
        headers: { ...headers, ...((init.headers as Record<string, string>) ?? {}) },
    });
    const text = await res.text();
    let body: unknown = null;
    if (text) {
        try {
            body = JSON.parse(text);
        } catch {
            body = text;
        }
    }
    if (!res.ok) {
        const detail = body as { message?: string; error_description?: string; msg?: string; error?: string } | null;
        const message = detail?.message || detail?.error_description || detail?.msg || detail?.error || `HTTP ${res.status}`;
        throw new Error(message);
    }
    return body;
}

export const auth = {
    async signIn(email: string, password: string) {
        const body = (await call('/auth/v1/token?grant_type=password', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        })) as SessionBody;
        apply(body);
        return currentUserId;
    },

    async signUp(email: string, password: string, data: Record<string, unknown>) {
        const body = (await call('/auth/v1/signup', {
            method: 'POST',
            body: JSON.stringify({ email, password, data }),
        })) as SessionBody;
        if (!body.access_token) throw new Error('الحساب اتعمل بس محتاج تأكيد الإيميل.');
        apply(body);
        return currentUserId;
    },

    // استرجاع الجلسة المحفوظة عند فتح المنصة
    async restore() {
        let saved: { access?: string; refresh?: string; currentUserId?: string } | null = null;
        try {
            saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
        } catch {
            saved = null;
        }
        if (!saved?.refresh) return null;
        access = saved.access ?? null;
        refresh = saved.refresh;
        currentUserId = saved.currentUserId ?? null;
        try {
            const body = (await call('/auth/v1/token?grant_type=refresh_token', {
                method: 'POST',
                body: JSON.stringify({ refresh_token: saved.refresh }),
            })) as SessionBody;
            apply(body);
            return currentUserId;
        } catch {
            signOut();
            return null;
        }
    },
};

export const rest = {
    select<T = unknown>(table: string, query = 'select=*'): Promise<T[]> {
        return call(`/rest/v1/${table}?${query}`) as Promise<T[]>;
    },
    upsert(table: string, rows: unknown[]): Promise<unknown> {
        if (!rows.length) return Promise.resolve(null);
        return call(`/rest/v1/${table}`, {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify(rows),
        });
    },
    upsertReturn<T = unknown>(table: string, rows: unknown[]): Promise<T[]> {
        return call(`/rest/v1/${table}`, {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(rows),
        }) as Promise<T[]>;
    },
    patch(table: string, filter: string, values: Record<string, unknown>): Promise<unknown> {
        return call(`/rest/v1/${table}?${filter}`, {
            method: 'PATCH',
            headers: { Prefer: 'return=minimal' },
            body: JSON.stringify(values),
        });
    },
    remove(table: string, filter: string): Promise<unknown> {
        return call(`/rest/v1/${table}?${filter}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    },
    rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
        return call(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) }) as Promise<T>;
    },
};
