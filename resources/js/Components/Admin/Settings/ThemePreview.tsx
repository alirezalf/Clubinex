import React from 'react';
import { generateColorShades, getContrastColor } from '@/Utils/ThemeUtils';

interface ThemePreviewSettings {
    primary_color?: string;
    sidebar_bg?: string;
    sidebar_text?: string;
    sidebar_hover_bg?: string;
    sidebar_hover_text?: string;
    header_bg?: string;
    sidebar_texture?: string;
    radius_size?: string;
    card_style?: string;
    card_shadow?: string;
    card_opacity?: string;
}

export default function ThemePreview({ settings }: { settings: ThemePreviewSettings }) {
    const primary = settings.primary_color || '#0284c7';
    const sidebarBg = settings.sidebar_bg || '#ffffff';
    const sidebarText = settings.sidebar_text || '#1f2937';
    const headerBg = settings.header_bg || '#ffffff';
    const shades = generateColorShades(primary);
    const textColor = settings.card_style === 'dark' ? '#f3f4f6' : '#1f2937';
    const mutedText = settings.card_style === 'dark' ? '#9ca3af' : '#6b7280';
    const opacity = settings.card_opacity || '1';
    const cardBackground = settings.card_style === 'dark'
        ? `rgba(31,41,55,${opacity})`
        : settings.card_style === 'flat'
            ? `rgba(249,250,251,${opacity})`
            : `rgba(255,255,255,${opacity})`;
    const cardShadow = {
        none: 'none',
        sm: '0 1px 2px rgba(0,0,0,0.06)',
        md: '0 4px 8px rgba(0,0,0,0.1)',
        lg: '0 8px 18px rgba(0,0,0,0.14)',
        xl: '0 12px 26px rgba(0,0,0,0.18)',
    }[settings.card_shadow || 'sm'] || '0 1px 2px rgba(0,0,0,0.06)';
    const cardStyle: React.CSSProperties = {
        backgroundColor: cardBackground,
        borderRadius: settings.radius_size || '0.75rem',
        border: settings.card_style === 'flat' ? '1px dashed #d1d5db' : '1px solid rgba(148,163,184,0.18)',
        boxShadow: settings.card_style === 'flat' ? 'none' : cardShadow,
        backdropFilter: settings.card_style === 'glass' ? 'blur(14px)' : undefined,
        color: textColor,
    };
    const headerText = getContrastColor(headerBg);
    const texture = settings.sidebar_texture || 'none';
    const textureStyles: Record<string, React.CSSProperties> = {
        dots: { backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' },
        lines: { backgroundImage: 'repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)', backgroundSize: '10px 10px' },
        grid: {
            backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
            backgroundSize: '20px 20px',
        },
        hex: {
            backgroundImage: 'linear-gradient(30deg, currentColor 12%, transparent 12.5%, transparent 87%, currentColor 87.5%, currentColor), linear-gradient(150deg, currentColor 12%, transparent 12.5%, transparent 87%, currentColor 87.5%, currentColor), linear-gradient(30deg, currentColor 12%, transparent 12.5%, transparent 87%, currentColor 87.5%, currentColor)',
            backgroundPosition: '0 0, 0 0, 12px 21px',
            backgroundSize: '24px 42px',
        },
        waves: {
            backgroundImage: 'radial-gradient(circle at 100% 50%, transparent 20%, currentColor 21%, currentColor 34%, transparent 35%, transparent), radial-gradient(circle at 0% 50%, transparent 20%, currentColor 21%, currentColor 34%, transparent 35%, transparent)',
            backgroundSize: '30px 100px',
        },
        sea: { backgroundImage: "url('/images/backgrounds/photo-1507525428034-b723cf961d3e-2.jpg')", backgroundPosition: 'center', backgroundSize: 'cover' },
        sunset: { backgroundImage: "url('/images/backgrounds/photo-1472120435266-53107fd0c44a-2.jpg')", backgroundPosition: 'center', backgroundSize: 'cover' },
        space: { backgroundImage: "url('/images/backgrounds/photo-1451187580459-43490279c0fa-2.jpg')", backgroundPosition: 'center', backgroundSize: 'cover' },
        forest: { backgroundImage: "url('/images/backgrounds/photo-1542273917363-3b1817f69a2d-2.jpg')", backgroundPosition: 'center', backgroundSize: 'cover' },
    };
    const imageTexture = ['sea', 'sunset', 'space', 'forest'].includes(texture);

    return (
        <section className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm" aria-label="پیش‌نمایش زندهٔ تم">
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-3">
                <h4 className="text-sm font-bold text-gray-700">پیش‌نمایش زندهٔ ظاهر سامانه</h4>
                <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-gray-500">نمونهٔ نمای مدیریتی</span>
            </div>
            <div
                className="flex h-[300px] overflow-hidden text-right font-sans text-[10px]"
                style={{
                    backgroundImage: shades['--body-bg-gradient'],
                    borderRadius: settings.radius_size || '0.75rem',
                }}
                dir="rtl"
            >
                <aside
                    className="relative flex w-[24%] shrink-0 flex-col border-l border-black/5"
                    style={{ backgroundColor: sidebarBg, color: sidebarText }}
                >
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{ ...textureStyles[texture], opacity: imageTexture ? 0.15 : 0.03 }}
                    />
                    <div className="relative flex h-12 items-center gap-2 border-b border-current/10 px-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg text-[9px] font-black text-white" style={{ backgroundColor: primary }}>C</span>
                        <span className="font-bold">Clubinex</span>
                    </div>
                    <div className="relative space-y-1.5 p-2">
                        <div className="flex items-center gap-2 rounded-lg px-2 py-2 font-semibold" style={{ backgroundColor: settings.sidebar_hover_bg || `${primary}18`, color: settings.sidebar_hover_text || primary }}>
                            <span className="h-2 w-2 rounded-sm bg-current opacity-70" />
                            داشبورد
                        </div>
                        {['کاربران', 'گزارش‌ها', 'تنظیمات'].map(label => (
                            <div key={label} className="flex items-center gap-2 rounded-lg px-2 py-2 opacity-60">
                                <span className="h-2 w-2 rounded-sm bg-current opacity-50" />
                                {label}
                            </div>
                        ))}
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="flex h-12 items-center justify-between border-b border-black/5 px-4" style={{ backgroundColor: headerBg, color: headerText }}>
                        <span className="h-2 w-24 rounded-full bg-current opacity-20" />
                        <span className="flex items-center gap-2">
                            <span className="h-5 w-5 rounded-full bg-current opacity-10" />
                            <span className="h-2 w-10 rounded-full bg-current opacity-25" />
                        </span>
                    </header>

                    <main className="min-h-0 flex-1 space-y-3 overflow-hidden p-4">
                        <div className="flex items-center justify-between">
                            <span className="font-bold" style={{ color: textColor }}>نمای کلی سامانه</span>
                            <span className="rounded-lg px-3 py-1.5 font-bold text-white" style={{ backgroundColor: primary }}>گزارش جدید</span>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {['کاربران', 'امتیازها', 'درخواست‌ها'].map((label, index) => (
                                <div key={label} className="flex items-center gap-2 p-2" style={cardStyle}>
                                    <span className="h-6 w-6 shrink-0 rounded-lg" style={{ backgroundColor: index === 0 ? shades['--color-primary-100'] : `${primary}20` }} />
                                    <span className="min-w-0">
                                        <span className="block truncate font-semibold" style={{ color: textColor }}>{label}</span>
                                        <span className="mt-1 block h-1 w-7 rounded-full" style={{ backgroundColor: mutedText, opacity: 0.35 }} />
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2 p-3" style={cardStyle}>
                            <div className="flex items-center justify-between">
                                <span className="font-bold" style={{ color: textColor }}>فعالیت‌های اخیر</span>
                                <span className="h-2 w-8 rounded-full" style={{ backgroundColor: primary, opacity: 0.5 }} />
                            </div>
                            {[0, 1, 2].map(row => (
                                <div key={row} className="flex items-center gap-2 border-t border-current/5 pt-2">
                                    <span className="h-5 w-5 rounded-full" style={{ backgroundColor: `${primary}20` }} />
                                    <span className="flex-1 space-y-1">
                                        <span className="block h-1.5 w-1/3 rounded-full" style={{ backgroundColor: mutedText, opacity: 0.5 }} />
                                        <span className="block h-1 w-1/5 rounded-full" style={{ backgroundColor: mutedText, opacity: 0.25 }} />
                                    </span>
                                    <span className="h-1 w-6 rounded-full" style={{ backgroundColor: mutedText, opacity: 0.3 }} />
                                </div>
                            ))}
                        </div>
                    </main>
                </div>
            </div>
        </section>
    );
}
