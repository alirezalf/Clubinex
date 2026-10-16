import { Link } from '@inertiajs/react';
import { ChevronRight, ChevronLeft, ArrowLeft, Sparkles, Play } from 'lucide-react';
import React, { useState, useEffect, useCallback } from 'react';

export default function LandingHero() {
    const slides = [
        {
            id: 1,
            title: "مشتریان خود را به هواداران وفادار تبدیل کنید",
            desc: "پلتفرم جامع باشگاه مشتریان Clubinex با امکانات گیمیفیکیشن و قرعه‌کشی.",
            bg: "bg-gradient-to-br from-indigo-950 via-primary-900 to-purple-950",
            accent: "from-indigo-400 to-purple-400",
        },
        {
            id: 2,
            title: "افزایش فروش با گردونه شانس و جوایز",
            desc: "با ایجاد هیجان و رقابت، مشتریان را به خرید بیشتر و بازگشت مجدد تشویق کنید.",
            bg: "bg-gradient-to-br from-emerald-950 via-teal-900 to-cyan-950",
            accent: "from-emerald-400 to-cyan-400",
        },
        {
            id: 3,
            title: "مدیریت هوشمند و گزارش‌های دقیق",
            desc: "رفتار مشتریان را تحلیل کنید و کمپین‌های تبلیغاتی هدفمند بسازید.",
            bg: "bg-gradient-to-br from-rose-950 via-pink-900 to-orange-950",
            accent: "from-rose-400 to-orange-400",
        }
    ];

    const [current, setCurrent] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [slides.length, isPaused]);

    const nextSlide = useCallback(() => setCurrent((prev) => (prev + 1) % slides.length), [slides.length]);
    const prevSlide = useCallback(() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length), [slides.length]);

    return (
        <section
            className="relative overflow-hidden h-[600px] lg:h-[700px] text-white"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-[1200ms] ease-[cubic-bezier(0.4,0,0.2,1)] flex items-center justify-center ${
                        index === current
                            ? 'opacity-100 z-10 scale-100'
                            : 'opacity-0 z-0 scale-105'
                    } ${slide.bg}`}
                >
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-30">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent"></div>
                        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-pulse"></div>
                        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
                        {/* Grid pattern */}
                        <div
                            className="absolute inset-0 opacity-[0.03]"
                            style={{
                                backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
                                backgroundSize: '60px 60px'
                            }}
                        ></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-6 relative z-20 text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-bold mb-8 border border-white/20 shadow-lg">
                            <Sparkles size={14} className="text-yellow-300" />
                            <span>نسخه جدید Clubinex منتشر شد</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                        </div>

                        {/* Title with gradient text */}
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black mb-6 leading-[1.15] tracking-tight">
                            <span className={`bg-gradient-to-r ${slide.accent} bg-clip-text text-transparent`}>
                                {slide.title}
                            </span>
                        </h1>

                        {/* Description */}
                        <p className="text-lg md:text-xl text-gray-300/90 mb-10 max-w-2xl mx-auto leading-relaxed font-light">
                            {slide.desc}
                        </p>

                        {/* Buttons */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href={route('login')}
                                className="group relative w-full sm:w-auto px-8 py-4 bg-white text-gray-900 rounded-2xl font-bold text-lg shadow-2xl shadow-white/20 hover:shadow-white/40 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                                <span className="relative">شروع رایگان</span>
                                <ArrowLeft size={20} className="relative group-hover:-translate-x-1 transition-transform" />
                            </Link>
                            <a
                                href="#features"
                                className="group w-full sm:w-auto px-8 py-4 bg-white/5 backdrop-blur-md text-white border border-white/20 rounded-2xl font-bold text-lg hover:bg-white/10 hover:border-white/40 transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <Play size={18} className="group-hover:scale-110 transition-transform" />
                                مشاهده دمو
                            </a>
                        </div>
                    </div>
                </div>
            ))}

            {/* Navigation Controls */}
            <button
                onClick={prevSlide}
                aria-label="اسلاید قبلی"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-white/5 hover:bg-white/20 backdrop-blur-md text-white transition-all duration-300 border border-white/10 hover:border-white/30 hover:scale-110 md:left-10"
            >
                <ChevronRight size={24} />
            </button>
            <button
                onClick={nextSlide}
                aria-label="اسلاید بعدی"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-white/5 hover:bg-white/20 backdrop-blur-md text-white transition-all duration-300 border border-white/10 hover:border-white/30 hover:scale-110 md:right-10"
            >
                <ChevronLeft size={24} />
            </button>

            {/* Indicators */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-2.5 items-center">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrent(index)}
                        aria-label={`اسلاید ${index + 1}`}
                        className={`rounded-full transition-all duration-500 ${
                            index === current
                                ? 'bg-white w-10 h-2.5 shadow-lg shadow-white/50'
                                : 'bg-white/30 hover:bg-white/60 w-2.5 h-2.5'
                        }`}
                    />
                ))}
            </div>

            {/* Bottom fade */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/40 to-transparent z-20 pointer-events-none"></div>
        </section>
    );
}