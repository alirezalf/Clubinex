import { Link } from '@inertiajs/react';
import React from 'react';
import { QUICK_ACCESS_ITEMS, type QuickAccessItem } from '@/Components/QuickAccessItems';

interface Props {
    items: string[];
    isAdmin: boolean;
    modules?: Record<string, boolean | number | string>;
    permissions: string[];
}

export default function QuickAccessBar({ items, isAdmin, modules = {}, permissions }: Props) {
    const isModuleEnabled = (module: string) => {
        const value = modules[module];
        return value === true || value === 1 || (typeof value === 'string' && ['1', 'true'].includes(value.toLowerCase()));
    };

    const visibleItems = items
        .map(id => QUICK_ACCESS_ITEMS.find(item => item.id === id))
        .filter((item): item is QuickAccessItem => Boolean(item))
        .filter(item => (!item.adminOnly || isAdmin)
            && (!item.module || isModuleEnabled(item.module))
            && (!item.permission || permissions.includes(item.permission)));

    if (!isAdmin || !visibleItems.length) return null;

    return (
        <nav aria-label="دسترسی سریع" className="border-b border-gray-200/70 bg-white/55 px-3 py-1.5 shadow-sm backdrop-blur-lg sm:px-5 lg:px-8">
            <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto">
                {visibleItems.map(item => (
                    <Link
                        key={item.id}
                        href={item.href}
                        className="group flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-gray-500 transition hover:bg-white hover:text-primary-700 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/70 text-primary-600 transition group-hover:bg-primary-50 group-hover:scale-105">
                            <item.icon size={16} strokeWidth={1.9} />
                        </span>
                        <span className="whitespace-nowrap text-[10px] font-semibold leading-4">{item.label}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
}
