import { Link } from '@inertiajs/react';
import { ArrowLeft, Gift, Sparkles, Star, Users } from 'lucide-react';
import React from 'react';
import DynamicSlider from '@/Components/DynamicSlider';
import type { SliderSettings } from '@/Components/Slider/types';

interface LandingHeroProps {
    brandName: string;
    title: string;
    description: string;
    slider: SliderSettings | null;
}

export default function LandingHero({
    brandName,
    title,
    description,
    slider,
}: LandingHeroProps) {
    const hasSlides = Boolean(slider?.active_slides?.length);

    return (
        <section className="relative isolate overflow-hidden bg-[#f7f8fc]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 -right-36 h-[28rem] w-[28rem] rounded-full bg-indigo-200/35 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-48 -left-32 h-[26rem] w-[26rem] rounded-full bg-sky-100/70 blur-3xl"
            />

            <div className="relative mx-auto max-w-[1320px] px-4 pt-7 pb-14 sm:px-6 sm:pt-10 sm:pb-20 lg:px-8 lg:pb-24">
                {hasSlides ? (
                    <DynamicSlider
                        slider={slider}
                        variant="hero"
                        className="rounded-[1.75rem] shadow-[0_28px_80px_-32px_rgba(15,23,42,0.42)] ring-1 ring-slate-900/10 sm:rounded-[2rem]"
                    />
                ) : (
                    <div className="grid items-center gap-12 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white px-6 py-8 shadow-[0_28px_80px_-40px_rgba(15,23,42,0.3)] sm:rounded-[2rem] sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-16 lg:py-16">
                        <div className="relative z-10">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 px-3.5 py-2 text-sm font-semibold text-indigo-700">
                                <Sparkles size={16} aria-hidden="true" />
                                <span>{brandName}؛ همراه رشد کسب‌وکار شما</span>
                            </div>

                            <h1 className="max-w-2xl text-3xl leading-[1.5] font-black tracking-tight text-slate-950 sm:text-4xl lg:text-[3.35rem] lg:leading-[1.35]">
                                {title || `باشگاه مشتریان ${brandName}`}
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                                {description ||
                                    'تجربه‌ای یکپارچه برای شناخت بهتر مشتریان، ساخت ارتباط ماندگار و پاداش دادن به همراهی آن‌ها.'}
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={route('login')}
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-indigo-600/30 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    ورود به باشگاه
                                    <ArrowLeft size={18} aria-hidden="true" />
                                </Link>
                                <a
                                    href="#features"
                                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    آشنایی با امکانات
                                </a>
                            </div>
                        </div>

                        <div
                            aria-hidden="true"
                            className="relative mx-auto w-full max-w-[31rem]"
                        >
                            <div className="absolute inset-8 rounded-full bg-indigo-100/80 blur-3xl" />
                            <div className="relative rounded-[1.75rem] border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.45)] sm:p-6">
                                <div className="rounded-[1.35rem] bg-slate-950 p-6 text-white shadow-xl shadow-slate-950/15 sm:p-8">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-indigo-200">
                                                <Star size={21} />
                                            </span>
                                            <div>
                                                <p className="text-sm font-bold">
                                                    {brandName}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    باشگاه وفاداری
                                                </p>
                                            </div>
                                        </div>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                                            همیشه همراه
                                        </span>
                                    </div>

                                    <div className="my-8 h-px bg-gradient-to-l from-indigo-400/70 via-white/15 to-transparent" />
                                    <p className="text-sm text-slate-400">
                                        یک ارتباط بهتر، از همین‌جا شروع می‌شود
                                    </p>
                                    <p className="mt-2 text-xl leading-9 font-bold sm:text-2xl">
                                        همراهی ارزشمند،
                                        <br />
                                        پاداشی شایسته
                                    </p>

                                    <div className="mt-7 flex items-center gap-2 text-sm text-indigo-200">
                                        <Sparkles size={16} />
                                        <span>تجربه‌ای فراتر از یک خرید</span>
                                    </div>
                                </div>

                                <div className="mt-3 grid grid-cols-3 gap-3">
                                    {[
                                        { icon: Users, label: 'عضویت' },
                                        { icon: Star, label: 'امتیاز' },
                                        { icon: Gift, label: 'پاداش' },
                                    ].map(({ icon: Icon, label }) => (
                                        <div
                                            key={label}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-2 py-3 text-xs font-semibold text-slate-600 sm:text-sm"
                                        >
                                            <Icon
                                                size={16}
                                                className="text-indigo-600"
                                            />
                                            {label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
