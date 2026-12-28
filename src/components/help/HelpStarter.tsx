"use client";

/**
 * The start of the help form, for use on any page (owner, 2026-12-28: every form starts a Get Help request).
 *
 * It asks only for a first name, a mobile number and the consent tick. On "send" it saves the same request
 * and lead that /get-help saves (POST /api/help-request), then opens /get-help at the first question the
 * person has not answered yet. Answers a page has already collected (`answers`) are added to the request
 * first, so nobody is asked the same thing twice.
 *
 * No heading tags here: the block sits inside other pages and must not change their heading order.
 */

import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { ArrowLeft, Banknote, ChevronRight, CreditCard, Lock, PhoneCall } from "lucide-react";

import type { HelpAnswers, Need } from "@/lib/help-request/options";
import {
  countLead, hasSavedRequest, rememberEntry, savedLanguage, savedRequest, sendBasicDetails, sendMore, watchSavedRequest,
  type Problem,
} from "@/lib/help-request/browser";
import { CONSENT_VERSION, WORDS } from "./strings";

const t = WORDS.en;

const NEEDS: Array<{ id: Need; picture: React.ReactNode }> = [
  { id: "loan", picture: <Banknote size={24} aria-hidden="true" /> },
  { id: "card", picture: <CreditCard size={24} aria-hidden="true" /> },
  { id: "agents", picture: <PhoneCall size={24} aria-hidden="true" /> },
];

const FIELD =
  "h-[54px] w-full rounded-2xl border-2 border-[#C7D9FF] bg-white px-4 text-[17px] text-[#0A2540] outline-none placeholder:text-[#0A2540]/40 focus:border-[#1F5EFF]";

export interface HelpStarterProps {
  /** Which form this is, kept on the request: "home_hero", "page_funnel", "contact_form"… Letters, digits and _ only. */
  origin: string;
  /** Start with the one-tap question "What is troubling you?" before the name and number. */
  askNeed?: boolean;
  /** What the person came about, when the page already knows it. */
  need?: Need;
  /** Answers the page has already collected. Added to the request as soon as it is saved. */
  answers?: HelpAnswers;
  /** No white card around the fields, for a page that has its own card. */
  bare?: boolean;
  /** Words on the blue button. */
  button?: string;
  /** Called once the request is saved, just before /get-help opens. */
  onSaved?: () => void;
  className?: string;
}

