import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Check, CheckCheck, Download, FileText, LockKeyhole, MessageCircle, Paperclip, Send, Star, TicketPlus, UserRound, XCircle } from 'lucide-react';
import React, { FormEvent, useEffect, useRef, useState } from 'react';
import LiveChatEmojiPicker from '@/Components/LiveChatEmojiPicker';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { connectLiveChat, csrfHeaders, type LiveChatMessage } from '@/lib/liveChat';

interface Conversation {
    id: number;
    public_id: string;
    visitor_name: string;
    visitor_email: string | null;
    user: { first_name: string; last_name: string; mobile: string; email: string } | null;
    assigned_to: number | null;
    assigned_agent: { first_name: string; last_name: string; avatar?: string | null } | null;
    department: { id: number; name: string } | null;
    department_id: number | null;
    ip_address: string | null;
    user_agent: string | null;
    status: 'open' | 'closed';
    rating: number | null;
    feedback: string | null;
    ticket_id: number | null;
    created_at: string;
    sla: {
        enabled: boolean;
        first_response_status?: string;
        resolution_status?: string;
        first_response_due_at?: string | null;
        first_response_at?: string | null;
        resolution_due_at?: string | null;
    };
}

interface SavedReply {
    title: string;
    message: string;
}

interface Props {
    conversation: Conversation;
    messages: LiveChatMessage[];
    agents: { id: number; name: string }[];
    departments: { id: number; name: string; agent_ids: number[] }[];
    maxFileSizeMb: number;
    allowedExtensions: string[];
    canInternalNotes: boolean;
    savedReplies: SavedReply[];
}

function addUnique(current: LiveChatMessage[], incoming: LiveChatMessage): LiveChatMessage[] {
    return current.some(message => message.id === incoming.id) ? current : [...current, incoming];
}

function slaStatusLabel(status?: string): string {
    return ({
        met: 'انجام‌شده',
        on_track: 'در مهلت',
        warning: 'نزدیک به سررسید',
        overdue: 'عقب‌افتاده',
        unanswered: 'بدون پاسخ',
        paused: 'متوقف',
    } as Record<string, string>)[status || ''] || '—';
}

