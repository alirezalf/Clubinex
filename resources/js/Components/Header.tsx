import { Link, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Menu,
    PanelRightClose,
    PanelRightOpen,
    Bell,
    Calendar,
    Home as HomeIcon,
    Grip,
    MessageSquare,
    User,
    ChevronDown,
    LogOut,
    Smartphone,
    Sparkles,
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import GlobalSearch from '@/Components/GlobalSearch';
import type { PageProps } from '@/types';

interface HeaderProps {
    auth: any;
    toggleSidebar: () => void;
    isSidebarCollapsed: boolean;
    toggleSidebarVisibility: () => void;
    currentDate: string;
    unreadCount: number;
    isAdmin: boolean;
    onToggleThemePanel: () => void;
}

/* ==================================================================
   ⚡ انیمیشن‌های سراسری
   ================================================================== */
const HEADER_ANIMATIONS = `
@keyframes gentle-shake {
    0%, 100% { transform: rotate(0); }
    5%, 15%, 25%, 35%, 45% { transform: rotate(8deg); }
    10%, 20%, 30%, 40% { transform: rotate(-8deg); }
}
@keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
@keyframes gradientShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}
@keyframes pulse-ring {
    0%   { transform: scale(0.9); opacity: 0.7; }
    70%  { transform: scale(1.6); opacity: 0; }
    100% { transform: scale(1.6); opacity: 0; }
}
.animate-spin-slow { animation: spin-slow 3s linear infinite; }
.animate-gradient {
    background-size: 200% 200%;
    animation: gradientShift 6s ease infinite;
}
.pulse-ring::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    animation: pulse-ring 2s cubic-bezier(0.4,0,0.6,1) infinite;
    z-index: -1;
}
`;

export default function Header({
    auth,
    toggleSidebar,
    isSidebarCollapsed,
    toggleSidebarVisibility,
    currentDate,
    unreadCount,
    isAdmin,
    onToggleThemePanel,
}: HeaderProps) {
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isMobileDevice, setIsMobileDevice] = useState(false);

    /* ---------- بستن دراپ‌دان با کلیک بیرون (روش حرفه‌ای) ---------- */
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!showUserMenu) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(event.target as Node)
            ) {
                setShowUserMenu(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setShowUserMenu(false);
        };

        // mousedown بهتر از click است چون قبل از رویدادهای دیگر اجرا می‌شود
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [showUserMenu]);

    /* ---------- PWA install ---------- */
    useEffect(() => {
        const checkIsMobile = () => {
            const userAgent =
                typeof window.navigator === 'undefined'
                    ? ''
                    : navigator.userAgent;
            const mobile = Boolean(
                userAgent.match(
                    /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i,
                ),
            );
            setIsMobileDevice(mobile);
        };
        checkIsMobile();

        const handleBeforeInstallPrompt = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        window.addEventListener(
            'beforeinstallprompt',
            handleBeforeInstallPrompt,
        );
        return () => {
            window.removeEventListener(
                'beforeinstallprompt',
                handleBeforeInstallPrompt,
            );
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setDeferredPrompt(null);
            }
        }
    };

    /* ---------- badges از shared props ---------- */
    // @ts-ignore
    const { badges } = usePage<
        PageProps & { badges: { user: number; admin: number } }
    >().props;
    const ticketCount = isAdmin ? (badges?.admin ?? 0) : (badges?.user ?? 0);

    /* ---------- نقش کاربر ---------- */
    const getRoleLabel = () => {
        const roles = auth?.user?.roles || [];
        if (roles.includes('super-admin') || roles.includes('admin'))
            return 'مدیر کل';
        if (roles.includes('agent')) return 'نماینده فروش';
        return 'کاربر عادی';
    };

    const getRoleColor = () => {
        const roles = auth?.user?.roles || [];
        if (roles.includes('super-admin'))
            return 'from-purple-500 via-fuchsia-500 to-purple-600';
        if (roles.includes('admin'))
            return 'from-red-500 via-rose-500 to-red-600';
        if (roles.includes('agent'))
            return 'from-green-500 via-emerald-500 to-green-600';
        return 'from-blue-500 via-cyan-500 to-blue-600';
    };

    /* ---------- کلاس مشترک دکمه‌های آیکونی ---------- */
    const iconButtonClass =
        'group relative rounded-xl p-2.5 transition-all duration-300 hover:scale-110 active:scale-95 hover:-translate-y-0.5';

    return (
        <header
            className="sticky top-0 z-20 flex h-20 items-center justify-between border-b px-4 shadow-sm backdrop-blur-xl transition-all duration-300 lg:px-8"
            style={{
                backgroundColor: 'var(--header-bg)',
                borderColor: 'var(--header-border)',
                boxShadow: 'var(--header-shadow)',
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: HEADER_ANIMATIONS }} />

            {/* ================================================================
                سمت راست - منو، خانه، جستجو
            ================================================================ */}
            <div className="flex flex-1 items-center gap-3">
                {/* دکمه منو (موبایل) */}
                <button
                    onClick={toggleSidebar}
                    className={clsx(iconButtonClass, 'xl:hidden')}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text)',
                    }}
                    title="منو"
                >
                    <Menu size={22} />
                    {/* حلقه نبض روی hover */}
                    <span className="absolute inset-0 rounded-xl opacity-0 ring-2 ring-amber-500/30 transition-opacity duration-300 group-hover:opacity-100" />
                </button>

                <button
                    type="button"
                    onClick={toggleSidebarVisibility}
                    aria-label={isSidebarCollapsed ? 'نمایش نوار کناری' : 'پنهان‌کردن نوار کناری'}
                    aria-pressed={!isSidebarCollapsed}
                    className={clsx(iconButtonClass, 'hidden xl:inline-flex')}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text)',
                    }}
                    title={isSidebarCollapsed ? 'نمایش نوار کناری' : 'پنهان‌کردن نوار کناری'}
                >
                    {isSidebarCollapsed ? <PanelRightOpen size={20} /> : <PanelRightClose size={20} />}
                </button>

                {/* لینک خانه */}
                <Link
                    href="/"
                    className={iconButtonClass}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text-muted)',
                    }}
                    title="مشاهده سایت"
                >
                    <HomeIcon
                        size={22}
                        className="transition-transform duration-300 group-hover:rotate-[-8deg]"
                    />
                    {/* نقطه سبز با حلقه نبض */}
                    <span className="absolute -right-0.5 -bottom-0.5 flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                    </span>
                </Link>

                {/* جستجوی پیشرفته */}
                <div className="relative hidden w-full max-w-md md:block">
                    <GlobalSearch isAdmin={isAdmin} />
                </div>
            </div>

            {/* ================================================================
                سمت چپ - آیکون‌ها و پروفایل
            ================================================================ */}
            <div className="flex items-center gap-2 lg:gap-3">
                {/* دکمه نصب PWA */}
                {isMobileDevice && deferredPrompt && (
                    <button
                        onClick={handleInstallClick}
                        className={clsx(
                            iconButtonClass,
                            'flex items-center gap-2',
                        )}
                        style={{
                            backgroundColor: 'var(--header-hover)',
                            color: 'var(--header-text)',
                        }}
                        title="نصب اپلیکیشن"
                    >
                        <Smartphone
                            size={22}
                            className="origin-bottom animate-[gentle-shake_3s_ease-in-out_infinite] text-blue-500"
                        />
                        <span className="hidden text-sm font-medium xl:block">
                            نصب اپلیکیشن
                        </span>
                    </button>
                )}

                {/* تاریخ شمسی */}
                <div
                    className="hidden items-center gap-2.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 xl:flex"
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text)',
                    }}
                >
                    <Calendar size={16} className="text-amber-500" />
                    <span className="tracking-tight">{currentDate}</span>
                </div>

                {/* تیکت‌ها */}
                <Link
                    href={
                        isAdmin
                            ? route('admin.tickets.index')
                            : route('tickets.index')
                    }
                    className={iconButtonClass}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text-muted)',
                    }}
                    title="تیکت‌ها"
                >
                    <MessageSquare
                        size={22}
                        className="transition-transform duration-300 group-hover:rotate-12"
                    />
                    {ticketCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-red-500 to-red-600 text-[9px] font-bold text-white shadow-lg">
                                {ticketCount > 9 ? '9+' : ticketCount}
                            </span>
                        </span>
                    )}
                </Link>

                {/* اعلان‌ها */}
                <Link
                    href={route('notifications.index')}
                    className={iconButtonClass}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text-muted)',
                    }}
                    title="اعلان‌ها"
                >
                    <Bell
                        size={22}
                        className={clsx(
                            'transition-transform duration-300 group-hover:rotate-12',
                            unreadCount > 0 &&
                                'animate-[gentle-shake_3s_ease-in-out_infinite]',
                        )}
                    />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-red-500 to-red-600 px-1 text-[10px] font-bold text-white shadow-lg">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        </span>
                    )}
                </Link>

                {/* ================================================================
                    پروفایل کاربر با دراپ‌دان
                ================================================================ */}
                <div className="relative" ref={userMenuRef}>
                    <button
                        onClick={() => setShowUserMenu((v) => !v)}
                        aria-expanded={showUserMenu}
                        aria-haspopup="true"
                        className="group flex items-center gap-2 rounded-xl p-1.5 transition-all duration-300 hover:scale-105 active:scale-95"
                        style={{ backgroundColor: 'var(--header-hover)' }}
                    >
                        {/* آواتار با حلقه گرادیانتی متحرک */}
                        <div className="relative">
                            <div
                                className={clsx(
                                    'animate-gradient h-10 w-10 rounded-full bg-gradient-to-tr p-0.5 shadow-lg',
                                    getRoleColor(),
                                )}
                            >
                                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                                    {auth?.user?.avatar ? (
                                        <img
                                            src={auth.user.avatar}
                                            alt="User"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span
                                            className="text-lg font-bold"
                                            style={{
                                                color: 'var(--primary-600)',
                                            }}
                                        >
                                            {auth?.user?.first_name?.[0]}
                                            {auth?.user?.last_name?.[0]}
                                        </span>
                                    )}
                                </div>
                            </div>
                            {/* نقطه آنلاین */}
                            <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                        </div>

                        {/* اطلاعات کاربر */}
                        <div className="hidden text-right md:block">
                            <div
                                className="flex items-center gap-1.5 text-sm font-bold"
                                style={{ color: 'var(--header-text)' }}
                            >
                                {auth?.user?.first_name} {auth?.user?.last_name}
                                <ChevronDown
                                    size={16}
                                    className={clsx(
                                        'transition-transform duration-300',
                                        showUserMenu && 'rotate-180',
                                    )}
                                    style={{
                                        color: 'var(--header-text-muted)',
                                    }}
                                />
                            </div>
                        </div>
                    </button>

                    {/* ================================================================
                        دراپ‌دان کاربر — با انیمیشن ورود
                    ================================================================ */}
                    <div
                        className={clsx(
                            'absolute left-0 z-50 mt-2 w-64 origin-top-left transition-all duration-300',
                            showUserMenu
                                ? 'visible translate-y-0 scale-100 opacity-100'
                                : 'pointer-events-none invisible -translate-y-2 scale-95 opacity-0',
                        )}
                    >
                        <div
                            className="overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl"
                            style={{
                                borderColor: 'var(--header-border)',
                                backgroundColor: 'var(--header-bg, #ffffff)',
                            }}
                        >
                            {/* هدر پروفایل با گرادیانت متحرک */}
                            <div className="relative overflow-hidden p-4">
                                <div
                                    className={clsx(
                                        'animate-gradient absolute inset-0 bg-gradient-to-br opacity-10',
                                        getRoleColor(),
                                    )}
                                />
                                <div className="relative flex items-center gap-3">
                                    <div
                                        className={clsx(
                                            'animate-gradient h-12 w-12 rounded-full bg-gradient-to-tr p-0.5',
                                            getRoleColor(),
                                        )}
                                    >
                                        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                                            {auth?.user?.avatar ? (
                                                <img
                                                    src={auth.user.avatar}
                                                    alt="User"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span
                                                    className="text-lg font-bold"
                                                    style={{
                                                        color: 'var(--primary-600)',
                                                    }}
                                                >
                                                    {
                                                        auth?.user
                                                            ?.first_name?.[0]
                                                    }
                                                    {auth?.user?.last_name?.[0]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div
                                            className="truncate text-sm font-bold"
                                            style={{
                                                color: 'var(--header-text)',
                                            }}
                                        >
                                            {auth?.user?.first_name}{' '}
                                            {auth?.user?.last_name}
                                        </div>
                                        <div className="mt-0.5 flex items-center gap-1">
                                            <Sparkles
                                                size={11}
                                                className="text-amber-500"
                                            />
                                            <span className="text-xs font-medium text-amber-600">
                                                {getRoleLabel()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* خط جداکننده گرادیانتی */}
                            <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                            {/* گزینه‌ها */}
                            <div className="p-2">
                                <Link
                                    href={route('profile')}
                                    onClick={() => setShowUserMenu(false)}
                                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm transition-all duration-200 hover:bg-gradient-to-l hover:from-amber-50 hover:to-transparent"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 transition-transform group-hover:scale-110 group-hover:rotate-3">
                                        <User
                                            size={16}
                                            className="text-amber-500"
                                        />
                                    </div>
                                    <span
                                        className="font-medium"
                                        style={{ color: 'var(--header-text)' }}
                                    >
                                        پروفایل من
                                    </span>
                                </Link>
                            </div>

                            {/* خط جداکننده */}
                            <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                            {/* خروج */}
                            <div className="p-2">
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    onClick={() => {
                                        if (typeof window !== 'undefined') {
                                            sessionStorage.removeItem(
                                                'sidebarCollapsed',
                                            );
                                            sessionStorage.removeItem(
                                                'sidebarDefaultCollapsed',
                                            );
                                        }
                                        setShowUserMenu(false);
                                    }}
                                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm text-red-600 transition-all duration-200 hover:bg-gradient-to-l hover:from-red-50 hover:to-transparent"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 transition-transform group-hover:scale-110 group-hover:rotate-3">
                                        <LogOut size={16} />
                                    </div>
                                    <span className="font-medium">خروج</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* دکمه تنظیمات ظاهری */}
                <button
                    onClick={onToggleThemePanel}
                    className={clsx(iconButtonClass, 'hover:rotate-90')}
                    style={{
                        backgroundColor: 'var(--header-hover)',
                        color: 'var(--header-text-muted)',
                    }}
                    title="تنظیمات ظاهری"
                >
                    <Grip size={22} />
                    <span className="absolute -right-1 -bottom-1 h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                </button>
            </div>
        </header>
    );
}
