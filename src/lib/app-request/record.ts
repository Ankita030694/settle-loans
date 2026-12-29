/**
 * One help request from the SettleLoans phone app, and what the person answers in the app after our call.
 *
 * App requests live in `app_cases`, next to the website's own (src/lib/help-request). The words for each
 * choice come from there, so a lead reads the same wherever it came from. No database code here.
 */

import type { CallSlot, ContactBy, Happening, Language, LoanKind, MissedEmis, Money, Need } from "../help-request/options";
import type { Notice } from "./notices";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export type Stage = "received" | "assigned" | "missed" | "talked";
export type Doubt = "fees" | "cibil" | "bank" | "agents";
export type Decision = "go_ahead" | "thinking" | "not_now";
export type NoReason = "fees_high" | "do_it_myself" | "family_said_no" | "other";

/** Which each choice reads as on the lead. */
export const DOUBTS: Record<Doubt, string> = {
  fees: "Fees",
  cibil: "CIBIL score",
  bank: "What the bank will do",
  agents: "Recovery agents",
};
export const DECISIONS: Record<Decision, string> = {
  go_ahead: "Yes, wants to start",
  thinking: "Needs time",
  not_now: "No, not now",
};
export const NO_REASONS: Record<NoReason, string> = {
  fees_high: "Fees are high",
  do_it_myself: "Will do it themselves",
  family_said_no: "Family said no",
  other: "Other reason",
};

/** A time as the database gives it back (a Timestamp), or as we make it (a Date). */
export type Moment = Date | number | string | { toDate(): Date };

export function toDate(value: Moment | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = typeof value === "object" && "toDate" in value ? value.toDate() : new Date(value as Date | number | string);
  return Number.isNaN(date.getTime()) ? null : date;
}
export const isoOf = (value: Moment | null | undefined) => toDate(value)?.toISOString() ?? null;

export interface AppAnswers {
  need?: Need;
  loans?: LoanKind[];
  missedEmis?: MissedEmis;
  happening?: Happening[];
  money?: Money;
}

/** One form as the client sent it. The latest one is in the request's own fields too. */
export interface AppForm {
  need: Need;
  answers: AppAnswers | null;
  loanType: string;
  outstandingAmountRange: string;
  contactBy: ContactBy;
  callDate: string | null;
  callSlot: CallSlot | null;
  callWindow: string;
  at: Moment;
  /** The work this form was about is finished. */
  closed?: true;
  /** Another number was typed in this form, with this name. It is only kept for the team to see. */
  typedName?: string;
  typedPhone?: string;
}

export interface AppConsent {
  given: true;
  version: string;
  /** SHA-256 of the exact sentence the person saw in the app. */
  textHash: string;
  timestamp: string;
}

/** One request in `app_cases`. Same field names as the app's first server, so older requests keep working. */
export interface AppCase {
  uid: null;
  /** SHA-256 of the secret key kept on the person's phone. The key itself is never stored. */
  requestKeyHash: string | null;
  name: string;
  /** "+91" and 10 digits. */
  phone: string;
  /** The number of the first form. It stays, also when a later form has another one. */
  contactPhone: string;
  phoneChecked: false;
  email: string;
  loanType: string;
  outstandingAmountRange: string;
  totalDebt: number;
  language: Language;
  answers: AppAnswers | null;
  /** Every form, the oldest first (forms.ts). Requests from before 26 Dec 2026 do not have this list. */
  forms?: AppForm[];
  /** What one more form was about, until our call about it. */
  newHelp?: Need | null;
  contactBy: ContactBy;
  callDate: string | null;
  callSlot: CallSlot | null;
  callWindow: string;
  safetyCode: string;
  status: "received" | "withdrawn";
  /** Typed by the team by hand, so these can hold anything. */
  stage: string;
  adviserName: string;
  adviserPicture: string;
  step: unknown;
  /** When the CRM last changed the three fields above, epoch ms (its clock). Set by team.ts, never typed. */
  teamChangedAt?: number;
  teamSyncedAt?: Moment;
  /** When the admin last tapped "Mark done" in the app. */
  stepChangedAt?: Moment;
  // What the person answered after our call.
  understood: boolean | null;
  doubts: Doubt[];
  decision: Decision | null;
  noReason: NoReason | null;
  /** The day to ask "Do you want to start?" again, "YYYY-MM-DD". */
  askAgainOn: string | null;
  askedAgainAt?: Moment | null;
  appAnswerAt?: Moment | null;
  feesSeenAt?: Moment | null;
  feesShown?: string;
  /** The Monday of the last week the client told us about recovery agents, "YYYY-MM-DD". */
  lastWeekStart?: string;
  agentTrouble?: string;
  agentTroubleSentAt?: Moment | null;
  withdrawalReason?: string | null;
  withdrawnAt?: Moment | null;
  /** The client's notifications, newest first. Made by the server; nobody types these. */
  notices?: Notice[];
  /** Key of the last "Your form is sent" that went to the phone, so it goes only once. */
  formTold?: string;
  /** True after the client said yes to messages on the phone. */
  messagesOn?: boolean;
  /** The phone's address for messages (its Firebase installation ID). */
  messagesTo?: string | null;
  messagesLanguage?: Language;
  consent: AppConsent;
  latestConsent: AppConsent;
  origin: string;
  platform: string;
  appVersion: string;
  createdAt: Moment;
  updatedAt: Moment;
}

