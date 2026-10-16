import clsx from 'clsx';
import { Hexagon, Sparkles } from 'lucide-react';
import React from 'react';
import MarqueeText from '../MarqueeText';

interface Props {
    siteName?: string;
    siteLogo?: string | null;
    siteVersion?: string;
}

export default function SidebarHeader({ siteName = 'Clubinex', siteLogo, siteVersion }: Props) {
    return (
        <div
            className={clsx(
                "h-16 flex items-center shrink-0 transition-all duration-300 relative border-b",
                "justify-between px-4"
            )}
            style={{ borderColor: 'color-mix(in srgb, var(--sidebar-text), transparent 85%)' }}
        >
            {/* Logo Area */}
            <div className={clsx(
                "flex items-center gap-2.5 overflow-hidden transition-all duration-300 group flex-1 min-w-0 pr-1",
                "opacity-100"
            )}>
                <div className="relative shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-500/30 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                        {siteLogo ? (
                            <img src={siteLogo} alt="Logo" className="w-full h-full object-contain p-1.5" />
                        ) : (
                            <Hexagon size={22} fill="currentColor" />
                        )}
                    </div>
                    {/* نشان ویژه */}
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center animate-pulse">
                        <Sparkles size={8} className="text-white" />
                    </div>
                </div>

                <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                    <span className="font-extrabold text-[16px] tracking-tight block w-full" style={{ color: 'var(--sidebar-text)' }}>
                        <MarqueeText>{siteName}</MarqueeText>
                    </span>
                    <div className="flex items-center gap-1 mt-0.5 shrink-0">
                        <span
                            className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white shrink-0"
                        >
                            PRO
                        </span>
                        <span className="text-[8px] opacity-40 shrink-0" style={{ color: 'var(--sidebar-text)' }}>{siteVersion}</span>
                    </div>
                </div>
            </div>

        </div>
    );
}
