import type { ToastType } from '@/Components/Toast';

export function showToast(message: string, type: ToastType = 'error') {
    if (typeof window === 'undefined' || !message.trim()) return;

    window.dispatchEvent(new CustomEvent('clubinex:toast', {
        detail: { message, type },
    }));
}
