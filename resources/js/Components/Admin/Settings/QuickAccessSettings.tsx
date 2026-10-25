import { ArrowDown, ArrowUp, SlidersHorizontal } from 'lucide-react';
import React from 'react';
import { QUICK_ACCESS_ITEMS } from '@/Components/QuickAccessItems';

interface Props {
    data: { quick_access_items?: string[] };
    setData: (key: string, value: string[]) => void;
    submit: (event: React.FormEvent) => void;
}

export default function QuickAccessSettings({ data, setData, submit }: Props) {
    const selectedItems = Array.isArray(data.quick_access_items)
        ? [...new Set(data.quick_access_items.filter(id => QUICK_ACCESS_ITEMS.some(item => item.id === id)))]
        : ['dashboard', 'users', 'tickets', 'live-chat', 'settings'];
    const orderedItems = [
        ...selectedItems.map(id => QUICK_ACCESS_ITEMS.find(item => item.id === id)!),
        ...QUICK_ACCESS_ITEMS.filter(item => !selectedItems.includes(item.id)),
    ];

    const toggleItem = (id: string) => {
        setData(
            'quick_access_items',
            selectedItems.includes(id)
                ? selectedItems.filter(item => item !== id)
                : selectedItems.length < 20 ? [...selectedItems, id] : selectedItems,
        );
    };

    const moveItem = (id: string, direction: -1 | 1) => {
        const index = selectedItems.indexOf(id);
        const targetIndex = index + direction;
        if (index < 0 || targetIndex < 0 || targetIndex >= selectedItems.length) return;

        const reordered = [...selectedItems];
        [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
        setData('quick_access_items', reordered);
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                <span className="rounded-2xl bg-primary-50 p-3 text-primary-600">
                    <SlidersHorizontal size={22} />
                </span>
                <div>
                    <h2 className="text-xl font-bold text-gray-800">تنظیم نوار ابزار دسترسی سریع</h2>
                    <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-500">
                        بخش‌های پرکاربرد پنل را انتخاب و مرتب کنید. این نوار فقط برای مدیران نمایش داده می‌شود و حداکثر ۲۰ مقصد را می‌پذیرد.
                    </p>
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {orderedItems.map(item => {
                    const selected = selectedItems.includes(item.id);
                    const selectedIndex = selectedItems.indexOf(item.id);

                    return (
                        <div
                            key={item.id}
                            className={`flex min-h-16 items-center gap-3 rounded-2xl border p-3 transition ${
                                selected ? 'border-primary-200 bg-primary-50/50 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
                            }`}
                        >
                            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={selected}
                                    onChange={() => toggleItem(item.id)}
                                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                    selected ? 'bg-white text-primary-600 shadow-sm' : 'bg-gray-50 text-gray-500'
                                }`}>
                                    <item.icon size={17} strokeWidth={1.8} />
                                </span>
                                <span className="truncate text-sm font-semibold text-gray-700">{item.label}</span>
                            </label>

                            {selected && (
                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        disabled={selectedIndex === 0}
                                        onClick={() => moveItem(item.id, -1)}
                                        aria-label={`انتقال ${item.label} به بالا`}
                                        className="rounded-lg p-1.5 text-gray-500 hover:bg-white hover:text-primary-600 disabled:opacity-30"
                                    >
                                        <ArrowUp size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={selectedIndex === selectedItems.length - 1}
                                        onClick={() => moveItem(item.id, 1)}
                                        aria-label={`انتقال ${item.label} به پایین`}
                                        className="rounded-lg p-1.5 text-gray-500 hover:bg-white hover:text-primary-600 disabled:opacity-30"
                                    >
                                        <ArrowDown size={15} />
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
                <p className="text-xs text-gray-500">{selectedItems.length} از ۲۰ مورد انتخاب شده است. مقصدهای نیازمند ماژول غیرفعال در نوار پنهان می‌مانند.</p>
                <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
                >
                    ذخیره نوار ابزار
                </button>
            </div>
        </form>
    );
}
