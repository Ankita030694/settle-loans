/**
 * Saving rules for the website help form (owner decisions, 2026-12-23):
 *   - the request is saved as soon as the person gives a name and a mobile number;
 *   - every later answer only adds to that same request;
 *   - each save writes the request (`app_cases`) and its lead (`ContactPageForm`, same id) together, and a
 *     later save stamps the lead with `updated` so the CRM sync picks the change up.
 *
 * No database code here: the store is passed in, so these rules can be tested without touching Firestore.
 */

import { AMOUNT_BANDS, loanTypeOf, notForUsReason, type HelpAnswers } from "./options";
import { answersOf, buildLeadFields, type Consent, type HelpCase } from "./note";
import { callWindowText } from "./slots";
import type { CreateInput, UpdateInput } from "./validate";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Requests one mobile number may start in 24 hours. */
export const MAX_REQUESTS_PER_NUMBER_PER_DAY = 10;

export interface HistoryEntry {
  /** Which question. */
  what: string;
  answer: string;
  at: number;
}

export interface Change {
  /** Only the request fields that changed. Fields the team types (stage, adviserName, step) are never here. */
  fields: Partial<HelpCase>;
  lead: Record<string, unknown>;
  history: HistoryEntry[];
}

export interface HelpStore {
  /** Every request ever made with this number. */
  findByPhone(contactPhone: string): Promise<Array<{ id: string; data: HelpCase }>>;
  get(id: string): Promise<HelpCase | null>;
  newId(): string;
  /** Saves a new request and its lead together: both or neither. */
  create(id: string, c: HelpCase, lead: Record<string, unknown>, history: HistoryEntry[]): Promise<void>;
  /**
   * Reads the request, asks `change` what to write, and saves it with the lead together.
   * Returns the request as it is after the save, or null when there is no such request.
   * `change` may return null (nothing to write) or throw to stop.
   */
  update(id: string, change: (c: HelpCase) => Change | null): Promise<HelpCase | null>;
}

export interface Clock {
  now: number;
  /** A new 4-digit safety code. */
  newCode: () => string;
}

/** What the person's own browser is allowed to see of a request. */
export interface PublicRequest {
  id: string;
  name: string;
  language: HelpCase["language"];
  answers: HelpAnswers;
  contactBy: HelpCase["contactBy"];
  callDate: string;
  callSlot: HelpCase["callSlot"];
  callWindow: string;
  safetyCode: string;
  status: HelpCase["status"];
  stage: string;
  adviserName: string;
  adviserPicture: string;
  step: number;
  notForUs: ReturnType<typeof notForUsReason>;
  createdAt: number;
}

export function publicRequest(id: string, c: HelpCase): PublicRequest {
  const answers = answersOf(c);
  return {
    id,
    name: c.name,
    language: c.language,
    answers,
    contactBy: c.contactBy,
    callDate: c.callDate,
    callSlot: c.callSlot,
    callWindow: c.callWindow,
    safetyCode: c.safetyCode,
    status: c.status,
    stage: c.stage,
    adviserName: c.adviserName,
    adviserPicture: c.adviserPicture,
    step: c.step,
    notForUs: notForUsReason(answers),
    createdAt: c.createdAt,
  };
}

/** Same-length compare that does not stop at the first different character. */
function sameHash(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

class NotAllowed extends Error {}

const sameList = (a: readonly string[] | undefined, b: readonly string[] | undefined) =>
  JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort());

export type CreateResult =
  | { ok: true; id: string; request: PublicRequest; reused: boolean }
  | { ok: false; error: "too_many" };

/**
 * Saves the basic details. A second tap, or the same person starting again within 24 hours in the same
 * browser, updates the request they already have, so nobody becomes two leads.
 */
export async function createRequest(store: HelpStore, input: CreateInput, keyHash: string, clock: Clock): Promise<CreateResult> {
  const contactPhone = `+91${input.phone10}`;
  const consent: Consent = { agreed: true, version: input.consentVersion, text: input.consentText, at: clock.now };

  const recent = (await store.findByPhone(contactPhone)).filter((r) => clock.now - r.data.createdAt < DAY_MS);
  const mine = recent
    .filter((r) => r.data.status === "received" && sameHash(r.data.requestKeyHash, keyHash))
    .sort((a, b) => b.data.createdAt - a.data.createdAt)[0];

  if (mine) {
    const after = await store.update(mine.id, (c) => {
      const answers = input.need ? { ...c.answers, need: input.need } : c.answers;
      const next: HelpCase = { ...c, name: input.name, email: input.email || c.email, language: input.language, latestConsent: consent, answers, updatedAt: clock.now };
      const history: HistoryEntry[] = input.need && input.need !== c.answers.need ? [{ what: "need", answer: input.need, at: clock.now }] : [];
      return {
        fields: { name: next.name, email: next.email, language: next.language, latestConsent: consent, answers, updatedAt: clock.now },
        lead: { ...buildLeadFields(next), updated: clock.now },
        history,
      };
    });
    if (after) return { ok: true, id: mine.id, request: publicRequest(mine.id, after), reused: true };
  }

  if (recent.length >= MAX_REQUESTS_PER_NUMBER_PER_DAY) return { ok: false, error: "too_many" };

  const id = store.newId();
  const c: HelpCase = {
    name: input.name,
    contactPhone,
    email: input.email,
    language: input.language,
    answers: input.need ? { need: input.need } : {},
    loanType: "",
    outstandingAmountRange: "",
    totalDebt: 0,
    contactBy: "call",
    callDate: "",
    callSlot: "",
    callWindow: "",
    safetyCode: clock.newCode(),
    requestKeyHash: keyHash,
    consent,
    latestConsent: consent,
    status: "received",
    stage: "received",
    adviserName: "",
    adviserPicture: "",
    step: 0,
    platform: "web",
    origin: input.origin,
    entryUrl: input.entryUrl,
    utm: input.utm,
    createdAt: clock.now,
    updatedAt: clock.now,
  };
  const history: HistoryEntry[] = [{ what: "details", answer: "saved", at: clock.now }];
  if (input.need) history.push({ what: "need", answer: input.need, at: clock.now });
  // `created` is epoch ms and never changes afterwards: the CRM sync selects new leads by it.
  await store.create(id, c, { ...buildLeadFields(c), created: clock.now }, history);
  return { ok: true, id, request: publicRequest(id, c), reused: false };
}

