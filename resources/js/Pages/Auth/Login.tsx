import { usePage } from '@inertiajs/react';
import React, { useState, Suspense, lazy } from 'react';
import { useThemeSystem } from '@/Hooks/useThemeSystem';

const ClassicLogin = lazy(() => import('./ClassicLogin'));
const ModernLogin = lazy(() => import('./ModernLogin'));
const MinimalLogin = lazy(() => import('./MinimalLogin'));

interface LoginProps {
    settings: any;
    captchaUrl: string | null;
}

export default function Login({ settings, captchaUrl: initialCaptchaUrl }: LoginProps) {
    const { themeSettings } = usePage<any>().props;
    useThemeSystem(themeSettings);

    const [mode, setMode] = useState<'mobile' | 'email' | 'register'>('mobile');
    const [captchaUrl, setCaptchaUrl] = useState<string | null>(initialCaptchaUrl);

    const refreshCaptcha = () => {
        // Only refresh if captcha is enabled
        const isCaptchaEnabled = settings.captcha_enabled === '1' || settings.captcha_enabled === true;
        if (isCaptchaEnabled) {
            setCaptchaUrl(`/captcha/flat?${Math.random()}`);
        }
    };

    // Determine which theme to render
    const theme = settings.login_theme || 'modern';

    const commonProps = {
        mode,
        setMode,
        captchaUrl,
        refreshCaptcha,
        settings
    };
    const loginStyle: React.CSSProperties & {
        '--login-button-bg': string;
        '--login-button-text': string;
    } = {
        '--login-button-bg': settings.login_btn_bg || '#0284c7',
        '--login-button-text': settings.login_btn_text || '#ffffff',
    };

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>}>
            <div className="login-theme" style={loginStyle}>
                <style>{`.login-theme .login-submit{background-color:var(--login-button-bg);color:var(--login-button-text)}.login-theme .login-submit:hover{filter:brightness(.94)}`}</style>
                {theme === 'modern' ? <ModernLogin {...commonProps} /> :
                 theme === 'minimal' ? <MinimalLogin {...commonProps} /> :
                 <ClassicLogin {...commonProps} />}
            </div>
        </Suspense>
    );
}
