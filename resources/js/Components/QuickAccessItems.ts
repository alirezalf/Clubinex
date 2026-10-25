import {
    Activity,
    Award,
    BarChart3,
    Bell,
    BellRing,
    ClipboardCheck,
    ClipboardList,
    CreditCard,
    Dna,
    FileText,
    Gift,
    Globe,
    Headphones,
    LayoutDashboard,
    Mail,
    MessageSquare,
    Package,
    Palette,
    Shield,
    ShoppingBag,
    ShoppingCart,
    SlidersHorizontal,
    Smartphone,
    Tags,
    UserRound,
    Users,
    Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface QuickAccessItem {
    id: string;
    label: string;
    href: string;
    icon: LucideIcon;
    module?: string;
    permission?: string;
    adminOnly?: boolean;
}

export const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
    { id: 'dashboard', label: 'داشبورد', href: route('dashboard'), icon: LayoutDashboard, adminOnly: true },
    { id: 'users', label: 'کاربران', href: route('admin.users'), icon: Users, adminOnly: true },
    { id: 'roles', label: 'دسترسی‌ها', href: route('admin.roles.index'), icon: Shield, adminOnly: true },
    { id: 'categories', label: 'دسته‌بندی‌ها', href: route('admin.categories.index'), icon: Tags, adminOnly: true },
    { id: 'tickets', label: 'تیکت‌ها', href: route('admin.tickets.index'), icon: Headphones, module: 'enable_tickets', adminOnly: true },
    { id: 'live-chat', label: 'چت زنده', href: route('admin.live-chat.index'), icon: MessageSquare, module: 'enable_live_chat', permission: 'live_chat.view', adminOnly: true },
    { id: 'products', label: 'محصولات', href: route('admin.products.index', { tab: 'inventory' }), icon: Package, module: 'enable_products', adminOnly: true },
    { id: 'product-requests', label: 'درخواست محصولات', href: route('admin.products.index', { tab: 'registrations' }), icon: ClipboardCheck, module: 'enable_products', adminOnly: true },
    { id: 'rewards', label: 'جوایز', href: route('admin.rewards.index', { tab: 'list' }), icon: ShoppingBag, module: 'enable_rewards', adminOnly: true },
    { id: 'redemptions', label: 'درخواست جوایز', href: route('admin.rewards.index', { tab: 'redemptions' }), icon: Gift, module: 'enable_rewards', adminOnly: true },
    { id: 'club-settings', label: 'تنظیمات باشگاه', href: route('admin.club.settings'), icon: Award, module: 'enable_clubs', adminOnly: true },
    { id: 'lucky-wheel', label: 'گردونه شانس', href: route('admin.gamification.index', { tab: 'wheel' }), icon: Dna, module: 'enable_lucky_wheel', adminOnly: true },
    { id: 'surveys', label: 'نظرسنجی‌ها', href: route('admin.gamification.index', { tab: 'surveys' }), icon: ClipboardList, module: 'enable_surveys', adminOnly: true },
    { id: 'reports', label: 'گزارش‌ها', href: route('admin.reports.index', { tab: 'users' }), icon: BarChart3, module: 'enable_reports', adminOnly: true },
    { id: 'report-transactions', label: 'گزارش تراکنش‌ها', href: route('admin.reports.index', { tab: 'transactions' }), icon: Activity, module: 'enable_reports', adminOnly: true },
    { id: 'report-orders', label: 'گزارش سفارش‌ها', href: route('admin.reports.index', { tab: 'redemptions' }), icon: ShoppingCart, module: 'enable_reports', adminOnly: true },
    { id: 'report-users', label: 'گزارش کاربران', href: route('admin.reports.index', { tab: 'users' }), icon: Users, module: 'enable_reports', adminOnly: true },
    { id: 'report-products', label: 'گزارش محصولات', href: route('admin.reports.index', { tab: 'products' }), icon: Package, module: 'enable_reports', adminOnly: true },
    { id: 'report-surveys', label: 'گزارش نظرسنجی‌ها', href: route('admin.reports.index', { tab: 'surveys' }), icon: ClipboardList, module: 'enable_reports', adminOnly: true },
    { id: 'reports-advanced', label: 'گزارش‌های پیشرفته', href: route('admin.reports.dynamic'), icon: BarChart3, module: 'enable_reports', adminOnly: true },
    { id: 'notifications', label: 'ارسال اعلان', href: route('admin.notifications.send', { tab: 'send' }), icon: Bell, adminOnly: true },
    { id: 'notification-history', label: 'تاریخچه اعلان‌ها', href: route('admin.notifications.send', { tab: 'history' }), icon: FileText, adminOnly: true },
    { id: 'settings', label: 'تنظیمات', href: route('admin.settings'), icon: Zap, adminOnly: true },
    { id: 'settings-general', label: 'تنظیمات عمومی و سئو', href: route('admin.settings', { tab: 'general' }), icon: Globe, adminOnly: true },
    { id: 'settings-modules', label: 'لایسنس و ماژول‌ها', href: route('admin.settings', { tab: 'modules' }), icon: Package, adminOnly: true },
    { id: 'settings-theme', label: 'ظاهر و تم', href: route('admin.settings', { tab: 'theme' }), icon: Palette, adminOnly: true },
    { id: 'settings-quick-access', label: 'تنظیم نوار ابزار', href: route('admin.settings', { tab: 'quick_access' }), icon: SlidersHorizontal, adminOnly: true },
    { id: 'settings-login', label: 'تنظیمات ورود', href: route('admin.settings', { tab: 'login' }), icon: UserRound, adminOnly: true },
    { id: 'settings-security', label: 'تنظیمات امنیت', href: route('admin.settings', { tab: 'security' }), icon: Shield, adminOnly: true },
    { id: 'settings-payment', label: 'تنظیمات درگاه', href: route('admin.settings', { tab: 'payment' }), icon: CreditCard, adminOnly: true },
    { id: 'settings-sms', label: 'تنظیمات پیامک', href: route('admin.settings', { tab: 'sms' }), icon: Smartphone, adminOnly: true },
    { id: 'settings-email', label: 'تنظیمات ایمیل', href: route('admin.settings', { tab: 'email' }), icon: Mail, adminOnly: true },
    { id: 'settings-support', label: 'تنظیمات تیکت و پشتیبانی', href: route('admin.settings', { tab: 'support' }), icon: Headphones, adminOnly: true },
    { id: 'settings-live-chat', label: 'تنظیمات گفت‌وگوی زنده', href: route('admin.settings', { tab: 'live_chat' }), icon: MessageSquare, module: 'enable_live_chat', adminOnly: true },
    { id: 'settings-wordpress', label: 'تنظیمات فروشگاه', href: route('admin.settings', { tab: 'wordpress' }), icon: ShoppingCart, adminOnly: true },
    { id: 'settings-system-tools', label: 'ابزارهای سیستم', href: route('admin.settings', { tab: 'system_tools' }), icon: Zap, adminOnly: true },
    { id: 'settings-events', label: 'تنظیمات رویدادها', href: route('admin.settings', { tab: 'templates' }), icon: BellRing, adminOnly: true },
    { id: 'logs', label: 'لاگ‌ها', href: route('admin.logs'), icon: FileText, adminOnly: true },
    { id: 'sliders', label: 'اسلایدرها', href: route('admin.sliders.index'), icon: SlidersHorizontal, adminOnly: true },
];