export default function LiveChatShow({ conversation: initialConversation, messages: initialMessages, agents, departments, maxFileSizeMb, allowedExtensions, canInternalNotes, savedReplies }: Props) {
    const [conversation, setConversation] = useState(initialConversation);
    const [messages, setMessages] = useState(initialMessages);
    const [text, setText] = useState('');
    const [internalNote, setInternalNote] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [assignedTo, setAssignedTo] = useState(conversation.assigned_to?.toString() || '');
    const [departmentId, setDepartmentId] = useState(conversation.department_id?.toString() || '');
    const [readMessageIds, setReadMessageIds] = useState<number[]>(
        initialMessages.filter(message => message.sender_type === 'agent' && message.read_at).map(message => message.id)
    );
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [fileKey, setFileKey] = useState(0);
    const messagesRef = useRef(messages);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesRef.current = messages;
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (conversation.status !== 'open') return;
        let active = true;
        let echo: Awaited<ReturnType<typeof connectLiveChat>> = null;
        const receive = (message: LiveChatMessage) => {
            if (!active) return;
            setMessages(current => addUnique(current, message));
        };
        const poll = async () => {
            if (!active || document.hidden) return;
            const lastId = messagesRef.current.reduce((maximum, message) => Math.max(maximum, message.id), 0);
            try {
                const response = await fetch(`${route('admin.live-chat.messages', conversation.public_id)}?after=${lastId}`, {
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) return;
                const payload = await response.json() as {
                    messages: LiveChatMessage[];
                    read_message_ids: number[];
                    rating: number | null;
                    feedback: string | null;
                    rated_at: string | null;
                    status: 'open' | 'closed';
                    department_id: number | null;
                    assigned_agent: Conversation['assigned_agent'];
                    sla: Conversation['sla'];
                };
                if (!active) return;
                payload.messages.forEach(receive);
                setReadMessageIds(payload.read_message_ids || []);
                setConversation(current => ({
                    ...current,
                    rating: payload.rating,
                    feedback: payload.feedback,
                    status: payload.status,
                    department_id: payload.department_id,
                    assigned_agent: payload.assigned_agent,
                    sla: payload.sla,
                }));
            } catch {
                setError('ارتباط لحظه‌ای قطع شده است؛ تلاش مجدد ادامه دارد.');
            }
        };
        void fetch('/live-chat/config', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
            .then(response => response.ok ? response.json() : null)
            .then(config => {
                if (!active || !config?.broadcasting) return null;
                return connectLiveChat(config.broadcasting);
            })
            .then(connection => {
                if (!active) {
                    connection?.disconnect();
                    return;
                }
                echo = connection;
                echo?.private(`live-chat.${conversation.public_id}`).listen('.message.sent', (event: { message: LiveChatMessage }) => receive(event.message));
            })
            .catch(() => setError('اتصال WebSocket برقرار نشد؛ پیام‌ها با بازبینی دوره‌ای دریافت می‌شوند.'));

        void poll();
        const interval = window.setInterval(() => void poll(), 5000);
        return () => {
            active = false;
            window.clearInterval(interval);
            echo?.disconnect();
        };
    }, [conversation.public_id, conversation.status]);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if ((!text.trim() && !file) || busy) return;
        setBusy(true);
        setError('');
        const formData = new FormData();
        if (text.trim()) formData.append('message', text.trim());
        if (file) formData.append('attachment', file);
        try {
            const response = await fetch(route(internalNote ? 'admin.live-chat.note' : 'admin.live-chat.reply', conversation.public_id), {
                method: 'POST',
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...csrfHeaders() },
                body: formData,
            });
            const payload = await response.json() as { message?: LiveChatMessage | string; errors?: Record<string, string[]> };
            if (!response.ok) throw new Error(Object.values(payload.errors || {})[0]?.[0] || (typeof payload.message === 'string' ? payload.message : '') || 'ارسال پاسخ انجام نشد.');
            const sentMessage = payload.message;
            if (sentMessage && typeof sentMessage !== 'string') {
                setMessages(current => addUnique(current, sentMessage));
            }
            setText('');
            setFile(null);
            setInternalNote(false);
            setFileKey(value => value + 1);
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'ارسال پاسخ انجام نشد.');
        } finally {
            setBusy(false);
        }
    };

    const saveAssignment = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const nextAssignedTo = event.target.value;
        setAssignedTo(nextAssignedTo);
        router.post(route('admin.live-chat.assign', conversation.public_id), {
            assigned_to: nextAssignedTo || null,
            ...(departments.length > 0 ? { department_id: departmentId || null } : {}),
        }, { preserveScroll: true });
    };

    const saveDepartment = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const nextDepartmentId = event.target.value;
        setDepartmentId(nextDepartmentId);
        const validAgents = nextDepartmentId
            ? departments.find(department => String(department.id) === nextDepartmentId)?.agent_ids || []
            : agents.map(agent => agent.id);
        const nextAssignedTo = validAgents.includes(Number(assignedTo)) ? assignedTo : '';
        setAssignedTo(nextAssignedTo);
        router.post(route('admin.live-chat.assign', conversation.public_id), {
            department_id: nextDepartmentId || null,
            assigned_to: nextAssignedTo || null,
        }, { preserveScroll: true });
    };

    const setStatus = (status: 'open' | 'closed') => {
        router.post(route('admin.live-chat.status', conversation.public_id), { status }, { preserveScroll: true });
    };

    const removeConversation = () => {
        if (window.confirm('این گفتگو حذف شود؟')) router.delete(route('admin.live-chat.destroy', conversation.public_id));
    };

    return (
        <DashboardLayout breadcrumbs={[
            { label: 'گفت‌وگوی زنده', href: route('admin.live-chat.index') },
            { label: `گفتگو با ${conversation.visitor_name}` },
        ]}>
            <Head title={`گفتگوی زنده با ${conversation.visitor_name}`} />
            <div className="mx-auto max-w-7xl space-y-5">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link href={route('admin.live-chat.index')} className="rounded-xl bg-white p-2.5 shadow-sm transition hover:bg-gray-50"><ArrowRight size={19} /></Link>
                        <div>
                            <h1 className="text-xl font-black text-gray-900 md:text-2xl">گفتگو با {conversation.visitor_name}</h1>
                            <p className="mt-1 text-xs text-gray-500">شروع گفتگو: {new Date(conversation.created_at).toLocaleString('fa-IR')}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {conversation.ticket_id
                            ? <Link href={route('admin.tickets.show', conversation.ticket_id)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100"><FileText size={17} /> مشاهده تیکت</Link>
                            : <button type="button" disabled={busy} onClick={() => router.post(route('admin.live-chat.ticket', conversation.public_id))} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"><TicketPlus size={17} /> تبدیل گفتگو به تیکت</button>}
                        {conversation.status === 'open'
                            ? <button type="button" onClick={() => setStatus('closed')} className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-100"><LockKeyhole size={17} /> بستن گفتگو</button>
                            : <button type="button" onClick={() => setStatus('open')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100"><Check size={17} /> بازکردن مجدد</button>}
                        <button type="button" onClick={removeConversation} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100"><XCircle size={17} /> حذف</button>
                    </div>
                </header>

                <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <section className="flex min-h-[620px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-l from-sky-50 to-indigo-50 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-primary-600 shadow-sm"><MessageCircle size={22} /></span>
                                <span><strong className="block text-gray-900">{conversation.visitor_name}</strong><span className="mt-1 flex items-center gap-1 text-xs text-gray-500"><span className={`h-2 w-2 rounded-full ${conversation.status === 'open' ? 'bg-emerald-500' : 'bg-gray-400'}`} />{conversation.status === 'open' ? 'گفتگو باز' : 'گفتگو بسته'}</span></span>
                            </div>
                            <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-500">{messages.length} پیام</span>
                        </div>

                        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-gray-50/70 p-4 md:p-6">
                            {messages.map(message => {
                                const mine = message.sender_type === 'agent';
                                const read = readMessageIds.includes(message.id);
                                return (
                                    <div key={message.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
                                        <div className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-sm ${message.is_internal ? 'rounded-tr-sm border border-amber-200 bg-amber-50 text-amber-950' : mine ? 'rounded-tr-sm bg-primary-600 text-white' : message.sender_type === 'system' ? 'bg-amber-50 text-amber-900' : 'rounded-tl-sm border border-gray-100 bg-white text-gray-800'}`}>
                                            {message.is_internal && <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-amber-700"><LockKeyhole size={12} /> یادداشت داخلی</p>}
                                            {message.message && <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.message}</p>}
                                            {message.attachment_url && (
                                                message.attachment_mime?.startsWith('image/')
                                                    ? <a href={message.attachment_url} target="_blank" rel="noreferrer"><img src={message.attachment_url} alt={message.attachment_name || 'تصویر پیوست'} className="mt-2 max-h-64 rounded-xl object-contain" /></a>
                                                    : <a href={message.attachment_url} target="_blank" rel="noreferrer" className={`mt-2 flex items-center gap-2 underline ${mine ? 'text-white' : 'text-primary-700'}`}><Download size={15} />{message.attachment_name || 'دریافت فایل'}</a>
                                            )}
                                            <time className={`mt-2 flex items-center gap-1 text-[10px] ${mine ? 'text-white/70' : 'text-gray-400'}`}>
                                                {new Date(message.created_at).toLocaleString('fa-IR')}
                                                {mine && !message.is_internal && (read
                                                    ? <CheckCheck size={13} aria-label="خوانده‌شده توسط مشتری" />
                                                    : <Check size={13} aria-label="ارسال‌شده" />)}
                                            </time>
                                        </div>
                                    </div>
                                );
                            })}
                            {messages.length === 0 && <p className="py-12 text-center text-sm text-gray-400">هنوز پیامی ارسال نشده است.</p>}
                        </div>

                        {error && <p role="alert" className="border-t border-red-100 bg-red-50 px-5 py-2 text-sm text-red-700">{error}</p>}
                        {conversation.status === 'open' ? (
                            <form onSubmit={submit} className="border-t border-gray-100 bg-white p-4">
                                {canInternalNotes && <label className="mb-3 flex items-center gap-2 text-xs font-semibold text-amber-800"><input type="checkbox" checked={internalNote} onChange={event => { setInternalNote(event.target.checked); if (event.target.checked) { setFile(null); setFileKey(value => value + 1); } }} className="rounded border-amber-300 text-amber-600" />یادداشت داخلی (فقط برای تیم پشتیبانی)</label>}
                                {savedReplies.length > 0 && !internalNote && <select value="" onChange={event => { const reply = savedReplies[Number(event.target.value)]; if (reply) setText(current => current ? `${current}\n${reply.message}` : reply.message); }} className="mb-2 w-full rounded-lg border-gray-200 px-3 py-2 text-xs text-gray-700"><option value="">درج پاسخ آماده…</option>{savedReplies.map((reply, index) => <option key={`${reply.title}-${index}`} value={index}>{reply.title}</option>)}</select>}
                                {file && <div className="mb-2 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600"><FileText size={15} /><span className="flex-1 truncate">{file.name}</span><button type="button" onClick={() => { setFile(null); setFileKey(value => value + 1); }} aria-label="حذف پیوست"><XCircle size={15} /></button></div>}
                                <div className="flex items-end gap-2">
                                    {!internalNote && <label title={`پیوست تا ${maxFileSizeMb} مگابایت`} className="cursor-pointer rounded-xl p-3 text-gray-500 hover:bg-gray-100">
                                        <Paperclip size={19} />
                                        <input key={fileKey} type="file" className="hidden" accept={allowedExtensions.map(extension => `.${extension}`).join(',')} onChange={event => setFile(event.target.files?.[0] || null)} />
                                    </label>}
                                    <LiveChatEmojiPicker onSelect={emoji => setText(value => `${value}${emoji}`)} />
                                    <textarea value={text} onChange={event => setText(event.target.value)} rows={2} maxLength={5000} placeholder={internalNote ? 'یادداشت داخلی برای همکاران…' : 'پاسخ خود را بنویسید…'} className={`max-h-36 flex-1 resize-y rounded-2xl p-2 text-sm ${internalNote ? 'border-amber-300 focus:border-amber-500 focus:ring-amber-500' : 'border-gray-200 focus:border-primary-500 focus:ring-primary-500'}`} />
                                    <button disabled={busy || (!text.trim() && !file)} className={`rounded-xl p-3 text-white shadow-sm disabled:opacity-50 ${internalNote ? 'bg-amber-600 hover:bg-amber-700' : 'bg-primary-600 hover:bg-primary-700'}`} aria-label={internalNote ? 'ثبت یادداشت داخلی' : 'ارسال پاسخ'}><Send size={18} /></button>
                                </div>
                            </form>
                        ) : <div className="flex items-center justify-center gap-2 border-t bg-gray-50 p-4 text-sm text-gray-500"><LockKeyhole size={16} />این گفتگو بسته است؛ برای پاسخ‌گویی ابتدا آن را باز کنید.</div>}
                    </section>

                    <aside className="space-y-4">
                        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900"><UserRound size={18} className="text-primary-600" />اطلاعات مخاطب</h2>
                            <dl className="space-y-3 text-sm">
                                <div><dt className="text-xs text-gray-400">نام</dt><dd className="mt-1 font-semibold text-gray-800">{conversation.visitor_name}</dd></div>
                                <div><dt className="text-xs text-gray-400">حساب کاربری</dt><dd className="mt-1 text-gray-700">{conversation.user ? `${conversation.user.first_name} ${conversation.user.last_name} (${conversation.user.mobile})` : 'بازدیدکنندهٔ مهمان'}</dd></div>
                                {conversation.visitor_email && <div><dt className="text-xs text-gray-400">ایمیل</dt><dd dir="ltr" className="mt-1 break-all text-right text-gray-700">{conversation.visitor_email}</dd></div>}
                                <div><dt className="text-xs text-gray-400">IP ثبت‌شده</dt><dd dir="ltr" className="mt-1 text-right font-mono text-gray-700">{conversation.ip_address || 'ثبت نشده'}</dd></div>
                            </dl>
                        </section>

                        {conversation.sla.enabled && <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="mb-3 font-bold text-gray-900">مهلت‌های SLA</h2>
                            <div className="space-y-3 text-xs">
                                <div className="flex items-center justify-between gap-2"><span className="text-gray-500">اولین پاسخ</span><strong className="text-gray-800">{slaStatusLabel(conversation.sla.first_response_status)}</strong></div>
                                <div className="flex items-center justify-between gap-2"><span className="text-gray-500">سررسید پاسخ</span><strong className="text-gray-800">{conversation.sla.first_response_due_at ? new Date(conversation.sla.first_response_due_at).toLocaleString('fa-IR') : 'متوقف'}</strong></div>
                                <div className="flex items-center justify-between gap-2"><span className="text-gray-500">حل گفتگو</span><strong className="text-gray-800">{slaStatusLabel(conversation.sla.resolution_status)}</strong></div>
                                <div className="flex items-center justify-between gap-2"><span className="text-gray-500">سررسید حل</span><strong className="text-gray-800">{conversation.sla.resolution_due_at ? new Date(conversation.sla.resolution_due_at).toLocaleString('fa-IR') : 'متوقف'}</strong></div>
                            </div>
                        </section>}

                        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="mb-3 font-bold text-gray-900">ارجاع گفتگو</h2>
                            <label className="text-xs text-gray-500">
                                {departments.length > 0 && (
                                    <>
                                        <span className="mb-1 mt-2 block">دپارتمان / گروه کاری</span>
                                        <select value={departmentId} onChange={saveDepartment} className="w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm text-gray-800">
                                            <option value="">بدون دپارتمان</option>
                                            {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                                        </select>
                                    </>
                                )}
                                <span className="mb-1 mt-3 block">کارشناس پاسخ‌گو</span>
                                <select value={assignedTo} onChange={saveAssignment} className="w-full rounded-xl border-gray-200 px-3 py-2.5 text-sm text-gray-800">
                                    <option value="">بدون ارجاع</option>
                                    {agents.filter(agent => !departmentId || departments.find(department => String(department.id) === departmentId)?.agent_ids.includes(agent.id)).map(agent => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                                </select>
                            </label>
                            {conversation.assigned_agent && <p className="mt-2 text-xs text-gray-400">پاسخ‌گوی فعلی: {conversation.assigned_agent.first_name} {conversation.assigned_agent.last_name}</p>}
                        </section>

                        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="mb-3 font-bold text-gray-900">نظرسنجی گفتگو</h2>
                            {conversation.rating ? (
                                <>
                                    <div className="flex gap-1 text-amber-400">{[1, 2, 3, 4, 5].map(value => <Star key={value} size={17} fill={value <= (conversation.rating || 0) ? 'currentColor' : 'none'} className={value <= (conversation.rating || 0) ? '' : 'text-gray-200'} />)}</div>
                                    {conversation.feedback ? <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm leading-6 text-gray-700">{conversation.feedback}</p> : <p className="mt-2 text-xs text-gray-400">بدون توضیح متنی</p>}
                                </>
                            ) : <p className="text-sm text-gray-400">برای این گفتگو بازخورد ثبت نشده است.</p>}
                        </section>

                        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900">
                            فایل‌های پیوست خصوصی‌اند و فقط با دسترسی به همین گفتگو قابل دریافت هستند.
                        </div>
                    </aside>
                </div>
            </div>
        </DashboardLayout>
    );
}
