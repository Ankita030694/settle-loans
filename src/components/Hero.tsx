import { Check } from "lucide-react";
import HelpStarter from "./help/HelpStarter";

/*
 * Home hero (owner, 2026-12-28): the "FIX IT" switch is replaced by the start of the help form.
 * The H1 and the line under it are unchanged. Nothing here animates, so the hero costs nothing while
 * the rest of the page scrolls.
 */

const POINTS = [
  "No sign-in and no SMS code",
  "We never ask for PAN, Aadhaar or a bank OTP",
  "A SettleLoans adviser calls or messages you",
];

export default function Hero() {
  return (
    <section className="bg-[#2E2E2E]">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-14 pt-24 sm:px-6 md:pt-36 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-40">
        <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <h1 className="max-w-2xl text-4xl font-black leading-[1.1] text-[#F2F2F2] sm:text-5xl lg:text-[clamp(48px,4.6vw,68px)] lg:tracking-tight">
            Facing pressure from lenders or recovery agents?
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-[#DEDEDE] lg:text-[22px] lg:leading-snug">
            You don’t have to navigate legal notices and financial stress alone. We help you find a structured, lawful way forward.
          </p>
          <ul className="hidden flex-col gap-3 lg:flex">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-[17px] text-[#DEDEDE]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1F5EFF] text-white">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div id="get-help-start" className="mx-auto w-full max-w-[460px] scroll-mt-28 lg:mx-0 lg:justify-self-end">
          <HelpStarter origin="home_hero" askNeed />
        </div>
      </div>
    </section>
  );
}
