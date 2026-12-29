'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { WHATSAPP_HREF } from '@/lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

const WhatsAppWidget: React.FC = () => {
  const pathname = usePathname();

  // Hidden on the help form and My request: on a phone it covers the form's own buttons.
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/get-help') || pathname?.startsWith('/my-request')) {
    return null;
  }

  // WhatsAppLinkTagger adds the page tag when window.open runs.
  const handleClick = () => { window.open(WHATSAPP_HREF, '_blank'); };

  // In the bottom-right corner on every page (owner, 2026-12-29). The reCAPTCHA badge sits above it (globals.css)
  // and the "Jump To" bar of TableOfContents leaves the corner free.
  return (
    <button
      onClick={handleClick}
      className="fixed bottom-5 right-5 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer group"
      aria-label="Chat with us on WhatsApp"
    >
      <WhatsAppIcon />

      {/* Tooltip */}
      <span className="absolute right-16 bg-white text-gray-800 text-sm font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-gray-100">
        Chat with us
      </span>
    </button>
  );
};

export default WhatsAppWidget;
