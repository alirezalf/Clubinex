import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowUpLeft, Sparkles } from 'lucide-react';
import React from 'react';

export default function LandingCTA({ brandName }: { brandName: string }) {
    return (
        <section className="bg-[#f7f8fc] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[1.75rem] bg-slate-950 px-6 py-12 text-white shadow-[0_30px_90px_-40px_rgba(15,23,42,0.55)] sm:rounded-[2rem] sm:px-12 sm:py-16 lg:px-16">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-36 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1/3 -bottom-40 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl"
                />

                <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-sm font-medium text-indigo-100">
                            <Sparkles size={16} aria-hidden="true" />
                            <span>{brandName}</span>
                        </div>
                        <h2 className="text-2xl leading-relaxed font-black tracking-tight sm:text-3xl lg:text-4xl">
                            رابطه‌ای بسازید که مشتریان
                            <span className="text-indigo-300">
                                {' '}
                                بخواهند ادامه‌اش دهند
                            </span>
                        </h2>
                        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                            به باشگاه بپیوندید و تجربه‌ای تازه از ارتباط، امتیاز
                            و پاداش را آغاز کنید.
                        </p>
                    </div>

                    <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                        <Link
                            href={route('login')}
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
                        >
                            ورود به باشگاه
                            <ArrowLeft size={18} aria-hidden="true" />
                        </Link>
                        <a
                            href="#features"
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
                        >
                            امکانات
                            <ArrowUpLeft size={17} aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
