"use client";

/**
 * The building blocks of the help form pages, drawn to the plan's design sheet:
 * blue #1F5EFF, navy #0A2540, ice #E3EDFF with line #C7D9FF, cream page; content at most 520 wide with
 * 24 at the sides and 20 between blocks; picture tiles two per row, corner 28, at least 136 high, picture 72;
 * main button 58 high and fully round.
 */

import type { ReactNode } from "react";
import { ArrowLeft, Check } from "lucide-react";

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#FFFDF4] pb-16 pt-24 md:pt-32">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-5 px-6">{children}</div>
    </main>
  );
}

/** One picture answer. `wide` is for the odd tile left alone on the last row. */
export function Tile({
  label,
  note,
  picture,
  selected = false,
  wide = false,
  disabled = false,
  onClick,
}: {
  label: string;
  note?: string;
  picture: ReactNode;
  selected?: boolean;
  wide?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`relative flex min-h-[136px] cursor-pointer items-center gap-3 rounded-[28px] border-2 p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30 disabled:cursor-wait disabled:opacity-60 ${
        wide ? "col-span-2 flex-row justify-start px-6 text-left" : "flex-col justify-center text-center"
      } ${selected ? "border-[#1F5EFF] bg-white" : "border-[#C7D9FF] bg-[#E3EDFF] hover:border-[#1F5EFF]/60"}`}
    >
      <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white text-[#1F5EFF]" aria-hidden="true">
        {picture}
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[17px] font-bold leading-snug text-[#0A2540]">{label}</span>
        {note ? <span className="text-sm leading-snug text-[#0A2540]/70">{note}</span> : null}
      </span>
      {selected ? (
        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#1F5EFF] text-white" aria-hidden="true">
          <Check size={16} strokeWidth={3} />
        </span>
      ) : null}
    </button>
  );
}

export function Tiles({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-5">{children}</div>;
}

/** The blue button. Grey, and not tappable, while `ready` is false; its words then say what is missing. */
export function MainButton({
  children,
  ready = true,
  type = "button",
  onClick,
}: {
  children: ReactNode;
  ready?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-disabled={!ready}
      className={`flex h-[58px] w-full items-center justify-center rounded-full px-6 text-[17px] font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30 ${
        ready ? "cursor-pointer bg-[#1F5EFF] text-white hover:bg-[#004C94]" : "cursor-not-allowed bg-[#D7DBE3] text-[#0A2540]/60"
      }`}
    >
      {children}
    </button>
  );
}

/** Round back button and the five-part line that fills as questions are answered. */
export function Progress({ done, total, backLabel, onBack }: { done: number; total: number; backLabel: string; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-4">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C7D9FF] bg-white text-[#0A2540] hover:border-[#1F5EFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30"
        >
          <ArrowLeft size={20} />
        </button>
      ) : null}
      <div className="flex flex-1 gap-2" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < done ? "bg-[#1F5EFF]" : "bg-[#C7D9FF]"}`} />
        ))}
      </div>
    </div>
  );
}

export function Title({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[28px] font-bold leading-tight text-[#0A2540]">{children}</h1>
      {lead ? <p className="text-base leading-relaxed text-[#0A2540]/75">{lead}</p> : null}
    </div>
  );
}

export function ProblemLine({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl border border-[#ED232A]/30 bg-[#ED232A]/5 px-4 py-3 text-[15px] font-medium leading-snug text-[#B3151B]">
      {children}
    </p>
  );
}

export function SafetyLine({ children }: { children: ReactNode }) {
  return <p className="text-center text-sm leading-relaxed text-[#0A2540]/65">{children}</p>;
}

/** A pile of notes: more bars for a bigger amount. */
export function Pile({ notes }: { notes: number }) {
  return (
    <span className="flex flex-col-reverse items-center gap-[3px]">
      {Array.from({ length: notes }, (_, i) => (
        <span key={i} className="h-[7px] w-9 rounded-[3px] bg-[#00A544]" style={{ opacity: 0.55 + (i / Math.max(1, notes)) * 0.45 }} />
      ))}
    </span>
  );
}
