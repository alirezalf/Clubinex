import { Check, Sparkles } from 'lucide-react';
import React from 'react';

export const THEME_PRESETS = [
    {
        name: 'پیش‌فرض',
        primary: '#0284c7',
        sidebar: '#ffffff',
        header: '#f8fafc',
        text: '#1f2937',
        hoverBg: 'rgba(2,132,199,0.08)',
        hoverText: '#0369a1',
        texture: 'none',
        cardStyle: 'default',
        cardShadow: 'sm',
        cardOpacity: '1',
    },
    {
        name: 'اقیانوسی',
        primary: '#0891b2',
        sidebar: '#f0f9ff',
        header: '#ffffff',
        text: '#164e63',
        hoverBg: 'rgba(8,145,178,0.1)',
        hoverText: '#0e7490',
        texture: 'sea',
        cardStyle: 'glass',
        cardShadow: 'md',
        cardOpacity: '0.8',
    },
    {
        name: 'شبانه',
        primary: '#6366f1',
        sidebar: '#111827',
        header: '#1f2937',
        text: '#f3f4f6',
        hoverBg: 'rgba(255,255,255,0.12)',
        hoverText: '#ffffff',
        texture: 'none',
        cardStyle: 'dark',
        cardShadow: 'md',
        cardOpacity: '1',
    },
    {
        name: 'سازمانی',
        primary: '#059669',
        sidebar: '#ffffff',
        header: '#f0fdf4',
        text: '#064e3b',
        hoverBg: 'rgba(5,150,105,0.08)',
        hoverText: '#047857',
        texture: 'grid',
        cardStyle: 'flat',
        cardShadow: 'none',
        cardOpacity: '1',
    },
    {
        name: 'لوکس',
        primary: '#d97706',
        sidebar: '#1c1917',
        header: '#292524',
        text: '#fef3c7',
        hoverBg: 'rgba(255,255,255,0.12)',
        hoverText: '#ffffff',
        texture: 'hex',
        cardStyle: 'dark',
        cardShadow: 'lg',
        cardOpacity: '1',
    },
    {
        name: 'آتشین',
        primary: '#e11d48',
        sidebar: '#fff1f2',
        header: '#ffffff',
        text: '#881337',
        hoverBg: 'rgba(225,29,72,0.08)',
        hoverText: '#be123c',
        texture: 'sunset',
        cardStyle: 'default',
        cardShadow: 'md',
        cardOpacity: '1',
    },
    {
        name: 'رویایی',
        primary: '#8b5cf6',
        sidebar: '#faf5ff',
        header: '#ffffff',
        text: '#581c87',
        hoverBg: 'rgba(139,92,246,0.1)',
        hoverText: '#7c3aed',
        texture: 'lines',
        cardStyle: 'glass',
        cardShadow: 'md',
        cardOpacity: '0.8',
    },
    {
        name: 'طبیعت',
        primary: '#15803d',
        sidebar: '#f0fdf4',
        header: '#ffffff',
        text: '#14532d',
        hoverBg: 'rgba(21,128,61,0.1)',
        hoverText: '#166534',
        texture: 'forest',
        cardStyle: 'default',
        cardShadow: 'sm',
        cardOpacity: '1',
    },
] as const;

type ThemePreset = (typeof THEME_PRESETS)[number];

interface Props {
    currentPrimary: string;
    currentSidebar: string;
    onSelect: (preset: ThemePreset) => void;
    currentCardStyle?: string;
}

export default function ThemePresets({ currentPrimary, currentSidebar, currentCardStyle, onSelect }: Props) {
    return (
        <section aria-labelledby="theme-presets-title">
            <h4 id="theme-presets-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-700">
                <Sparkles size={16} className="text-amber-500" />
                تم‌های آماده
            </h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {THEME_PRESETS.map(preset => {
                    const selected = currentPrimary === preset.primary
                        && currentSidebar === preset.sidebar
                        && (!currentCardStyle || currentCardStyle === preset.cardStyle);

                    return (
                        <button
                            key={preset.name}
                            type="button"
                            onClick={() => onSelect(preset)}
                            aria-pressed={selected}
                            className={`group overflow-hidden rounded-2xl border text-right transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                                selected ? 'border-primary-500 ring-2 ring-primary-500/20 shadow-md' : 'border-gray-200 hover:border-primary-200'
                            }`}
                            title={`انتخاب تم ${preset.name}`}
                        >
                            <div
                                className="flex aspect-[1.7/1] overflow-hidden"
                                style={{ backgroundColor: preset.header }}
                                dir="rtl"
                            >
                                <div className="flex w-[24%] flex-col gap-1.5 p-2" style={{ backgroundColor: preset.sidebar, color: preset.text }}>
                                    <span className="mb-1 flex h-4 w-4 items-center justify-center rounded text-[7px] font-black text-white" style={{ backgroundColor: preset.primary }}>C</span>
                                    <span className="h-1 w-full rounded-full bg-current opacity-80" />
                                    <span className="h-1 w-4/5 rounded-full bg-current opacity-30" />
                                    <span className="h-1 w-full rounded-full bg-current opacity-30" />
                                </div>
                                <div className="flex min-w-0 flex-1 flex-col gap-2 p-2">
                                    <div className="flex h-3 items-center justify-between border-b border-black/5">
                                        <span className="h-1 w-8 rounded-full bg-current opacity-20" />
                                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.primary }} />
                                    </div>
                                    <div className="grid flex-1 grid-cols-2 gap-1.5">
                                        {[0, 1].map(index => (
                                            <div
                                                key={index}
                                                className="flex flex-col justify-between rounded-md p-1.5 shadow-sm"
                                                style={{
                                                    backgroundColor: preset.cardStyle === 'dark' ? '#1f2937' : 'rgba(255,255,255,0.9)',
                                                    border: preset.cardStyle === 'flat' ? '1px dashed rgba(100,116,139,0.35)' : '1px solid rgba(100,116,139,0.12)',
                                                }}
                                            >
                                                <span className="h-1 w-3/4 rounded-full bg-current opacity-20" />
                                                <span className="h-1.5 w-1/2 rounded-full" style={{ backgroundColor: preset.primary, opacity: preset.cardOpacity }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center justify-between gap-2 bg-white px-3 py-2 text-xs font-bold text-gray-700">
                                {preset.name}
                                {selected && <Check size={14} className="text-primary-600" />}
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
