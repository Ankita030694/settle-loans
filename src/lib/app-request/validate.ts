/**
 * Checks everything the app sends. Nothing here trusts the phone: every value is checked again before it is
 * saved, and only the known choices are accepted.
 */

import {
  AMOUNT_BANDS,
  AMOUNT_BAND_ORDER,
  HAPPENINGS,
  LOAN_KINDS,
  MISSED_EMIS,
  MONEY,
  MULTIPLE_LOANS_TYPE,
  NEEDS,
  type CallSlot,
  type ContactBy,
  type Language,
} from "../help-request/options";
import { cleanIndianMobile } from "../help-request/validate";
import { AppError, DECISIONS, DOUBTS, NO_REASONS, type AppAnswers, type AppPatch, type WeekAnswer } from "./record";

type Json = Record<string, unknown>;

function refuse(message: string, code = "VALIDATION_ERROR"): never {
  throw new AppError(400, code, message);
}

function asObject(body: unknown): Json {
  if (!body || typeof body !== "object" || Array.isArray(body)) refuse("The message could not be read.", "INVALID_JSON");
  return body as Json;
}

const has = (v: unknown) => v !== undefined && v !== null;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isOneOf = <T extends string>(table: Record<T, unknown>, v: unknown): v is T =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(table, v);

function choice<T extends string>(table: Record<T, unknown>, v: unknown, name: string): T | undefined {
  if (!has(v)) return undefined;
  return isOneOf(table, v) ? v : refuse(`${name} is not one of the choices.`);
}
function choices<T extends string>(table: Record<T, unknown>, v: unknown, name: string): T[] | undefined {
  if (!has(v)) return undefined;
  if (!Array.isArray(v) || v.length > Object.keys(table).length || !v.every((x) => isOneOf(table, x))) {
    return refuse(`${name} is not one of the choices.`);
  }
  return [...new Set(v as T[])];
}
const yes = (v: unknown, name: string): true | undefined => (!has(v) ? undefined : v === true ? true : refuse(`${name} can only be true.`));

function day(v: unknown, name: string): string | undefined {
  if (!has(v)) return undefined;
  const d = text(v, 10);
  const real = /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
  return real ? d : refuse(`${name} must be a real day, YYYY-MM-DD.`);
}

const PAN = /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/;
const LONG_NUMBER = /\d(?:[\s-]?\d){11,}/;
/** PAN, Aadhaar and card or account numbers are never kept, even when someone types one in the name box. */
export function safeText(v: unknown, max: number, name: string): string {
  const t = text(v, max).replace(/\s+/g, " ");
  return PAN.test(t) || LONG_NUMBER.test(t) ? refuse(`${name} must not have a PAN, Aadhaar or account number.`, "PROHIBITED_PII_DETECTED") : t;
}

const SLOTS: Record<CallSlot, true> = { morning: true, evening: true };
const WAYS: Record<ContactBy, true> = { call: true, whatsapp: true };
const LANGUAGES: Record<Language, true> = { en: true, hi: true };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOAN_TYPES = new Set([...Object.values(LOAN_KINDS).map((k) => k.loanType), MULTIPLE_LOANS_TYPE]);

export interface AppCreate {
  name: string;
  /** "+91" and 10 digits. */
  contactPhone: string;
  email: string;
  loanType: string;
  amountRange: string;
  totalDebt: number;
  answers: AppAnswers | null;
  contactBy?: ContactBy;
  callDate?: string;
  callSlot?: CallSlot;
  callWindow: string;
  consentGiven: boolean;
  consentVersion: string;
  consentTextHash: string;
  language: Language;
  origin: string;
}

/** A field that is new to this server is left out, not refused: a newer app must never lose a lead. */
export function checkCreate(body: unknown): AppCreate {
  const b = asObject(body);

  const name = safeText(b.name, 120, "The name");
  if ((name.match(/\p{L}/gu) || []).length < 2 || /[<>{}|\\]|https?:/i.test(name)) refuse("Enter a name with at least 2 letters.");
  const phone10 = cleanIndianMobile(b.phone);
  if (!phone10) refuse("Enter a valid 10-digit Indian mobile number.", has(b.phone) ? undefined : "PHONE_REQUIRED");
  const email = text(b.email, 160).toLowerCase();
  if (email && !EMAIL.test(email)) refuse("Enter a valid email address.");

  const loanType = text(b.loanType, 80);
  if (loanType && !LOAN_TYPES.has(loanType)) refuse("loanType is not one of the choices.");
  const amountRange = text(b.outstandingAmountRange, 80);
  const band = AMOUNT_BAND_ORDER.find((k) => AMOUNT_BANDS[k].legacy === amountRange);
  if (amountRange && !band) refuse("outstandingAmountRange is not one of the choices.");

  let answers: AppAnswers | null = null;
  if (has(b.answers)) {
    const a = asObject(b.answers);
    const all: AppAnswers = {
      need: choice(NEEDS, a.need, "need"),
      loans: choices(LOAN_KINDS, a.loans, "loans"),
      missedEmis: choice(MISSED_EMIS, a.missedEmis, "missedEmis"),
      happening: choices(HAPPENINGS, a.happening, "happening"),
      money: choice(MONEY, a.money, "money"),
    };
    // The database refuses `undefined`, so unanswered questions are left out.
    answers = Object.fromEntries(Object.entries(all).filter(([, v]) => v !== undefined));
  }

  const hash = text(b.consentTextHash, 64);
  return {
    name,
    contactPhone: `+91${phone10}`,
    email,
    loanType: loanType || LOAN_KINDS.loan.loanType,
    amountRange,
    totalDebt: band ? AMOUNT_BANDS[band].totalDebt : 0,
    answers,
    contactBy: choice(WAYS, b.contactBy, "contactBy"),
    callDate: day(b.callDate, "callDate"),
    callSlot: choice(SLOTS, b.callSlot, "callSlot"),
    callWindow: safeText(b.callWindow, 120, "callWindow") || "Within 1 working day",
    consentGiven: b.consentGiven === true,
    consentVersion: text(b.consentVersion, 60),
    consentTextHash: /^[a-f0-9]{64}$/i.test(hash) ? hash.toLowerCase() : "",
    language: choice(LANGUAGES, b.language, "language") || "en",
    origin: text(b.origin, 80).replace(/[^a-z0-9_-]/gi, "") || "home_cta",
  };
}

