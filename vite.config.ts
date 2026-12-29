import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const buildStamp = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
}).format(new Date());

export default defineConfig({
    base: process.env.VITE_BASE || '/',
    define: { __BUILD__: JSON.stringify(buildStamp) },
    plugins: [react()],
    build: { outDir: 'dist', chunkSizeWarningLimit: 2000 },
});
