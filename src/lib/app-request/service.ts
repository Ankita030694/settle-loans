/**
 * What the app's API does. The request (`app_cases`) and its lead (`ContactPageForm`, same id) are always
 * saved together, both or neither. A later save stamps the lead with `updated`, so the CRM sync picks it up.
 *
 * No database code here: the store is passed in, so all of this can be tested without touching Firestore.
 */

import { formOf, formsOf, formsToday, joinForm, newHelpOf } from "./forms";
import { buildAppLead } from "./lead";
import { formNotice, lastFormNotice, newNotices, noticesForApp, withNew } from "./notices";
import {
  AppError,
  agentTroubleText,
  applyAnswers,
  isoOf,
  noAnswers,
  oldestWeekShown,
  readProgress,
  readStep,
  toDate,
  weekOf,
  type AgentWeek,
  type AppCase,
  type AppConsent,
  type AppPatch,
  type HistoryLine,
  type WeekAnswer,
} from "./record";
import { RESPONSE_PROMISE, readSettings, type AppSettings } from "./settings";
import type { AppCreate } from "./validate";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Forms one mobile number, or one phone, may send in 24 hours. */
export const MAX_REQUESTS_PER_NUMBER_PER_DAY = 10;

export interface Found {
  id: string;
  data: AppCase;
}
export interface Save {
  /** Only the request fields that changed, so the team's typing is never overwritten. */
  fields: Partial<AppCase>;
  lead?: Record<string, unknown>;
  history?: HistoryLine[];
}

export interface AppStore {
  /** `app_settings/main`, typed by the team, or null. */
  settings(): Promise<Record<string, unknown> | null>;
  findByKey(keyHash: string): Promise<Found[]>;
  findByPhone(contactPhone: string): Promise<Found[]>;
  newId(): string;
  create(id: string, c: AppCase, lead: Record<string, unknown>, history: HistoryLine[]): Promise<void>;
  /**
   * Reads the request and its weeks from `oldest` on, asks `change` what to write, and saves it in one go: the
   * team may be typing in the same record at the same moment. `change` may throw to stop.
   */
  update(id: string, oldest: string, change: (c: AppCase | null, weeks: AgentWeek[]) => Save): Promise<{ c: AppCase; weeks: AgentWeek[] }>;
  weeks(id: string, oldest: string): Promise<AgentWeek[]>;
  saveWeek(id: string, week: string, answer: Record<string, unknown>): Promise<void>;
  /** What happened on this request, line by line, the oldest first. */
  readHistory(id: string): Promise<HistoryLine[]>;
}

export interface Clock {
  now: Date;
  /** A new 4-digit safety code. */
  newCode: () => string;
}

export interface Phone {
  /** SHA-256 of the key the phone sent, or null when it sent none. */
  keyHash: string | null;
  platform: string;
  appVersion: string;
}

/** What the person's own phone gets back. */
export function forApp(id: string, c: AppCase, weeks: AgentWeek[] = []) {
  return {
    id,
    name: c.name,
    phone: c.contactPhone || c.phone,
    email: c.email || "",
    loanType: c.loanType || "",
    outstandingAmountRange: c.outstandingAmountRange || "",
    callWindow: c.callWindow || "Within 1 working day",
    status: c.status || "received",
    ...readProgress(c),
    safetyCode: c.safetyCode || null,
    contactBy: c.contactBy || "call",
    callDate: c.callDate || null,
    callSlot: c.callSlot || null,
    answers: c.answers || null,
    understood: typeof c.understood === "boolean" ? c.understood : null,
    doubts: Array.isArray(c.doubts) ? c.doubts : [],
    decision: c.decision || null,
    noReason: c.noReason || null,
    askAgainOn: c.askAgainOn || null,
    feesSeen: Boolean(c.feesSeenAt),
    step: readStep(c.step),
    weeks,
    agentTroubleSentAt: isoOf(c.agentTroubleSentAt),
    notices: noticesForApp(c),
    messagesOn: c.messagesOn === true,
    /** What they asked for in one more form. Null after our call about it. */
    newHelp: newHelpOf(c),
    /** Everything they asked for, the newest first. */
    forms: formsOf(c).map((f) => ({ need: f.need, at: isoOf(f.at), closed: f.closed === true })).reverse(),
    origin: c.origin || "home_cta",
    totalDebt: Number(c.totalDebt) || 0,
    language: c.language || "en",
    responsePromise: RESPONSE_PROMISE,
    createdAt: isoOf(c.createdAt),
    updatedAt: isoOf(c.updatedAt),
  };
}
export type RequestForApp = ReturnType<typeof forApp>;

const timeOf = (f: Found) => toDate(f.data.createdAt)?.getTime() ?? 0;

/** This phone's request: the newest open one, or the newest one they cancelled. */
async function requestOf(store: AppStore, keyHash: string | null): Promise<Found | null> {
  const found = (keyHash ? await store.findByKey(keyHash) : []).sort((a, b) => timeOf(b) - timeOf(a));
  return found.find((f) => f.data.status === "received") ?? found[0] ?? null;
}

