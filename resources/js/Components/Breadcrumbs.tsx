import { Link } from '@inertiajs/react';
import { ChevronLeft, Home } from 'lucide-react';
import React from 'react';

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface Props {
    items?: BreadcrumbItem[];
}

export default function Breadcrumbs({ items = [] }: Props) {
    return (
        <nav
            aria-label="مسیر صفحه"
            className="
                mb-5 w-fit max-w-full
                overflow-x-auto
                rounded-xl
                border border-slate-200/70
                bg-white/80
                p-1.5
                shadow-[0_1px_2px_rgba(15,23,42,0.03),0_6px_20px_rgba(15,23,42,0.04)]
                backdrop-blur-xl
                dark:border-slate-800/80
                dark:bg-slate-900/75
                dark:shadow-[0_8px_24px_rgba(0,0,0,0.18)]
            "
        >
            <ol className="flex min-w-max items-center">
                {/* Home */}
                <li className="flex items-center">
                    <Link
                        href={route('dashboard')}
                        className="
                            group/home
                            inline-flex h-8 items-center gap-1.5
                            rounded-lg px-2.5
                            text-[13px] font-medium
                            text-slate-500
                            transition-all duration-200
                            hover:bg-indigo-50
                            hover:text-indigo-600
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-indigo-500/30
                            dark:text-slate-400
                            dark:hover:bg-indigo-500/10
                            dark:hover:text-indigo-400
                        "
                    >
                        <Home
                            size={14}
                            strokeWidth={1.8}
                            className="
                                shrink-0
                                transition-transform duration-200
                                group-hover/home:-translate-y-px
                            "
                        />

                        <span>خانه</span>
                    </Link>
                </li>

                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    const key = `${item.href ?? 'current'}-${item.label}-${index}`;

                    return (
                        <li
                            key={key}
                            className="flex min-w-0 items-center"
                        >
                            {/* Separator */}
                            <ChevronLeft
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                                className="
                                    mx-1 shrink-0
                                    text-slate-300
                                    dark:text-slate-700
                                "
                            />

                            {/* Clickable item */}
                            {item.href && !isLast ? (
                                <Link
                                    href={item.href}
                                    className="
                                        group/item
                                        inline-flex h-8 max-w-[220px]
                                        items-center
                                        rounded-lg px-2.5
                                        text-[13px] font-medium
                                        text-slate-600
                                        transition-all duration-200
                                        hover:bg-slate-100/80
                                        hover:text-slate-950
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-indigo-500/25
                                        dark:text-slate-400
                                        dark:hover:bg-slate-800
                                        dark:hover:text-slate-100
                                    "
                                >
                                    <span className="truncate">
                                        {item.label}
                                    </span>
                                </Link>
                            ) : (
                                /* Current page */
                                <span
                                    aria-current="page"
                                    title={item.label}
                                    className="
                                        relative
                                        inline-flex h-8 max-w-[260px]
                                        items-center gap-2
                                        rounded-lg
                                        bg-indigo-50/80
                                        px-2.5
                                        text-[13px] font-semibold
                                        text-indigo-700
                                        ring-1 ring-inset ring-indigo-100
                                        select-none
                                        dark:bg-indigo-500/10
                                        dark:text-indigo-300
                                        dark:ring-indigo-400/10
                                    "
                                >
                                    <span
                                        aria-hidden="true"
                                        className="
                                            h-1.5 w-1.5 shrink-0
                                            rounded-full
                                            bg-indigo-500
                                            shadow-[0_0_0_3px_rgba(99,102,241,0.10)]
                                            dark:bg-indigo-400
                                        "
                                    />

                                    <span className="truncate">
                                        {item.label}
                                    </span>
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}