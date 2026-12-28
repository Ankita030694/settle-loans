"use client";

/**
 * The picture form at /get-help.
 *
 * Order (owner decision, 2026-12-23: basic details first, everything else is an add-on):
 *   1. one tap: what is troubling you;
 *   2. first name and mobile number -> the request and the lead are saved here;
 *   3. five picture questions, each saved to the same request as it is tapped;
 *   4. a short answer, then WhatsApp or a call time -> My request.
 * A person who stops after step 2 is still a full lead.
 */

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import {
  Banknote, CalendarCheck, CalendarDays, CalendarX, CircleHelp, Coins, CreditCard, DoorOpen, FileText,
  HandCoins, Hourglass, House, Lock, MessageCircle, Phone, PhoneCall, PhoneIncoming, Smartphone, Store,
  ThumbsUp, Users, Wallet, X,
} from "lucide-react";

import {
  AMOUNT_BAND_ORDER, HAPPENING_ORDER, LOAN_KIND_ORDER, MISSED_EMIS_ORDER, MONEY_ORDER,
  type AmountBand, type Happening, type HelpAnswers, type Language, type LoanKind, type MissedEmis, type Money, type Need,
} from "@/lib/help-request/options";
import { nextCallTimes, type CallTime } from "@/lib/help-request/slots";
import {
  countLead, forgetRequest, loadRequest, saveLanguage, savedLanguage, savedRequest, sendBasicDetails, sendMore,
  type Problem, type PublicRequest, type SavedRequest,
} from "@/lib/help-request/browser";
import type { ContactChoice } from "@/lib/help-request/validate";
import { CONSENT_VERSION, WORDS, dayLabel } from "./strings";
import { MainButton, Page, Pile, ProblemLine, Progress, SafetyLine, Tile, Tiles, Title } from "./ui";

type Question = "loans" | "amount" | "missed" | "happening" | "money";
type Step = "start" | "you" | Question | "answer" | "notForUs" | "contact";

const PICTURE = 36;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** People who came about recovery agents are asked "What is happening now?" first. */
const questionsFor = (need: Need | undefined): Question[] =>
  need === "agents" ? ["happening", "loans", "amount", "missed", "money"] : ["loans", "amount", "missed", "happening", "money"];

const isAnswered = (q: Question, a: HelpAnswers) =>
  q === "loans" ? Boolean(a.loans?.length)
  : q === "amount" ? Boolean(a.amount)
  : q === "missed" ? Boolean(a.missedEmis)
  : q === "happening" ? Boolean(a.happening?.length)
  : Boolean(a.money);

/** Where a saved request should carry on from. */
function stepAfter(request: PublicRequest): Step {
  if (request.notForUs) return "notForUs";
  return questionsFor(request.answers.need).find((q) => !isAnswered(q, request.answers)) || "answer";
}

const NEED_PICTURES: Record<Need, React.ReactNode> = {
  loan: <Banknote size={PICTURE} />,
  card: <CreditCard size={PICTURE} />,
  agents: <PhoneCall size={PICTURE} />,
};
const LOAN_PICTURES: Record<LoanKind, React.ReactNode> = {
  card: <CreditCard size={PICTURE} />,
  loan: <Wallet size={PICTURE} />,
  app: <Smartphone size={PICTURE} />,
  shop: <Store size={PICTURE} />,
  home: <House size={PICTURE} />,
};
const MISSED_PICTURES: Record<MissedEmis, React.ReactNode> = {
  none: <CalendarCheck size={PICTURE} />,
  one_or_two: <CalendarX size={PICTURE} />,
  three_plus: <CalendarDays size={PICTURE} />,
  not_sure: <CircleHelp size={PICTURE} />,
};
const HAPPENING_PICTURES: Record<Happening, React.ReactNode> = {
  calls: <PhoneIncoming size={PICTURE} />,
  family_or_office: <Users size={PICTURE} />,
  home_visit: <DoorOpen size={PICTURE} />,
  notice: <FileText size={PICTURE} />,
  none: <ThumbsUp size={PICTURE} />,
};
const MONEY_PICTURES: Record<Money, React.ReactNode> = {
  full: <HandCoins size={PICTURE} />,
  parts: <Coins size={PICTURE} />,
  not_now: <Hourglass size={PICTURE} />,
  not_sure: <CircleHelp size={PICTURE} />,
};

