import { Head, Link, router } from '@inertiajs/react';
import { Check, ChevronLeft, ChevronRight, MessageCircle, Search, ShieldCheck, UserRound, Users } from 'lucide-react';
import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import PersianDatePicker from '@/Components/PersianDatePicker';

interface Conversation {
    id: number;
    public_id: string;
    visitor_name: string;
    visitor_email: string | null;
    ip_address: string | null;
    status: 'open' | 'closed';
    messages_count: number;
    last_message_at: string | null;
    assigned_to: number | null;
    assigned_agent?: { first_name: string; last_name: string } | null;
    department: { id: number; name: string } | null;
    user?: { first_name: string; last_name: string; mobile: string } | null;
    sla: { enabled: boolean; first_response_status?: string; resolution_status?: string };
}

interface Props {
    conversations: {
        data: Conversation[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    filters: { status: string; search: string; from: string; to: string; department_id: string | number };
    agents: { id: number; name: string }[];
    departments: { id: number; name: string; agent_ids: number[] }[];
    counts: { open: number; closed: number };
}

function slaLabel(status?: string): string {
    return ({
        met: 'انجام‌شده',
        on_track: 'در مهلت',
        warning: 'نزدیک سررسید',
        overdue: 'عقب‌افتاده',
        unanswered: 'بدون پاسخ',
        paused: 'متوقف',
    } as Record<string, string>)[status || ''] || '—';
}

export default function LiveChatIndex({ conversations, filters, agents, departments, counts }: Props) {
    const [selected, setSelected] = useState<string[]>([]);
    const [action, setAction] = useState<'close' | 'reopen' | 'delete' | 'assign'>('close');
    const [assignedTo, setAssignedTo] = useState('');
    const [departmentId, setDepartmentId] = useState('');
    const [search, setSearch] = useState(filters.search || '');
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');
    const [filterDepartmentId, setFilterDepartmentId] = useState(String(filters.department_id || ''));
    const allSelected = conversations.data.length > 0 && conversations.data.every(item => selected.includes(item.public_id));
    const toggleSelected = (id: string) => setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);

    const runBulkAction = (event: FormEvent) => {
        event.preventDefault();
        if (!selected.length) return;
        if (action === 'delete' && !window.confirm(`گفتگوهای انتخاب‌شده (${selected.length} مورد) حذف شوند؟`)) return;
        router.post(route('admin.live-chat.bulk'), {
            ids: selected,
            action,
            assigned_to: action === 'assign' ? (assignedTo || null) : null,
            ...(action === 'assign' && departments.length > 0 ? { department_id: departmentId || null } : {}),
        }, {
            preserveScroll: true,
            onSuccess: () => setSelected([]),
        });
    };

    const applySearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(route('admin.live-chat.index'), {
            status: filters.status,
            search,
            from,
            to,
            department_id: filterDepartmentId,
        }, { preserveState: true, replace: true });
    };

    const statusTabs = useMemo(() => [
        { value: 'open', label: 'باز', count: counts.open },
        { value: 'closed', label: 'بسته‌شده', count: counts.closed },
        { value: 'all', label: 'همه', count: counts.open + counts.closed },
    ], [counts]);

    useEffect(() => {
        const interval = window.setInterval(() => {
            if (!document.hidden) {
                router.reload({ only: ['conversations', 'counts'] });
            }
        }, 8000);

        return () => window.clearInterval(interval);
    }, []);

