/**
 * Checks everything the browser sends to the help-request routes. Nothing here trusts the page:
 * every value is re-checked against the allowed choices before it is saved.
 */

import {
  AMOUNT_BANDS,
  HAPPENINGS,
  LOAN_KINDS,
  MISSED_EMIS,
  MONEY,
  NEEDS,
  type AmountBand,
  type CallSlot,
  type ContactBy,
  type Happening,
  type HelpAnswers,
  type Language,
  type LoanKind,
  type Need,
} from "./options";
import { EMPTY_UTM, type Utm } from "./note";
import { isCallTimeOpen } from "./slots";

/** What went wrong, as a short word the page turns into a sentence. */
export type InputError = "name" | "phone" | "email" | "consent" | "key" | "answers" | "contact";

export type Checked<T> = { ok: true; value: T } | { ok: false; error: InputError };

export interface CreateInput {
  name: string;
  phone10: string;
  email: string;
  language: Language;
  consentVersion: string;
  consentText: string;
  need?: Need;
  /** The secret the browser made for this request. */
  key: string;
  entryUrl: string;
  utm: Utm;
  origin: string;
}

export interface ContactChoice {
  by: ContactBy;
  date: string;
  slot: CallSlot | "";
}

export interface UpdateInput {
  answers: HelpAnswers;
  contact?: ContactChoice;
}

const text = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isOneOf = <T extends string>(table: Record<T, unknown>, v: unknown): v is T =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(table, v);

/** 10 digits starting with 6, 7, 8 or 9. Accepts "+91 98765 43210", "09876543210" and the like. */
export function cleanIndianMobile(value: unknown): string {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

/** At least 2 letters (any script), and nothing that looks like a link or markup. */
function cleanName(value: unknown): string {
  const name = text(value, 60).replace(/\s+/g, " ");
  const letters = name.match(/\p{L}/gu) || [];
  if (letters.length < 2 || /[<>{}|\]\[]|https?:/i.test(name)) return "";
  return name;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY = /^[A-Za-z0-9_-]{32,128}$/;
const SITE_URL = /^https:\/\/www\.settleloans\.in(\/|$)|^http:\/\/localhost(:\d+)?(\/|$)/;

function cleanUtm(value: unknown): Utm {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const out = { ...EMPTY_UTM };
  (Object.keys(out) as Array<keyof Utm>).forEach((k) => { out[k] = text(raw[k], 150); });
  return out;
}

export function checkCreate(body: unknown): Checked<CreateInput> {
  const b = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  const name = cleanName(b.firstName);
  if (!name) return { ok: false, error: "name" };
  const phone10 = cleanIndianMobile(b.phone);
  if (!phone10) return { ok: false, error: "phone" };
  const email = text(b.email, 120);
  if (email && !EMAIL.test(email)) return { ok: false, error: "email" };

  const consent = b.consent && typeof b.consent === "object" ? (b.consent as Record<string, unknown>) : {};
  const consentText = text(consent.text, 500);
  const consentVersion = text(consent.version, 20);
  if (consent.agreed !== true || !consentText || !consentVersion) return { ok: false, error: "consent" };

  const key = typeof b.key === "string" ? b.key : "";
  if (!KEY.test(key)) return { ok: false, error: "key" };

  const entryUrl = text(b.fullUrl, 500);
  return {
    ok: true,
    value: {
      name,
      phone10,
      email,
      language: b.language === "hi" ? "hi" : "en",
      consentVersion,
      consentText,
      need: isOneOf(NEEDS, b.need) ? b.need : undefined,
      key,
      entryUrl: SITE_URL.test(entryUrl) ? entryUrl : "",
      utm: cleanUtm(b.utmParameters),
      origin: text(b.origin, 40).replace(/[^a-z0-9_]/gi, ""),
    },
  };
}

function cleanList<T extends string>(table: Record<T, unknown>, value: unknown): T[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 10) return null;
  const out: T[] = [];
  for (const v of value) {
    if (!isOneOf(table, v)) return null;
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

export function checkUpdate(body: unknown, nowMs: number): Checked<UpdateInput> {
  const b = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const a = b.answers && typeof b.answers === "object" ? (b.answers as Record<string, unknown>) : {};
  const answers: HelpAnswers = {};

  if (a.need !== undefined) {
    if (!isOneOf(NEEDS, a.need)) return { ok: false, error: "answers" };
    answers.need = a.need as Need;
  }
  if (a.loans !== undefined) {
    const loans = cleanList<LoanKind>(LOAN_KINDS, a.loans);
    if (!loans) return { ok: false, error: "answers" };
    answers.loans = loans;
  }
  if (a.amount !== undefined) {
    if (!isOneOf(AMOUNT_BANDS, a.amount)) return { ok: false, error: "answers" };
    answers.amount = a.amount as AmountBand;
  }
  if (a.missedEmis !== undefined) {
    if (!isOneOf(MISSED_EMIS, a.missedEmis)) return { ok: false, error: "answers" };
    answers.missedEmis = a.missedEmis;
  }
  if (a.happening !== undefined) {
    const happening = cleanList<Happening>(HAPPENINGS, a.happening);
    if (!happening) return { ok: false, error: "answers" };
    // "None of these" cannot sit beside a real answer.
    answers.happening = happening.length > 1 ? happening.filter((h) => h !== "none") : happening;
  }
  if (a.money !== undefined) {
    if (!isOneOf(MONEY, a.money)) return { ok: false, error: "answers" };
    answers.money = a.money;
  }

  let contact: ContactChoice | undefined;
  if (b.contact !== undefined) {
    const c = b.contact && typeof b.contact === "object" ? (b.contact as Record<string, unknown>) : {};
    if (c.by === "whatsapp") {
      contact = { by: "whatsapp", date: "", slot: "" };
    } else if (c.by === "call") {
      const date = text(c.date, 10);
      const slot = c.slot === "morning" || c.slot === "evening" ? c.slot : "";
      if (!date && !slot) contact = { by: "call", date: "", slot: "" };
      else if (date && slot && isCallTimeOpen(nowMs, { date, slot })) contact = { by: "call", date, slot };
      else return { ok: false, error: "contact" };
    } else {
      return { ok: false, error: "contact" };
    }
  }

  if (!contact && Object.keys(answers).length === 0) return { ok: false, error: "answers" };
  return { ok: true, value: { answers, contact } };
}
