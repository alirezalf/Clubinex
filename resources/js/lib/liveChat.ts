import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

export interface LiveChatMessage {
    id: number;
    sender_type: 'user' | 'guest' | 'agent' | 'system';
    message: string | null;
    attachment_name: string | null;
    attachment_url: string | null;
    attachment_mime?: string | null;
    read_at?: string | null;
    is_internal?: boolean;
    created_at: string;
    user?: { id: number; first_name: string; last_name: string; avatar?: string | null } | null;
}

export interface LiveChatBroadcastConfig {
    key: string;
    host: string;
    port: number;
    scheme: string;
    force_tls: boolean;
}

export interface LiveChatConfig {
    title: string;
    welcome_message: string;
    offline_message: string;
    icon: 'bubble' | 'headset' | 'sparkles';
    icon_size: number;
    position: 'bottom-left' | 'bottom-right';
    horizontal_offset: number;
    color: string;
    available_now: boolean;
    authenticated: boolean;
    max_file_size_mb: number;
    allowed_extensions: string[];
    departments: { id: number; name: string; description: string | null }[];
    broadcasting: LiveChatBroadcastConfig | null;
}

export interface LiveChatConversationInfo {
    public_id: string;
    status: 'open' | 'closed';
    visitor_name: string;
    rating: number | null;
    department_id: number | null;
    assigned_agent: { first_name: string; last_name: string; avatar: string | null } | null;
}

export function csrfHeaders(): Record<string, string> {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) } : {};
}

export async function connectLiveChat(config: LiveChatBroadcastConfig | null): Promise<Echo<'reverb'> | null> {
    if (!config?.key || !config.host) return null;

    window.Pusher = Pusher;

    return new Echo<'reverb'>({
        broadcaster: 'reverb',
        key: config.key,
        wsHost: config.host,
        wsPort: config.port,
        wssPort: config.port,
        forceTLS: config.force_tls,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/broadcasting/auth',
        auth: {
            headers: csrfHeaders(),
        },
    });
}

declare global {
    interface Window {
        Pusher: typeof Pusher;
    }
}
