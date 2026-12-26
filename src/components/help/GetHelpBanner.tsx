"use client";

/**
 * A button block that opens the picture help form (/get-help) from another page.
 * On the tap it notes the page the person was on, so the lead's "Full URL" shows where they came from.
 * No heading tags here: the block sits between a page's own sections and must not change their order.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { rememberEntry } from "@/lib/help-request/browser";

export default function GetHelpBanner() {
  return (
    <section className="bg-[#2E2E2E] px-4 pb-4 pt-10 sm:px-6 md:pt-14 lg:px-8" aria-label="Get free help">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-5 rounded-[28px] bg-[#1F5EFF] p-6 text-white md:flex-row md:items-center md:justify-between md:gap-8 md:p-8">
        <div className="flex flex-col gap-2">
          <p className="text-2xl font-bold leading-tight md:text-[28px]">Tell us your problem in a minute</p>
          <p className="text-base leading-relaxed text-white/85">
            Tap a few pictures. No sign-in and no SMS code. We never ask for PAN, Aadhaar or a bank OTP.
          </p>
        </div>
        <Link
          href="/get-help"
          onClick={rememberEntry}
          className="flex h-[58px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-8 text-[17px] font-bold text-[#1F5EFF] transition-colors duration-150 hover:bg-[#E3EDFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 md:w-auto"
        >
          Get free help
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
