import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './instinct';
import { App } from './App';
import './style.css';
import { installCairo } from './fonts';

installCairo();

// شبكة أمان: لو حصل خطأ في الرسم، بنعرض رسالة بدل شاشة فاضية
class Boundary extends React.Component<{ children: React.ReactNode }, { message: string }> {
    state = { message: '' };
    static getDerivedStateFromError(problem: unknown) {
        return { message: String((problem as Error)?.message ?? problem) };
    }
    render() {
        if (this.state.message) {
            return (
                <div style={{ padding: 24, fontFamily: 'Cairo, sans-serif', direction: 'rtl' }}>
                    <p style={{ fontWeight: 700, marginBottom: 8 }}>حصل خطأ غير متوقع</p>
                    <p style={{ color: '#9c0d23', fontSize: 14 }}>{this.state.message}</p>
                </div>
            );
        }
        return this.props.children;
    }
}

createRoot(document.getElementById('root')!).render(
    <Boundary>
        <FileRouter><App /></FileRouter>
    </Boundary>,
);
