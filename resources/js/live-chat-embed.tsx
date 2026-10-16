import '../css/app.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import LiveChatWidget from './Components/LiveChatWidget';

document.querySelectorAll<HTMLElement>('[data-clubinex-live-chat]').forEach(element => {
    if (element.dataset.mounted === 'true') return;
    element.dataset.mounted = 'true';
    createRoot(element).render(<LiveChatWidget />);
});
