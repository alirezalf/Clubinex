import { Link } from '@inertiajs/react';
import React from 'react';
import type { Slide } from './types';

interface Props {
    slide: Slide;
    isActive: boolean;
    variant?: 'default' | 'hero';
}

export default function SlideItem({
    slide,
    isActive,
    variant = 'default',
}: Props) {
    const isHero = variant === 'hero';
    const titleColor =
        slide.text_color &&
        (slide.text_color.startsWith('#') || slide.text_color.startsWith('rgb'))
            ? slide.text_color
            : undefined;

    const titleClass = !titleColor ? slide.text_color || 'text-white' : '';

    // Description Color Logic
    const descColor =
        slide.desc_color &&
        (slide.desc_color.startsWith('#') || slide.desc_color.startsWith('rgb'))
            ? slide.desc_color
            : titleColor; // Fallback to title color if custom desc color not set

    // If no custom desc color AND title has no custom color (uses class), use class inheritance or default
    const descClass =
        !descColor && !titleColor ? slide.text_color || 'text-white' : '';

    const wrapperClass = (pos: string) => {
        const map: Record<string, string> = {
            'top-right': 'justify-start items-start text-right',
            'top-center': 'justify-center items-start text-center',
            'top-left': 'justify-end items-start text-left',
            'center-right': 'justify-start items-center text-right',
            'center-center': 'justify-center items-center text-center',
            'center-left': 'justify-end items-center text-left',
            'bottom-right': 'justify-start items-end text-right',
            'bottom-center': 'justify-center items-end text-center',
            'bottom-left': 'justify-end items-end text-left',
        };
        return map[pos] || map['center-center'];
    };

    const getBtnSizeClass = (size?: string) => {
        switch (size) {
            case 'sm':
                return 'px-4 py-1.5 text-xs';
            case 'lg':
                return 'px-8 py-3 text-lg';
            case 'xl':
                return 'px-10 py-4 text-xl';
            case 'md':
            default:
                return 'px-6 py-2.5 text-sm';
        }
    };

    const getAnimDuration = (speed?: string) => {
        switch (speed) {
            case 'slow':
                return 'duration-[1500ms]';
            case 'fast':
                return 'duration-300';
            case 'normal':
            default:
                return 'duration-700';
        }
    };

    const getAnimClass = (animName: string | undefined, isActive: boolean) => {
        if (!isActive) return 'opacity-0';
        const base = `animate-in fill-mode-forwards ${getAnimDuration(slide.anim_speed)}`;

        switch (animName) {
            case 'fade-in':
                return `${base} fade-in`;
            case 'fade-in-up':
                return `${base} fade-in slide-in-from-bottom-8`;
            case 'fade-in-down':
                return `${base} fade-in slide-in-from-top-8`;
            case 'slide-in-right':
                return `${base} fade-in slide-in-from-right-8`;
            case 'slide-in-left':
                return `${base} fade-in slide-in-from-left-8`;
            case 'zoom-in':
                return `${base} zoom-in-50 fade-in`;
            case 'zoom-out':
                return `${base} zoom-in-110 fade-in`;
            case 'bounce-in':
                return `${base} bounce-in fade-in`;
            case 'flip-x':
                return `${base} spin-in-x`;
            default:
                return `${base} fade-in`;
        }
    };

    const textAnimClass = getAnimClass(slide.text_anim_in, isActive);
    const btnAnimClass =
        getAnimClass(slide.btn_anim_in || 'fade-in-up', isActive) +
        ' delay-300';

    return (
        <div className="relative h-full w-full overflow-hidden select-none">
            {/* Background Layer */}
            {slide.image_path ? (
                <img
                    src={slide.image_path}
                    alt={slide.title || ''}
                    className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
                />
            ) : (
                <div
                    className="relative z-0 flex h-full w-full items-center justify-center"
                    style={{
                        background:
                            slide.bg_color ||
                            'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
                    }}
                ></div>
            )}

            {/* Watermark Text */}
            {slide.bg_text && (
                <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-10">
                    <h1 className="rotate-[-5deg] text-[12vw] font-black tracking-tighter whitespace-nowrap text-white select-none">
                        {slide.bg_text}
                    </h1>
                </div>
            )}

            <div
                className={`pointer-events-none absolute inset-0 z-0 ${
                    isHero
                        ? 'bg-gradient-to-l from-slate-950/85 via-slate-950/45 to-slate-950/15'
                        : 'bg-gradient-to-t from-black/60 via-transparent to-transparent'
                }`}
            />

            {/* Content Layer */}
            <div
                className={`absolute inset-0 z-10 flex h-full w-full p-6 md:p-12 ${isHero ? 'p-7 sm:p-10 md:p-14 lg:p-16' : ''} ${wrapperClass(slide.content_position)}`}
            >
                <div
                    className={`flex max-w-3xl flex-col ${isHero ? 'max-w-2xl' : ''} ${slide.content_position.includes('center') ? 'items-center' : slide.content_position.includes('right') ? 'items-start' : 'items-end'}`}
                >
                    <div className={`${textAnimClass}`}>
                        {slide.title && (
                            <h2
                                className={`leading-tight font-black drop-shadow-lg ${slide.text_size || (isHero ? 'text-4xl md:text-5xl lg:text-6xl' : 'text-3xl')} ${titleClass}`}
                                style={{
                                    color: titleColor,
                                    marginBottom: slide.gap_y
                                        ? `${slide.gap_y}px`
                                        : '1rem', // Applied user defined gap
                                }}
                            >
                                {slide.title}
                            </h2>
                        )}
                        {slide.description && (
                            <p
                                className={`mb-6 leading-relaxed font-medium opacity-95 drop-shadow-md ${slide.desc_size || (isHero ? 'text-base md:text-lg' : 'text-base')} ${descClass}`}
                                style={{ color: descColor }}
                            >
                                {slide.description}
                            </p>
                        )}
                    </div>

                    {/* Button */}
                    {slide.button_text && slide.btn_pos_type !== 'absolute' && (
                        <div className={`${btnAnimClass} mt-2`}>
                            <Link
                                href={slide.button_link || '#'}
                                className={`inline-block transform rounded-xl font-bold shadow-xl transition hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:outline-none active:scale-[0.98] ${getBtnSizeClass(slide.button_size)}`}
                                style={{
                                    backgroundColor:
                                        slide.button_bg_color || '#ffffff',
                                    color: slide.button_color || '#000000',
                                }}
                            >
                                {slide.button_text}
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Absolute Button */}
            {slide.button_text && slide.btn_pos_type === 'absolute' && (
                <div
                    className={`absolute z-30 ${slide.btn_custom_pos || 'right-10 bottom-10'} ${btnAnimClass}`}
                >
                    <Link
                        href={slide.button_link || '#'}
                        className={`inline-block transform rounded-xl font-bold shadow-xl transition hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:outline-none active:scale-[0.98] ${getBtnSizeClass(slide.button_size)}`}
                        style={{
                            backgroundColor: slide.button_bg_color || '#ffffff',
                            color: slide.button_color || '#000000',
                        }}
                    >
                        {slide.button_text}
                    </Link>
                </div>
            )}
        </div>
    );
}