export interface HistoryLine {
  what: string;
  answer: string;
  /** The admin who did it. Left out for the client and the CRM. */
  by?: string;
  at: Date;
}

/** What one tap in the app may change. */
export interface AppPatch {
  callWindow?: string;
  contactBy?: ContactBy;
  callDate?: string;
  callSlot?: CallSlot;
  understood?: boolean;
  doubts?: Doubt[];
  decision?: Decision;
  noReason?: NoReason;
  askAgainOn?: string;
  askAgain?: true;
  feesSeen?: true;
  sendAgentTrouble?: true;
  status?: "withdrawn";
  reason?: string;
}

/** A refusal the app understands. The app shows its own words for each code. */
export class AppError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

/** The Indian day `date` falls in, `days` later: "YYYY-MM-DD". */
export const indianDay = (date: Date, days = 0) =>
  new Date(date.getTime() + IST_OFFSET_MS + days * DAY_MS).toISOString().slice(0, 10);

/** "2026-12-22 16:40" in Indian time, so the team can sort by it. */
export function indianTime(value: Moment | null | undefined): string {
  const date = toDate(value);
  return date ? new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 16).replace("T", " ") : "";
}

export const LAST_STEP = 6;
/** 1 to 6. The team may type it by hand, so a wrong value means step 1. */
export function readStep(value: unknown): number {
  const step = Math.round(Number(value));
  return step >= 1 && step <= LAST_STEP ? step : 1;
}

const STAGES: Stage[] = ["received", "assigned", "missed", "talked"];

/**
 * Who is helping and how far the request has reached. The team types these by hand, so be forgiving: a name
 * alone moves the request to "assigned", and a stage without a name never shows a made-up person.
 */
export function readProgress(c: Partial<Pick<AppCase, "stage" | "adviserName" | "adviserPicture">>) {
  const name = typeof c.adviserName === "string" ? c.adviserName.trim().slice(0, 60) : "";
  const picture = String(c.adviserPicture || "").trim().toLowerCase();
  const typed = String(c.stage || "").trim().toLowerCase() as Stage;
  let stage: Stage = STAGES.includes(typed) ? typed : "received";
  if (!name) stage = "received";
  else if (stage === "received") stage = "assigned";
  return { stage, adviser: name ? { name, picture: picture === "woman" || picture === "man" ? picture : null } : null };
}

const ASK_AGAIN_DAYS = 7;
const ASK_AGAIN_MAX_DAYS = 60;

/** Nothing answered yet: a new request, or one that starts over. */
export const noAnswers = () => ({ understood: null, doubts: [] as Doubt[], decision: null, noReason: null, askAgainOn: null });

/**
 * Turns one tap in the app into the fields to change, plus lines for the `history` list, so the team can see
 * every answer with its time.
 */
