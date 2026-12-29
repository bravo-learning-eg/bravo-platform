export type VideoProvider = 'drive' | 'bunny' | 'r2';

export type VideoConfig = {
    provider: VideoProvider;
    bunnyZone: string;
    r2Domain: string;
    driveFolder: string;
};

export const VIDEO_CONFIG: VideoConfig = {
    provider: 'drive',
    bunnyZone: 'bravo',
    r2Domain: 'media.bravo.app',
    driveFolder: 'bravo-lessons',
};

export type VideoRef = { provider?: VideoProvider; id: string };

function driveId(value: string): string {
    const match = value.match(/\/file\/d\/([^/]+)/) ?? value.match(/[?&]id=([^&]+)/);
    return match ? match[1] : value;
}

export function embedUrl(ref: VideoRef, config: VideoConfig = VIDEO_CONFIG): string {
    const provider = ref.provider ?? config.provider;
    if (provider === 'drive') return `https://drive.google.com/file/d/${driveId(ref.id)}/preview`;
    if (provider === 'bunny') return `https://iframe.mediadelivery.net/embed/${config.bunnyZone}/${ref.id}`;
    return `https://${config.r2Domain}/${ref.id}`;
}

export function downloadAllowed(config: VideoConfig = VIDEO_CONFIG): boolean {
    return config.provider !== 'drive';
}

export function providerLabel(config: VideoConfig = VIDEO_CONFIG): string {
    if (config.provider === 'drive') return 'جوجل درايف (تشغيل داخل المنصة)';
    if (config.provider === 'bunny') return 'Bunny Stream (روابط موقّعة)';
    return 'Cloudflare R2 (روابط موقّعة)';
}
