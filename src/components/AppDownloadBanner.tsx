import { Check } from "lucide-react";
import PlayStoreButton from "./PlayStoreButton";
import type { AppLinkPlace } from "@/lib/app-links";

/**
 * A block that points to the SettleLoans Android app. The three lines are what the Play listing itself
 * says the app does (checked 2026-12-26). No heading tags: it sits between a page's own sections and
 * must not change their heading order. No rating, review or download counts.
 */
const POINTS = [
  "Keep a record of recovery calls, home visits and notices",
  "Add a notice and read what it means in simple words",
  "Follow every step of your case, in English or Hindi",
];

export default function AppDownloadBanner({ place = "home" }: { place?: AppLinkPlace }) {
  return (
    <section className="bg-white px-4 pb-16 sm:px-6 lg:px-8" aria-label="SettleLoans Android app">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 rounded-[28px] bg-[#E3EDFF] p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:p-10">
        <div className="flex flex-col gap-4">
          <p className="text-2xl font-bold leading-tight text-[#0A2540] md:text-[28px]">SettleLoans is now on your Android phone</p>
          <ul className="flex flex-col gap-2">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2 text-base leading-relaxed text-[#0A2540]/85">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[#1F5EFF]" strokeWidth={3} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-[#0A2540]/65">Free to install. We never ask for PAN, Aadhaar or a bank OTP.</p>
        </div>
        <PlayStoreButton place={place} look="blue" className="w-full shrink-0 md:w-auto" />
      </div>
    </section>
  );
}
