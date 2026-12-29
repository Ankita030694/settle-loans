"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, House, LayoutGrid, ListChecks, Mail, Smartphone, Users } from "lucide-react";
import { playStoreUrl } from "@/lib/app-links";
import { WHATSAPP_HREF } from "@/lib/whatsapp";
import WhatsAppIcon from "./WhatsAppIcon";
import "./phone-menu.css";

/** The three problems people come with, with the app's pictures. */
const PROBLEMS = [
  { name: "Personal loan", href: "/services/personal-loan-settlement", pic: "loan" },
  { name: "Credit card", href: "/services/credit-card-settlement", pic: "card" },
  { name: "Harassment help", href: "/how-to-stop-loan-recovery-harassment", pic: "ring" },
];

const PAGES = [
  { name: "Home", href: "/", Icon: House },
  { name: "All services", href: "/services", Icon: LayoutGrid },
  { name: "How it works", href: "/how-it-works", Icon: ListChecks },
  { name: "About us", href: "/about", Icon: Users },
  { name: "Contact us", href: "/contact", Icon: Mail },
];

const order = (n: number) => ({ "--n": n }) as CSSProperties;

function Lines() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M3 12h18" />
      <path d="M3 18h18" />
    </svg>
  );
}

/**
 * The phone menu of every page: a full screen that grows out of the round button while its lines turn into a
 * cross. It is a dialog, so nothing of the page shows through and Escape or Back closes it.
 */
export default function PhoneMenu({ className = "" }: { className?: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  const close = () => menu.current?.close();
  const open = () => {
    if (!button.current || !menu.current) return;
    const spot = button.current.getBoundingClientRect();
    menu.current.style.setProperty("--x", `${spot.left + spot.width / 2}px`);
    menu.current.style.setProperty("--y", `${spot.top + spot.height / 2}px`);
    menu.current.showModal();
  };

  useEffect(() => { menu.current?.close(); }, [pathname]);
  useEffect(() => {
    // The computer menu takes over on a wide screen (a phone or tablet turned sideways).
    const onResize = () => { if (button.current?.offsetWidth === 0) menu.current?.close(); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const current = (href: string) => (pathname === href ? "page" as const : undefined);

  return (
    <>
      <button ref={button} type="button" className={`pm-btn ${className}`} aria-label="Open menu" aria-haspopup="dialog" onClick={open}><Lines /></button>

      <dialog ref={menu} className="pm" aria-label="Menu" onClick={(e) => { if ((e.target as Element).closest("a")) close(); }}>
        <div className="pm-top">
          <Link href="/" aria-label="SettleLoans home" className="pm-logo">
            <span><Image src="/logo/logo.svg" alt="" width={36} height={36} /></span>
            SettleLoans
          </Link>
          <button type="button" className="pm-btn" aria-label="Close menu" onClick={close}><Lines /></button>
        </div>

        <nav aria-label="Mobile">
          <p style={order(0)}>What do you need help with?</p>
          <div className="pm-tiles">
            {PROBLEMS.map((l, i) => (
              <Link key={l.href} href={l.href} aria-current={current(l.href)} style={order(i)}>
                <span className="pm-pic"><Image src={`/app-style/${l.pic}.webp`} alt="" width={96} height={96} /></span>
                {l.name}
              </Link>
            ))}
          </div>
          <div className="pm-list">
            {PAGES.map(({ name, href, Icon }, i) => (
              <Link key={href} href={href} aria-current={current(href)} style={order(i + 3)}>
                <span className="pm-icon"><Icon size={21} aria-hidden="true" /></span>
                {name}
                <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>

        <div className="pm-end">
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="pm-chat"><WhatsAppIcon className="pm-wa" />Chat on WhatsApp</a>
          <a href={playStoreUrl("navbar")} target="_blank" rel="noopener noreferrer" className="pm-app" aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)">
            <Smartphone size={18} aria-hidden="true" />Get the Android app
          </a>
        </div>
      </dialog>
    </>
  );
}
