"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import "./page-loader.css";

/** Pages often open at once; without a short minimum the loader would only flicker. */
const SHOW_AT_LEAST = 500;
/** A page that never opens (no internet, a cancelled tap) must not leave the loader on screen. */
const GIVE_UP_AFTER = 10000;

/** The small loader between two pages: it shows on a tap on a link to another page of this site. */
export default function PageLoader() {
  const box = useRef<HTMLDivElement>(null);
  const since = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const pathname = usePathname();

  useEffect(() => {
    const hide = () => {
      since.current = 0;
      box.current?.removeAttribute("data-on");
      if (box.current?.matches(":popover-open")) box.current.hidePopover();
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link?.href || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = new URL(link.href);
      if (to.origin !== location.origin || to.pathname === location.pathname) return;

      since.current = Date.now();
      box.current?.setAttribute("data-on", "");
      // As a popover it also lies above the open phone menu.
      try { box.current?.showPopover?.(); } catch { /* already showing */ }
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(hide, GIVE_UP_AFTER);
    };

    // Coming back with the browser's Back button can restore the page as it was left, loader included.
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) hide(); };

    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onPageShow);

    if (since.current) {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(hide, Math.max(0, SHOW_AT_LEAST - (Date.now() - since.current)));
    }
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  return (
    <div ref={box} popover="manual" className="page-loader" role="status" aria-label="Opening the page">
      <span><Image src="/logo/logo.svg" alt="" width={40} height={40} /></span>
    </div>
  );
}