export function applyAnswers(old: AppCase, patch: AppPatch, now: Date, feeText = ""): { change: Partial<AppCase>; history: HistoryLine[] } {
  const change: Partial<AppCase> = {};
  const history: HistoryLine[] = [];
  const note = (what: string, answer: string) => history.push({ what, answer, at: now });
  const callAgain: Stage = old.adviserName ? "assigned" : "received";

  if (patch.askAgain) {
    Object.assign(change, noAnswers(), { stage: callAgain, step: 1, askedAgainAt: now });
    note("asked_again", "yes");
  }

  if (patch.understood !== undefined) {
    Object.assign(change, noAnswers(), { understood: patch.understood });
    if (!patch.understood) {
      // They get another call, and the question is asked again after it.
      change.doubts = [...new Set(patch.doubts || [])];
      change.stage = callAgain;
    }
    note("understood", patch.understood ? "yes" : ["no", ...(change.doubts || [])].join(", "));
  }

  if (patch.decision) {
    const { decision } = patch;
    change.decision = decision;
    change.understood = true;
    change.doubts = [];
    change.noReason = decision === "not_now" ? (patch.noReason ?? old.noReason ?? null) : null;
    change.askAgainOn = null;
    if (decision === "thinking") {
      const day = patch.askAgainOn ?? indianDay(now, ASK_AGAIN_DAYS);
      if (day < indianDay(now, 1) || day > indianDay(now, ASK_AGAIN_MAX_DAYS)) {
        throw new AppError(400, "ASK_AGAIN_DAY_INVALID", `Pick a day from tomorrow up to ${ASK_AGAIN_MAX_DAYS} days from now.`);
      }
      change.askAgainOn = day;
    }
    if (decision === "go_ahead" && old.decision !== "go_ahead") {
      // The old call is over. They pick a time for the next one.
      change.callDate = null;
      change.callSlot = null;
      if ((old.contactBy || "call") === "call") change.callWindow = "Within 1 working day";
    }
    note("decision", [decision, change.noReason, change.askAgainOn].filter(Boolean).join(", "));
  }

  if (patch.feesSeen) {
    change.feesSeenAt = now;
    change.feesShown = feeText;
    note("saw_fees", feeText);
  }

  if (patch.askAgain || patch.understood !== undefined || patch.decision) {
    change.appAnswerAt = now;
    // Saying "yes" one more time does not end the wait for our call about another problem.
    const stillWaits = patch.decision === "go_ahead" && old.decision === "go_ahead" && readProgress(old).stage !== "talked";
    if (!stillWaits || patch.askAgain) change.newHelp = null;
  }
  return { change, history };
}

// ── What recovery agents did, one answer a week ─────────────────────────────────────────────────────

export interface WeekAnswer {
  calls: number;
  homeVisit: boolean;
  notice: boolean;
  threat: boolean;
  family: boolean;
}
export interface AgentWeek extends WeekAnswer {
  /** Like "2026-W52". */
  week: string;
  /** Its Monday, "YYYY-MM-DD". */
  weekStart: string;
}

const WEEKS_SHOWN = 4;

/** The week `date` is in, Monday to Sunday, Indian time. */
export function weekOf(date: Date): { id: string; start: string } {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const monday = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - ((ist.getUTCDay() + 6) % 7) * DAY_MS;
  // A week belongs to the year its Thursday is in.
  const thursday = new Date(monday + 3 * DAY_MS);
  const year = thursday.getUTCFullYear();
  const number = 1 + Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / (7 * DAY_MS));
  return { id: `${year}-W${String(number).padStart(2, "0")}`, start: new Date(monday).toISOString().slice(0, 10) };
}

/** The Monday of the oldest week the app shows. */
export const oldestWeekShown = (now: Date) => weekOf(new Date(now.getTime() - (WEEKS_SHOWN - 1) * 7 * DAY_MS)).start;

export function readWeek(id: string, w: Record<string, unknown>): AgentWeek {
  return {
    week: id,
    weekStart: String(w.weekStart || ""),
    calls: Math.max(0, Math.round(Number(w.calls) || 0)),
    homeVisit: w.homeVisit === true,
    notice: w.notice === true,
    threat: w.threat === true,
    family: w.family === true,
  };
}

/** "Last 4 weeks: 18 calls, 1 home visit, 1 notice", for the lead. */
export function agentTroubleText(weeks: AgentWeek[]): string {
  const calls = weeks.reduce((sum, w) => sum + w.calls, 0);
  const count = (key: "homeVisit" | "notice" | "threat" | "family") => weeks.filter((w) => w[key]).length;
  const some = (n: number, one: string) => (n ? `${n} ${one}${n === 1 ? "" : "s"}` : "");
  const parts = [
    some(calls, "call"),
    some(count("homeVisit"), "home visit"),
    some(count("notice"), "notice"),
    count("threat") ? "agents threatened them" : "",
    count("family") ? "family was called" : "",
  ].filter(Boolean);
  return `Last 4 weeks: ${parts.join(", ") || "no trouble"}`;
}
