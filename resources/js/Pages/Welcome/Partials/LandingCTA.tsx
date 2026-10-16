import { Link } from '@inertiajs/react';
import { ArrowLeft, Rocket, CheckCircle2 } from 'lucide-react';
import React from 'react';

export default function LandingCTA() {
    const benefits = ['راه‌اندازی در ۵ دقیقه', 'بدون نیاز به کارت اعتباری', 'پشتیبانی ۲۴/۷'];

    return (
        <section className="py-24 relative overflow-hidden bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <div className="relative bg-gradient-to-br from-gray-900 via-gray-900 to-primary-950 rounded-[2.5rem] p-10 md:p-16 text-center text-white overflow-hidden shadow-2xl border border-white/5">

                    {/* Animated background blobs */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 animate-pulse delay-1000"></div>

                    {/* Grid pattern */}
                    <div
                        className="absolute inset-0 opacity-[0.04]"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
                            backgroundSize: '50px 50px'
                        }}
                    ></div>

                    {/* Content */}
                    <div className="relative z-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 mb-8 shadow-2xl shadow-primary-500/50">
                            <Rocket size={32} className="text-white" />
                        </div>

                        <h2 className="text-3xl md:text-5xl font-black mb-6 leading-tight tracking-tight">
                            آماده <span className="bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">شروع</span> هستید؟
                        </h2>

                        <p className="text-gray-300 text-lg md:text-xl mb-8 max-w-xl mx-auto leading-relaxed font-light">
                            همین حالا به جمع هزاران کسب‌وکار موفق بپیوندید و فروش خود را متحول کنید.
                        </p>

                        {/* Benefits */}
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 mb-10">
                            {benefits.map((benefit, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                                    <CheckCircle2 size={18} className="text-green-400" />
                                    <span>{benefit}</span>
                                </div>
                            ))}
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href={route('login')}
                                className="group relative inline-flex items-center gap-2 bg-white text-gray-900 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 shadow-2xl shadow-white/10 hover:shadow-white/20 hover:-translate-y-0.5 overflow-hidden w-full sm:w-auto justify-center"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                                <span className="relative">ساخت حساب کاربری</span>
                                <ArrowLeft size={18} className="relative group-hover:-translate-x-1 transition-transform" />
                            </Link>
                            <a
                                href="#features"
                                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-2xl font-bold text-lg text-white border border-white/20 hover:bg-white/5 hover:border-white/40 transition-all duration-300"
                            >
                                اطلاعات بیشتر
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}