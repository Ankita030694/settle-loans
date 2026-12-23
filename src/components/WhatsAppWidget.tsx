'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { WHATSAPP_NUMBER } from '@/lib/whatsapp';

/*
 * WhatsApp glyph inlined (was FontAwesome faWhatsapp, which pulled the FontAwesome runtime into every page).
 * Path from Font Awesome Free 7 brands - https://fontawesome.com/license/free (Icons: CC BY 4.0).
 */
function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 448 512" className="h-[30px] w-[30px]" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M380.9 97.1c-41.9-42-97.7-65.1-157-65.1-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480 117.7 449.1c32.4 17.7 68.9 27 106.1 27l.1 0c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1s56.2 81.2 56.1 130.5c0 101.8-84.9 184.6-186.6 184.6zM325.1 300.5c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8s-14.3 18-17.6 21.8c-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7s-12.5-30.1-17.1-41.2c-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2s-9.7 1.4-14.8 6.9c-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4s4.6-24.1 3.2-26.4c-1.3-2.5-5-3.9-10.5-6.6z" />
    </svg>
  );
}

const WhatsAppWidget: React.FC = () => {
  const pathname = usePathname();
  // Shared WATI number; WhatsAppLinkTagger adds the page tag when window.open runs
  const phoneNumber = WHATSAPP_NUMBER;
  const message = 'I want to settle my loans';

  // Hidden on the help form and My request: on a phone it covers the form's own buttons.
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/get-help') || pathname?.startsWith('/my-request')) {
    return null;
  }

  const handleClick = () => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  // bottom-[88px]: sits above the reCAPTCHA v3 badge (fixed bottom-right, 14-74px from the bottom once
  // it loads) and above the mobile "Jump To" bar of TableOfContents, instead of overlapping them.
  return (
    <button
      onClick={handleClick}
      className="fixed bottom-[88px] right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer group"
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
