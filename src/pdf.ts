type PdfInput = {
    title: string;
    lines: string[];
    student: string;
};

const PAGE_W = 1240;
const PAGE_H = 1754;

function drawSheet(input: PdfInput): string {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    ctx.save();
    ctx.translate(PAGE_W / 2, PAGE_H / 2);
    ctx.rotate(-Math.PI / 7);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#c8102e';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    for (let y = -700; y <= 700; y += 170) {
        ctx.fillText(`برافو - ${input.student}`, 0, y);
    }
    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#101a2e';
    ctx.textAlign = 'right';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(input.title, PAGE_W - 80, 140);
    ctx.font = '26px sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.fillText(`نسخة خاصة بالطالب: ${input.student}`, PAGE_W - 80, 190);
    ctx.fillStyle = '#101a2e';
    ctx.font = '28px sans-serif';
    let y = 280;
    for (const line of input.lines) {
        ctx.fillText(line, PAGE_W - 80, y);
        y += 52;
        if (y > PAGE_H - 140) break;
    }
    ctx.fillStyle = '#9ca3af';
    ctx.font = '22px sans-serif';
    ctx.fillText('برافو - منصة تعليمية - النسخة المطبوعة مسجلة باسم الطالب', PAGE_W - 80, PAGE_H - 70);
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1] ?? '';
}

export function downloadWatermarkedPdf(input: PdfInput) {
    const base64 = drawSheet(input);
    if (!base64) return;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);

    const chunks: BlobPart[] = [];
    const offsets: number[] = [];
    let length = 0;
    const push = (value: string | Uint8Array) => {
        const part = typeof value === 'string' ? new TextEncoder().encode(value) : value;
        chunks.push(part as BlobPart);
        length += part.length;
    };
    const startObject = () => offsets.push(length);

    push('%PDF-1.4\n');
    startObject(); push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObject(); push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    startObject();
    push(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
    const content = `q\n${PAGE_W} 0 0 ${PAGE_H} 0 0 cm\n/Im0 Do\nQ\n`;
    startObject();
    push(`4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
    startObject();
    push(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PAGE_W} /Height ${PAGE_H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    push(bytes);
    push('\nendstream\nendobj\n');

    const xref = length;
    let table = `xref\n0 6\n0000000000 65535 f \n`;
    for (const offset of offsets) table += `${String(offset).padStart(10, '0')} 00000 n \n`;
    push(table);
    push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

    const blob = new Blob(chunks, { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${input.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}
