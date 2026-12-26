"use client";

/**
 * My request (/my-request): what a person sees after the form.
 *   - "We have your request": the safety code and the four dots (plan page 11);
 *   - "Neha will call you": once the team has typed a name in `adviserName` (plan page 12).
 * It opens only in the browser that sent the request. The pages for after the call are not built yet.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Phone, ShieldCheck, UserRound } from "lucide-react";

import type { Language } from "@/lib/help-request/options";
import { shortDay } from "@/lib/help-request/slots";
import { forgetRequest, loadRequest, saveLanguage, savedLanguage, savedRequest, type Problem, type PublicRequest } from "@/lib/help-request/browser";
import { WORDS, type Words } from "./strings";
import { MainButton, Page, ProblemLine, SafetyLine, Title } from "./ui";
import PlayStoreButton from "@/components/PlayStoreButton";

type View = { kind: "loading" } | { kind: "none" } | { kind: "problem"; problem: Problem } | { kind: "open"; request: PublicRequest };

const QUESTIONS_DONE = (r: PublicRequest) =>
  Boolean(r.answers.loans?.length && r.answers.amount && r.answers.missedEmis && r.answers.happening?.length && r.answers.money);

function whenText(t: Words, r: PublicRequest): string {
  if (r.contactBy === "whatsapp") return t.request.willChat;
  if (!r.callDate || !r.callSlot) return t.request.willCall;
  const [, m, d] = r.callDate.split("-").map(Number);
  const day = shortDay(r.callDate) ? `${d} ${t.months[m - 1]}` : r.callDate;
  return t.request.willCallAt(`${day}, ${t.contact.slot[r.callSlot]}`);
}

export default function MyRequest() {
  const [language, setLanguage] = useState<Language>("en");
  const [view, setView] = useState<View>({ kind: "loading" });
  const t = WORDS[language];

  useEffect(() => {
    let live = true;
    const remembered = savedRequest();
    // Reading the browser's storage has to wait until the page is on screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLanguage(savedLanguage());
    if (!remembered) {
      setView({ kind: "none" });
      return;
    }
    loadRequest(remembered).then((found) => {
      if (!live) return;
      if (found.ok) setView({ kind: "open", request: found.value });
      else if (found.problem === "not_found") {
        forgetRequest();
        setView({ kind: "none" });
      } else setView({ kind: "problem", problem: found.problem });
    });
    return () => { live = false; };
  }, []);

  function switchLanguage() {
    const next: Language = language === "en" ? "hi" : "en";
    setLanguage(next);
    saveLanguage(next);
  }

  const request = view.kind === "open" ? view.request : null;
  const chat = request?.contactBy === "whatsapp";
  const adviser = request?.adviserName.trim() || "";
  const firstName = adviser.split(/\s+/)[0];
  // Dot 1 is always done. Dot 2 is done once the team has chosen someone.
  const doneDots = adviser ? 2 : 1;
  const dots = [t.request.dots.sent, t.request.dots.choosing, chat ? t.request.dots.chat : t.request.dots.call, t.request.dots.answer];

  return (
    <Page>
      <div lang={language} className="flex flex-col gap-5">
        <button
          type="button"
          onClick={switchLanguage}
          lang={language === "en" ? "hi" : "en"}
          className="cursor-pointer self-end rounded-full border-2 border-[#C7D9FF] bg-white px-4 py-2 text-sm font-bold text-[#0A2540] hover:border-[#1F5EFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30"
        >
          {t.switchTo}
        </button>

        {view.kind === "loading" ? <Title>{t.request.loading}</Title> : null}

        {view.kind === "none" ? (
          <>
            <Title lead={t.request.noneLead}>{t.request.none}</Title>
            <Link href="/get-help" className="flex h-[58px] w-full items-center justify-center rounded-full bg-[#1F5EFF] px-6 text-[17px] font-bold text-white hover:bg-[#004C94]">
              {t.request.startForm}
            </Link>
          </>
        ) : null}

        {view.kind === "problem" ? (
          <>
            <Title>{t.request.title}</Title>
            <ProblemLine>{t.problem[view.problem]}</ProblemLine>
            <MainButton onClick={() => window.location.reload()}>{t.continue}</MainButton>
          </>
        ) : null}

        {request ? (
          <>
            <div className="flex items-center gap-4">
              <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-[#E3EDFF] text-[#1F5EFF]" aria-hidden="true">
                {adviser ? <UserRound size={36} /> : chat ? <MessageCircle size={36} /> : <Phone size={36} />}
              </span>
              <div className="flex flex-col gap-1">
                <h1 className="text-[28px] font-bold leading-tight text-[#0A2540]">
                  {adviser ? (chat ? t.request.titleChat(firstName) : t.request.titleCall(firstName)) : t.request.title}
                </h1>
                {adviser ? <p className="text-base text-[#0A2540]/75">{adviser}, {t.request.adviser}</p> : null}
              </div>
            </div>

            {request.notForUs ? (
              <p className="rounded-2xl border-2 border-[#C7D9FF] bg-white px-4 py-3 text-[15px] leading-relaxed text-[#0A2540]">{t.request.notForUs}</p>
            ) : (
              <p className="text-[17px] leading-relaxed text-[#0A2540]">{whenText(t, request)}</p>
            )}

            <div className="flex flex-col gap-3 rounded-[28px] bg-[#1F5EFF] p-6 text-white">
              <div className="flex items-center gap-2 text-base font-bold">
                <ShieldCheck size={20} aria-hidden="true" />
                {t.request.codeLabel}
              </div>
              <p className="text-[44px] font-bold leading-none tracking-[0.2em]" lang="en">{request.safetyCode}</p>
              <p className="text-[15px] leading-relaxed text-white/90">{chat ? t.request.codeChat : t.request.codeCall}</p>
            </div>

            <ol className="flex flex-col rounded-[28px] border-2 border-[#C7D9FF] bg-white p-5">
              {dots.map((label, i) => (
                <li key={label} className="flex gap-4">
                  <span className="flex flex-col items-center">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${i < doneDots ? "bg-[#1F5EFF] text-white" : "border-2 border-[#C7D9FF] bg-white"}`}>
                      {i < doneDots ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : null}
                    </span>
                    {i < dots.length - 1 ? <span className={`w-[2px] flex-1 ${i < doneDots - 1 ? "bg-[#1F5EFF]" : "bg-[#C7D9FF]"}`} /> : null}
                  </span>
                  <span className={`pb-5 text-base leading-7 ${i < doneDots ? "font-bold text-[#0A2540]" : "text-[#0A2540]/70"}`}>{label}</span>
                </li>
              ))}
            </ol>

            {!request.notForUs && !QUESTIONS_DONE(request) ? (
              <Link href="/get-help?step=continue" className="flex h-[58px] w-full items-center justify-center rounded-full bg-[#1F5EFF] px-6 text-[17px] font-bold text-white hover:bg-[#004C94]">
                {t.request.finish}
              </Link>
            ) : null}
            <Link
              href={request.notForUs ? "/get-help?step=continue" : "/get-help?step=contact"}
              className="flex h-[58px] w-full items-center justify-center rounded-full border-2 border-[#1F5EFF] bg-white px-6 text-[17px] font-bold text-[#1F5EFF] hover:bg-[#E3EDFF]"
            >
              {request.notForUs ? t.notForUs.forgot : t.request.change}
            </Link>

            {/* Android app on Google Play (owner, 2026-12-26). Not shown when the team cannot take the case. */}
            {!request.notForUs ? (
              <div className="flex flex-col gap-3 rounded-[28px] border-2 border-[#C7D9FF] bg-white p-5">
                <p className="text-base leading-relaxed text-[#0A2540]">{t.request.app}</p>
                <PlayStoreButton place="my-request" look="dark" small={t.request.appSmall} className="w-full" />
              </div>
            ) : null}
          </>
        ) : null}

        <SafetyLine>{t.never}</SafetyLine>
      </div>
    </Page>
  );
}
