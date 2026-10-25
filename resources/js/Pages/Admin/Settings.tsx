
import { Head, useForm, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import { Save, Globe, Smartphone, Palette, Mail, BellRing, Code, ShoppingBag, Headphones, Shield, User as UserIcon, MessageSquare, CreditCard, Package, SlidersHorizontal } from 'lucide-react';
import React, { useEffect, useState, useMemo } from 'react';

// Import Components
import EmailSettings from '@/Components/Admin/Settings/EmailSettings';
import EmailThemesManager from '@/Components/Admin/Settings/EmailThemes';
import GeneralSettings from '@/Components/Admin/Settings/GeneralSettings';
import LicenseSettings from '@/Components/Admin/Settings/LicenseSettings';
import LoginSettings from '@/Components/Admin/Settings/LoginSettings';
import TemplateEditor from '@/Components/Admin/Settings/NotificationTemplates';
import PaymentSettings from '@/Components/Admin/Settings/PaymentSettings';
import SecuritySettings from '@/Components/Admin/Settings/SecuritySettings';
import SmsSettings from '@/Components/Admin/Settings/SmsSettings';
import SmsTemplatesManager from '@/Components/Admin/Settings/SmsTemplatesManager';
import SystemToolsSettings from '@/Components/Admin/Settings/SystemToolsSettings';
import ThemeCustomizer from '@/Components/Admin/Settings/ThemeCustomizer';
import QuickAccessSettings from '@/Components/Admin/Settings/QuickAccessSettings';
import TicketSettings from '@/Components/Admin/Settings/TicketSettings';
import LiveChatSettings from '@/Components/Admin/Settings/LiveChatSettings';
import WordPressSettings from '@/Components/Admin/Settings/WordPressSettings';
import DashboardLayout from '@/Layouts/DashboardLayout';
import type { PageProps, User } from '@/types/index';

// Types
interface SettingItem {
    id: number;
    key: string;
    value: string | null;
    group: string;
    type: string;
}

interface NotificationTemplate {
    id: number;
    title_fa: string;
    sms_active: boolean;
    sms_pattern: string;
    database_active: boolean;
    database_message: string;
    email_active: boolean;
    email_subject: string;
    email_body: string;
    email_theme_id: number | null;
    variables: string;
    sms_template_id: number | null;
}

interface EmailTheme {
    id: number;
    name: string;
    content: string;
    styles: string | null;
}

interface SmsTemplate {
    id: number;
    name: string;
    content: string;
    provider_template_id: string | null;
}

interface SettingsProps extends PageProps {
    settings: Record<string, SettingItem[]>;
    notificationTemplates: NotificationTemplate[];
    emailThemes?: EmailTheme[];
    smsTemplates?: SmsTemplate[];
    admins?: User[];
    roles?: {id: number, name: string}[];
    liveChatDepartments?: { id: number; name: string; description: string | null; agent_ids: number[] }[];
}

// Tabs Configuration
const TABS = [
    { id: 'general', label: 'عمومی و سئو', icon: Globe },
    { id: 'modules', label: 'لایسنس و ماژول‌ها', icon: Package },
    { id: 'theme', label: 'شخصی‌سازی ظاهر', icon: Palette },
    { id: 'quick_access', label: 'نوار ابزار دسترسی سریع', icon: SlidersHorizontal },
    { id: 'login', label: 'تنظیمات ورود', icon: UserIcon }, // New Tab
    { id: 'security', label: 'امنیت', icon: Shield },
    { id: 'payment', label: 'تنظیمات درگاه', icon: CreditCard }, // Payment tab
    { id: 'sms', label: 'تنظیمات پیامک', icon: Smartphone },
    { id: 'email', label: 'تنظیمات ایمیل', icon: Mail },
    { id: 'support', label: 'تیکت و پشتیبانی', icon: Headphones },
    { id: 'live_chat', label: 'گفت‌وگوی آنلاین', icon: MessageSquare },
    { id: 'wordpress', label: 'فروشگاه (WordPress)', icon: ShoppingBag },
    { id: 'system_tools', label: 'ابزارهای سیستم', icon: Code },
    { id: 'templates', label: 'تنظیمات رویدادها', icon: BellRing },
];

export default function AdminSettings({ settings, notificationTemplates, emailThemes = [], smsTemplates = [], admins = [], roles = [], liveChatDepartments = [] }: SettingsProps) {
    const { themeSettings, activeTab: serverActiveTab, activeSubTab: serverActiveSubTab, modules } = usePage<PageProps<{ themeSettings: any, activeTab: string, activeSubTab?: string }>>().props;
    const activeTab = serverActiveTab || 'general';
    const [smsSection, setSmsSection] = useState<'settings' | 'templates'>(serverActiveSubTab === 'templates' ? 'templates' : 'settings');
    const [emailSection, setEmailSection] = useState<'settings' | 'templates'>(serverActiveSubTab === 'templates' ? 'templates' : 'settings');

    useEffect(() => {
        const section = serverActiveSubTab === 'templates' ? 'templates' : 'settings';
        setSmsSection(section);
        setEmailSection(section);
    }, [activeTab, serverActiveSubTab]);

    // Helper to extract values safely
    const getSettingValue = (group: string, key: string, defaultVal: any) => {
        const item = settings[group]?.find((s: SettingItem) => s.key === key);
        return item ? item.value : defaultVal;
    };
    const getSettingArray = (group: string, key: string): number[] => {
        const value = getSettingValue(group, key, []);
        if (Array.isArray(value)) return value.map(Number).filter(Number.isFinite);
        if (typeof value !== 'string' || !value.trim()) return [];
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) return parsed.map(Number).filter(Number.isFinite);
        } catch {
            return value.split(',').map(Number).filter(Number.isFinite);
        }
        return [];
    };
    const getSettingStringArray = (group: string, key: string, defaults: string[] = []): string[] => {
        const value = getSettingValue(group, key, defaults);
        if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
        if (typeof value !== 'string' || !value.trim()) return defaults;
        try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed)
                ? parsed.filter((item): item is string => typeof item === 'string')
                : defaults;
        } catch {
            return defaults;
        }
    };

    // Prepare initial form data
    const initialValues = useMemo(() => {
        // Use DB Settings (settings prop) for initial values, NOT active theme (themeSettings)
        // This prevents overwriting System Settings with User Preferences

        return {
        // General & SEO
        site_title: getSettingValue('general', 'site_title', 'Clubinex'),
        site_description: getSettingValue('general', 'site_description', ''),
        meta_keywords: getSettingValue('seo', 'meta_keywords', ''),
        og_image: getSettingValue('seo', 'og_image', null) as File | string | null,
        footer_text: getSettingValue('general', 'footer_text', ''),
        app_name: getSettingValue('general', 'app_name', 'سیستم باشگاه مشتریان (Clubinex)'),
        support_mobile: getSettingValue('general', 'support_mobile', '09196600545'),
        author: getSettingValue('general', 'author', 'علیرضا لباف'),
        app_version: getSettingValue('general', 'app_version', '4.3.0'),
        app_description: getSettingValue('general', 'app_description', 'سیستم یکپارچه باشگاه مشتریان با امکانات گیمیفیکیشن، ثبت سریال محصولات، گردونه شانس، نظرسنجی و مدیریت پیشرفته.'),

        // Theme (Use DB Settings directly)
        primary_color: getSettingValue('theme', 'primary_color', '#0284c7'),
        sidebar_bg: getSettingValue('theme', 'sidebar_bg', '#ffffff'),
        sidebar_text: getSettingValue('theme', 'sidebar_text', '#1f2937'),
        sidebar_hover_bg: getSettingValue('theme', 'sidebar_hover_bg', 'rgba(0,0,0,0.05)'),
        sidebar_hover_text: getSettingValue('theme', 'sidebar_hover_text', '#1f2937'),
        sidebar_texture: getSettingValue('theme', 'sidebar_texture', 'none'),
        header_bg: getSettingValue('theme', 'header_bg', 'rgba(255,255,255,0.8)'),
        radius_size: getSettingValue('theme', 'radius_size', '0.75rem'),
        card_style: getSettingValue('theme', 'card_style', 'default'),
        card_shadow: getSettingValue('theme', 'card_shadow', 'sm'),
        card_opacity: getSettingValue('theme', 'card_opacity', '1'),
        sidebar_collapsed: getSettingValue('theme', 'sidebar_collapsed', '0') === '1',
        quick_access_items: getSettingStringArray('theme', 'quick_access_items', ['dashboard', 'users', 'tickets', 'live-chat', 'settings']),

        reset_personal_theme: false, // Do not reset by default
        logo_url: getSettingValue('theme', 'logo_url', null) as File | string | null,
        favicon_url: getSettingValue('theme', 'favicon_url', null) as File | string | null,

        // Login Settings
        login_theme: getSettingValue('login', 'login_theme', 'classic'),
        login_layout_reversed: getSettingValue('login', 'login_layout_reversed', '0') === '1',
        login_left_bg_type: getSettingValue('login', 'login_left_bg_type', 'random'),
        login_left_image: getSettingValue('login', 'login_left_image', null) as File | string | null,
        login_left_color: getSettingValue('login', 'login_left_color', '#f3f4f6'),
        login_left_gradient: getSettingValue('login', 'login_left_gradient', ''),
        login_right_bg_type: getSettingValue('login', 'login_right_bg_type', 'color'),
        login_right_image: getSettingValue('login', 'login_right_image', null) as File | string | null,
        login_right_color: getSettingValue('login', 'login_right_color', '#ffffff'),
        login_right_gradient: getSettingValue('login', 'login_right_gradient', ''),
        login_title: getSettingValue('login', 'login_title', 'خوش آمدید'),
        login_subtitle: getSettingValue('login', 'login_subtitle', 'به حساب کاربری خود وارد شوید'),
        login_copyright: getSettingValue('login', 'login_copyright', '© 2024 تمامی حقوق محفوظ است.'),
        login_slogan_title: getSettingValue('login', 'login_slogan_title', 'آینده وفاداری'),
        login_slogan_text: getSettingValue('login', 'login_slogan_text', 'با پیوستن به باشگاه مشتریان ما، دنیایی از امکانات و جوایز را تجربه کنید.'),
        login_logo: getSettingValue('login', 'login_logo', null) as File | string | null,
        login_title_color: getSettingValue('login', 'login_title_color', '#111827'),
        login_subtitle_color: getSettingValue('login', 'login_subtitle_color', '#6b7280'),
        login_slogan_color: getSettingValue('login', 'login_slogan_color', '#ffffff'),
        login_copyright_color: getSettingValue('login', 'login_copyright_color', '#9ca3af'),
        login_btn_bg: getSettingValue('login', 'login_btn_bg', '#0284c7'),
        login_btn_text: getSettingValue('login', 'login_btn_text', '#ffffff'),
        login_card_bg: getSettingValue('login', 'login_card_bg', '#ffffff'),
        login_tab_active_bg: getSettingValue('login', 'login_tab_active_bg', '#0284c7'),
        login_tab_active_text: getSettingValue('login', 'login_tab_active_text', '#ffffff'),
        login_tab_inactive_text: getSettingValue('login', 'login_tab_inactive_text', '#6b7280'),
        login_tab_container_bg: getSettingValue('login', 'login_tab_container_bg', '#f9fafb'),
        login_card_glass: getSettingValue('login', 'login_card_glass', '0') === '1' || getSettingValue('login', 'login_card_glass', '0') === 'true',

        // Contact & Social
        admin_mobile: getSettingValue('contact', 'admin_mobile', ''),
        support_email: getSettingValue('contact', 'support_email', ''),
        address: getSettingValue('contact', 'address', ''),
        instagram: getSettingValue('social', 'instagram', ''),
        telegram: getSettingValue('social', 'telegram', ''),
        whatsapp: getSettingValue('social', 'whatsapp', ''),
        linkedin: getSettingValue('social', 'linkedin', ''),
        live_chat_icon_size: getSettingValue('live_chat', 'live_chat_icon_size', '56'),
        live_chat_position: getSettingValue('live_chat', 'live_chat_position', 'bottom-left'),
        live_chat_horizontal_offset: getSettingValue('live_chat', 'live_chat_horizontal_offset', '20'),

        // Payment & Finance
        payment_gateway: getSettingValue('payment', 'payment_gateway', 'zarinpal'),
        payment_merchant_id: getSettingValue('payment', 'payment_merchant_id', ''),
        payment_username: getSettingValue('payment', 'payment_username', ''),
        payment_password: getSettingValue('payment', 'payment_password', ''),
        payment_api_key: getSettingValue('payment', 'payment_api_key', ''),
        payment_sandbox: getSettingValue('payment', 'payment_sandbox', '1') === '1' || getSettingValue('payment', 'payment_sandbox', '0') === 'true',
        currency: getSettingValue('finance', 'currency', 'تومان'),
        point_to_currency_rate: getSettingValue('finance', 'point_to_currency_rate', '100'),
        allow_points_to_wallet: getSettingValue('finance', 'allow_points_to_wallet', '1') === '1' || getSettingValue('finance', 'allow_points_to_wallet', '1') === 'true',
        allow_wallet_to_points: getSettingValue('finance', 'allow_wallet_to_points', '1') === '1' || getSettingValue('finance', 'allow_wallet_to_points', '1') === 'true',

        // SMS & Email
        sms_provider: getSettingValue('sms', 'sms_provider', 'kavenegar'),
        sms_sender: getSettingValue('sms', 'sms_sender', ''),
        sms_api_key: getSettingValue('sms', 'sms_api_key', ''),
        sms_username: getSettingValue('sms', 'sms_username', ''),
        sms_password: getSettingValue('sms', 'sms_password', ''),
        resend_interval: getSettingValue('sms', 'resend_interval', '120'),
        sms_ir_template_id: getSettingValue('sms', 'sms_ir_template_id', ''),
        sms_ir_parameter_name: getSettingValue('sms', 'sms_ir_parameter_name', 'Code'),
        mail_host: getSettingValue('email', 'mail_host', ''),
        mail_port: getSettingValue('email', 'mail_port', ''),
        mail_username: getSettingValue('email', 'mail_username', ''),
        mail_password: getSettingValue('email', 'mail_password', ''),
        mail_from_address: getSettingValue('email', 'mail_from_address', ''),
        mail_from_name: getSettingValue('email', 'mail_from_name', ''),

        // Wordpress
        wp_url: getSettingValue('wordpress', 'wp_url', ''),
        wp_consumer_key: getSettingValue('wordpress', 'wp_consumer_key', ''),
        wp_consumer_secret: getSettingValue('wordpress', 'wp_consumer_secret', ''),

        // Support
        ticket_auto_close_hours: getSettingValue('support', 'ticket_auto_close_hours', ''),
        support_agents: getSettingArray('support', 'support_agents'),
        live_chat_enabled: getSettingValue('live_chat', 'live_chat_enabled', '1') === '1' || getSettingValue('live_chat', 'live_chat_enabled', '1') === 'true',
        live_chat_schedule: getSettingValue('live_chat', 'live_chat_schedule', {
            weekly: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(day => [
                day,
                {
                    enabled: String(getSettingValue('live_chat', 'live_chat_available_days', '0,1,2,3,4,5,6')).split(',').includes(String(day)),
                    start: getSettingValue('live_chat', 'live_chat_start_time', '09:00'),
                    end: getSettingValue('live_chat', 'live_chat_end_time', '17:00'),
                },
            ])),
            holidays: [],
        }),
        live_chat_title: getSettingValue('live_chat', 'live_chat_title', 'گفت‌وگوی آنلاین'),
        live_chat_welcome: getSettingValue('live_chat', 'live_chat_welcome', 'سلام! چطور می‌توانیم کمکتان کنیم؟'),
        live_chat_offline_message: getSettingValue('live_chat', 'live_chat_offline_message', 'در حال حاضر پاسخ‌گو آنلاین نیست؛ پیام شما ثبت می‌شود.'),
        live_chat_icon: getSettingValue('live_chat', 'live_chat_icon', 'bubble'),
        live_chat_hours_enabled: getSettingValue('live_chat', 'live_chat_hours_enabled', '0') === '1' || getSettingValue('live_chat', 'live_chat_hours_enabled', '0') === 'true',
        live_chat_start_time: getSettingValue('live_chat', 'live_chat_start_time', '09:00'),
        live_chat_end_time: getSettingValue('live_chat', 'live_chat_end_time', '17:00'),
        live_chat_available_days: getSettingValue('live_chat', 'live_chat_available_days', '0,1,2,3,4,5,6'),
        live_chat_max_file_size_mb: getSettingValue('live_chat', 'live_chat_max_file_size_mb', '10'),
        live_chat_allowed_extensions: getSettingValue('live_chat', 'live_chat_allowed_extensions', 'jpg,jpeg,png,webp,gif,pdf,txt,doc,docx,xls,xlsx'),
        live_chat_sla_enabled: ['1', 'true'].includes(String(getSettingValue('live_chat', 'live_chat_sla_enabled', '1'))),
        live_chat_sla_business_hours_only: ['1', 'true'].includes(String(getSettingValue('live_chat', 'live_chat_sla_business_hours_only', '1'))),
        live_chat_sla_first_response_minutes: getSettingValue('live_chat', 'live_chat_sla_first_response_minutes', '10'),
        live_chat_sla_resolution_hours: getSettingValue('live_chat', 'live_chat_sla_resolution_hours', '24'),
        live_chat_sla_warning_percent: getSettingValue('live_chat', 'live_chat_sla_warning_percent', '80'),
        live_chat_auto_assignment_enabled: ['1', 'true'].includes(String(getSettingValue('live_chat', 'live_chat_auto_assignment_enabled', '1'))),
        live_chat_assignment_strategy: getSettingValue('live_chat', 'live_chat_assignment_strategy', 'least_active'),
        live_chat_internal_notes_enabled: ['1', 'true'].includes(String(getSettingValue('live_chat', 'live_chat_internal_notes_enabled', '1'))),
        live_chat_saved_replies: getSettingValue('live_chat', 'live_chat_saved_replies', '[]'),

        // Security
        max_login_attempts: getSettingValue('security', 'max_login_attempts', '5'),
        lockout_time: getSettingValue('security', 'lockout_time', '60'),
        session_timeout: getSettingValue('security', 'session_timeout', '30'),
        captcha_enabled: getSettingValue('security', 'captcha_enabled', '0') === '1' || getSettingValue('security', 'captcha_enabled', '0') === 'true',
        default_role: getSettingValue('security', 'default_role', 'user'),

        // Modules
        enable_clubs: getSettingValue('modules', 'enable_clubs', '1') === '1' || getSettingValue('modules', 'enable_clubs', '1') === 'true',
        enable_lucky_wheel: getSettingValue('modules', 'enable_lucky_wheel', '1') === '1' || getSettingValue('modules', 'enable_lucky_wheel', '1') === 'true',
        enable_products: getSettingValue('modules', 'enable_products', '1') === '1' || getSettingValue('modules', 'enable_products', '1') === 'true',
        enable_rewards: getSettingValue('modules', 'enable_rewards', '1') === '1' || getSettingValue('modules', 'enable_rewards', '1') === 'true',
        enable_wallet: getSettingValue('modules', 'enable_wallet', '1') === '1' || getSettingValue('modules', 'enable_wallet', '1') === 'true',
        enable_referrals: getSettingValue('modules', 'enable_referrals', '1') === '1' || getSettingValue('modules', 'enable_referrals', '1') === 'true',
        enable_surveys: getSettingValue('modules', 'enable_surveys', '1') === '1' || getSettingValue('modules', 'enable_surveys', '1') === 'true',
        enable_tickets: getSettingValue('modules', 'enable_tickets', '1') === '1' || getSettingValue('modules', 'enable_tickets', '1') === 'true',
        enable_reports: getSettingValue('modules', 'enable_reports', '1') === '1' || getSettingValue('modules', 'enable_reports', '1') === 'true',
        enable_live_chat: getSettingValue('modules', 'enable_live_chat', '1') === '1' || getSettingValue('modules', 'enable_live_chat', '1') === 'true',
        enable_live_chat_departments: getSettingValue('modules', 'enable_live_chat_departments', '1') === '1' || getSettingValue('modules', 'enable_live_chat_departments', '1') === 'true',
    };
    }, [settings, themeSettings]);

    // Define fields per tab to prevent overwriting unrelated settings
    const TAB_FIELDS: Record<string, string[]> = {
        general: ['site_title', 'site_description', 'footer_text', 'meta_keywords', 'og_image', 'app_name', 'support_mobile', 'author', 'app_version', 'app_description', 'admin_mobile', 'support_email', 'address', 'instagram', 'telegram', 'whatsapp', 'linkedin'],
        modules: ['license_key', 'enable_clubs', 'enable_lucky_wheel', 'enable_products', 'enable_rewards', 'enable_wallet', 'enable_referrals', 'enable_surveys', 'enable_tickets', 'enable_reports', 'enable_live_chat', 'enable_live_chat_departments'],
        theme: ['primary_color', 'sidebar_bg', 'sidebar_text', 'sidebar_hover_bg', 'sidebar_hover_text', 'sidebar_texture', 'header_bg', 'radius_size', 'card_style', 'card_shadow', 'card_opacity', 'sidebar_collapsed', 'reset_personal_theme', 'logo_url', 'favicon_url'],
        quick_access: ['quick_access_items'],
        login: ['login_theme', 'login_layout_reversed', 'login_left_bg_type', 'login_left_image', 'login_left_color', 'login_left_gradient', 'login_right_bg_type', 'login_right_image', 'login_right_color', 'login_right_gradient', 'login_title', 'login_subtitle', 'login_copyright', 'login_slogan_title', 'login_slogan_text', 'login_logo', 'login_title_color', 'login_subtitle_color', 'login_slogan_color', 'login_copyright_color', 'login_btn_bg', 'login_btn_text', 'login_card_bg', 'login_tab_active_bg', 'login_tab_active_text', 'login_tab_inactive_text', 'login_tab_container_bg', 'login_card_glass'],
        payment: ['payment_gateway', 'payment_merchant_id', 'payment_username', 'payment_password', 'payment_api_key', 'payment_sandbox', 'currency', 'point_to_currency_rate', 'allow_points_to_wallet', 'allow_wallet_to_points'],
        sms: ['sms_provider', 'sms_sender', 'sms_api_key', 'sms_username', 'sms_password', 'resend_interval', 'sms_ir_template_id', 'sms_ir_parameter_name'],
        email: ['mail_host', 'mail_port', 'mail_username', 'mail_password', 'mail_from_address', 'mail_from_name'],
        wordpress: ['wp_url', 'wp_consumer_key', 'wp_consumer_secret'],
        support: ['ticket_auto_close_hours', 'support_agents'],
        live_chat: ['live_chat_enabled', 'live_chat_title', 'live_chat_welcome', 'live_chat_offline_message', 'live_chat_icon', 'live_chat_icon_size', 'live_chat_position', 'live_chat_horizontal_offset', 'live_chat_hours_enabled', 'live_chat_start_time', 'live_chat_end_time', 'live_chat_available_days', 'live_chat_schedule', 'live_chat_max_file_size_mb', 'live_chat_allowed_extensions', 'live_chat_sla_enabled', 'live_chat_sla_business_hours_only', 'live_chat_sla_first_response_minutes', 'live_chat_sla_resolution_hours', 'live_chat_sla_warning_percent', 'live_chat_auto_assignment_enabled', 'live_chat_assignment_strategy', 'live_chat_internal_notes_enabled', 'live_chat_saved_replies', 'support_agents'],
        security: ['max_login_attempts', 'lockout_time', 'session_timeout', 'captcha_enabled', 'default_role'],
    };

    const { data, setData } = useForm(initialValues);

    // Helper: Build FormData from active tab fields to ensure file objects are sent correctly
    const buildTabFormData = (): FormData => {
        const fieldsToSubmit = TAB_FIELDS[activeTab] || [];
        const formData = new FormData();
        formData.append('_method', 'POST');

        fieldsToSubmit.forEach(field => {
            // @ts-ignore
            if (data[field] !== undefined) {
                // @ts-ignore
                const val = data[field];
                if (val instanceof File) {
                    formData.append(field, val);
                } else if (val !== null && typeof val === 'object') {
                    formData.append(field, JSON.stringify(val));
                } else if (typeof val === 'boolean') {
                    formData.append(field, val ? '1' : '0');
                } else if (val !== null && val !== undefined) {
                    formData.append(field, String(val));
                }
            }
        });
        return formData;
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        // Build a FormData directly to ensure file objects are sent correctly
        const formData = buildTabFormData();

        router.post(route('admin.settings.update'), formData as any, {
            preserveScroll: true,
            onSuccess: () => {
                // Apply theme settings immediately only if on theme tab
                if (activeTab === 'theme') {
                    const root = document.documentElement;
                    root.style.setProperty('--header-bg', String(data.header_bg));
                    root.style.setProperty('--sidebar-bg', String(data.sidebar_bg));
                    root.style.setProperty('--sidebar-text', String(data.sidebar_text));
                    root.style.setProperty('--sidebar-texture', String(data.sidebar_texture));
                    root.style.setProperty('--radius-xl', String(data.radius_size));
                    root.style.setProperty('--radius-2xl', `calc(${data.radius_size} + 0.25rem)`);
                    root.style.setProperty('--card-opacity', String(data.card_opacity));

                    document.body.setAttribute('data-card-style', String(data.card_style));
                    document.body.setAttribute('data-card-shadow', String(data.card_shadow));

                    // Re-calculate primary colors if needed (simplified here, ideally import utils)
                    root.style.setProperty('--color-primary-500', String(data.primary_color));
                }
            }
        });
    };

    const handleFileChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            // @ts-ignore
            setData(key, e.target.files[0]);
        }
    };

    const handleSettingChange = (key: string, value: any) => {
        // @ts-ignore
        setData(key, value);
    };

    return (
        <DashboardLayout breadcrumbs={[{ label: 'تنظیمات سیستم' }]}>
            <Head title="تنظیمات سیستم" />

            <div className="flex flex-col lg:flex-row gap-6">

                {/* Main Content Area */}
                <div className="flex-1 card-base p-6 min-h-[600px]">

                    {activeTab === 'theme' ? (
                        <ThemeCustomizer data={data} setData={setData} submit={submit} handleFileChange={handleFileChange} />
                    ) : activeTab === 'quick_access' ? (
                        <QuickAccessSettings data={data} setData={setData} submit={submit} />
                    ) : activeTab === 'templates' ? (
                        <TemplateEditor templates={notificationTemplates} emailThemes={emailThemes} smsTemplates={smsTemplates} />
                    ) : activeTab === 'sms' ? (
                        <div className="space-y-6">
                            <div className="flex gap-2 border-b border-gray-100 pb-3">
                                <button type="button" onClick={() => setSmsSection('settings')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${smsSection === 'settings' ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-50'}`}>تنظیمات درگاه</button>
                                <button type="button" onClick={() => setSmsSection('templates')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${smsSection === 'templates' ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-50'}`}>قالب‌های پیامک</button>
                            </div>
                            {smsSection === 'templates' ? (
                                <SmsTemplatesManager templates={smsTemplates} />
                            ) : (
                                <form onSubmit={submit} className="space-y-6">
                                    <SmsSettings data={data} setData={handleSettingChange} />
                                    <div className="flex justify-end border-t border-gray-100 pt-5">
                                        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-3 font-bold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"><Save size={18} />ذخیره تغییرات</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    ) : activeTab === 'email' ? (
                        <div className="space-y-6">
                            <div className="flex gap-2 border-b border-gray-100 pb-3">
                                <button type="button" onClick={() => setEmailSection('settings')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${emailSection === 'settings' ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-50'}`}>تنظیمات SMTP</button>
                                <button type="button" onClick={() => setEmailSection('templates')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${emailSection === 'templates' ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-50'}`}>قالب‌های ایمیل</button>
                            </div>
                            {emailSection === 'templates' ? (
                                <EmailThemesManager themes={emailThemes} />
                            ) : (
                                <form onSubmit={submit} className="space-y-6">
                                    <EmailSettings data={data} setData={handleSettingChange} emailThemes={emailThemes} />
                                    <div className="flex justify-end border-t border-gray-100 pt-5">
                                        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-3 font-bold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"><Save size={18} />ذخیره تغییرات</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-6" encType="multipart/form-data">

                            {activeTab === 'security' && (
                                <SecuritySettings data={data} setData={setData} roles={roles} />
                            )}

                            {activeTab === 'general' && (
                                <GeneralSettings data={data} setData={handleSettingChange} />
                            )}

                            {activeTab === 'modules' && (
                                <LicenseSettings data={data} setData={handleSettingChange} />
                            )}

                            {activeTab === 'login' && (
                                <LoginSettings data={data} setData={handleSettingChange} />
                            )}

                            {activeTab === 'payment' && (
                                <PaymentSettings data={data} setData={handleSettingChange} />
                            )}

                            {activeTab === 'support' && (
                                <TicketSettings data={data} setData={setData} admins={admins} />
                            )}

                            {activeTab === 'live_chat' && (
                                <LiveChatSettings data={data} setData={handleSettingChange} admins={admins} departments={liveChatDepartments} departmentModuleEnabled={Boolean(modules?.enable_live_chat_departments)} />
                            )}

                            {activeTab === 'wordpress' && (
                                <WordPressSettings data={data} setData={handleSettingChange} />
                            )}

                            {activeTab === 'system_tools' && (
                                <SystemToolsSettings />
                            )}

                            {activeTab !== 'system_tools' && (
                                <div className="pt-6 border-t border-gray-100 flex justify-end sticky bottom-0 bg-white pb-2 z-10">
                                    <button type="submit" className="bg-primary-600 text-white px-8 py-3 rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-500/30 flex items-center gap-2 transition font-bold transform hover:-translate-y-0.5">
                                        <Save size={18} />
                                        ذخیره تغییرات
                                    </button>
                                </div>
                            )}
                        </form>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
