import { Trophy, Users, Zap, ShieldCheck, BarChart3, Smartphone, ArrowLeft } from 'lucide-react';
import React from 'react';

export default function LandingFeatures() {
    const features = [
        {
            icon: Trophy,
            title: 'گیمیفیکیشن پیشرفته',
            desc: 'گردونه شانس، مدال‌ها و سیستم امتیازدهی جذاب برای درگیر کردن مشتریان.',
            gradient: 'from-yellow-400 to-orange-500',
            glow: 'group-hover:shadow-yellow-500/30',
        },
        {
            icon: Users,
            title: 'مدیریت مشتریان',
            desc: 'پروفایل کامل، دسته‌بندی هوشمند و تحلیل رفتار خرید مشتریان.',
            gradient: 'from-blue-400 to-indigo-500',
            glow: 'group-hover:shadow-blue-500/30',
        },
        {
            icon: Zap,
            title: 'اتوماسیون بازاریابی',
            desc: 'ارسال خودکار پیامک و ایمیل در مناسبت‌ها و رویدادهای خاص.',
            gradient: 'from-purple-400 to-pink-500',
            glow: 'group-hover:shadow-purple-500/30',
        },
        {
            icon: ShieldCheck,
            title: 'امنیت بالا',
            desc: 'رمزنگاری داده‌ها، احراز هویت دو مرحله‌ای و بکاپ‌گیری منظم.',
            gradient: 'from-green-400 to-emerald-500',
            glow: 'group-hover:shadow-green-500/30',
        },
        {
            icon: BarChart3,
            title: 'گزارش‌دهی دقیق',
            desc: 'داشبورد مدیریتی کامل با نمودارهای تحلیلی و خروجی اکسل.',
            gradient: 'from-red-400 to-rose-500',
            glow: 'group-hover:shadow-red-500/30',
        },
        {
            icon: Smartphone,
            title: 'طراحی واکنش‌گرا',
            desc: 'سازگار با تمام دستگاه‌ها، موبایل، تبلت و دسکتاپ.',
            gradient: 'from-indigo-400 to-cyan-500',
            glow: 'group-hover:shadow-indigo-500/30',
        },
    ];

    return (
        <section id="features" className="py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
            {/* Decorative background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header */}
                <div className="text-center mb-20">
                    <span className="inline-block py-1.5 px-4 rounded-full bg-primary-50 text-primary-700 text-xs font-bold mb-4 border border-primary-100">
                        ✨ امکانات پلتفرم
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-5 tracking-tight">
                        چرا <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Clubinex</span>؟
                    </h2>
                    <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
                        ابزارهایی که برای موفقیت باشگاه مشتریان نیاز دارید — همه در یک پلتفرم یکپارچه.
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className="group relative bg-white p-8 rounded-3xl border border-gray-100 hover:border-transparent shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                        >
                            {/* Hover gradient overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500`}></div>

                            {/* Icon */}
                            <div className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white mb-6 shadow-lg ${feature.glow} group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                                <feature.icon size={30} strokeWidth={2.2} />
                                {/* Icon glow */}
                                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500 -z-10`}></div>
                            </div>

                            {/* Text */}
                            <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gray-900 transition-colors">
                                {feature.title}
                            </h3>
                            <p className="text-gray-500 leading-relaxed text-[15px]">
                                {feature.desc}
                            </p>

                            {/* Arrow link */}
                            <div className="mt-6 flex items-center gap-1 text-sm font-bold text-primary-600 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-500">
                                <span>بیشتر بدانید</span>
                                <ArrowLeft size={16} />
                            </div>

                            {/* Corner decoration */}
                            <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-500`}></div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}