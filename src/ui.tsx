import React from 'react';
import { Link } from './instinct';

export function savedText(message: string, ready: boolean): string {
    if (!message) return ready ? 'البيانات بتتحفظ على الجهاز ده.' : 'بنجهز التخزين على الجهاز…';
    if (/not saved/i.test(message)) return 'البيانات مش بتتحفظ على الجهاز ده - هتفضل شغالة لحد ما تقفل الصفحة.';
    if (/saved/i.test(message)) return 'البيانات بتتحفظ على الجهاز ده.';
    return message;
}

export function Chevron() {
    return (
        <svg className="brv-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function CheckIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="brv-checkicon">
            <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function PlayIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="brv-playicon">
            <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
        </svg>
    );
}

export function LockIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="brv-lockicon">
            <rect x="5" y="10" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8.5 10V8a3.5 3.5 0 017 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}

export function Pill({ tone, children }: { tone: 'ok' | 'warn' | 'bad' | 'quiet'; children: React.ReactNode }) {
    return <span className={`brv-pill is-${tone}`}>{children}</span>;
}

export function Field(props: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    onEnter?: () => void;
    type?: string;
    placeholder?: string;
    hint?: string;
    ltr?: boolean;
    prefix?: string;
    inputMode?: 'text' | 'tel' | 'email' | 'numeric';
}) {
    return (
        <label className="brv-field">
            <span className="brv-field-label">{props.label}</span>
            <span className={`brv-inputwrap${props.prefix ? ' has-prefix' : ''}`}>
                {props.prefix ? <span className="brv-prefix" dir="ltr">{props.prefix}</span> : null}
                <input
                    className="brv-input"
                    type={props.type ?? 'text'}
                    inputMode={props.inputMode}
                    value={props.value}
                    placeholder={props.placeholder}
                    dir={props.ltr ? 'ltr' : undefined}
                    onChange={(event) => props.onChange(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' && props.onEnter) {
                            event.preventDefault();
                            props.onEnter();
                        }
                    }}
                />
            </span>
            {props.hint ? <span className="brv-hint">{props.hint}</span> : null}
        </label>
    );
}

export function Notice({ tone, children }: { tone: 'ok' | 'bad' | 'note'; children: React.ReactNode }) {
    return <p className={`brv-notice is-${tone}`}>{children}</p>;
}

export function Steps({ labels, current }: { labels: string[]; current: number }) {
    return (
        <ol className="brv-steps">
            {labels.map((label, index) => (
                <li key={label} className={index < current ? 'is-done' : index === current ? 'is-now' : ''}>
                    <span className="brv-stepnum">{index < current ? <CheckIcon /> : index + 1}</span>
                    <span className="brv-steplabel">{label}</span>
                </li>
            ))}
        </ol>
    );
}

export function Crumb({ items }: { items: { label: string; to?: string }[] }) {
    return (
        <nav className="brv-crumb" aria-label="مسار التصفح">
            {items.map((item, index) => (
                <span key={item.label} className="brv-crumbitem">
                    {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
                    {index < items.length - 1 ? <span className="brv-crumbsep" aria-hidden="true">›</span> : null}
                </span>
            ))}
        </nav>
    );
}

export function SectionTitle({ title, action }: { title: string; action?: { label: string; to: string } }) {
    return (
        <div className="brv-sectiontitle">
            <h2>{title}</h2>
            {action ? <Link to={action.to} className="brv-seeall">{action.label}</Link> : null}
        </div>
    );
}

export function Empty({ title, body, cta }: { title: string; body: string; cta?: { label: string; to: string } }) {
    return (
        <div className="brv-empty">
            <p className="brv-empty-title">{title}</p>
            <p className="brv-empty-body">{body}</p>
            {cta ? (
                <Link to={cta.to} className="file-button is-compact brv-btn" data-variant="primary">
                    {cta.label}
                </Link>
            ) : null}
        </div>
    );
}