export default function HelpForm() {
  const router = useRouter();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [language, setLanguage] = useState<Language>("en");
  const [step, setStep] = useState<Step>("start");
  const [need, setNeed] = useState<Need | undefined>();
  const [saved, setSaved] = useState<SavedRequest | null>(null);
  const [request, setRequest] = useState<PublicRequest | null>(null);
  /** A request from an earlier visit, offered on the start page. */
  const [earlier, setEarlier] = useState<PublicRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Basic details. Kept only in this page's memory until the server says "saved".
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [showEmail, setShowEmail] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  // Ticks on the two "tap more than one" questions.
  const [loans, setLoans] = useState<LoanKind[]>([]);
  const [happening, setHappening] = useState<Happening[]>([]);
  const [callTimes, setCallTimes] = useState<CallTime[] | null>(null);
  const [now, setNow] = useState(0);

  const t = WORDS[language];
  const answers = request?.answers || {};
  const questions = questionsFor(request?.answers.need || need);

  // What this browser remembers: the language, and a request from an earlier visit.
  useEffect(() => {
    let live = true;
    const query = new URLSearchParams(window.location.search);
    const wanted = query.get("step");
    // Sent here by a starter block on another page (HelpStarter), right after it saved the details.
    const fromStarter = query.get("saved") === "1";
    const remembered = savedRequest();
    // Reading the browser's storage has to wait until the page is on screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLanguage(savedLanguage());
    if (!remembered) return;
    loadRequest(remembered).then((found) => {
      if (!live) return;
      if (!found.ok) {
        if (found.problem === "not_found") forgetRequest();
        return;
      }
      setSaved(remembered);
      setRequest(found.value);
      setLoans(found.value.answers.loans || []);
      setHappening(found.value.answers.happening || []);
      if (wanted === "contact" && !found.value.notForUs) setStep("contact");
      else if (wanted === "continue") {
        setJustSaved(fromStarter);
        setStep(stepAfter(found.value));
      }
      else setEarlier(found.value);
    });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  function go(next: Step) {
    setProblem(null);
    setStep(next);
  }

  function switchLanguage() {
    const next: Language = language === "en" ? "hi" : "en";
    setLanguage(next);
    saveLanguage(next);
  }

  function pickNeed(picked: Need) {
    setNeed(picked);
    if (picked === "card" && !loans.includes("card")) setLoans([...loans, "card"]);
    go("you");
  }

  const missing =
    firstName.trim().replace(/[^\p{L}]/gu, "").length < 2 ? t.you.needName
    : !/^[6-9]\d{9}$/.test(phone) ? t.you.needNumber
    : email.trim() && !EMAIL.test(email.trim()) ? t.you.needEmail
    : !agreed ? t.you.needTick
    : "";

  async function sendDetails(event: FormEvent) {
    event.preventDefault();
    if (missing || busy) return;
    setBusy(true);
    setProblem(null);
    const recaptchaToken = executeRecaptcha ? await executeRecaptcha("help_request") : "";
    const result = await sendBasicDetails({
      firstName: firstName.trim(),
      phone,
      email: email.trim(),
      language,
      need,
      consent: { agreed: true, version: CONSENT_VERSION, text: t.you.consent },
      recaptchaToken,
    });
    setBusy(false);
    if (!result.ok) {
      setProblem(result.problem === "not_found" ? "server" : result.problem);
      return;
    }
    const remembered = savedRequest();
    setSaved(remembered);
    setRequest(result.value.request);
    setEarlier(null);
    setJustSaved(true);
    if (result.value.isNew) countLead();
    // The site's pop-up forms stay away from someone who has already given a number.
    try {
      window.localStorage.setItem("formSubmitted", "true");
      window.sessionStorage.setItem("formSubmitted", "true");
    } catch {
      // not important
    }
    go(stepAfter(result.value.request));
  }

  /** Saves answers to the request, then moves on. Stays on the page, with a message, if the save fails. */
  async function save(more: { answers?: HelpAnswers; contact?: ContactChoice }, from: Step): Promise<PublicRequest | null> {
    if (!saved || busy) return null;
    setBusy(true);
    setProblem(null);
    const result = await sendMore(saved, more);
    setBusy(false);
    if (!result.ok) {
      if (result.problem === "not_found") {
        forgetRequest();
        setSaved(null);
        setRequest(null);
        setStep("start");
      }
      setProblem(result.problem);
      return null;
    }
    setRequest(result.value);
    setJustSaved(false);
    if (from !== "contact") {
      const at = questions.indexOf(from as Question);
      const reason = result.value.notForUs;
      // Someone who came back to add a forgotten loan must still reach the amount question to change it.
      const stop = reason && !(from === "loans" && reason === "under_3_lakh");
      go(stop ? "notForUs" : questions[at + 1] || "answer");
    }
    return result.value;
  }

  async function saveContact(contact: ContactChoice) {
    const after = await save({ contact }, "contact");
    if (after) router.push("/my-request");
  }

  function toggleLoan(kind: LoanKind) {
    setLoans(loans.includes(kind) ? loans.filter((k) => k !== kind) : [...loans, kind]);
  }

  /** "None of these" clears the other ticks, and any other tile clears "None of these". */
  function toggleHappening(what: Happening) {
    if (what === "none") setHappening(happening.includes("none") ? [] : ["none"]);
    else setHappening(happening.includes(what) ? happening.filter((h) => h !== what) : [...happening.filter((h) => h !== "none"), what]);
  }

  function openCallTimes() {
    const at = Date.now();
    setNow(at);
    setCallTimes(nextCallTimes(at, 3));
  }

  const at = questions.indexOf(step as Question);
  const back =
    step === "you" ? () => go("start")
    : at > 0 ? () => go(questions[at - 1])
    : step === "answer" ? () => go(questions[questions.length - 1])
    : step === "contact" && request && !request.notForUs ? () => go("answer")
    : undefined;
  const done = step === "answer" || step === "contact" ? questions.length : Math.max(0, at);

  const languageSwitch = (
    <button
      type="button"
      onClick={switchLanguage}
      lang={language === "en" ? "hi" : "en"}
      className="cursor-pointer self-end rounded-full border-2 border-[#C7D9FF] bg-white px-4 py-2 text-sm font-bold text-[#0A2540] hover:border-[#1F5EFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30"
    >
      {t.switchTo}
    </button>
  );

  return (
    <Page>
      <div lang={language} className="flex flex-col gap-5">
        {languageSwitch}

        {step === "start" ? (
          <>
            {earlier ? (
              <div className="flex flex-col gap-3 rounded-[28px] border-2 border-[#C7D9FF] bg-white p-5">
                <p className="text-[17px] font-bold leading-snug text-[#0A2540]">
                  {stepAfter(earlier) === "answer" || earlier.notForUs ? t.start.haveRequest : t.start.savedAnswers}
                </p>
                {stepAfter(earlier) === "answer" || earlier.notForUs ? (
                  <MainButton onClick={() => router.push("/my-request")}>{t.start.openRequest}</MainButton>
                ) : (
                  <MainButton onClick={() => { setEarlier(null); go(stepAfter(earlier)); }}>{t.start.continueSaved}</MainButton>
                )}
              </div>
            ) : null}
            <div className="flex flex-col gap-2 rounded-[28px] bg-[#1F5EFF] p-6 text-white">
              <h1 className="text-[28px] font-bold leading-tight">{t.start.title}</h1>
              <p className="text-base leading-relaxed text-white/85">{t.start.lead}</p>
            </div>
            <Tiles>
              <Tile label={t.start.need.loan} picture={NEED_PICTURES.loan} onClick={() => pickNeed("loan")} />
              <Tile label={t.start.need.card} picture={NEED_PICTURES.card} onClick={() => pickNeed("card")} />
              <Tile wide label={t.start.need.agents} picture={NEED_PICTURES.agents} onClick={() => pickNeed("agents")} />
            </Tiles>
          </>
        ) : null}

        {step === "you" ? (
          <form onSubmit={sendDetails} noValidate className="flex flex-col gap-5">
            <Progress done={0} total={questions.length} backLabel={t.back} onBack={back} />
            <Title lead={t.you.lead}>{t.you.title}</Title>

            <label className="flex flex-col gap-2">
              <span className="text-[15px] font-bold text-[#0A2540]">{t.you.firstName}</span>
              <input
                type="text"
                name="given-name"
                autoComplete="given-name"
                value={firstName}
                maxLength={60}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-[58px] rounded-2xl border-2 border-[#C7D9FF] bg-white px-4 text-[17px] text-[#0A2540] outline-none focus:border-[#1F5EFF]"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-[15px] font-bold text-[#0A2540]">{t.you.mobile}</span>
              <span className="flex h-[58px] items-center rounded-2xl border-2 border-[#C7D9FF] bg-white focus-within:border-[#1F5EFF]">
                <span className="border-r-2 border-[#C7D9FF] px-4 text-[17px] font-bold text-[#0A2540]">+91</span>
                <input
                  type="tel"
                  name="tel-national"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").replace(/^(91|0)(?=[6-9]\d{9}$)/, "").slice(0, 10))}
                  className="h-full min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 text-[17px] tracking-wide text-[#0A2540] outline-none"
                />
              </span>
            </label>

            {showEmail ? (
              <label className="flex flex-col gap-2">
                <span className="text-[15px] font-bold text-[#0A2540]">{t.you.email}</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  maxLength={120}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[58px] rounded-2xl border-2 border-[#C7D9FF] bg-white px-4 text-[17px] text-[#0A2540] outline-none focus:border-[#1F5EFF]"
                />
              </label>
            ) : (
              <button type="button" onClick={() => setShowEmail(true)} className="cursor-pointer self-start text-[15px] font-bold text-[#1F5EFF] underline underline-offset-4">
                {t.you.addEmail}
              </button>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-[15px] font-bold text-[#0A2540]">{t.you.talkIn}</span>
              <div className="grid grid-cols-2 gap-3">
                {(["hi", "en"] as Language[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={language === l}
                    onClick={() => { setLanguage(l); saveLanguage(l); }}
                    className={`h-12 cursor-pointer rounded-full border-2 text-base font-bold ${language === l ? "border-[#1F5EFF] bg-white text-[#1F5EFF]" : "border-[#C7D9FF] bg-[#E3EDFF] text-[#0A2540]"}`}
                  >
                    {l === "hi" ? t.you.hindi : t.you.english}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 h-6 w-6 shrink-0 cursor-pointer accent-[#1F5EFF]"
              />
              <span className="text-[15px] leading-relaxed text-[#0A2540]">{t.you.consent}</span>
            </label>
            <button type="button" onClick={() => setShowPrivacy(true)} className="flex cursor-pointer items-center gap-2 self-start text-[15px] font-bold text-[#1F5EFF] underline underline-offset-4">
              <Lock size={16} aria-hidden="true" />
              {t.you.privacy}
            </button>

            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
            <MainButton type="submit" ready={!missing && !busy}>{busy ? t.saving : missing || t.you.send}</MainButton>
            <SafetyLine>{t.never}</SafetyLine>
          </form>
        ) : null}

        {at >= 0 ? (
          <>
            <Progress done={done} total={questions.length} backLabel={t.back} onBack={back} />
            {justSaved ? (
              <p className="rounded-2xl border border-[#00A544]/30 bg-[#00A544]/10 px-4 py-3 text-[15px] font-medium leading-snug text-[#06632C]">{t.saved}</p>
            ) : null}
          </>
        ) : null}

        {step === "loans" ? (
          <>
            <Title lead={t.chooseMany}>{t.loans.title}</Title>
            <Tiles>
              {LOAN_KIND_ORDER.map((kind, i) => (
                <Tile
                  key={kind}
                  wide={i === LOAN_KIND_ORDER.length - 1}
                  label={t.loans.options[kind]}
                  picture={LOAN_PICTURES[kind]}
                  selected={loans.includes(kind)}
                  onClick={() => toggleLoan(kind)}
                />
              ))}
            </Tiles>
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
            <MainButton ready={loans.length > 0 && !busy} onClick={() => { if (loans.length) void save({ answers: { loans } }, "loans"); }}>
              {busy ? t.saving : loans.length ? t.continue : t.tapAtLeastOne}
            </MainButton>
          </>
        ) : null}

        {step === "amount" ? (
          <>
            <Title lead={t.amount.lead}>{t.amount.title}</Title>
            <Tiles>
              {AMOUNT_BAND_ORDER.map((band: AmountBand, i) => (
                <Tile
                  key={band}
                  wide={i === AMOUNT_BAND_ORDER.length - 1}
                  label={t.amount.options[band]}
                  picture={<Pile notes={i + 1} />}
                  selected={answers.amount === band}
                  disabled={busy}
                  onClick={() => void save({ answers: { amount: band } }, "amount")}
                />
              ))}
            </Tiles>
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
          </>
        ) : null}

        {step === "missed" ? (
          <>
            <Title lead={t.tapOne}>{t.missed.title}</Title>
            <Tiles>
              {MISSED_EMIS_ORDER.map((m) => (
                <Tile
                  key={m}
                  label={t.missed.options[m]}
                  picture={MISSED_PICTURES[m]}
                  selected={answers.missedEmis === m}
                  disabled={busy}
                  onClick={() => void save({ answers: { missedEmis: m } }, "missed")}
                />
              ))}
            </Tiles>
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
          </>
        ) : null}

        {step === "happening" ? (
          <>
            <Title lead={t.chooseMany}>{t.happening.title}</Title>
            <Tiles>
              {HAPPENING_ORDER.map((h, i) => (
                <Tile
                  key={h}
                  wide={i === HAPPENING_ORDER.length - 1}
                  label={t.happening.options[h]}
                  picture={HAPPENING_PICTURES[h]}
                  selected={happening.includes(h)}
                  onClick={() => toggleHappening(h)}
                />
              ))}
            </Tiles>
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
            <MainButton ready={happening.length > 0 && !busy} onClick={() => { if (happening.length) void save({ answers: { happening } }, "happening"); }}>
              {busy ? t.saving : happening.length ? t.continue : t.tapAtLeastOne}
            </MainButton>
          </>
        ) : null}

        {step === "money" ? (
          <>
            <Title lead={t.tapOne}>{t.money.title}</Title>
            <Tiles>
              {MONEY_ORDER.map((m) => (
                <Tile
                  key={m}
                  label={t.money.options[m]}
                  picture={MONEY_PICTURES[m]}
                  selected={answers.money === m}
                  disabled={busy}
                  onClick={() => void save({ answers: { money: m } }, "money")}
                />
              ))}
            </Tiles>
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
          </>
        ) : null}

        {step === "answer" ? (
          <>
            <Progress done={done} total={questions.length} backLabel={t.back} onBack={back} />
            <Title lead={t.answer.body[answers.missedEmis || "not_sure"]}>{t.answer.heading[answers.missedEmis || "not_sure"]}</Title>
            <ul className="flex flex-col gap-3 rounded-[28px] border-2 border-[#C7D9FF] bg-white p-5 text-[15px] leading-relaxed text-[#0A2540]">
              <li className="font-bold">{t.answer.bankDecides}</li>
              <li>{t.answer.noPromise}</li>
              <li>{t.answer.cibil}</li>
            </ul>
            <MainButton onClick={() => go("contact")}>{t.answer.next}</MainButton>
          </>
        ) : null}

        {step === "notForUs" ? (
          <>
            <Title lead={request?.notForUs === "secured_only" ? t.notForUs.secured : t.notForUs.under}>{t.notForUs.title}</Title>
            <MainButton onClick={() => go("loans")}>{t.notForUs.forgot}</MainButton>
            <Link href="/" className="self-center text-[15px] font-bold text-[#1F5EFF] underline underline-offset-4">{t.notForUs.home}</Link>
          </>
        ) : null}

        {step === "contact" ? (
          <>
            <Progress done={done} total={questions.length} backLabel={t.back} onBack={back} />
            <Title>{t.contact.title}</Title>
            <Tiles>
              <Tile
                label={t.contact.whatsapp}
                note={t.contact.whatsappNote}
                picture={<MessageCircle size={PICTURE} />}
                selected={request?.contactBy === "whatsapp"}
                disabled={busy}
                onClick={() => void saveContact({ by: "whatsapp", date: "", slot: "" })}
              />
              <Tile
                label={t.contact.call}
                note={t.contact.callNote}
                picture={<Phone size={PICTURE} />}
                selected={callTimes !== null}
                disabled={busy}
                onClick={openCallTimes}
              />
            </Tiles>
            {callTimes ? (
              <div className="flex flex-col gap-3">
                <p className="text-[17px] font-bold text-[#0A2540]">{t.contact.pickTime}</p>
                {callTimes.map((time) => (
                  <button
                    key={`${time.date}-${time.slot}`}
                    type="button"
                    disabled={busy}
                    onClick={() => void saveContact({ by: "call", date: time.date, slot: time.slot })}
                    className={`flex h-[58px] cursor-pointer items-center justify-between rounded-full border-2 px-6 text-base font-bold text-[#0A2540] disabled:cursor-wait disabled:opacity-60 ${
                      request?.callDate === time.date && request?.callSlot === time.slot ? "border-[#1F5EFF] bg-white" : "border-[#C7D9FF] bg-[#E3EDFF] hover:border-[#1F5EFF]/60"
                    }`}
                  >
                    <span>{dayLabel(t, time.date, now)}</span>
                    <span>{t.contact.slot[time.slot]}</span>
                  </button>
                ))}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void saveContact({ by: "call", date: "", slot: "" })}
                  className="cursor-pointer self-center py-2 text-[15px] font-bold text-[#1F5EFF] underline underline-offset-4"
                >
                  {t.contact.skip}
                </button>
              </div>
            ) : null}
            {problem ? <ProblemLine>{t.problem[problem]}</ProblemLine> : null}
          </>
        ) : null}

        {step !== "you" ? <SafetyLine>{t.never}</SafetyLine> : null}
      </div>

      {showPrivacy ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0A2540]/50" role="dialog" aria-modal="true" aria-label={t.you.privacy} onClick={() => setShowPrivacy(false)}>
          <div lang={language} className="flex w-full max-w-[520px] flex-col gap-4 rounded-t-[28px] bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xl font-bold leading-snug text-[#0A2540]">{t.you.privacy}</p>
              <button type="button" onClick={() => setShowPrivacy(false)} aria-label={t.back} className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C7D9FF] text-[#0A2540]">
                <X size={20} />
              </button>
            </div>
            <ul className="flex list-disc flex-col gap-3 pl-5 text-[15px] leading-relaxed text-[#0A2540]">
              {PRIVACY_LINES[language].map((line) => <li key={line}>{line}</li>)}
            </ul>
            <Link href="/privacy-policy" target="_blank" className="self-start text-[15px] font-bold text-[#1F5EFF] underline underline-offset-4">
              {language === "hi" ? "पूरी प्राइवेसी पॉलिसी पढ़ें" : "Read the full Privacy Policy"}
            </Link>
          </div>
        </div>
      ) : null}
    </Page>
  );
}

const PRIVACY_LINES: Record<Language, string[]> = {
  en: [
    "Your name and number are sent to us only when you tap Continue on this page.",
    "After that, each answer you tap is saved with your request, so our adviser can prepare.",
    "We use your name and number only to contact you about your loan problem.",
    "We never ask for PAN, Aadhaar or a bank OTP.",
    "To delete your details, email info@settleloans.in.",
  ],
  hi: [
    "आपका नाम और नंबर हमें तभी भेजा जाता है जब आप इस पेज पर \"आगे बढ़ें\" दबाते हैं।",
    "उसके बाद आपका हर जवाब आपकी रिक्वेस्ट के साथ सेव होता है, ताकि हमारे सलाहकार तैयारी कर सकें।",
    "हम आपका नाम और नंबर सिर्फ़ आपकी लोन की परेशानी के बारे में संपर्क करने के लिए इस्तेमाल करते हैं।",
    "हम कभी PAN, आधार या बैंक OTP नहीं माँगते।",
    "अपनी जानकारी हटवाने के लिए info@settleloans.in पर ईमेल करें।",
  ],
};
