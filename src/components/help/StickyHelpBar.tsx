"use client";

/**
 * Phones only: a "Get free help" button that stays at the bottom of the screen while no help form is in
 * view (the forms are marked with data-help-start). It opens /get-help and notes the page, like the old
 * Home banner did. It leaves the bottom-right corner free for the WhatsApp button and the reCAPTCHA badge.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { rememberEntry } from "@/lib/help-request/browser";

export default function StickyHelpBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const forms = Array.from(document.querySelectorAll("[data-help-start]"));
    if (forms.length === 0) return;
    const inView = new Set<Element>();
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); });
      setShow(inView.size === 0);
    });
    forms.forEach((f) => watcher.observe(f));
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      className={`fixed bottom-4 left-4 right-24 z-40 transition-[transform,opacity] duration-200 md:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <Link
        href="/get-help"
        onClick={rememberEntry}
        tabIndex={show ? 0 : -1}
        aria-hidden={!show}
        className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#1F5EFF] px-6 text-[17px] font-bold text-white shadow-[0_6px_20px_rgba(10,37,64,0.35)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
      >
        Get free help
        <ArrowRight size={20} aria-hidden="true" />
      </Link>
    </div>
  );
}