/** The request's id, as the database makes it. Any other text cannot be one. */
export function checkId(id: string): string {
  if (!/^[A-Za-z0-9_-]{10,40}$/.test(id)) throw new AppError(404, "CASE_REVIEW_NOT_FOUND", "Request not found.");
  return id;
}

/** Here an unknown field is refused: a change that is half understood is worse than none. */
function onlyKnown(b: Json, known: readonly string[]) {
  const strange = Object.keys(b).find((k) => !known.includes(k));
  if (strange) refuse("There is a field in the message that is not known.");
}

const PATCH_FIELDS = [
  "callWindow", "callWindowNote", "contactBy", "callDate", "callSlot", "understood", "doubts", "decision", "noReason",
  "askAgainOn", "askAgain", "feesSeen", "sendAgentTrouble", "status", "reason",
] as const;

export function checkPatch(body: unknown): AppPatch {
  const b = asObject(body);
  onlyKnown(b, PATCH_FIELDS);
  if (has(b.understood) && typeof b.understood !== "boolean") refuse("understood must be true or false.");
  if (has(b.status) && b.status !== "withdrawn") refuse("status can only be withdrawn.");

  const all: AppPatch = {
    callWindow: safeText(b.callWindow, 120, "callWindow") || undefined,
    contactBy: choice(WAYS, b.contactBy, "contactBy"),
    callDate: day(b.callDate, "callDate"),
    callSlot: choice(SLOTS, b.callSlot, "callSlot"),
    understood: b.understood as boolean | undefined,
    doubts: choices(DOUBTS, b.doubts, "doubts"),
    decision: choice(DECISIONS, b.decision, "decision"),
    noReason: choice(NO_REASONS, b.noReason, "noReason"),
    askAgainOn: day(b.askAgainOn, "askAgainOn"),
    askAgain: yes(b.askAgain, "askAgain"),
    feesSeen: yes(b.feesSeen, "feesSeen"),
    sendAgentTrouble: yes(b.sendAgentTrouble, "sendAgentTrouble"),
    status: b.status as "withdrawn" | undefined,
    reason: safeText(b.reason, 200, "reason") || undefined,
  };
  const patch = Object.fromEntries(Object.entries(all).filter(([, v]) => has(v))) as AppPatch;

  if (!Object.keys(patch).length) refuse("There is nothing to change.");
  if (patch.noReason && patch.decision !== "not_now") refuse("noReason goes with decision not_now.");
  if (patch.askAgainOn && patch.decision !== "thinking") refuse("askAgainOn goes with decision thinking.");
  if (patch.doubts && patch.understood !== false) refuse("doubts go with understood false.");
  return patch;
}

const WEEK_FIELDS = ["calls", "homeVisit", "notice", "threat", "family"] as const;

/** All blank means "nothing happened", which is an answer too. */
export function checkWeek(body: unknown): WeekAnswer {
  const b = asObject(body);
  onlyKnown(b, WEEK_FIELDS);
  const calls = b.calls ?? 0;
  if (typeof calls !== "number" || !Number.isInteger(calls) || calls < 0 || calls > 999) refuse("calls must be a whole number from 0 to 999.");
  const flag = (name: (typeof WEEK_FIELDS)[number]) => {
    const v = b[name] ?? false;
    return typeof v === "boolean" ? v : refuse(`${name} must be true or false.`);
  };
  return { calls: calls as number, homeVisit: flag("homeVisit"), notice: flag("notice"), threat: flag("threat"), family: flag("family") };
}

export type PhoneChoice = { on: true; address: string; language: Language } | { on: false };

/** Yes or no to messages. The address is what Firebase gave the phone. */
export function checkPhone(body: unknown): PhoneChoice {
  const b = asObject(body);
  onlyKnown(b, ["on", "address", "language"]);
  if (typeof b.on !== "boolean") refuse("on must be true or false.");
  if (!b.on) return { on: false };
  const address = typeof b.address === "string" && /^[A-Za-z0-9_:-]{10,400}$/.test(b.address) ? b.address : refuse("The phone's address is not valid.");
  return { on: true, address, language: choice(LANGUAGES, b.language, "language") || "en" };
}
