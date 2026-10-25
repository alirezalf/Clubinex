import { Check, Copy, Headphones, MessageCircle, MessageSquare, Plus, Sparkles, Trash2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import React, { useState } from 'react';
import PersianDatePicker from '@/Components/PersianDatePicker';

interface Admin {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    avatar?: string;
}

interface Props {
    data: Record<string, any>;
    setData: (key: string, value: any) => void;
    admins: Admin[];
    departments: Department[];
    departmentModuleEnabled: boolean;
}

interface Department {
    id: number;
    name: string;
    description: string | null;
    agent_ids: number[];
}

const ICONS = [
    { id: 'bubble', label: 'گفت‌وگو', Icon: MessageCircle },
    { id: 'headset', label: 'پشتیبانی', Icon: Headphones },
    { id: 'sparkles', label: 'هوشمند', Icon: Sparkles },
];

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'txt', 'doc', 'docx', 'xls', 'xlsx'];
const WEEKDAYS = [
    { id: 6, label: 'شنبه' }, { id: 0, label: 'یکشنبه' }, { id: 1, label: 'دوشنبه' },
    { id: 2, label: 'سه‌شنبه' }, { id: 3, label: 'چهارشنبه' }, { id: 4, label: 'پنجشنبه' }, { id: 5, label: 'جمعه' },
];

interface ChatScheduleDay {
    enabled: boolean;
    start: string;
    end: string;
}

interface ChatSchedule {
    weekly: Record<number, ChatScheduleDay>;
    holidays: { date: string; name: string; enabled: boolean; start: string; end: string }[];
}

interface SavedReply {
    title: string;
    message: string;
}

function readSchedule(data: Record<string, any>): ChatSchedule {
    let value = data.live_chat_schedule;
    if (typeof value === 'string') {
        try {
            value = JSON.parse(value);
        } catch {
            value = null;
        }
    }

    const oldDays = String(data.live_chat_available_days || '0,1,2,3,4,5,6').split(',');
    const weekly: Record<number, ChatScheduleDay> = {};
    WEEKDAYS.forEach(({ id }) => {
        const day = value?.weekly?.[id];
        weekly[id] = {
            enabled: typeof day?.enabled === 'boolean' ? day.enabled : oldDays.includes(String(id)),
            start: day?.start || String(data.live_chat_start_time || '09:00'),
            end: day?.end || String(data.live_chat_end_time || '17:00'),
        };
    });

    return {
        weekly,
        holidays: Array.isArray(value?.holidays) ? value.holidays : [],
    };
}

function readSavedReplies(value: unknown): SavedReply[] {
    if (typeof value === 'string') {
        try {
            value = JSON.parse(value);
        } catch {
            return [];
        }
    }

    return Array.isArray(value)
        ? value.filter((reply): reply is SavedReply =>
            Boolean(reply && typeof reply.title === 'string' && typeof reply.message === 'string'))
        : [];
}

