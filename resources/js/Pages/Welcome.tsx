import { Head } from '@inertiajs/react';
import React from 'react';
import { usePage } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import LandingCTA from './Welcome/Partials/LandingCTA';
import LandingFeatures from './Welcome/Partials/LandingFeatures';
import LandingHero from './Welcome/Partials/LandingHero';
import LiveChatWidget from '@/Components/LiveChatWidget';
import type { SliderSettings } from '@/Components/Slider/types';
import type { PageProps } from '@/types';

interface SeoData {
    title: string;
    description: string;
}

interface WelcomeProps {
    seo: SeoData;
    slider: SliderSettings | null;
}

interface SiteBrand {
    name?: string | null;
}

export default function Welcome({ seo, slider }: WelcomeProps) {
    const { site } = usePage<PageProps & { site?: SiteBrand }>().props;
    const brandName = site?.name?.trim() || 'Clubinex';
    const title = seo?.title?.trim() || `باشگاه مشتریان ${brandName}`;
    const description =
        seo?.description?.trim() ||
        'تجربه‌ای یکپارچه برای شناخت بهتر مشتریان، ساخت ارتباط ماندگار و پاداش دادن به همراهی آن‌ها.';

    return (
        <GuestLayout>
            <Head>
                <title>{title}</title>
                <meta name="description" content={description} />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta name="theme-color" content="#4f46e5" />
            </Head>

            <LandingHero
                brandName={brandName}
                title={title}
                description={description}
                slider={slider}
            />
            <LandingFeatures brandName={brandName} />
            <LandingCTA brandName={brandName} />
            <LiveChatWidget />
        </GuestLayout>
    );
}
