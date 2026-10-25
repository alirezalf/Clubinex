import { router } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Search,
    X,
    Loader2,
    Package,
    User,
    ChevronRight,
    Sparkles,
    Users,
    ShoppingBag,
    Command,
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { http as axios } from '@/Utils/http';

interface SearchResult {
    id: number;
    title: string;
    subtitle: string;
    image: string | null;
    type: 'user' | 'product';
    url: string;
}

interface Props {
    isAdmin: boolean;
    className?: string;
}

/* ==================================================================
   ⚡ انیمیشن‌های سراسری
   ================================================================== */
const SEARCH_ANIMATIONS = `
@keyframes gradientShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}
.animate-gradient {
    background-size: 200% 200%;
    animation: gradientShift 6s ease infinite;
}
`;

export default function GlobalSearch({ isAdmin, className }: Props) {
    const [query, setQuery] = useState('');
    const [searchType, setSearchType] = useState<'product' | 'user'>('product');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    /* ---------- شورتکات Ctrl+K ---------- */
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                e.stopPropagation();
                inputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    /* ---------- بستن دراپ‌دان با کلیک بیرون و Esc ---------- */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
                setIsFocused(false);
            }
        };

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setShowDropdown(false);
                setIsFocused(false);
                inputRef.current?.blur();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, []);

    /* ---------- جستجو با Debounce ---------- */
    useEffect(() => {
        if (query.trim().length < 2) {
            setResults([]);
            setIsLoading(false);
            return;
        }

        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        setIsLoading(true);
        setShowDropdown(true);

        timeoutRef.current = setTimeout(() => {
            axios
                .get(route('api.global.search'), {
                    params: { q: query, type: searchType },
                })
                .then((res) => {
                    setResults(res.data);
                    setIsLoading(false);
                })
                .catch(() => {
                    setResults([]);
                    setIsLoading(false);
                });
        }, 500);

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [query, searchType]);

    const handleClear = () => {
        setQuery('');
        setResults([]);
        setShowDropdown(false);
        inputRef.current?.focus();
    };

    const handleResultClick = (url: string) => {
        setShowDropdown(false);
        setQuery('');
        router.visit(url);
    };

    const isMac =
        typeof navigator !== 'undefined' && navigator.platform.includes('Mac');

    return (
        <div
            ref={containerRef}
            className={clsx('relative z-50 w-full', className)}
        >
            <style dangerouslySetInnerHTML={{ __html: SEARCH_ANIMATIONS }} />

            <div className="flex gap-2">
                {/* ================================================================
                    انتخابگر نوع جستجو (فقط ادمین) — بدون blur نئونی
                ================================================================ */}
                {isAdmin && (
                    <div className="relative shrink-0">
                        <select
                            value={searchType}
                            onChange={(e) =>
                                setSearchType(e.target.value as any)
                            }
                            className={clsx(
                                'peer relative cursor-pointer appearance-none rounded-xl border py-3.5 pr-8 pl-5 text-xs font-bold transition-all duration-300 outline-none',
                                isFocused
                                    ? 'border-amber-500 shadow-md shadow-amber-500/10'
                                    : 'border-[var(--header-border)] hover:border-amber-500/50',
                            )}
                            style={{
                                backgroundColor: 'var(--header-bg)',
                                color: 'var(--header-text)',
                            }}
                        >
                            <option
                                value="product"
                                className="bg-white text-gray-800"
                            >
                                محصول
                            </option>
                            <option
                                value="user"
                                className="bg-white text-gray-800"
                            >
                                کاربر
                            </option>
                        </select>

                        {/* آیکون سمت راست select */}
                        <div className="pointer-events-none absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center">
                            {searchType === 'product' ? (
                                <ShoppingBag
                                    size={14}
                                    className="text-amber-500"
                                />
                            ) : (
                                <Users size={14} className="text-amber-500" />
                            )}
                        </div>

                        {/* فلش کوچک سمت چپ */}
                        <ChevronRight
                            size={12}
                            className="pointer-events-none absolute top-1/2 left-1 -translate-y-1/2 rotate-90 text-[var(--header-text-muted)]"
                        />
                    </div>
                )}

                {/* ================================================================
                    فیلد ورودی — تمیز و بدون پرش
                ================================================================ */}
                <div className="group relative flex-1">
                    <div
                        className={clsx(
                            'relative flex w-full items-center rounded-xl border backdrop-blur-xl transition-all duration-300',
                            isFocused
                                ? 'border-amber-500 shadow-lg shadow-amber-500/10'
                                : 'border-[var(--header-border)] hover:border-amber-500/50',
                        )}
                        style={{ backgroundColor: 'var(--header-bg)' }}
                    >
                        {/* آیکون سمت راست (داخل اینپوت در RTL یعنی سمت راست) */}
                        <div
                            className={clsx(
                                'absolute right-3 flex items-center justify-center transition-all duration-300',
                                isFocused
                                    ? 'text-amber-500'
                                    : 'text-[var(--header-text-muted)]',
                            )}
                        >
                            {isLoading ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin text-amber-500"
                                />
                            ) : (
                                <Search
                                    size={18}
                                    className={clsx(
                                        'transition-all duration-300',
                                        isFocused && 'scale-110',
                                        query && 'text-amber-500',
                                    )}
                                />
                            )}
                        </div>

                        {/* اینپوت اصلی */}
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => {
                                setIsFocused(true);
                                if (query.length >= 2) setShowDropdown(true);
                            }}
                            onBlur={() => setIsFocused(false)}
                            placeholder={
                                searchType === 'user'
                                    ? 'جستجوی نام یا موبایل...'
                                    : 'جستجوی محصول...'
                            }
                            className="w-full bg-transparent py-3 pr-10 pl-20 text-sm transition-all outline-none placeholder:text-[var(--header-text-muted)]/60"
                            style={{ color: 'var(--header-text)' }}
                        />

                        {/* دکمه پاک کردن */}
                        {query && (
                            <button
                                onClick={handleClear}
                                className="group/clear absolute left-3 flex h-6 w-6 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-90"
                                style={{
                                    backgroundColor: 'var(--header-hover)',
                                    color: 'var(--header-text-muted)',
                                }}
                                type="button"
                                title="پاک کردن"
                            >
                                <X
                                    size={14}
                                    className="transition-transform duration-300 group-hover/clear:rotate-90 group-hover/clear:text-red-500"
                                />
                            </button>
                        )}

                        {/* شورتکات صفحه کلید */}
                        {!query && !isFocused && (
                            <div className="absolute left-3 flex items-center gap-1 text-xs">
                                <kbd
                                    className="flex h-[22px] min-w-[22px] items-center justify-center rounded-md border px-1.5 font-mono text-[10px] shadow-sm transition-colors"
                                    style={{
                                        backgroundColor: 'var(--header-hover)',
                                        borderColor: 'var(--header-border)',
                                        color: 'var(--header-text-muted)',
                                    }}
                                >
                                    {isMac ? '⌘' : 'Ctrl'}
                                </kbd>
                                <kbd
                                    className="flex h-[22px] min-w-[22px] items-center justify-center rounded-md border px-1.5 font-mono text-[10px] shadow-sm transition-colors"
                                    style={{
                                        backgroundColor: 'var(--header-hover)',
                                        borderColor: 'var(--header-border)',
                                        color: 'var(--header-text-muted)',
                                    }}
                                >
                                    K
                                </kbd>
                            </div>
                        )}
                    </div>

                    {/* Tooltip جستجوی سریع — فقط وقتی هاور و خالی و غیرفوکوس */}
                    {!query && !isFocused && (
                        <div className="pointer-events-none absolute -bottom-10 left-1/2 z-50 -translate-x-1/2 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            <div className="relative flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-1.5 text-[11px] whitespace-nowrap text-white shadow-xl">
                                <Sparkles
                                    size={11}
                                    className="text-amber-400"
                                />
                                <span>جستجوی سریع با</span>
                                <kbd className="rounded bg-white/10 px-1 font-mono text-[10px]">
                                    {isMac ? '⌘K' : 'Ctrl+K'}
                                </kbd>
                                <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ================================================================
                دراپ‌دان نتایج — با انیمیشن ورود
            ================================================================ */}
            <div
                className={clsx(
                    'absolute top-full right-0 left-0 z-50 mt-2 origin-top transition-all duration-300',
                    showDropdown && query.length >= 2
                        ? 'visible translate-y-0 scale-100 opacity-100'
                        : 'pointer-events-none invisible -translate-y-2 scale-95 opacity-0',
                )}
            >
                <div className="overflow-hidden rounded-2xl border border-gray-100/80 bg-white shadow-2xl backdrop-blur-xl">
                    {/* نوار گرادیانت بالای دراپ‌دان */}
                    <div className="animate-gradient h-0.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400"></div>

                    {/* هدر نتایج */}
                    <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-l from-amber-50/60 to-transparent px-4 py-3">
                        <div className="flex items-center gap-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100">
                                {searchType === 'product' ? (
                                    <Package
                                        size={13}
                                        className="text-amber-600"
                                    />
                                ) : (
                                    <User
                                        size={13}
                                        className="text-amber-600"
                                    />
                                )}
                            </div>
                            <span className="text-xs font-bold text-gray-700">
                                نتایج برای &laquo;{query}&raquo;
                            </span>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">
                            {results.length} مورد
                        </span>
                    </div>

                    {/* لیست نتایج */}
                    {isLoading ? (
                        <div className="p-10 text-center">
                            <Loader2
                                size={32}
                                className="mx-auto mb-3 animate-spin text-amber-500"
                            />
                            <p className="text-xs font-medium text-gray-400">
                                در حال جستجو...
                            </p>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="max-h-96 overflow-y-auto py-1">
                            {results.map((result, index) => (
                                <button
                                    key={result.id}
                                    onClick={() =>
                                        handleResultClick(result.url)
                                    }
                                    className="group relative flex w-full items-center gap-3 px-3 py-2.5 text-right transition-all duration-200 hover:bg-gradient-to-l hover:from-amber-50/60 hover:to-transparent"
                                >
                                    {/* جداکننده گرادیانتی بجز آخرین مورد */}
                                    {index < results.length - 1 && (
                                        <div className="absolute right-16 bottom-0 left-3 h-px bg-gradient-to-l from-transparent via-gray-100 to-transparent" />
                                    )}

                                    {/* آیکون/تصویر */}
                                    <div className="relative shrink-0">
                                        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 transition-all duration-300 group-hover:scale-105 group-hover:border-amber-300 group-hover:shadow-md group-hover:shadow-amber-500/10">
                                            {result.image ? (
                                                <img
                                                    src={result.image}
                                                    alt={result.title}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : result.type === 'user' ? (
                                                <User
                                                    size={18}
                                                    className="text-gray-400 transition-colors group-hover:text-amber-500"
                                                />
                                            ) : (
                                                <Package
                                                    size={18}
                                                    className="text-gray-400 transition-colors group-hover:text-amber-500"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* متن */}
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-bold text-gray-800 transition-colors group-hover:text-amber-600">
                                            {result.title}
                                        </div>
                                        <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-500">
                                            <span className="h-1 w-1 rounded-full bg-gray-300" />
                                            <span className="truncate">
                                                {result.subtitle}
                                            </span>
                                        </div>
                                    </div>

                                    {/* برچسب نوع */}
                                    <div
                                        className={clsx(
                                            'shrink-0 rounded-full px-2 py-1 text-[10px] font-bold transition-all duration-300',
                                            result.type === 'user'
                                                ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'
                                                : 'bg-amber-50 text-amber-600 group-hover:bg-amber-100',
                                        )}
                                    >
                                        {result.type === 'user'
                                            ? 'کاربر'
                                            : 'محصول'}
                                    </div>

                                    {/* فلش */}
                                    <ChevronRight
                                        size={16}
                                        className="shrink-0 text-gray-300 transition-all duration-300 group-hover:translate-x-[-4px] group-hover:text-amber-500"
                                    />
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="p-10 text-center">
                            <div className="relative mx-auto mb-4 h-16 w-16">
                                <div className="absolute inset-0 rounded-full bg-amber-100 opacity-60 blur-xl" />
                                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100">
                                    <Search
                                        size={22}
                                        className="text-gray-400"
                                    />
                                </div>
                            </div>
                            <p className="mb-1 text-sm font-bold text-gray-700">
                                نتیجه‌ای یافت نشد
                            </p>
                            <p className="text-xs text-gray-400">
                                عبارت دیگری را جستجو کنید
                            </p>
                        </div>
                    )}

                    {/* فوتر */}
                    <div className="flex items-center justify-between border-t border-gray-100 bg-gradient-to-l from-gray-50/60 to-transparent px-4 py-2.5 text-[10px] text-gray-400">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                                <Command size={11} />
                                <span>ناوبری</span>
                            </span>
                            <span className="flex items-center gap-1">
                                <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-mono text-[9px] text-gray-500">
                                    ↑↓
                                </kbd>
                                <span>انتخاب</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-1">
                            <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[9px] text-gray-500">
                                ESC
                            </kbd>
                            <span>بستن</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
