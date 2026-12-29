// بديل محلي لمكونات منصة الملفات (FileCard / Router / useLocalState) عشان المنصة
// تشتغل على استضافة عادية (Vercel) بنفس الشكل والسلوك.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type RouterState = { path: string; navigate: (to: string) => void };

const RouterContext = createContext<RouterState>({ path: '/', navigate: () => undefined });

function currentPath(): string {
    // التوجيه بالـhash فقط، عشان المنصة تشتغل على أي استضافة (GitHub Pages / Vercel)
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return '/';
    const clean = hash.split('?')[0] || '/';
    return clean.startsWith('/') ? clean : `/${clean}`;
}

export function FileRouter({ children }: { children: React.ReactNode }) {
    const [path, setPath] = useState(currentPath());

    useEffect(() => {
        const onChange = () => setPath(currentPath());
        window.addEventListener('hashchange', onChange);
        window.addEventListener('popstate', onChange);
        return () => {
            window.removeEventListener('hashchange', onChange);
            window.removeEventListener('popstate', onChange);
        };
    }, []);

    const value = useMemo<RouterState>(
        () => ({
            path,
            navigate: (to: string) => {
                window.location.hash = to.startsWith('/') ? to : `/${to}`;
                setPath(to);
                window.scrollTo({ top: 0 });
            },
        }),
        [path],
    );

    return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
    return useContext(RouterContext);
}

export function Routes({ children }: { children: React.ReactNode }) {
    const { path } = useRouter();
    const items = React.Children.toArray(children) as React.ReactElement<{ path: string; element: React.ReactNode }>[];
    const exact = items.find((item) => item.props.path === path);
    // مسارات بمعامل: /lesson/* بتطابق /lesson/anything
    const wildcard = items.find((item) => {
        const pattern = item.props.path;
        return pattern.endsWith('/*') && path.startsWith(`${pattern.slice(0, -1)}`);
    });
    const fallback = items.find((item) => item.props.path === '*');
    return <>{exact ? exact.props.element : wildcard ? wildcard.props.element : fallback ? fallback.props.element : null}</>;
}

export function Route(_props: { path: string; element: React.ReactNode }) {
    return null;
}

export function Link({
    to,
    className,
    children,
    onClick,
    ...rest
}: {
    to: string;
    className?: string;
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    [key: string]: unknown;
}) {
    const { navigate } = useRouter();
    return (
        <a
            {...rest}
            href={`#${to}`}
            className={className}
            onClick={(event) => {
                onClick?.(event);
                event.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

export function NavLink({
    to,
    end,
    className,
    children,
}: {
    to: string;
    end?: boolean;
    className?: string;
    children?: React.ReactNode;
}) {
    const { path, navigate } = useRouter();
    const active = end ? path === to : path === to || path.startsWith(`${to}/`);
    return (
        <a
            href={`#${to}`}
            className={[className, active ? 'is-active' : ''].filter(Boolean).join(' ')}
            onClick={(event) => {
                event.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

export function FileCard({
    children,
    dir,
    lang,
}: {
    children: React.ReactNode;
    dir?: 'rtl' | 'ltr';
    lang?: string;
}) {
    return (
        <div className="file-shell" dir={dir} lang={lang}>
            <div className="file-card">{children}</div>
        </div>
    );
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <footer className="file-closing">{children}</footer>;
}

export function CopyButton({ value, label }: { value: string; label?: string }) {
    const [done, setDone] = useState(false);
    return (
        <button
            type="button"
            className="file-button is-compact"
            onClick={() => {
                void navigator.clipboard?.writeText(value).then(() => {
                    setDone(true);
                    window.setTimeout(() => setDone(false), 1500);
                });
            }}
        >
            {done ? 'اتنسخ' : label ?? 'انسخ'}
        </button>
    );
}

type LocalState<T> = [T, (next: T) => void, { ready: boolean; message: string }];

export function useLocalState<T>(key: string, initial: T): LocalState<T> {
    const [value, setValue] = useState<T>(() => {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? (JSON.parse(raw) as T) : initial;
        } catch {
            return initial;
        }
    });
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setReady(true);
    }, []);

    const write = (next: T) => {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            /* التخزين مش متاح — بنكمل في الذاكرة */
        }
    };

    return [value, write, { ready, message: '' }];
}
