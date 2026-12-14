import {
    BarChart3,
    Gift,
    ShieldCheck,
    Smartphone,
    Trophy,
    Users,
    Zap,
} from 'lucide-react';
import React from 'react';

const features = [
    {
        icon: Trophy,
        title: 'تعامل و بازی‌وارسازی',
        description:
            'با امتیازها و تجربه‌های جذاب، مشارکت مشتریان را بیشتر کنید.',
        tone: 'bg-amber-50 text-amber-700 ring-amber-100',
    },
    {
        icon: Users,
        title: 'شناخت بهتر مشتریان',
        description:
            'اطلاعات و ارتباط‌های مشتریان را در یک فضای یکپارچه مدیریت کنید.',
        tone: 'bg-sky-50 text-sky-700 ring-sky-100',
    },
    {
        icon: Zap,
        title: 'ارتباط به‌موقع',
        description:
            'پیام‌های هدفمند و یادآوری‌های مناسب را برای مخاطبانتان بفرستید.',
        tone: 'bg-violet-50 text-violet-700 ring-violet-100',
    },
    {
        icon: Gift,
        title: 'پاداش‌های معنادار',
        description:
            'برای خرید و همراهی مشتریان، انگیزه‌ای روشن و ارزشمند بسازید.',
        tone: 'bg-rose-50 text-rose-700 ring-rose-100',
    },
    {
        icon: BarChart3,
        title: 'گزارش‌های کاربردی',
        description:
            'روندها و عملکرد باشگاه را با گزارش‌های قابل‌فهم دنبال کنید.',
        tone: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    },
    {
        icon: ShieldCheck,
        title: 'مدیریت مطمئن',
        description:
            'ابزارهای مدیریتی و دسترسی‌ها را متناسب با نیاز مجموعه تنظیم کنید.',
        tone: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
    },
];

export default function LandingFeatures({ brandName }: { brandName: string }) {
    return (
        <section id="features" className="scroll-mt-24 bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
                <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold tracking-wide text-slate-600">
                        امکانات {brandName}
                    </span>
                    <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                        هر آنچه برای وفاداری ماندگار نیاز دارید
                    </h2>
                    <p className="mt-4 text-base leading-8 text-slate-600 sm:text-lg">
                        ابزارهای یکپارچه برای ساخت تجربه‌ای بهتر؛ از نخستین
                        تعامل تا بازگشت دوباره مشتری.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                    {features.map(
                        ({ icon: Icon, title, description, tone }) => (
                            <article
                                key={title}
                                className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_18px_45px_-30px_rgba(15,23,42,0.35)] sm:p-7"
                            >
                                <div
                                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${tone} transition-transform duration-300 group-hover:scale-105`}
                                >
                                    <Icon
                                        size={22}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                </div>
                                <h3 className="mt-5 text-lg font-bold text-slate-900">
                                    {title}
                                </h3>
                                <p className="mt-2 text-sm leading-7 text-slate-600">
                                    {description}
                                </p>
                                <div className="mt-5 h-px w-10 bg-slate-200 transition-all duration-300 group-hover:w-16 group-hover:bg-indigo-300" />
                            </article>
                        ),
                    )}
                </div>

                <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Smartphone
                        size={17}
                        className="text-indigo-600"
                        aria-hidden="true"
                    />
                    <span>طراحی واکنش‌گرا برای استفاده در موبایل و دسکتاپ</span>
                </div>
            </div>
        </section>
    );
}