export default function HelpStarter({
  origin, askNeed = false, need: givenNeed, answers, bare = false, button = "Get free help", onSaved, className = "",
}: HelpStarterProps) {
  const router = useRouter();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const nameId = useId();
  const phoneId = useId();
  const errorId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const tickRef = useRef<HTMLInputElement>(null);

  const [picked, setPicked] = useState<Need | undefined>();
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /** True when this browser already holds a request. False on the server and until the page is live. */
  const hasRequest = useSyncExternalStore(watchSavedRequest, hasSavedRequest, () => false);

  const need = givenNeed || picked;
  const showNeed = askNeed && !need;

  function problemWords(problem: Problem, field?: string): string {
    if (problem === "input") {
      if (field === "name") return t.you.needName;
      if (field === "phone") return t.you.needNumber;
      if (field === "consent") return t.you.needTick;
    }
    return t.problem[problem === "not_found" ? "server" : problem];
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy) return;

    // Say what is missing only when the person asks to go on, and put them in that field.
    if (firstName.trim().replace(/[^\p{L}]/gu, "").length < 2) {
      setError(t.you.needName);
      nameRef.current?.focus();
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(t.you.needNumber);
      phoneRef.current?.focus();
      return;
    }
    if (!agreed) {
      setError(t.you.needTick);
      tickRef.current?.focus();
      return;
    }

    setBusy(true);
    setError("");
    // The lead's "Full URL" is the page this block is on.
    rememberEntry();
    const recaptchaToken = executeRecaptcha ? await executeRecaptcha("help_request") : "";
    const result = await sendBasicDetails({
      firstName: firstName.trim(),
      phone,
      email: "",
      language: savedLanguage(),
      need,
      consent: { agreed: true, version: CONSENT_VERSION, text: t.you.consent },
      recaptchaToken,
      origin,
    });
    if (!result.ok) {
      setBusy(false);
      setError(problemWords(result.problem, result.field));
      return;
    }

    // What the page already knows. If this save fails the person is simply asked again on /get-help.
    const saved = savedRequest();
    if (saved && answers && Object.keys(answers).length > 0) await sendMore(saved, { answers });

    if (result.value.isNew) countLead(origin);
    // The site's pop-up forms stay away from someone who has already given a number.
    try {
      window.localStorage.setItem("formSubmitted", "true");
      window.sessionStorage.setItem("formSubmitted", "true");
      window.sessionStorage.setItem("sl_lead_modal_dismissed", "true");
    } catch {
      // not important
    }
    onSaved?.();
    router.push("/get-help?step=continue&saved=1");
  }

  const body = (
    <>
      {hasRequest ? (
        <p className="rounded-2xl bg-[#E3EDFF] px-4 py-3 text-[15px] leading-snug text-[#0A2540]">
          {t.start.haveRequest}{" "}
          <Link href="/my-request" className="font-bold text-[#1F5EFF] underline underline-offset-4">
            {t.start.openRequest}
          </Link>
        </p>
      ) : null}

      {showNeed ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-[22px] font-bold leading-tight text-[#0A2540]">{t.start.title}</p>
            <p className="text-[15px] leading-relaxed text-[#0A2540]/70">{t.start.lead}</p>
          </div>
          <div className="flex flex-col gap-3">
            {NEEDS.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setPicked(n.id)}
                className="flex min-h-[64px] w-full cursor-pointer items-center gap-4 rounded-2xl border-2 border-[#C7D9FF] bg-[#F3F7FF] px-4 text-left transition-colors duration-150 hover:border-[#1F5EFF] hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1F5EFF]">{n.picture}</span>
                <span className="flex-1 text-[17px] font-bold text-[#0A2540]">{t.start.need[n.id]}</span>
                <ChevronRight size={20} className="shrink-0 text-[#1F5EFF]" aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="flex items-center justify-center gap-2 text-sm text-[#0A2540]/65">
            <Lock size={14} aria-hidden="true" />
            {t.never}
          </p>
        </div>
      ) : (
        <form onSubmit={send} noValidate className="flex flex-col gap-4">
          {askNeed && !givenNeed ? (
            <button
              type="button"
              onClick={() => { setPicked(undefined); setError(""); }}
              className="flex cursor-pointer items-center gap-2 self-start text-[15px] font-bold text-[#1F5EFF]"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {need ? t.start.need[need] : t.back}
            </button>
          ) : null}

          {bare ? null : (
            <div className="flex flex-col gap-1">
              <p className="text-[22px] font-bold leading-tight text-[#0A2540]">{t.you.title}</p>
              <p className="text-[15px] leading-relaxed text-[#0A2540]/70">{t.you.lead}</p>
            </div>
          )}

          <label htmlFor={nameId} className="flex flex-col gap-1.5">
            <span className="text-[15px] font-bold text-[#0A2540]">{t.you.firstName}</span>
            <input
              ref={nameRef}
              id={nameId}
              type="text"
              name="given-name"
              autoComplete="given-name"
              value={firstName}
              maxLength={60}
              onChange={(e) => { setFirstName(e.target.value); setError(""); }}
              aria-describedby={errorId}
              className={FIELD}
            />
          </label>

          <label htmlFor={phoneId} className="flex flex-col gap-1.5">
            <span className="text-[15px] font-bold text-[#0A2540]">{t.you.mobile}</span>
            <span className="flex h-[54px] items-center rounded-2xl border-2 border-[#C7D9FF] bg-white focus-within:border-[#1F5EFF]">
              <span className="border-r-2 border-[#C7D9FF] px-4 text-[17px] font-bold text-[#0A2540]">+91</span>
              <input
                ref={phoneRef}
                id={phoneId}
                type="tel"
                name="tel-national"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").replace(/^(91|0)(?=[6-9]\d{9}$)/, "").slice(0, 10));
                  setError("");
                }}
                aria-describedby={errorId}
                className="h-full min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 text-[17px] tracking-wide text-[#0A2540] outline-none"
              />
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              ref={tickRef}
              type="checkbox"
              checked={agreed}
              onChange={(e) => { setAgreed(e.target.checked); setError(""); }}
              className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[#1F5EFF]"
            />
            <span className="text-sm leading-relaxed text-[#0A2540]/85">{t.you.consent}</span>
          </label>

          <p id={errorId} role="alert" className={error ? "rounded-2xl border border-[#ED232A]/30 bg-[#ED232A]/5 px-4 py-3 text-[15px] font-medium leading-snug text-[#B3151B]" : "sr-only"}>
            {error}
          </p>

          <button
            type="submit"
            disabled={busy}
            className="flex h-[56px] w-full cursor-pointer items-center justify-center rounded-full bg-[#1F5EFF] px-6 text-[17px] font-bold text-white transition-colors duration-150 hover:bg-[#1648CC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30 disabled:cursor-wait disabled:bg-[#8FAEFF]"
          >
            {busy ? t.saving : button}
          </button>

          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-[#0A2540]/65">
            <Lock size={14} aria-hidden="true" />
            {t.never}
            <Link href="/privacy-policy" className="font-bold text-[#1F5EFF] underline underline-offset-4">
              Privacy Policy
            </Link>
          </p>
        </form>
      )}
    </>
  );

  if (bare) return <div className={`flex flex-col gap-4 text-left ${className}`}>{body}</div>;
  return (
    <div className={`flex w-full flex-col gap-4 rounded-[28px] bg-white p-5 text-left shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-7 ${className}`}>
      {body}
    </div>
  );
}