function DepartmentEditor({ admins, department }: { admins: Admin[]; department?: Department }) {
    const [name, setName] = useState(department?.name || '');
    const [description, setDescription] = useState(department?.description || '');
    const [agentIds, setAgentIds] = useState<number[]>(
        (department?.agent_ids || []).filter(id => admins.some(admin => admin.id === id))
    );

    const submit = () => {
        const payload = { name, description: description || null, agent_ids: agentIds };
        const options = { preserveScroll: true };
        if (department) {
            router.put(route('admin.live-chat.departments.update', department.id), payload, options);
        } else {
            router.post(route('admin.live-chat.departments.store'), payload, options);
            setName('');
            setDescription('');
            setAgentIds([]);
        }
    };

    return (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="grid gap-3 md:grid-cols-2">
                <label className="text-xs font-semibold text-gray-600">نام دپارتمان
                    <input required maxLength={100} value={name} onChange={event => setName(event.target.value)} className="mt-1 w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-gray-600">توضیح کوتاه
                    <input maxLength={255} value={description} onChange={event => setDescription(event.target.value)} className="mt-1 w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm" />
                </label>
            </div>
            <fieldset>
                <legend className="mb-2 text-xs font-semibold text-gray-600">اعضای مجاز این گروه</legend>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {admins.map(admin => (
                        <label key={admin.id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                checked={agentIds.includes(admin.id)}
                                onChange={() => setAgentIds(current => current.includes(admin.id)
                                    ? current.filter(id => id !== admin.id)
                                    : [...current, admin.id])}
                                className="rounded text-primary-600"
                            />
                            {admin.first_name} {admin.last_name}
                        </label>
                    ))}
                    {admins.length === 0 && <p className="text-xs text-gray-500">کارشناس فعالی برای افزودن پیدا نشد.</p>}
                </div>
            </fieldset>
            <div className="flex justify-end">
                <button type="button" disabled={!name.trim()} onClick={submit} className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white hover:bg-primary-700 disabled:opacity-50">
                    {department ? 'ذخیره دپارتمان' : <><Plus size={16} /> افزودن دپارتمان</>}
                </button>
            </div>
        </div>
    );
}

export default function LiveChatSettings({ data, setData, admins, departments, departmentModuleEnabled }: Props) {
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState('');
    const [holidayDate, setHolidayDate] = useState('');
    const [holidayName, setHolidayName] = useState('');
    const schedule = readSchedule(data);
    const selectedAgents = Array.isArray(data.support_agents) ? data.support_agents.map(Number) : [];
    const departmentAdmins = selectedAgents.length > 0
        ? admins.filter(admin => selectedAgents.includes(admin.id))
        : admins;
    const selectedExtensions = String(data.live_chat_allowed_extensions || '').split(',').filter(Boolean);
    const savedReplies = readSavedReplies(data.live_chat_saved_replies);
    const embedCode = `<div data-clubinex-live-chat></div>\n@vite('resources/js/live-chat-embed.tsx')`;

    const copyEmbedCode = async () => {
        setCopyError('');
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(embedCode);
            } else {
                const temporary = document.createElement('textarea');
                temporary.value = embedCode;
                temporary.setAttribute('readonly', '');
                temporary.style.position = 'fixed';
                temporary.style.opacity = '0';
                document.body.appendChild(temporary);
                let copiedSuccessfully = false;
                try {
                    temporary.select();
                    copiedSuccessfully = document.execCommand('copy');
                } finally {
                    temporary.remove();
                }
                if (!copiedSuccessfully) throw new Error('کپی خودکار در این مرورگر پشتیبانی نمی‌شود.');
            }
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopyError('کپی خودکار انجام نشد؛ کد بالا را انتخاب و دستی کپی کنید.');
        }
    };

    const toggleAgent = (id: number) => {
        setData('support_agents', selectedAgents.includes(id)
            ? selectedAgents.filter((agentId: number) => agentId !== id)
            : [...selectedAgents, id]);
    };

    const toggleExtension = (extension: string) => {
        const next = selectedExtensions.includes(extension)
            ? selectedExtensions.filter(item => item !== extension)
            : [...selectedExtensions, extension];
        setData('live_chat_allowed_extensions', next.join(','));
    };

    const updateWeekday = (dayId: number, changes: Partial<ChatScheduleDay>) => {
        setData('live_chat_schedule', {
            ...schedule,
            weekly: {
                ...schedule.weekly,
                [dayId]: { ...schedule.weekly[dayId], ...changes },
            },
        });
    };

    const updateHoliday = (index: number, changes: Partial<ChatSchedule['holidays'][number]>) => {
        setData('live_chat_schedule', {
            ...schedule,
            holidays: schedule.holidays.map((holiday, holidayIndex) =>
                holidayIndex === index ? { ...holiday, ...changes } : holiday
            ),
        });
    };

    const updateSavedReply = (index: number, changes: Partial<SavedReply>) => {
        setData('live_chat_saved_replies', savedReplies.map((reply, replyIndex) =>
            replyIndex === index ? { ...reply, ...changes } : reply));
    };

    const addHoliday = () => {
        if (!holidayDate || schedule.holidays.some(holiday => holiday.date === holidayDate)) return;
        setData('live_chat_schedule', {
            ...schedule,
            holidays: [...schedule.holidays, {
                date: holidayDate,
                name: holidayName.trim() || 'تعطیلی',
                enabled: false,
                start: '09:00',
                end: '17:00',
            }].sort((first, second) => first.date.localeCompare(second.date)),
        });
        setHolidayDate('');
        setHolidayName('');
    };

    return (
        <div className="space-y-8 animate-in fade-in">
            <div>
                <h3 className="flex items-center gap-2 border-b pb-3 text-lg font-bold text-gray-800">
                    <MessageSquare size={20} className="text-primary-600" />
                    تنظیمات گفت‌وگوی زنده
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                    تنظیمات این بخش فقط ظاهر و شیوهٔ پاسخ‌گویی چت را کنترل می‌کند. دسترسی ماژول باید جداگانه در بخش لایسنس فعال باشد.
                </p>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <span>
                    <span className="block font-bold text-gray-800">نمایش ابزار گفت‌وگو</span>
                    <span className="mt-1 block text-xs text-gray-500">در صورت غیرفعال‌کردن، ویجت و مسیرهای گفت‌وگوی عمومی مخفی می‌شوند.</span>
                </span>
                <input
                    type="checkbox"
                    className="h-5 w-5 rounded text-primary-600 focus:ring-primary-500"
                    checked={Boolean(data.live_chat_enabled)}
                    onChange={event => setData('live_chat_enabled', event.target.checked)}
                />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-sm font-bold text-gray-700">عنوان پنجره</span>
                    <input
                        value={data.live_chat_title}
                        onChange={event => setData('live_chat_title', event.target.value)}
                        maxLength={80}
                        className="w-full rounded-xl border-gray-300"
                    />
                </label>
                <label className="block">
                    <span className="mb-2 block text-sm font-bold text-gray-700">حداکثر حجم هر فایل (مگابایت)</span>
                    <input
                        type="number"
                        min={1}
                        max={50}
                        value={data.live_chat_max_file_size_mb}
                        onChange={event => setData('live_chat_max_file_size_mb', event.target.value)}
                        className="w-full rounded-xl border-gray-300"
                    />
                </label>
                <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-gray-700">پیام آغاز گفتگو</span>
                    <textarea
                        value={data.live_chat_welcome}
                        onChange={event => setData('live_chat_welcome', event.target.value)}
                        maxLength={500}
                        rows={2}
                        className="w-full rounded-xl border-gray-300"
                    />
                </label>
                <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-gray-700">پیام در ساعات خارج از پاسخ‌گویی</span>
                    <textarea
                        value={data.live_chat_offline_message}
                        onChange={event => setData('live_chat_offline_message', event.target.value)}
                        maxLength={500}
                        rows={2}
                        className="w-full rounded-xl border-gray-300"
                    />
                </label>
            </div>

            <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
                <div>
                    <h4 className="font-bold text-gray-800">مدیریت گردش کار و SLA</h4>
                    <p className="mt-1 text-xs text-gray-500">SLA برای مهلت اولین پاسخ و حل گفتگو محاسبه می‌شود؛ در صورت فعال‌بودن ساعات کاری، تعطیلی‌ها و شیفت‌های تعریف‌شده در بالا لحاظ می‌شوند.</p>
                </div>
                <label className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 p-3">
                    <span>
                        <span className="block text-sm font-semibold text-gray-800">فعال‌سازی پایش SLA</span>
                        <span className="text-xs text-gray-500">زمان‌های هشدار و سررسید در فهرست و جزئیات گفتگو نمایش داده می‌شود.</span>
                    </span>
                    <input type="checkbox" checked={Boolean(data.live_chat_sla_enabled)} onChange={event => setData('live_chat_sla_enabled', event.target.checked)} className="h-5 w-5 rounded text-primary-600" />
                </label>
                {data.live_chat_sla_enabled && (
                    <>
                        <label className="flex items-center gap-2 text-sm text-gray-700">
                            <input type="checkbox" checked={Boolean(data.live_chat_sla_business_hours_only)} onChange={event => setData('live_chat_sla_business_hours_only', event.target.checked)} className="rounded text-primary-600" />
                            محاسبهٔ مهلت SLA فقط در ساعات پاسخ‌گویی
                        </label>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <label className="text-xs font-semibold text-gray-600">مهلت اولین پاسخ (دقیقه)
                                <input type="number" min={1} max={10080} value={data.live_chat_sla_first_response_minutes} onChange={event => setData('live_chat_sla_first_response_minutes', event.target.value)} className="mt-1 w-full rounded-lg border-gray-200 px-3 py-2 text-sm" />
                            </label>
                            <label className="text-xs font-semibold text-gray-600">مهلت حل گفتگو (ساعت)
                                <input type="number" min={1} max={720} value={data.live_chat_sla_resolution_hours} onChange={event => setData('live_chat_sla_resolution_hours', event.target.value)} className="mt-1 w-full rounded-lg border-gray-200 px-3 py-2 text-sm" />
                            </label>
                            <label className="text-xs font-semibold text-gray-600">هشدار پس از سپری‌شدن (٪)
                                <input type="number" min={25} max={95} value={data.live_chat_sla_warning_percent} onChange={event => setData('live_chat_sla_warning_percent', event.target.value)} className="mt-1 w-full rounded-lg border-gray-200 px-3 py-2 text-sm" />
                            </label>
                        </div>
                    </>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center gap-2 rounded-xl border border-gray-100 p-3 text-sm font-semibold text-gray-700">
                        <input type="checkbox" checked={Boolean(data.live_chat_auto_assignment_enabled)} onChange={event => setData('live_chat_auto_assignment_enabled', event.target.checked)} className="rounded text-primary-600" />
                        تخصیص خودکار گفت‌وگو به پاسخ‌گو
                    </label>
                    <label className="text-xs font-semibold text-gray-600">روش تخصیص
                        <select value={data.live_chat_assignment_strategy} onChange={event => setData('live_chat_assignment_strategy', event.target.value)} className="mt-1 w-full rounded-lg border-gray-200 px-3 py-2 text-sm">
                            <option value="least_active">کمترین تعداد گفت‌وگوی باز</option>
                            <option value="round_robin">چرخشی بین پاسخ‌گوها</option>
                        </select>
                    </label>
                </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
                <label className="flex items-center justify-between gap-4">
                    <span>
                        <span className="block font-bold text-gray-800">یادداشت داخلی و پاسخ‌های آماده</span>
                        <span className="mt-1 block text-xs text-gray-500">یادداشت داخلی برای بازدیدکننده قابل مشاهده یا دریافت بلادرنگ نیست و در متن تیکت هم درج نمی‌شود.</span>
                    </span>
                    <input type="checkbox" checked={Boolean(data.live_chat_internal_notes_enabled)} onChange={event => setData('live_chat_internal_notes_enabled', event.target.checked)} className="h-5 w-5 rounded text-primary-600" />
                </label>
                <div className="space-y-3">
                    {savedReplies.map((reply, index) => (
                        <div key={index} className="grid gap-2 rounded-xl bg-gray-50 p-3 md:grid-cols-[minmax(160px,1fr)_minmax(220px,2fr)_auto]">
                            <input value={reply.title} maxLength={80} onChange={event => updateSavedReply(index, { title: event.target.value })} placeholder="عنوان پاسخ" aria-label="عنوان پاسخ آماده" className="rounded-lg border-gray-200 px-3 py-2 text-sm" />
                            <textarea value={reply.message} maxLength={2000} rows={2} onChange={event => updateSavedReply(index, { message: event.target.value })} placeholder="متن پاسخ" aria-label="متن پاسخ آماده" className="rounded-lg border-gray-200 px-3 py-2 text-sm" />
                            <button type="button" onClick={() => setData('live_chat_saved_replies', savedReplies.filter((_, replyIndex) => replyIndex !== index))} className="inline-flex items-center justify-center rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="حذف پاسخ آماده"><Trash2 size={16} /></button>
                        </div>
                    ))}
                    <button type="button" disabled={savedReplies.length >= 50} onClick={() => setData('live_chat_saved_replies', [...savedReplies, { title: '', message: '' }])} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                        <Plus size={16} /> افزودن پاسخ آماده
                    </button>
                </div>
            </section>

            <div>
                <h4 className="mb-3 font-bold text-gray-800">آیکن شناور</h4>
                <div className="grid gap-3 sm:grid-cols-3">
                    {ICONS.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setData('live_chat_icon', id)}
                            className={`flex items-center justify-center gap-3 rounded-xl border p-4 transition ${
                                data.live_chat_icon === id
                                    ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500'
                                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                            }`}
                        >
                            <Icon size={20} />
                            <span className="font-semibold">{label}</span>
                        </button>
                    ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">رنگ آیکن از رنگ اصلی تم سایت پیروی می‌کند.</p>
            </div>
            <section className="grid gap-4 rounded-2xl border border-gray-200 bg-gray-50/70 p-5 md:grid-cols-3">
                <label className="text-sm font-semibold text-gray-700">
                    اندازه آیکن شناور
                    <div className="mt-2 flex items-center gap-3">
                        <input type="range" min="44" max="80" step="2" value={Number(data.live_chat_icon_size || 56)} onChange={event => setData('live_chat_icon_size', event.target.value)} className="w-full accent-primary-600" />
                        <span className="w-12 text-left text-xs text-gray-500" dir="ltr">{data.live_chat_icon_size || 56}px</span>
                    </div>
                </label>
                <label className="text-sm font-semibold text-gray-700">
                    جایگاه آیکن
                    <select value={data.live_chat_position || 'bottom-left'} onChange={event => setData('live_chat_position', event.target.value)} className="mt-2 w-full rounded-xl border-gray-200 bg-white px-3 py-2.5 text-sm">
                        <option value="bottom-left">پایین، سمت چپ</option>
                        <option value="bottom-right">پایین، سمت راست</option>
                    </select>
                </label>
                <label className="text-sm font-semibold text-gray-700">
                    فاصله افقی از لبه
                    <div className="mt-2 flex items-center gap-3">
                        <input type="range" min="0" max="120" step="4" value={Number(data.live_chat_horizontal_offset ?? 20)} onChange={event => setData('live_chat_horizontal_offset', event.target.value)} className="w-full accent-primary-600" />
                        <span className="w-12 text-left text-xs text-gray-500" dir="ltr">{data.live_chat_horizontal_offset ?? 20}px</span>
                    </div>
                </label>
            </section>

            <div className="rounded-2xl border border-gray-200 p-5">
                <label className="flex items-center justify-between gap-4">
                    <span>
                        <span className="block font-bold text-gray-800">زمان‌بندی ساعات پاسخ‌گویی</span>
                        <span className="mt-1 block text-xs text-gray-500">برای هر روز برنامهٔ جداگانه تعیین کنید. زمان بر اساس منطقهٔ زمانی برنامهٔ Laravel است؛ پیام خارج از ساعت کاری نمایش داده می‌شود اما ارسال پیام همچنان ممکن است.</span>
                    </span>
                    <input
                        type="checkbox"
                        checked={Boolean(data.live_chat_hours_enabled)}
                        onChange={event => setData('live_chat_hours_enabled', event.target.checked)}
                        className="h-5 w-5 rounded text-primary-600"
                    />
                </label>
                {data.live_chat_hours_enabled && (
                    <div className="mt-5 space-y-5">
                        <div className="overflow-hidden rounded-xl border border-gray-200">
                            {WEEKDAYS.map((day, index) => {
                                const settings = schedule.weekly[day.id];
                                return (
                                    <div key={day.id} className={`grid items-center gap-3 p-3 sm:grid-cols-[minmax(110px,1fr)_minmax(110px,1fr)_minmax(110px,1fr)] ${index ? 'border-t border-gray-100' : ''} ${settings.enabled ? 'bg-white' : 'bg-gray-50/70'}`}>
                                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                            <input
                                                type="checkbox"
                                                checked={settings.enabled}
                                                onChange={event => updateWeekday(day.id, { enabled: event.target.checked })}
                                                className="rounded text-primary-600"
                                            />
                                            {day.label}
                                        </label>
                                        <label className="text-xs text-gray-500">
                                            شروع
                                            <input type="time" disabled={!settings.enabled} value={settings.start} onChange={event => updateWeekday(day.id, { start: event.target.value })} className="mt-1 w-full rounded-lg border-gray-200 px-2 py-2 text-sm disabled:bg-gray-100" />
                                        </label>
                                        <label className="text-xs text-gray-500">
                                            پایان
                                            <input type="time" disabled={!settings.enabled} value={settings.end} onChange={event => updateWeekday(day.id, { end: event.target.value })} className="mt-1 w-full rounded-lg border-gray-200 px-2 py-2 text-sm disabled:bg-gray-100" />
                                        </label>
                                    </div>
                                );
                            })}
                        </div>

                        <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                            <div>
                                <h5 className="font-bold text-gray-800">تعطیلات رسمی و روزهای استثنا</h5>
                                <p className="mt-1 text-xs leading-5 text-gray-600">تعطیلات رسمی به‌طور خودکار از تقویم آنلاین دریافت نمی‌شوند. تاریخ‌های تعطیل را با تقویم شمسی اضافه کنید؛ هر مورد به‌صورت پیش‌فرض تعطیل است، یا می‌توانید برای همان تاریخ ساعت کاری ویژه تعریف کنید.</p>
                            </div>
                            <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                                <div>
                                    <span className="mb-1 block text-xs font-semibold text-gray-600">تاریخ تعطیلی (شمسی)</span>
                                    <PersianDatePicker value={holidayDate} onChange={setHolidayDate} placeholder="انتخاب تاریخ" />
                                </div>
                                <label className="text-xs font-semibold text-gray-600">عنوان روز
                                    <input value={holidayName} onChange={event => setHolidayName(event.target.value)} maxLength={100} placeholder="مثلاً تعطیلی رسمی" className="mt-1 w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm" />
                                </label>
                                <button type="button" disabled={!holidayDate || schedule.holidays.some(holiday => holiday.date === holidayDate)} onClick={addHoliday} className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50">افزودن روز</button>
                            </div>
                            {schedule.holidays.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    {schedule.holidays.map((holiday, index) => (
                                        <div key={`${holiday.date}-${index}`} className="rounded-xl border border-amber-100 bg-white p-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="min-w-0 flex-1 text-sm font-semibold text-gray-800">
                                                    {holiday.name || 'تعطیلی'} · {new Date(`${holiday.date}T12:00:00`).toLocaleDateString('fa-IR')}
                                                </span>
                                                <label className="flex items-center gap-2 text-xs text-gray-600">
                                                    <input type="checkbox" checked={Boolean(holiday.enabled)} onChange={event => updateHoliday(index, { enabled: event.target.checked })} className="rounded text-primary-600" />
                                                    ساعت کاری ویژه
                                                </label>
                                                <button type="button" onClick={() => setData('live_chat_schedule', { ...schedule, holidays: schedule.holidays.filter((_, holidayIndex) => holidayIndex !== index) })} aria-label={`حذف ${holiday.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
                                            </div>
                                            {holiday.enabled && (
                                                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                                    <label className="text-xs text-gray-500">شروع
                                                        <input type="time" value={holiday.start || '09:00'} onChange={event => updateHoliday(index, { start: event.target.value })} className="mt-1 w-full rounded-lg border-gray-200 px-2 py-2 text-sm" />
                                                    </label>
                                                    <label className="text-xs text-gray-500">پایان
                                                        <input type="time" value={holiday.end || '17:00'} onChange={event => updateHoliday(index, { end: event.target.value })} className="mt-1 w-full rounded-lg border-gray-200 px-2 py-2 text-sm" />
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>

            <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                        <h4 className="font-bold text-gray-800">دپارتمان‌ها و گروه‌های کاری</h4>
                        <p className="mt-1 text-xs text-gray-500">کارشناس فقط گفتگوهای تخصیص‌یافته به خود یا صف دپارتمان‌های عضو را می‌بیند.</p>
                    </div>
                </div>
                {departmentModuleEnabled ? (
                    <div className="space-y-3">
                        <DepartmentEditor admins={departmentAdmins} />
                        {departments.map(department => (
                            <div key={department.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                                <div className="mb-3 flex items-start justify-between gap-3">
                                    <div>
                                        <h5 className="font-bold text-gray-800">{department.name}</h5>
                                        <p className="mt-1 text-xs text-gray-500">{department.description || 'بدون توضیح'} · {department.agent_ids.length} کارشناس</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (window.confirm(`دپارتمان «${department.name}» حذف شود؟ گفتگوهای آن بدون دپارتمان باقی می‌مانند.`)) {
                                                router.delete(route('admin.live-chat.departments.destroy', department.id), { preserveScroll: true });
                                            }
                                        }}
                                        aria-label={`حذف دپارتمان ${department.name}`}
                                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                                <DepartmentEditor key={`${department.id}-${department.name}-${departmentAdmins.map(admin => admin.id).join('-')}`} admins={departmentAdmins} department={department} />
                            </div>
                        ))}
                        {departments.length === 0 && <p className="rounded-xl bg-gray-50 p-3 text-center text-sm text-gray-500">هنوز دپارتمانی ایجاد نشده است.</p>}
                    </div>
                ) : (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                        مدیریت دپارتمان‌ها به مجوز «دپارتمان‌های گفت‌وگوی زنده» نیاز دارد؛ آن را در بخش لایسنس و ماژول‌ها فعال کنید.
                    </p>
                )}
            </div>

            <div>
                <h4 className="mb-3 font-bold text-gray-800">کارشناسان پاسخ‌گو</h4>
                <div className="max-h-64 space-y-2 overflow-y-auto rounded-2xl border border-gray-200 p-3">
                    {admins.length ? admins.map(admin => (
                        <label key={admin.id} className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-gray-50">
                            <input
                                type="checkbox"
                                checked={selectedAgents.includes(admin.id)}
                                onChange={() => toggleAgent(admin.id)}
                                className="h-4 w-4 rounded text-primary-600"
                            />
                            {admin.avatar
                                ? <img src={admin.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                                : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-primary-700">{admin.first_name?.[0] || 'پ'}</span>}
                            <span>
                                <span className="block text-sm font-semibold text-gray-800">{admin.first_name} {admin.last_name}</span>
                                <span className="block text-xs text-gray-500">{admin.email}</span>
                            </span>
                        </label>
                    )) : (
                        <p className="p-3 text-center text-sm text-gray-500">کاربر پاسخ‌گو پیدا نشد؛ ابتدا در مدیریت کاربران نقش ادمین یا کارمند تعیین کنید.</p>
                    )}
                </div>
                <p className="mt-2 text-xs text-gray-500">این فهرست با کارشناسان انتخاب‌شده در تنظیمات تیکت مشترک است. خالی‌بودن فهرست یعنی همهٔ ادمین‌ها و کارمندان مجازند.</p>
            </div>

            <div>
                <h4 className="mb-3 font-bold text-gray-800">انواع فایل مجاز</h4>
                <div className="flex flex-wrap gap-2">
                    {EXTENSIONS.map(extension => (
                        <label key={extension} className={`cursor-pointer rounded-lg border px-3 py-2 text-sm ${
                            selectedExtensions.includes(extension) ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500'
                        }`}>
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={selectedExtensions.includes(extension)}
                                onChange={() => toggleExtension(extension)}
                            />
                            .{extension}
                        </label>
                    ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">فایل‌ها به‌صورت خصوصی ذخیره می‌شوند و فقط شرکت‌کنندگان همان گفتگو می‌توانند آن‌ها را ببینند.</p>
            </div>

            <div className="rounded-2xl border border-primary-100 bg-primary-50/60 p-5">
                <h4 className="font-bold text-primary-950">افزودن چت به صفحهٔ اصلی سفارشی</h4>
                <p className="mt-1 text-sm text-primary-900/80">
                    در قالب Blade صفحهٔ خود این قطعه را در محل دلخواه قرار دهید. آیکن شناور ثابت می‌ماند و رنگ تم سایت را می‌گیرد.
                </p>
                <pre dir="ltr" className="mt-3 overflow-x-auto rounded-xl bg-gray-950 p-4 text-left text-sm text-green-300">{embedCode}</pre>
                <button type="button" onClick={copyEmbedCode} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-bold text-white hover:bg-primary-700">
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'کپی شد' : 'کپی کد آماده'}
                </button>
                {copyError && <p role="alert" className="mt-2 text-xs text-red-700">{copyError}</p>}
                <p className="mt-3 text-xs text-primary-900/70">
                    کاربران واردشده بدون ثبت نام مجدد وارد گفتگو می‌شوند؛ بازدیدکنندهٔ مهمان در بار اول نام خود را وارد می‌کند.
                </p>
            </div>
        </div>
    );
}
