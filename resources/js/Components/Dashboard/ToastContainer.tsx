import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import type { ToastType } from '@/Components/Toast';
import Toast from '@/Components/Toast';

export default function ToastContainer() {
    const pageProps = usePage().props as {
        flash?: { message?: string | null; success?: string | null; error?: string | null };
        errors?: Record<string, unknown>;
    };
    const flash = pageProps.flash || {};
    const errors = pageProps.errors || {};
    const [toasts, setToasts] = useState<{ id: number; message: string; type: ToastType }[]>([]);
    const processedFlashRef = useRef<{ message?: string | null; success?: string | null; error?: string | null }>({});
    const processedErrorsRef = useRef<string>('');

    const addToast = useCallback((message: string, type: ToastType) => {
        if (!message.trim()) return;
        setToasts(prev => {
            if (prev.some(t => t.message === message && t.type === type)) return prev;
            return [...prev.slice(-3), { id: Date.now() + Math.random(), message, type }];
        });
    }, []);

    useEffect(() => {
        if (flash.message && flash.message !== processedFlashRef.current.message) {
            addToast(flash.message, 'success');
            processedFlashRef.current.message = flash.message;
        }
        if (flash.success && flash.success !== processedFlashRef.current.success) {
            addToast(flash.success, 'success');
            processedFlashRef.current.success = flash.success;
        }
        if (flash.error && flash.error !== processedFlashRef.current.error) {
            addToast(flash.error, 'error');
            processedFlashRef.current.error = flash.error;
        }
    }, [flash, addToast]);

    useEffect(() => {
        const messages = Object.values(errors).filter((message): message is string => typeof message === 'string');
        const signature = messages.join('|');
        if (!signature || signature === processedErrorsRef.current) return;

        processedErrorsRef.current = signature;
        const extraCount = messages.length - 1;
        addToast(extraCount > 0 ? `${messages[0]} (و ${extraCount} خطای دیگر؛ جزئیات زیر فیلدها نمایش داده شده است.)` : messages[0], 'error');
    }, [errors, addToast]);

    useEffect(() => {
        const handleToast = (event: Event) => {
            const detail = (event as CustomEvent<{ message?: string; type?: ToastType }>).detail;
            if (detail?.message) addToast(detail.message, detail.type || 'error');
        };
        const handleRuntimeError = () => addToast('خطای پیش‌بینی‌نشده‌ای رخ داد. لطفاً دوباره تلاش کنید.', 'error');
        const handleUnhandledRejection = () => addToast('در انجام درخواست خطایی رخ داد. لطفاً دوباره تلاش کنید.', 'error');

        window.addEventListener('clubinex:toast', handleToast);
        window.addEventListener('error', handleRuntimeError);
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        return () => {
            window.removeEventListener('clubinex:toast', handleToast);
            window.removeEventListener('error', handleRuntimeError);
            window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        };
    }, [addToast]);

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] flex flex-col items-end gap-2 md:right-auto md:w-96">
            {toasts.map((toast) => (
                <Toast
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => removeToast(toast.id)}
                />
            ))}
        </div>
    );
}