/** Without the settings, or without the database, the app must still open. */
export async function getSettings(open: () => Promise<AppStore>): Promise<AppSettings> {
  try {
    return readSettings(await (await open()).settings());
  } catch (err) {
    console.error("app-request: settings could not be read", err);
    return readSettings(null);
  }
}

/** The app is open, so it shows what is new by itself: it goes in the list, and not to the phone as well. */
async function addNewNotices(store: AppStore, f: Found, now: Date): Promise<Found> {
  if (!newNotices(f.data, now).length) return f;
  try {
    const { c } = await store.update(f.id, oldestWeekShown(now), (old) => ({ fields: old ? { notices: withNew(old, newNotices(old, now)) } : {} }));
    return { id: f.id, data: c };
  } catch (err) {
    console.error("app-request: notifications could not be saved", err);
    return f;
  }
}

export async function getActive(store: AppStore, keyHash: string, now: Date) {
  const mine = await requestOf(store, keyHash);
  const open = mine?.data.status === "received" ? await addNewNotices(store, mine, now) : null;
  const weeks = open ? await store.weeks(open.id, oldestWeekShown(now)) : [];
  return {
    active: open ? forApp(open.id, open.data, weeks) : null,
    /** Who this phone belongs to, also after they cancelled: the app does not ask for the number again. */
    client: mine
      ? { name: mine.data.name, phone: mine.data.contactPhone || mine.data.phone, safetyCode: mine.data.safetyCode || "" }
      : null,
    responsePromise: RESPONSE_PROMISE,
    minDebt: readSettings(null).minDebt,
  };
}

/** The same form can come two times when the internet is slow. That is one notification. */
const SAME_TAP_MS = 2 * 60 * 1000;

function withFormNotice(old: AppCase, now: Date) {
  const last = toDate(lastFormNotice(old)?.at)?.getTime() ?? 0;
  return now.getTime() - last < SAME_TAP_MS ? {} : { notices: withNew(old, [formNotice(now)]) };
}

/**
 * Saves a new request with its lead. Under ₹3 lakh nothing is saved: the app then shows the free guides. One
 * more form from the same phone goes into the request that is already there, so nobody becomes two leads.
 */
export async function createRequest(store: AppStore, input: AppCreate, phone: Phone, clock: Clock) {
  const { now } = clock;
  const { minDebt } = readSettings(null);
  if (input.totalDebt < minDebt) {
    return { status: 200, body: { eligible: false, selfHelp: true, minDebt, totalDebt: input.totalDebt, responsePromise: RESPONSE_PROMISE } };
  }
  if (!input.consentGiven) throw new AppError(400, "CONSENT_REQUIRED", "The person must agree to be contacted first.");

  const consent: AppConsent = {
    given: true,
    version: input.consentVersion || "not-given",
    textHash: input.consentTextHash,
    timestamp: now.toISOString(),
  };
  const mine = await requestOf(store, phone.keyHash);
  if (mine) {
    const { c } = await store.update(mine.id, oldestWeekShown(now), (old) => {
      if (!old) throw new AppError(404, "CASE_REVIEW_NOT_FOUND", "Request not found.");
      if (formsToday(old, now) >= MAX_REQUESTS_PER_NUMBER_PER_DAY) throw tooMany();
      const { fields: joined, history } = joinForm(old, input, phone, consent, now, clock.newCode);
      const fields = { ...joined, ...withFormNotice(old, now) };
      return { fields, lead: { ...buildAppLead({ ...old, ...fields }), updated: now.getTime() }, history };
    });
    return { status: 200, body: { eligible: true, deduplicated: true, caseReview: forApp(mine.id, c), responsePromise: RESPONSE_PROMISE } };
  }

  const sameDay = (f: Found) => now.getTime() - timeOf(f) <= DAY_MS;
  const today = (await store.findByPhone(input.contactPhone)).filter(sameDay);
  if (today.length >= MAX_REQUESTS_PER_NUMBER_PER_DAY) throw tooMany();

  const id = store.newId();
  const fromForm = {
    name: input.name,
    phone: input.contactPhone,
    contactPhone: input.contactPhone,
    email: input.email,
    loanType: input.loanType,
    outstandingAmountRange: input.amountRange,
    totalDebt: input.totalDebt,
    language: input.language,
    callDate: input.callDate ?? null,
    callSlot: input.callSlot ?? null,
    callWindow: input.callWindow,
    contactBy: input.contactBy ?? ("call" as const),
    answers: input.answers,
    latestConsent: consent,
    origin: input.origin,
    platform: phone.platform,
    appVersion: phone.appVersion,
    status: "received" as const,
    updatedAt: now,
  };

  const c: AppCase = {
    uid: null,
    requestKeyHash: phone.keyHash,
    phoneChecked: false,
    ...fromForm,
    forms: [formOf(fromForm, now)],
    safetyCode: clock.newCode(),
    stage: "received",
    adviserName: "",
    adviserPicture: "",
    step: 1,
    ...noAnswers(),
    notices: [formNotice(now)],
    consent,
    createdAt: now,
  };
  // `created` is epoch ms and never changes afterwards: the CRM sync selects new leads by it.
  await store.create(id, c, { ...buildAppLead(c), created: now.getTime() }, []);
  return { status: 201, body: { eligible: true, deduplicated: false, caseReview: forApp(id, c), responsePromise: RESPONSE_PROMISE } };
}

