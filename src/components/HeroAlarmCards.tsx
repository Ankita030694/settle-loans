import React from 'react';
import { PhoneIncoming, TrendingDown, User } from 'lucide-react';

/*
 * Mobile hero illustration: four "alarm" cards (recovery call, legal notice, credit score, overdue loan).
 * Built in HTML/CSS instead of the old 345 KB Bento.svg, so the mobile hero needs no image download and
 * the H1 stays the LCP element. Decorative: exposed to assistive tech as one image with a description,
 * and kept out of search snippets with data-nosnippet. No bank names, logos or real letters.
 */

function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" className="shrink-0">
      <path
        d="M10.27 3.5 1.82 18.1A2 2 0 0 0 3.55 21.1h16.9a2 2 0 0 0 1.73-3L13.73 3.5a2 2 0 0 0-3.46 0Z"
        fill="#FFCC32"
        stroke="#2E2E2E"
        strokeWidth="0.75"
      />
      <path d="M12 8.6v5.6" stroke="#2E2E2E" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="17.4" r="1.3" fill="#2E2E2E" />
    </svg>
  );
}

function AlarmCard({
  title,
  heightClass,
  children,
}: {
  title: string;
  heightClass: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-xl bg-[#FF3030] ${heightClass}`}>
      <div className="flex h-[30px] shrink-0 items-center justify-center gap-1.5 text-xs font-medium text-[#2E2E2E]">
        <WarningIcon />
        <span>{title}</span>
      </div>
      <div className="flex flex-1 flex-col rounded-t-xl bg-white px-2 shadow-[0_-5px_4px_rgba(0,0,0,0.12)]">
        {children}
      </div>
    </div>
  );
}

function ScoreGauge() {
  return (
    <svg viewBox="0 0 140 80" className="mx-auto h-auto w-[136px]" aria-hidden="true">
      <defs>
        <linearGradient id="hero-alarm-gauge" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#FF0000" />
          <stop offset="0.5" stopColor="#FFD600" />
          <stop offset="1" stopColor="#00D100" />
        </linearGradient>
      </defs>
      <path
        d="M14 72a56 56 0 0 1 112 0"
        fill="none"
        stroke="url(#hero-alarm-gauge)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path d="M72 68.5 35.4 52 68 75.5Z" fill="#000" />
      <circle cx="70" cy="72" r="6" fill="#000" />
    </svg>
  );
}

export default function HeroAlarmCards() {
  return (
    <div
      role="img"
      aria-label="Illustration of loan pressure: a recovery agent call, a legal notice, a falling credit score and an overdue loan balance"
      data-nosnippet=""
      className="grid w-full max-w-[340px] grid-cols-2 gap-4 text-center select-none"
      style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}
    >
      {/* Left column */}
      <div className="flex flex-col gap-4">
        <AlarmCard title="Incoming Call" heightClass="h-[130px]">
          <p className="mt-2 text-[12px] font-bold leading-tight text-black">Recovery Agent Calling</p>
          <p className="mt-1 text-[10px] leading-tight text-[#2E2E2E]">
            <span className="font-bold text-[#FF0A0A]">Missed EMI?</span> Immediate Action Required
          </p>
          <div className="mt-auto mb-2 flex items-center gap-1.5 text-left">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D7D7D7]">
              <User size={12} strokeWidth={2} className="text-[#2E2E2E]" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[10px] text-[#757575]">+91 98XXX XXXXX</span>
              <span className="block text-[8px] text-[#757575]">Incoming call</span>
            </span>
            <PhoneIncoming size={12} strokeWidth={2} className="shrink-0 text-[#FF0000]" />
          </div>
        </AlarmCard>

        <AlarmCard title="Credit Score" heightClass="h-[188px]">
          <p className="mt-2 flex items-center justify-center gap-1 text-[13px] font-bold text-[#2E2E2E]">
            Score Dropped
            <TrendingDown size={14} strokeWidth={2.5} className="text-[#FF3030]" />
          </p>
          <div className="mt-auto">
            <ScoreGauge />
          </div>
          <p className="mt-1 mb-2 text-[13px] leading-tight text-[#2E2E2E]">
            <span className="font-bold text-[#FF0000]">-47 points</span> this month
          </p>
        </AlarmCard>
      </div>

      {/* Right column */}
      <div className="flex flex-col gap-4">
        <AlarmCard title="Legal Notice" heightClass="h-[188px]">
          <p className="mt-3 text-[13px] font-bold leading-tight text-[#2E2E2E]">Legal notice received</p>
          <p className="mt-2 text-[10px] leading-tight text-[#2E2E2E]">
            Failure to respond may result in <span className="font-bold text-[#FF3030]">legal action</span>
          </p>
          <div className="mt-auto mb-3 rounded-lg border border-[#FF3030]/30 bg-[#FF3030]/5 px-2 py-2">
            <p className="text-[9px] font-medium uppercase tracking-wide text-[#757575]">Status</p>
            <p className="text-[13px] font-bold leading-tight text-[#FF0000]">Response pending</p>
          </div>
        </AlarmCard>

        <AlarmCard title="Loan Status" heightClass="h-[130px]">
          <p className="mt-2 text-[13px] font-bold leading-tight text-black">
            Overdue by <span className="text-[#FF3030]">92 Days</span>
          </p>
          <p className="mt-1 text-[10px] leading-tight text-[#2E2E2E]">
            <span className="font-bold text-[#FF3030]">Payment pending</span> on your loan account
          </p>
          <div className="mt-auto mb-2 flex items-center justify-between gap-1">
            <span className="text-left text-[9px] font-semibold leading-tight text-[#2E2E2E]">Total Amount Due</span>
            <span className="text-[15px] font-bold text-[#FF0000]">₹2,43,000</span>
          </div>
        </AlarmCard>
      </div>
    </div>
  );
}