    return (
        <DashboardLayout breadcrumbs={[{ label: 'پشتیبانی' }, { label: 'گفت‌وگوی زنده' }]}>
            <Head title="مدیریت گفت‌وگوی زنده" />

            <div className="space-y-6">
                <header className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-sky-700 via-blue-700 to-indigo-700 p-6 text-white shadow-lg md:p-8">
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
                        <div>
                            <p className="mb-2 flex items-center gap-2 text-sm text-blue-100"><MessageCircle size={17} /> مرکز ارتباط با مشتری</p>
                            <h1 className="text-2xl font-black md:text-3xl">گفت‌وگوی زنده</h1>
                            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">گفتگوها را ببینید، به کارشناس ارجاع دهید، پاسخ دهید و بازخورد مشتری را بررسی کنید.</p>
                        </div>
                        <div className="flex gap-3">
                            <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur"><span className="block text-xs text-blue-100">گفتگوهای باز</span><strong className="mt-1 block text-2xl">{counts.open}</strong></div>
                            <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur"><span className="block text-xs text-blue-100">بسته‌شده</span><strong className="mt-1 block text-2xl">{counts.closed}</strong></div>
                        </div>
                    </div>
                    <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-white/5" />
                    <div className="absolute -right-10 -top-24 h-48 w-48 rounded-full bg-sky-300/10" />
                </header>

                <div className="card-base overflow-hidden rounded-2xl bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-4">
                        <div className="flex flex-wrap gap-2">
                            {statusTabs.map(tab => (
                                <Link
                                    key={tab.value}
                                    href={route('admin.live-chat.index', { status: tab.value, search: filters.search, from, to, department_id: filterDepartmentId })}
                                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${filters.status === tab.value ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                >
                                    {tab.label}<span className="mr-2 opacity-75">{tab.count}</span>
                                </Link>
                            ))}
                        </div>
                        <form onSubmit={applySearch} className="flex w-full max-w-sm gap-2">
                            <label className="relative flex-1">
                                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="نام، ایمیل، IP یا شناسه گفتگو" className="w-full rounded-xl border-gray-200 pr-9 text-sm" />
                            </label>
                            <button className="rounded-xl bg-gray-900 px-4 text-sm font-bold text-white">جستجو</button>
                        </form>
                    </div>
                    <form onSubmit={applySearch} className="grid gap-3 border-b border-gray-100 bg-gray-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <span className="mb-1 block text-xs font-semibold text-gray-600">از تاریخ (شمسی)</span>
                            <PersianDatePicker value={from} onChange={setFrom} placeholder="انتخاب تاریخ شروع" />
                        </div>
                        <div>
                            <span className="mb-1 block text-xs font-semibold text-gray-600">تا تاریخ (شمسی)</span>
                            <PersianDatePicker value={to} onChange={setTo} placeholder="انتخاب تاریخ پایان" />
                        </div>
                        <label className="text-xs font-semibold text-gray-600">دپارتمان
                            <select value={filterDepartmentId} onChange={event => setFilterDepartmentId(event.target.value)} className="mt-1 w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm">
                                <option value="">همهٔ دپارتمان‌ها</option>
                                {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                            </select>
                        </label>
                        <button className="self-end rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-700">اعمال فیلترها</button>
                    </form>

                    {selected.length > 0 && (
                        <form onSubmit={runBulkAction} className="flex flex-wrap items-center gap-3 border-b border-blue-100 bg-blue-50 p-4">
                            <span className="text-sm font-bold text-blue-900">{selected.length} گفتگو انتخاب شده</span>
                            <select value={action} onChange={event => setAction(event.target.value as typeof action)} className="rounded-xl border-blue-200 bg-white px-3 py-2.5 text-sm">
                                <option value="close">بستن</option>
                                <option value="reopen">بازکردن مجدد</option>
                                <option value="assign">ارجاع به پاسخ‌گو</option>
                                <option value="delete">حذف</option>
                            </select>
                            {action === 'assign' && (
                                <>
                                    {departments.length > 0 && <select value={departmentId} onChange={event => { setDepartmentId(event.target.value); setAssignedTo(''); }} className="rounded-xl border-blue-200 bg-white px-3 py-2.5 text-sm">
                                        <option value="">بدون دپارتمان</option>
                                        {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                                    </select>}
                                    <select value={assignedTo} onChange={event => setAssignedTo(event.target.value)} className="rounded-xl border-blue-200 bg-white px-3 py-2.5 text-sm">
                                        <option value="">بدون پاسخ‌گو</option>
                                        {agents.filter(agent => !departmentId || departments.find(department => String(department.id) === departmentId)?.agent_ids.includes(agent.id)).map(agent => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                                    </select>
                                </>
                            )}
                            <button className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white">
                                <Check size={15} /> اجرای عملیات
                            </button>
                            <button type="button" onClick={() => setSelected([])} className="text-sm text-blue-700 underline">لغو انتخاب</button>
                        </form>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-right">
                            <thead className="bg-gray-50 text-xs font-bold text-gray-500">
                                <tr>
                                    <th className="w-12 px-4 py-3">
                                        <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : conversations.data.map(item => item.public_id))} aria-label="انتخاب همه" className="rounded border-gray-300 text-primary-600" />
                                    </th>
                                    <th className="px-4 py-3">مخاطب</th>
                                    <th className="px-4 py-3">پاسخ‌گو</th>
                                    <th className="px-4 py-3">دپارتمان</th>
                                    <th className="px-4 py-3">پیام‌ها</th>
                                    <th className="px-4 py-3">آخرین فعالیت</th>
                                    <th className="px-4 py-3">وضعیت</th>
                                    <th className="px-4 py-3">مشاهده</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {conversations.data.map(conversation => (
                                    <tr key={conversation.public_id} className="transition hover:bg-blue-50/40">
                                        <td className="px-4 py-4">
                                            <input type="checkbox" checked={selected.includes(conversation.public_id)} onChange={() => toggleSelected(conversation.public_id)} aria-label={`انتخاب گفتگوی ${conversation.visitor_name}`} className="rounded border-gray-300 text-primary-600" />
                                        </td>
                                        <td className="px-4 py-4">
                                            <Link href={route('admin.live-chat.show', conversation.public_id)} className="flex items-center gap-3">
                                                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 text-primary-700"><UserRound size={18} /></span>
                                                <span>
                                                    <span className="block font-bold text-gray-900">{conversation.visitor_name}</span>
                                                    <span className="block text-xs text-gray-500">{conversation.user?.mobile || conversation.visitor_email || 'مهمان'}</span>
                                                </span>
                                            </Link>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-gray-600">{conversation.assigned_agent?.first_name ? `${conversation.assigned_agent.first_name} ${conversation.assigned_agent.last_name}` : <span className="text-amber-600">تخصیص‌نیافته</span>}</td>
                                        <td className="px-4 py-4 text-sm text-gray-600">{conversation.department?.name || '—'}</td>
                                        <td className="px-4 py-4"><span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-700">{conversation.messages_count}</span></td>
                                        <td className="px-4 py-4 text-xs text-gray-500">{conversation.last_message_at ? new Date(conversation.last_message_at).toLocaleString('fa-IR') : '—'}</td>
                                        <td className="px-4 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${conversation.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{conversation.status === 'open' ? 'باز' : 'بسته'}</span>
                                            {conversation.sla.enabled && <span className={`mt-2 block text-[10px] font-semibold ${conversation.sla.first_response_status === 'overdue' || conversation.sla.resolution_status === 'overdue' ? 'text-red-600' : conversation.sla.first_response_status === 'warning' || conversation.sla.resolution_status === 'warning' ? 'text-amber-600' : 'text-gray-400'}`}>SLA: {slaLabel(conversation.sla.first_response_status)} / {slaLabel(conversation.sla.resolution_status)}</span>}
                                        </td>
                                        <td className="px-4 py-4"><Link href={route('admin.live-chat.show', conversation.public_id)} className="rounded-lg bg-primary-50 px-3 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100">نمایش گفتگو</Link></td>
                                    </tr>
                                ))}
                                {conversations.data.length === 0 && (
                                    <tr><td colSpan={8} className="px-4 py-16 text-center">
                                        <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-400"><Users size={25} /></span>
                                        <p className="font-bold text-gray-700">گفتگویی در این فهرست نیست</p>
                                        <p className="mt-1 text-sm text-gray-400">با شروع چت از صفحهٔ سایت، گفتگوها در اینجا نمایش داده می‌شوند.</p>
                                    </td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {conversations.links.length > 3 && (
                        <nav className="flex flex-wrap justify-center gap-1 border-t border-gray-100 p-4" aria-label="صفحه‌بندی">
                            {conversations.links.map((link, index) => (
                                <Link key={`${index}-${link.label}`} href={link.url || '#'} preserveScroll className={`min-w-9 rounded-lg px-3 py-2 text-center text-sm ${link.active ? 'bg-primary-600 text-white' : link.url ? 'text-gray-600 hover:bg-gray-100' : 'pointer-events-none text-gray-300'}`}>
                                    {link.label.includes('Previous') ? <ChevronRight size={16} /> : link.label.includes('Next') ? <ChevronLeft size={16} /> : <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                </Link>
                            ))}
                        </nav>
                    )}
                </div>
                <p className="flex items-center gap-2 text-xs text-gray-400"><ShieldCheck size={14} /> اطلاعات IP فقط برای کاربران مجاز پشتیبانی نمایش داده می‌شود.</p>
            </div>
        </DashboardLayout>
    );
}