export const tooMany = () => new AppError(429, "RATE_LIMITED", "Too many tries. Please wait and try again.");

/** Someone else's request looks the same as one that does not exist. */
function mineOnly(c: AppCase | null, keyHash: string): AppCase {
  if (!c || !c.requestKeyHash || c.requestKeyHash !== keyHash) throw new AppError(404, "CASE_REVIEW_NOT_FOUND", "Request not found.");
  return c;
}
const cancelled = () => new AppError(409, "CASE_REVIEW_ALREADY_WITHDRAWN", "This request was cancelled.");

/** The new call time, or WhatsApp, as one line for the `history` list. */
function newTimeLine(old: AppCase, patch: AppPatch, now: Date): HistoryLine {
  if ((patch.contactBy ?? old.contactBy) === "whatsapp") return { what: "whatsapp", answer: "yes", at: now };
  return { what: "call_time", answer: patch.callDate ? [patch.callDate, patch.callSlot].filter(Boolean).join(", ") : patch.callWindow || "", at: now };
}

/** A new call time, an answer after the call, "send this to Neha", or a cancel. The consent is always kept. */
export async function changeRequest(store: AppStore, id: string, keyHash: string, patch: AppPatch, clock: Clock) {
  const { now } = clock;
  const cancels = patch.status === "withdrawn";
  const newTime = patch.callWindow !== undefined || patch.contactBy !== undefined || patch.callDate !== undefined;
  const feeText = patch.feesSeen ? (await getSettings(async () => store)).feeText.en : "";

  const { c, weeks } = await store.update(id, oldestWeekShown(now), (found, recent) => {
    const old = mineOnly(found, keyHash);
    if (old.status === "withdrawn" && !cancels) throw cancelled();
    const { change, history } = applyAnswers(old, patch, now, feeText);
    const trouble = patch.sendAgentTrouble ? agentTroubleText(recent) : "";
    if (newTime) history.push(newTimeLine(old, patch, now));
    if (trouble) history.push({ what: "agent_trouble", answer: trouble, at: now });
    if (cancels && old.status !== "withdrawn") history.push({ what: "cancelled", answer: patch.reason || "", at: now });
    const fields: Partial<AppCase> = {
      // Picking a new time after a missed call puts the request back in line.
      ...(newTime && readProgress(old).stage === "missed" ? { stage: "assigned" } : {}),
      ...change,
      ...(newTime ? { contactBy: patch.contactBy ?? old.contactBy ?? "call", callDate: patch.callDate ?? null, callSlot: patch.callSlot ?? null } : {}),
      ...(patch.callWindow !== undefined ? { callWindow: patch.callWindow } : {}),
      ...(patch.sendAgentTrouble ? { agentTrouble: trouble, agentTroubleSentAt: now } : {}),
      ...(old.safetyCode ? {} : { safetyCode: clock.newCode() }),
      ...(cancels ? { status: "withdrawn" as const, withdrawalReason: patch.reason || old.withdrawalReason || null, withdrawnAt: old.withdrawnAt || now, messagesOn: false, messagesTo: null } : {}),
      updatedAt: now,
    };
    return { fields, lead: { ...buildAppLead({ ...old, ...fields }), updated: now.getTime() }, history };
  });
  return { caseReview: forApp(id, c, weeks), responsePromise: RESPONSE_PROMISE };
}

/** What recovery agents did this week. Answering again replaces this week's answer. The lead gets it only when asked. */
export async function saveWeek(store: AppStore, id: string, keyHash: string, answer: WeekAnswer, now: Date) {
  const oldest = oldestWeekShown(now);
  const week = weekOf(now);
  const { c } = await store.update(id, oldest, (found) => {
    const old = mineOnly(found, keyHash);
    if (old.status !== "received") throw cancelled();
    // This week is new, so what the team was sent before is no longer complete.
    return { fields: { lastWeekStart: week.start, ...(old.agentTroubleSentAt ? { agentTroubleSentAt: null } : {}) } };
  });
  const nothing = !(answer.calls || answer.homeVisit || answer.notice || answer.threat || answer.family);
  await store.saveWeek(id, week.id, { weekStart: week.start, ...answer, nothing, savedAt: now });
  return { caseReview: forApp(id, c, await store.weeks(id, oldest)) };
}