/** What a set of new answers changes on a request, or null when it changes nothing. */
export function changeFor(c: HelpCase, input: UpdateInput, now: number): Change | null {
  const fields: Partial<HelpCase> = {};
  const history: HistoryEntry[] = [];
  const a = input.answers;
  const answers = { ...c.answers };
  let answersChanged = false;

  if (a.need !== undefined && a.need !== answers.need) {
    answers.need = a.need;
    answersChanged = true;
    history.push({ what: "need", answer: a.need, at: now });
  }
  if (a.loans !== undefined && !sameList(a.loans, answers.loans)) {
    answers.loans = a.loans;
    answersChanged = true;
    fields.loanType = loanTypeOf(a.loans);
    history.push({ what: "loans", answer: a.loans.join(","), at: now });
  }
  if (a.missedEmis !== undefined && a.missedEmis !== answers.missedEmis) {
    answers.missedEmis = a.missedEmis;
    answersChanged = true;
    history.push({ what: "missedEmis", answer: a.missedEmis, at: now });
  }
  if (a.happening !== undefined && !sameList(a.happening, answers.happening)) {
    answers.happening = a.happening;
    answersChanged = true;
    history.push({ what: "happening", answer: a.happening.join(","), at: now });
  }
  if (a.money !== undefined && a.money !== answers.money) {
    answers.money = a.money;
    answersChanged = true;
    history.push({ what: "money", answer: a.money, at: now });
  }
  if (answersChanged) fields.answers = answers;

  if (a.amount !== undefined && AMOUNT_BANDS[a.amount].legacy !== c.outstandingAmountRange) {
    fields.outstandingAmountRange = AMOUNT_BANDS[a.amount].legacy;
    fields.totalDebt = AMOUNT_BANDS[a.amount].totalDebt;
    history.push({ what: "amount", answer: a.amount, at: now });
  }

  const contact = input.contact;
  if (contact && (contact.by !== c.contactBy || contact.date !== c.callDate || contact.slot !== c.callSlot)) {
    fields.contactBy = contact.by;
    fields.callDate = contact.date;
    fields.callSlot = contact.slot;
    fields.callWindow = contact.by === "whatsapp"
      ? "WhatsApp only, no call"
      : contact.date && contact.slot ? callWindowText({ date: contact.date, slot: contact.slot }) : "";
    history.push({ what: "contact", answer: [contact.by, contact.date, contact.slot].filter(Boolean).join(" "), at: now });
  }

  if (!history.length) return null;
  fields.updatedAt = now;
  return { fields, lead: { ...buildLeadFields({ ...c, ...fields }), updated: now }, history };
}

export type UpdateResult = { ok: true; request: PublicRequest } | { ok: false; error: "not_found" };

/** Adds answers or a contact choice to a request. Only the browser that holds the request's key may do this. */
export async function updateRequest(store: HelpStore, id: string, keyHash: string, input: UpdateInput, now: number): Promise<UpdateResult> {
  try {
    const after = await store.update(id, (c) => {
      if (c.status !== "received" || !sameHash(c.requestKeyHash, keyHash)) throw new NotAllowed();
      return changeFor(c, input, now);
    });
    return after ? { ok: true, request: publicRequest(id, after) } : { ok: false, error: "not_found" };
  } catch (err) {
    if (err instanceof NotAllowed) return { ok: false, error: "not_found" };
    throw err;
  }
}

/** The request, for the browser that holds its key. A wrong key and a missing request look the same. */
export async function readRequest(store: HelpStore, id: string, keyHash: string): Promise<PublicRequest | null> {
  const c = await store.get(id);
  if (!c || c.status !== "received" || !sameHash(c.requestKeyHash, keyHash)) return null;
  return publicRequest(id, c);
}
