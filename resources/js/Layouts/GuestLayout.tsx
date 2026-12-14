import { Link, usePage } from '@inertiajs/react';
import {
    Instagram, Twitter, Linkedin, Phone, Mail, MapPin, Send,
    Calendar, LayoutDashboard, Menu, X, ArrowUp, Sparkles,
    ChevronDown, Trophy, Users, Zap, ShieldCheck, BarChart3,
    ArrowLeft
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import React, { useEffect, useState, useRef } from 'react';
import type { PageProps } from '@/types';
import ToastContainer from '@/Components/Dashboard/ToastContainer';

/* ==================================================================
   ⚡ استایل‌های سراسری گرادیانت متحرک
   ================================================================== */
const ANIMATED_GRADIENT_STYLE = `
@keyframes gradientShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}
@keyframes waveMove {
    0%   { transform: translateX(0) scale(1); opacity: 0.6; }
    50%  { transform: translateX(-25%) scale(1.15); opacity: 0.9; }
    100% { transform: translateX(0) scale(1); opacity: 0.6; }
}
@keyframes waveMoveReverse {
    0%   { transform: translateX(0) scale(1); opacity: 0.4; }
    50%  { transform: translateX(25%) scale(1.1); opacity: 0.7; }
    100% { transform: translateX(0) scale(1); opacity: 0.4; }
}
.animate-gradient {
    background-size: 200% 200%;
    animation: gradientShift 6s ease infinite;
}
.animate-wave {
    animation: waveMove 8s ease-in-out infinite;
}
.animate-wave-reverse {
    animation: waveMoveReverse 10s ease-in-out infinite;
}
`;

interface SiteSettings {
    name: string;
    description: string;
    logo: string | null;
    socials: {
        instagram: string | null;
        telegram: string | null;
        whatsapp: string | null;
        linkedin: string | null;
        twitter?: string | null;
    };
    contact: {
        phone: string;
        email: string;
        address: string;
    };
}

export default function GuestLayout({ children }: PropsWithChildren) {
    const { site, auth } = usePage<PageProps & { site?: SiteSettings }>().props;
    const [currentDate, setCurrentDate] = useState('');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [openMegaMenu, setOpenMegaMenu] = useState<string | null>(null);
    const megaMenuTimeout = useRef<ReturnType<typeof window.setTimeout> | null>(null);

    useEffect(() => {
        const date = new Date().toLocaleDateString('fa-IR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        setCurrentDate(date);
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) setMobileMenuOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileMenuOpen]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
            setShowScrollTop(window.scrollY > 500);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleMegaMenuEnter = (key: string) => {
        if (megaMenuTimeout.current) clearTimeout(megaMenuTimeout.current);
        setOpenMegaMenu(key);
    };
    const handleMegaMenuLeave = () => {
        megaMenuTimeout.current = setTimeout(() => setOpenMegaMenu(null), 150);
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const navLinks: {
        href: string;
        label: string;
        mega?: { icon: any; title: string; desc: string; href: string }[];
    }[] = [
        { href: '/', label: 'خانه' },
        {
            href: '#features',
            label: 'امکانات',
            mega: [
                { icon: Trophy,      title: 'گیمیفیکیشن',      desc: 'گردونه شانس و امتیازدهی', href: '#features' },
                { icon: Users,       title: 'مدیریت مشتریان',   desc: 'پروفایل و تحلیل رفتار',   href: '#features' },
                { icon: Zap,         title: 'اتوماسیون',        desc: 'پیامک و ایمیل هوشمند',    href: '#features' },
                { icon: BarChart3,   title: 'گزارش‌دهی',        desc: 'داشبورد تحلیلی کامل',     href: '#features' },
                { icon: ShieldCheck, title: 'امنیت',            desc: 'رمزنگاری و بکاپ',         href: '#features' },
                { icon: Sparkles,    title: 'طراحی واکنش‌گرا',  desc: 'موبایل و دسکتاپ',         href: '#features' },
            ],
        },
        { href: '#pricing', label: 'تعرفه‌ها' },
        { href: '#contact', label: 'تماس با ما' },
    ];

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white" dir="rtl">
            <style dangerouslySetInnerHTML={{ __html: ANIMATED_GRADIENT_STYLE }} />

            {/* ================================================================
                TOP BAR — گرادیانت متحرک موج‌گونه (HEX هاردکد شده)
            ================================================================ */}
            <div
                className="relative text-white text-xs py-2.5 px-6 overflow-hidden animate-gradient"
                style={{
                    background: 'linear-gradient(90deg, #1e1b4b 0%, #4c1d95 25%, #7c3aed 50%, #4c1d95 75%, #1e1b4b 100%)',
                    backgroundSize: '200% 200%',
                }}
            >
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute -top-1/2 -right-1/4 w-[80%] h-[200%] bg-gradient-to-l from-purple-500/30 via-transparent to-transparent rounded-full blur-3xl animate-wave"></div>
                    <div className="absolute -top-1/2 -left-1/4 w-[80%] h-[200%] bg-gradient-to-r from-indigo-400/20 via-transparent to-transparent rounded-full blur-3xl animate-wave-reverse"></div>
                </div>

                <div
                    className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                ></div>

                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 opacity-90">
                            <Calendar size={13} className="text-indigo-300" />
                            <span>{currentDate}</span>
                        </div>
                        {site?.contact?.phone && (
                            <a
                                href={`tel:${site.contact.phone}`}
                                className="hover:text-indigo-200 transition flex items-center gap-1.5 border-r border-white/20 pr-4 mr-2"
                            >
                                <Phone size={13} className="text-indigo-300" />
                                <span dir="ltr">{site.contact.phone}</span>
                            </a>
                        )}
                    </div>

                    <div className="flex gap-3 items-center">
                        <span className="hidden sm:inline opacity-70">ما را دنبال کنید:</span>
                        <div className="flex items-center gap-3">
                            {site?.socials?.instagram && (
                                <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer"
                                   className="hover:text-indigo-200 hover:scale-125 transition-all duration-300">
                                    <Instagram size={14} />
                                </a>
                            )}
                            {site?.socials?.telegram && (
                                <a href={site.socials.telegram} target="_blank" rel="noopener noreferrer"
                                   className="hover:text-indigo-200 hover:scale-125 transition-all duration-300">
                                    <Send size={14} />
                                </a>
                            )}
                            {site?.socials?.linkedin && (
                                <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer"
                                   className="hover:text-indigo-200 hover:scale-125 transition-all duration-300">
                                    <Linkedin size={14} />
                                </a>
                            )}
                        </div>
                        {site?.contact?.email && (
                            <a
                                href={`mailto:${site.contact.email}`}
                                className="hover:text-indigo-200 transition flex items-center gap-1 border-r border-white/20 pr-3 mr-1"
                            >
                                <Mail size={14} />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* ================================================================
                HEADER
            ================================================================ */}
            <header className="sticky top-0 z-50">
                <div className={`relative transition-all duration-500 ${
                    scrolled
                        ? 'bg-white/70 backdrop-blur-2xl shadow-lg shadow-indigo-900/5'
                        : 'bg-white/85 backdrop-blur-xl'
                }`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">

                        <Link href="/" className="group flex min-w-0 items-center gap-3 shrink-0">
                            {site?.logo ? (
                                <img
                                    src={site.logo}
                                    alt={site?.name}
                                    className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <div className="relative w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-purple-500/40 overflow-hidden">
                                    <div
                                        className="absolute inset-0 animate-gradient"
                                        style={{
                                            background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #ec4899 100%)',
                                            backgroundSize: '200% 200%',
                                        }}
                                    ></div>
                                    <span className="relative">{site?.name?.charAt(0)}</span>
                                </div>
                            )}
                            <span className="max-w-[calc(100vw-9rem)] truncate font-black text-xl text-gray-800 group-hover:text-purple-700 transition-colors">
                                {site?.name}
                            </span>
                        </Link>

                        <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-gray-600">
                            {navLinks.map((link, i) => {
                                const hasMega = !!link.mega;
                                return (
                                    <div
                                        key={i}
                                        className="relative"
                                        onMouseEnter={() => hasMega && handleMegaMenuEnter(link.label)}
                                        onMouseLeave={handleMegaMenuLeave}
                                    >
                                        {link.href.startsWith('#') ? (
                                            <a
                                                href={link.href}
                                                className="group relative inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-gray-600 hover:text-purple-700 transition-colors duration-300"
                                            >
                                                <span className="relative z-10">{link.label}</span>
                                                {hasMega && (
                                                    <ChevronDown
                                                        size={14}
                                                        className={`relative z-10 transition-transform duration-300 ${
                                                            openMegaMenu === link.label ? 'rotate-180' : ''
                                                        }`}
                                                    />
                                                )}
                                                <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                                                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full group-hover:w-6 transition-all duration-300"></span>
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                className="group relative inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-gray-600 hover:text-purple-700 transition-colors duration-300"
                                            >
                                                <span className="relative z-10">{link.label}</span>
                                                <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                                                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full group-hover:w-6 transition-all duration-300"></span>
                                            </Link>
                                        )}

                                        {hasMega && (
                                            <div
                                                className={`absolute top-full right-1/2 translate-x-1/2 pt-4 transition-all duration-300 ${
                                                    openMegaMenu === link.label
                                                        ? 'opacity-100 visible translate-y-0'
                                                        : 'opacity-0 invisible -translate-y-2'
                                                }`}
                                            >
                                                <div className="w-[560px] rounded-3xl bg-white/95 backdrop-blur-2xl shadow-2xl shadow-purple-900/10 border border-gray-100 overflow-hidden">
                                                    <div
                                                        className="h-1 animate-gradient"
                                                        style={{
                                                            background: 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 50%, #ec4899 100%)',
                                                            backgroundSize: '200% 100%',
                                                        }}
                                                    ></div>

                                                    <div className="p-3 grid grid-cols-2 gap-1">
                                                        {link.mega!.map((item, j) => (
                                                            <a
                                                                key={j}
                                                                href={item.href}
                                                                className="group/item flex items-start gap-3 p-3 rounded-2xl hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 transition-all duration-300"
                                                            >
                                                                <div
                                                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md shadow-purple-500/30 group-hover/item:scale-110 group-hover/item:rotate-3 transition-transform duration-300 animate-gradient"
                                                                    style={{
                                                                        background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                                                                        backgroundSize: '200% 200%',
                                                                    }}
                                                                >
                                                                    <item.icon size={18} />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-bold text-gray-800 text-sm mb-0.5 group-hover/item:text-purple-700 transition-colors">
                                                                        {item.title}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500 leading-relaxed">
                                                                        {item.desc}
                                                                    </div>
                                                                </div>
                                                                <ArrowLeft size={14} className="text-purple-500 opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300 mt-2 shrink-0" />
                                                            </a>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        <div className="flex items-center gap-2 shrink-0">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="group relative hidden items-center gap-2 px-5 py-2.5 rounded-xl text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:-translate-y-0.5 transition-all duration-300 font-medium text-sm overflow-hidden md:flex"
                                >
                                    <span
                                        className="absolute inset-0 animate-gradient"
                                        style={{
                                            background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)',
                                            backgroundSize: '200% 100%',
                                        }}
                                    ></span>
                                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                                    <LayoutDashboard size={18} className="relative" />
                                    <span className="relative">داشبورد</span>
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    className="group relative hidden px-5 py-2.5 rounded-xl text-white font-bold text-sm shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden md:block"
                                >
                                    <span
                                        className="absolute inset-0 animate-gradient"
                                        style={{
                                            background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)',
                                            backgroundSize: '200% 100%',
                                        }}
                                    ></span>
                                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                                    <span className="relative flex items-center gap-1.5">
                                        <Sparkles size={15} />
                                        عضویت رایگان
                                    </span>
                                </Link>
                            )}

                            <button
                                onClick={() => setMobileMenuOpen(true)}
                                className="md:hidden p-2.5 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors"
                                aria-label="باز کردن منو"
                            >
                                <Menu size={22} />
                            </button>
                        </div>
                    </div>

                    {/* نوار گرادیانت متحرک زیر هدر */}
                    <div className={`absolute bottom-0 left-0 right-0 h-px overflow-hidden transition-opacity duration-500 ${
                        scrolled ? 'opacity-100' : 'opacity-60'
                    }`}>
                        <div
                            className="h-full w-[200%] animate-gradient"
                            style={{
                                background: 'linear-gradient(90deg, transparent 0%, #8b5cf6 30%, #a855f7 50%, #8b5cf6 70%, transparent 100%)',
                                backgroundSize: '200% 100%',
                            }}
                        ></div>
                    </div>
                </div>
            </header>

            {/* ================================================================
                MOBILE MENU
            ================================================================ */}
            <div className={`fixed inset-0 z-[60] md:hidden transition-all duration-500 ${
                mobileMenuOpen ? 'visible' : 'invisible'
            }`}>
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className={`absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-500 ${
                        mobileMenuOpen ? 'opacity-100' : 'opacity-0'
                    }`}
                ></div>

                <div className={`absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                    mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                }`}>
                    <div
                        className="h-1 animate-gradient"
                        style={{
                            background: 'linear-gradient(90deg, #8b5cf6 0%, #a855f7 50%, #ec4899 100%)',
                            backgroundSize: '200% 100%',
                        }}
                    ></div>

                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2">
                                {site?.logo ? (
                                    <img src={site.logo} alt={site?.name} className="h-9 w-auto" />
                                ) : (
                                    <div className="relative w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold overflow-hidden">
                                        <div
                                            className="absolute inset-0 animate-gradient"
                                            style={{
                                                background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                                                backgroundSize: '200% 200%',
                                            }}
                                        ></div>
                                        <span className="relative">{site?.name?.charAt(0)}</span>
                                    </div>
                                )}
                                <span className="font-bold text-lg text-gray-800">{site?.name}</span>
                            </Link>
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
                                aria-label="بستن منو"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <nav className="flex-1 overflow-y-auto p-5 space-y-1">
                            {navLinks.map((link, i) => {
                                const Comp: any = link.href.startsWith('#') ? 'a' : Link;
                                return (
                                    <Comp
                                        key={i}
                                        href={link.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block px-4 py-3.5 rounded-xl text-gray-700 hover:bg-gradient-to-l hover:from-purple-50 hover:to-pink-50 hover:text-purple-700 font-medium transition-all duration-300"
                                    >
                                        {link.label}
                                    </Comp>
                                );
                            })}
                        </nav>

                        <div className="p-5 border-t border-gray-100 space-y-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="relative flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl text-white font-bold shadow-lg shadow-purple-500/30 overflow-hidden"
                                >
                                    <span
                                        className="absolute inset-0 animate-gradient"
                                        style={{
                                            background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)',
                                            backgroundSize: '200% 100%',
                                        }}
                                    ></span>
                                    <LayoutDashboard size={18} className="relative" />
                                    <span className="relative">داشبورد</span>
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="relative flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl text-white font-bold shadow-lg shadow-purple-500/30 overflow-hidden"
                                >
                                    <span
                                        className="absolute inset-0 animate-gradient"
                                        style={{
                                            background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)',
                                            backgroundSize: '200% 100%',
                                        }}
                                    ></span>
                                    <Sparkles size={16} className="relative" />
                                    <span className="relative">عضویت رایگان</span>
                                </Link>
                            )}
                        </div>

                        {(site?.contact?.phone || site?.contact?.email) && (
                            <div className="p-5 border-t border-gray-100 bg-gray-50/50 space-y-3 text-sm">
                                {site.contact.phone && (
                                    <a href={`tel:${site.contact.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition">
                                        <Phone size={15} className="text-purple-500" />
                                        <span dir="ltr">{site.contact.phone}</span>
                                    </a>
                                )}
                                {site.contact.email && (
                                    <a href={`mailto:${site.contact.email}`} className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition">
                                        <Mail size={15} className="text-purple-500" />
                                        <span>{site.contact.email}</span>
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ================================================================
                MAIN
            ================================================================ */}
            <main className="flex-1">
                {children}
            </main>

            {/* ================================================================
                FOOTER
            ================================================================ */}
            <footer className="relative bg-gradient-to-b from-gray-950 to-black text-gray-300 pt-16 pb-8 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px overflow-hidden">
                    <div
                        className="h-full w-[200%] animate-gradient"
                        style={{
                            background: 'linear-gradient(90deg, transparent 0%, #8b5cf6 30%, #a855f7 50%, #8b5cf6 70%, transparent 100%)',
                            backgroundSize: '200% 100%',
                        }}
                    ></div>
                </div>

                <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none animate-wave"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none animate-wave-reverse"></div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                        <div className="lg:col-span-1">
                            <div className="flex items-center gap-2 mb-5 text-white">
                                {site?.logo ? (
                                    <img src={site.logo} alt={site?.name} className="h-10 w-auto bg-white rounded-xl p-1.5" />
                                ) : (
                                    <div className="relative w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/40 overflow-hidden">
                                        <div
                                            className="absolute inset-0 animate-gradient"
                                            style={{
                                                background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                                                backgroundSize: '200% 200%',
                                            }}
                                        ></div>
                                        <span className="relative">{site?.name?.charAt(0) || 'W'}</span>
                                    </div>
                                )}
                                <span className="font-bold text-lg">{site?.name}</span>
                            </div>
                            <p className="text-sm leading-relaxed text-gray-400 mb-6">
                                {site?.description || 'بهترین راهکار برای مدیریت باشگاه مشتریان و افزایش وفاداری.'}
                            </p>
                            <div className="flex gap-3">
                                {site?.socials?.instagram && (
                                    <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer"
                                       className="w-10 h-10 rounded-xl bg-gray-800/80 flex items-center justify-center hover:bg-gradient-to-br hover:from-pink-500 hover:to-purple-500 hover:text-white hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 border border-gray-700/50">
                                        <Instagram size={18} />
                                    </a>
                                )}
                                {site?.socials?.twitter && (
                                    <a href={site.socials.twitter} target="_blank" rel="noopener noreferrer"
                                       className="w-10 h-10 rounded-xl bg-gray-800/80 flex items-center justify-center hover:bg-gradient-to-br hover:from-sky-400 hover:to-blue-500 hover:text-white hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 border border-gray-700/50">
                                        <Twitter size={18} />
                                    </a>
                                )}
                                {site?.socials?.linkedin && (
                                    <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer"
                                       className="w-10 h-10 rounded-xl bg-gray-800/80 flex items-center justify-center hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 hover:text-white hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 border border-gray-700/50">
                                        <Linkedin size={18} />
                                    </a>
                                )}
                                {site?.socials?.telegram && (
                                    <a href={site.socials.telegram} target="_blank" rel="noopener noreferrer"
                                       className="w-10 h-10 rounded-xl bg-gray-800/80 flex items-center justify-center hover:bg-gradient-to-br hover:from-sky-400 hover:to-cyan-500 hover:text-white hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 border border-gray-700/50">
                                        <Send size={18} />
                                    </a>
                                )}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-6 text-base">دسترسی سریع</h4>
                            <ul className="space-y-3 text-sm">
                                {['درباره ما', 'قوانین و مقررات', 'حریم خصوصی'].map((label, i) => (
                                    <li key={i}>
                                        <a href="#" className="group inline-flex items-center gap-2 hover:text-purple-400 transition-colors">
                                            <span className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-purple-400 group-hover:w-3 transition-all duration-300"></span>
                                            {label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-6 text-base">خدمات</h4>
                            <ul className="space-y-3 text-sm">
                                {['باشگاه مشتریان', 'قرعه‌کشی آنلاین', 'گیمیفیکیشن'].map((label, i) => (
                                    <li key={i}>
                                        <a href="#" className="group inline-flex items-center gap-2 hover:text-purple-400 transition-colors">
                                            <span className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-purple-400 group-hover:w-3 transition-all duration-300"></span>
                                            {label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div id="contact">
                            <h4 className="text-white font-bold mb-6 text-base">تماس با ما</h4>
                            <ul className="space-y-4 text-sm">
                                {site?.contact?.address && (
                                    <li className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                            <MapPin className="text-purple-400" size={15} />
                                        </div>
                                        <span className="leading-relaxed">{site.contact.address}</span>
                                    </li>
                                )}
                                {site?.contact?.phone && (
                                    <li className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                                            <Phone className="text-purple-400" size={15} />
                                        </div>
                                        <a href={`tel:${site.contact.phone}`} className="hover:text-purple-400 transition" dir="ltr">
                                            {site.contact.phone}
                                        </a>
                                    </li>
                                )}
                                {site?.contact?.email && (
                                    <li className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                                            <Mail className="text-purple-400" size={15} />
                                        </div>
                                        <a href={`mailto:${site.contact.email}`} className="hover:text-purple-400 transition break-all">
                                            {site.contact.email}
                                        </a>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-gray-800/80 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
                        <p>© ۱۴۰۳ تمامی حقوق برای <span className="text-gray-300 font-medium">{site?.name}</span> محفوظ است.</p>
                        <p className="flex items-center gap-1">
                            طراحی و توسعه توسط
                            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-bold">AlirezaLF</span>
                            <span className="text-rose-500 animate-pulse">❤️</span>
                        </p>
                    </div>
                </div>
            </footer>

            {/* ================================================================
                SCROLL TO TOP
            ================================================================ */}
            <button
                onClick={scrollToTop}
                aria-label="بازگشت به بالا"
                className={`fixed bottom-6 left-6 z-40 w-12 h-12 rounded-2xl text-white shadow-2xl shadow-purple-500/40 hover:shadow-purple-500/60 hover:scale-110 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center overflow-hidden ${
                    showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
            >
                <span
                    className="absolute inset-0 animate-gradient"
                    style={{
                        background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)',
                        backgroundSize: '200% 200%',
                    }}
                ></span>
                <ArrowUp size={20} className="relative" />
            </button>
            <ToastContainer />
        </div>
    );
}