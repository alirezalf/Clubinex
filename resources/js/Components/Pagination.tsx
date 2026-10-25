import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';

interface PaginationProps {
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    className?: string;
}

export default function Pagination({ links, className = '' }: PaginationProps) {
    if (links.length <= 3) return null;

    return (
        <div className={`flex flex-wrap justify-center gap-1 mt-6 ${className}`}>
            {links.map((link, key) => {
                const isFirst = key === 0;
                const isLast = key === links.length - 1;

                // ---- دکمه‌ی Previous (اولین لینک) ----
                if (isFirst) {
                    return link.url ? (
                        <Link
                            key={key}
                            href={link.url}
                            preserveState
                            preserveScroll
                            aria-label="Previous"
                            className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 transition"
                        >
                            <ChevronRight size={16} />
                        </Link>
                    ) : (
                        <span
                            key={key}
                            aria-disabled="true"
                            className="p-2 rounded-lg border border-gray-100 text-gray-300 cursor-not-allowed"
                        >
                            <ChevronRight size={16} />
                        </span>
                    );
                }

                // ---- دکمه‌ی Next (آخرین لینک) ----
                if (isLast) {
                    return link.url ? (
                        <Link
                            key={key}
                            href={link.url}
                            preserveState
                            preserveScroll
                            aria-label="Next"
                            className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 transition"
                        >
                            <ChevronLeft size={16} />
                        </Link>
                    ) : (
                        <span
                            key={key}
                            aria-disabled="true"
                            className="p-2 rounded-lg border border-gray-100 text-gray-300 cursor-not-allowed"
                        >
                            <ChevronLeft size={16} />
                        </span>
                    );
                }

                // ---- شماره‌ی صفحه ----
                return link.url ? (
                    <Link
                        key={key}
                        href={link.url}
                        preserveState
                        preserveScroll
                        className={`px-3 py-1.5 min-w-[32px] text-center rounded-lg text-sm font-medium transition-colors ${
                            link.active
                                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ) : (
                    <span
                        key={key}
                        className="px-3 py-1.5 min-w-[32px] text-center rounded-lg text-sm text-gray-400 border border-transparent"
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                );
            })}
        </div>
    );
}