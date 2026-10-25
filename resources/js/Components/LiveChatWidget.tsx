import { Check, CheckCheck, Headphones, MessageCircle, Paperclip, Send, Sparkles, Star, X } from 'lucide-react';
import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import LiveChatEmojiPicker from '@/Components/LiveChatEmojiPicker';
import {
    connectLiveChat,
    csrfHeaders,
    type LiveChatConfig,
    type LiveChatConversationInfo,
    type LiveChatMessage,
} from '@/lib/liveChat';

interface StartResponse {
    conversation: LiveChatConversationInfo;
    messages: LiveChatMessage[];
}

function appendUnique(current: LiveChatMessage[], next: LiveChatMessage): LiveChatMessage[] {
    return current.some(message => message.id === next.id) ? current : [...current, next];
}

function readableTime(value: string): string {
    return new Date(value).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
}

export default function LiveChatWidget() {
    const [config, setConfig] = useState<LiveChatConfig | null>(null);
    const [open, setOpen] = useState(false);
    const [conversation, setConversation] = useState<LiveChatConversationInfo | null>(null);
    const [messages, setMessages] = useState<LiveChatMessage[]>([]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [departmentId, setDepartmentId] = useState('');
    const [text, setText] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [rating, setRating] = useState(5);
    const [feedback, setFeedback] = useState('');
    const [showRating, setShowRating] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fileInputKey, setFileInputKey] = useState(0);
    const [readMessageIds, setReadMessageIds] = useState<number[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const lastMessageId = useRef(0);

    useEffect(() => {
        let active = true;
        fetch('/live-chat/config', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
            .then(async response => {
                if (!response.ok) return null;
                return response.json() as Promise<LiveChatConfig>;
            })
            .then(value => {
                if (active && value) setConfig(value);
            })
            .catch(() => {
                if (active) setError('اتصال به گفت‌وگو برقرار نشد. لطفاً صفحه را تازه‌سازی کنید.');
            });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        setName(sessionStorage.getItem('clubinex_live_chat_name') || '');
        setEmail(sessionStorage.getItem('clubinex_live_chat_email') || '');
    }, []);

    const startConversation = useCallback(async () => {
        if (!config || loading) return;
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/live-chat/conversations', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...csrfHeaders(),
                },
                body: JSON.stringify({
                    ...(config.authenticated ? {} : { name, email: email || null }),
                    ...(departmentId ? { department_id: Number(departmentId) } : {}),
                }),
            });
            const payload = await response.json() as StartResponse & { message?: string; errors?: Record<string, string[]> };
            if (!response.ok) {
                const firstError = Object.values(payload.errors || {})[0]?.[0];
                throw new Error(firstError || payload.message || 'شروع گفتگو با خطا روبه‌رو شد.');
            }
            setConversation(payload.conversation);
            setMessages(payload.messages || []);
            setReadMessageIds((payload.messages || [])
                .filter(message => (message.sender_type === 'guest' || message.sender_type === 'user') && message.read_at)
                .map(message => message.id));
            lastMessageId.current = (payload.messages || []).reduce((maximum, message) => Math.max(maximum, message.id), 0);
            setShowRating(false);
            setFeedback('');
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'شروع گفتگو با خطا روبه‌رو شد.');
        } finally {
            setLoading(false);
        }
    }, [config, loading, name, email, departmentId]);

    useEffect(() => {
        if (!open || !config?.authenticated || conversation || loading || config.departments.length > 0) return;
        void startConversation();
    }, [open, config, conversation, loading, startConversation]);

    useEffect(() => {
        if (!open || !config || !conversation || conversation.status !== 'open') return;

        let active = true;
        let echo: Awaited<ReturnType<typeof connectLiveChat>> = null;
        let pollTimer: ReturnType<typeof setInterval> | null = null;

        const receive = (message: LiveChatMessage) => {
            if (active) {
                setMessages(current => appendUnique(current, message));
                lastMessageId.current = Math.max(lastMessageId.current, message.id);
            }
        };
        const poll = async () => {
            if (document.hidden || !active) return;
            try {
                const response = await fetch(`/live-chat/conversations/${conversation.public_id}/messages?after=${lastMessageId.current}`, {
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) return;
                const payload = await response.json() as {
                    messages: LiveChatMessage[];
                    status: 'open' | 'closed';
                    rating: number | null;
                    assigned_agent: LiveChatConversationInfo['assigned_agent'];
                    read_message_ids: number[];
                };
                if (!active) return;
                payload.messages.forEach(receive);
                setReadMessageIds(payload.read_message_ids || []);
                setConversation(current => current ? {
                    ...current,
                    rating: payload.rating,
                    assigned_agent: payload.assigned_agent,
                } : current);
                if (payload.status === 'closed') {
                    setConversation(current => current ? { ...current, status: 'closed' } : current);
                }
            } catch {
                setError('ارتباط موقتاً قطع شده است؛ تلاش مجدد ادامه دارد.');
            }
        };

        void connectLiveChat(config.broadcasting).then(connection => {
            if (!active) {
                connection?.disconnect();
                return;
            }
            echo = connection;
            echo?.private(`live-chat.${conversation.public_id}`).listen('.message.sent', (event: { message: LiveChatMessage }) => {
                receive(event.message);
            });
        }).catch(() => {
            setError('اتصال زنده برقرار نشد؛ پیام‌ها با بازبینی دوره‌ای دریافت می‌شوند.');
        });

        void poll();
        pollTimer = window.setInterval(() => void poll(), 5000);

        return () => {
            active = false;
            if (pollTimer) window.clearInterval(pollTimer);
            echo?.disconnect();
        };
    }, [open, conversation?.public_id, conversation?.status, config?.broadcasting]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages, open]);

    const submitMessage = async (event: FormEvent) => {
        event.preventDefault();
        if (!conversation || (!text.trim() && !file) || loading) return;

        const formData = new FormData();
        if (text.trim()) formData.append('message', text.trim());
        if (file) formData.append('attachment', file);
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`/live-chat/conversations/${conversation.public_id}/messages`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...csrfHeaders() },
                body: formData,
            });
            const payload = await response.json() as { message?: LiveChatMessage; message_error?: string; errors?: Record<string, string[]> };
            if (!response.ok || !payload.message) {
                const firstError = Object.values(payload.errors || {})[0]?.[0];
                throw new Error(firstError || payload.message_error || 'ارسال پیام انجام نشد.');
            }
            setMessages(current => appendUnique(current, payload.message!));
            setText('');
            setFile(null);
            setFileInputKey(value => value + 1);
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'ارسال پیام انجام نشد.');
        } finally {
            setLoading(false);
        }
    };

    const closeConversation = async (withFeedback: boolean) => {
        if (!conversation) return;
        setLoading(true);
        try {
            const response = await fetch(`/live-chat/conversations/${conversation.public_id}/close`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...csrfHeaders(),
                },
                body: JSON.stringify(withFeedback ? { rating, feedback } : {}),
            });
            const payload = await response.json() as { message?: string };
            if (!response.ok) throw new Error(payload.message || 'بستن گفتگو انجام نشد.');
            setConversation(current => current ? { ...current, status: 'closed', rating: withFeedback ? rating : null } : current);
            setShowRating(false);
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'بستن گفتگو انجام نشد.');
        } finally {
            setLoading(false);
        }
    };

    if (!config) return null;

    const Icon = config.icon === 'headset' ? Headphones : config.icon === 'sparkles' ? Sparkles : MessageCircle;
    const buttonStyle = { backgroundColor: config.color } as React.CSSProperties;
    const horizontalPosition = config.position === 'bottom-right'
        ? { right: `${config.horizontal_offset}px` }
        : { left: `${config.horizontal_offset}px` };

    return (
        <div className="fixed z-[100] font-sans" dir="rtl" style={{ ...horizontalPosition, bottom: '20px' }}>
            {open && (
                <section className="mb-3 flex h-[min(620px,calc(100dvh-110px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
                    <header className="flex items-center justify-between px-5 py-4 text-white" style={buttonStyle}>
                        <div>
                            <h2 className="font-bold">{config.title}</h2>
                            <p className="mt-1 text-xs text-white/80">
                                {config.available_now ? 'پاسخ‌گویی آنلاین' : 'در حال حاضر خارج از ساعات پاسخ‌گویی'}
                            </p>
                        </div>
                        <button type="button" onClick={() => setOpen(false)} aria-label="بستن پنجره" className="rounded-full p-2 transition hover:bg-white/15">
                            <X size={18} />
                        </button>
                    </header>

                    {!config.available_now && (
                        <div className="border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs leading-5 text-amber-900">{config.offline_message}</div>
                    )}

                    {!conversation ? (
                        config.authenticated && config.departments.length === 0 ? (
                            <div className="flex flex-1 items-center justify-center p-6 text-sm text-gray-500">{loading ? 'در حال آماده‌سازی گفتگو…' : error || 'برای شروع گفتگو دوباره تلاش کنید.'}</div>
                        ) : (
                            <form onSubmit={event => { event.preventDefault(); void startConversation(); }} className="flex flex-1 flex-col justify-center gap-4 p-6">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">خوش آمدید</h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-500">{config.welcome_message}</p>
                                </div>
                                {!config.authenticated && <label className="text-sm font-semibold text-gray-700">
                                    نام شما
                                    <input maxLength={120} value={name} onChange={event => {
                                        setName(event.target.value);
                                        sessionStorage.setItem('clubinex_live_chat_name', event.target.value);
                                    }} className="mt-1 w-full rounded-xl border-gray-300 text-sm" autoComplete="name" />
                                </label>}
                                {!config.authenticated && <label className="text-sm font-semibold text-gray-700">
                                    ایمیل (اختیاری)
                                    <input type="email" maxLength={255} value={email} onChange={event => {
                                        setEmail(event.target.value);
                                        sessionStorage.setItem('clubinex_live_chat_email', event.target.value);
                                    }} className="mt-1 w-full rounded-xl border-gray-300 text-sm" autoComplete="email" />
                                </label>}
                                {config.departments.length > 0 && (
                                    <label className="text-sm font-semibold text-gray-700">
                                        موضوع گفتگو
                                        <select value={departmentId} onChange={event => setDepartmentId(event.target.value)} className="mt-1 w-full rounded-xl border-gray-300 px-3 py-2.5 text-sm">
                                            <option value="">انتخاب دپارتمان (اختیاری)</option>
                                            {config.departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                                        </select>
                                    </label>
                                )}
                                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                                <button disabled={loading} className="rounded-xl py-3 font-bold text-white disabled:opacity-60" style={buttonStyle}>
                                    {loading ? 'در حال اتصال…' : 'شروع گفت‌وگو'}
                                </button>
                            </form>
                        )
                    ) : (
                        <>
                            <div className="flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-3">
                                {conversation.assigned_agent?.avatar
                                    ? <img src={conversation.assigned_agent.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                                    : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 font-bold text-primary-700">{conversation.assigned_agent?.first_name?.[0] || 'پ'}</span>}
                                <div>
                                    <p className="text-sm font-bold text-gray-900">
                                        {conversation.assigned_agent
                                            ? `${conversation.assigned_agent.first_name} ${conversation.assigned_agent.last_name}`.trim()
                                            : 'تیم پشتیبانی'}
                                    </p>
                                    <p className="text-xs text-gray-500">{conversation.assigned_agent ? 'پاسخ‌گوی شما' : 'در انتظار تخصیص کارشناس'}</p>
                                </div>
                            </div>
                            <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50/80 p-4">
                                {messages.map(message => {
                                    const mine = message.sender_type === 'guest' || message.sender_type === 'user';
                                    const read = readMessageIds.includes(message.id);
                                    return (
                                        <div key={message.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
                                            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm ${mine ? 'rounded-tr-sm bg-white text-gray-800' : message.sender_type === 'system' ? 'bg-blue-50 text-blue-900' : 'rounded-tl-sm text-white'}`} style={!mine && message.sender_type !== 'system' ? buttonStyle : undefined}>
                                                {message.message && <p className="whitespace-pre-wrap break-words leading-6">{message.message}</p>}
                                                {message.attachment_url && (
                                                    message.attachment_mime?.startsWith('image/')
                                                        ? <a href={message.attachment_url} target="_blank" rel="noreferrer"><img src={message.attachment_url} alt={message.attachment_name || 'پیوست گفتگو'} className="mt-2 max-h-48 rounded-lg object-contain" /></a>
                                                        : <a href={message.attachment_url} target="_blank" rel="noreferrer" className="mt-1 block underline">{message.attachment_name || 'دریافت فایل پیوست'}</a>
                                                )}
                                                <time className={`mt-1 flex items-center gap-1 text-[10px] ${mine ? 'text-gray-400' : 'text-white/70'}`}>
                                                    {readableTime(message.created_at)}
                                                    {mine && (read
                                                        ? <CheckCheck size={13} aria-label="خوانده‌شده" className="text-sky-500" />
                                                        : <Check size={13} aria-label="ارسال‌شده" />)}
                                                </time>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {conversation.status === 'closed' ? (
                                <div className="space-y-3 border-t bg-white p-4 text-center">
                                    <p className="text-sm font-semibold text-gray-700">این گفتگو بسته شده است.</p>
                                    <button type="button" onClick={() => {
                                        setConversation(null);
                                        setMessages([]);
                                        setError('');
                                        if (config.authenticated) void startConversation();
                                    }} className="rounded-xl px-4 py-2 text-sm font-bold text-white" style={buttonStyle}>شروع گفت‌وگوی جدید</button>
                                </div>
                            ) : showRating ? (
                                <div className="space-y-3 border-t bg-white p-4">
                                    <p className="text-sm font-bold text-gray-800">از پاسخ‌گویی ما راضی بودید؟</p>
                                    <div className="flex justify-center gap-2" role="group" aria-label="امتیاز گفتگو">
                                        {[1, 2, 3, 4, 5].map(value => (
                                            <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} از 5`} className={value <= rating ? 'text-amber-400' : 'text-gray-300'}>
                                                <Star size={24} fill="currentColor" />
                                            </button>
                                        ))}
                                    </div>
                                    <textarea value={feedback} onChange={event => setFeedback(event.target.value)} maxLength={2000} rows={2} placeholder="نظر شما (اختیاری)" className="w-full rounded-xl border-gray-300 text-sm" />
                                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                                    <div className="flex gap-2">
                                        <button type="button" disabled={loading} onClick={() => void closeConversation(true)} className="flex-1 rounded-xl py-2 text-sm font-bold text-white disabled:opacity-60" style={buttonStyle}>ثبت و بستن</button>
                                        <button type="button" disabled={loading} onClick={() => void closeConversation(false)} className="rounded-xl border px-4 py-2 text-sm text-gray-600">رد شدن</button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={submitMessage} className="border-t bg-white p-3">
                                    {file && <div className="mb-2 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600"><span className="truncate">{file.name}</span><button type="button" onClick={() => { setFile(null); setFileInputKey(value => value + 1); }} aria-label="حذف فایل"><X size={14} /></button></div>}
                                    {error && <p role="alert" className="mb-2 text-xs text-red-600">{error}</p>}
                                    <div className="flex items-end gap-2">
                                        <label className="cursor-pointer rounded-xl p-2 text-gray-500 transition hover:bg-gray-100" title={`فایل تا ${config.max_file_size_mb} مگابایت`}>
                                            <Paperclip size={20} />
                                            <input
                                                key={fileInputKey}
                                                type="file"
                                                className="hidden"
                                                accept={config.allowed_extensions.map(extension => `.${extension}`).join(',')}
                                                onChange={event => setFile(event.target.files?.[0] || null)}
                                            />
                                        </label>
                                        <LiveChatEmojiPicker onSelect={emoji => setText(value => `${value}${emoji}`)} />
                                        <textarea value={text} onChange={event => setText(event.target.value)} rows={1} maxLength={5000} placeholder="پیام خود را بنویسید…" className="max-h-28 min-h-10 p-2 flex-1 resize-y rounded-xl border-gray-200 text-sm focus:border-primary-500 focus:ring-primary-500" />
                                        <button type="submit" disabled={loading || (!text.trim() && !file) || Boolean(file && file.size > config.max_file_size_mb * 1024 * 1024)} aria-label="ارسال پیام" className="rounded-xl p-3 text-white disabled:opacity-50" style={buttonStyle}>
                                            <Send size={17} />
                                        </button>
                                    </div>
                                    {file && file.size > config.max_file_size_mb * 1024 * 1024 && (
                                        <p className="mt-2 text-xs text-red-600">حجم فایل از حد مجاز بیشتر است.</p>
                                    )}
                                    <button type="button" onClick={() => setShowRating(true)} className="mt-2 text-xs text-gray-400 underline">بستن گفتگو و ثبت نظر</button>
                                </form>
                            )}
                        </>
                    )}
                </section>
            )}

            <button
                type="button"
                onClick={() => setOpen(value => !value)}
                aria-label={config.title}
                aria-expanded={open}
                className="relative flex items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary-200"
                style={{ ...buttonStyle, width: `${config.icon_size}px`, height: `${config.icon_size}px` }}
            >
                <Icon size={Math.round(config.icon_size * 0.45)} />
                {!open && <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />}
            </button>
        </div>
    );
}
