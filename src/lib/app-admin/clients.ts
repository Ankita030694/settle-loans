/**
 * How far each client of the app has come, for the admin: the place they are at now, and everything that
 * happened from the form until the loan is closed. "Mark done" moves the work to the next step. No database code.
 */

import type { CallSlot } from "../help-request/options";
import { isFromApp } from "../app-request/audience";
import { formsOf, newHelpOf } from "../app-request/forms";
import { noticesForApp } from "../app-request/notices";
import {
  AppError, LAST_STEP, indianDay, isoOf, oldestWeekShown, readProgress, readStep, toDate,
  type AppCase, type HistoryLine, type Moment,
} from "../app-request/record";
import type { AppStore, Found } from "../app-request/service";

// ── Where a client is now ───────────────────────────────────────────────────────────────────────────

/**
 * new: nobody has it yet. call: waits for a call. answer: the call is done, we wait for the client's answer.
 * time: needs time to think. yes: the work is going on. closed: the last step. no: "No, not now". cancelled.
 */
export type Place = "new" | "call" | "answer" | "time" | "yes" | "closed" | "no" | "cancelled";

type PlaceFields = Pick<AppCase, "status" | "decision" | "step" | "stage" | "adviserName" | "adviserPicture" | "newHelp">;

export function placeOf(c: PlaceFields): Place {
  if (c.status === "withdrawn") return "cancelled";
  if (c.decision === "not_now") return "no";
  if (c.decision === "go_ahead") return readStep(c.step) === LAST_STEP ? "closed" : "yes";
  if (c.decision === "thinking") return "time";
  const { stage, adviser } = readProgress(c);
  if (!adviser) return "new";
  return stage === "talked" ? "answer" : "call";
}

const ms = (value: Moment | null | undefined) => toDate(value)?.getTime() ?? 0;

/** When the client or the team last did something. */
export const lastChange = (c: Pick<AppCase, "createdAt" | "updatedAt" | "teamSyncedAt" | "stepChangedAt">) =>
  isoOf(new Date(Math.max(ms(c.createdAt), ms(c.updatedAt), ms(c.teamSyncedAt), ms(c.stepChangedAt))));

/** How many of the four parts (form, call, answer, work) are done. A cancelled request keeps what it had. */
function partsDone(c: PlaceFields & Pick<AppCase, "understood">): number {
  if (c.decision === "go_ahead") return readStep(c.step) === LAST_STEP ? 4 : 3;
  if (c.decision === "not_now") return 3;
  if (c.decision === "thinking" || c.understood === true) return 2;
  return readProgress(c).stage === "talked" ? 2 : 1;
}

/** What every list and page of the admin shows. */
export function progressOf(c: PlaceFields & Pick<AppCase, "understood" | "doubts" | "noReason" | "askAgainOn" | "contactBy" | "callDate" | "callSlot">, now: Date) {
  const place = placeOf(c);
  return {
    place,
    parts: partsDone(c),
    missed: (place === "call" || place === "yes") && readProgress(c).stage === "missed",
    doubts: place === "call" || place === "new" ? (Array.isArray(c.doubts) ? c.doubts : []) : [],
    step: readStep(c.step),
    /** They sent one more form, about this, and we have not talked about it yet. */
    newHelp: c.status === "received" ? newHelpOf(c) : null,
    noReason: c.noReason || null,
    askAgainOn: c.askAgainOn || null,
    /** The day to ask "Do you want to start?" has come. */
    askNow: place === "time" && Boolean(c.askAgainOn) && String(c.askAgainOn) <= indianDay(now),
    contactBy: c.contactBy || "call",
    callDate: c.callDate || null,
    callSlot: c.callSlot || null,
  };
}

// ── Everything that happened ────────────────────────────────────────────────────────────────────────

/** The four parts of a client's way, as the admin sees them. */
export type Part = "form" | "call" | "answer" | "work";
export type What =
  | "form" | "form_again" | "other_number" | "advisor" | "no_advisor" | "missed" | "talked" | "signed_up" | "call_time" | "whatsapp"
  | "understood" | "doubts" | "yes" | "time" | "no" | "asked_again" | "agent_trouble" | "cancelled";

export interface ClientEvent {
  part: Part;
  what: What;
  /** Null when the team typed it by hand in the database: then nobody knows the time. */
  at: string | null;
  name?: string;
  day?: string;
  slot?: CallSlot;
  /** The doubts, the reason for "no", what a form was about, or another number. */
  items?: string[];
  /** The client's own words, or older words for the call time. */
  text?: string;
}

type Raw = Omit<ClientEvent, "part" | "at"> & { t: number; noTime?: true };

const isDay = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
const isSlot = (v: string | undefined) => (v === "morning" || v === "evening" ? v : undefined);
/** One tap can save more than one line at the same moment, and the database gives those back in any order. */
const ORDER = ["asked_again", "understood", "decision", "team"];
const rank = (line: HistoryLine) => (ORDER.indexOf(line.what) + ORDER.length + 1) % (ORDER.length + 1);
const first = (name: string) => name.trim().split(/\s+/)[0].toLowerCase();

const PARTS: Part[] = ["form", "call", "answer", "work"];

/** Part by part, and in each part the oldest first. `reached[3]`: when the work came to step 3. */
export function eventsOf(c: AppCase, lines: HistoryLine[]): { events: ClientEvent[]; reached: Record<number, string> } {
  const started = ms(c.createdAt);
  const raw: Raw[] = [{ what: "form", t: started }];
  let reached: Record<number, string> = {};
  let [advisor, outcome] = ["", ""];

  for (const line of [...lines].sort((a, b) => ms(a.at) - ms(b.at) || rank(a) - rank(b))) {
    const t = ms(line.at);
    const words = String(line.answer ?? "").split(", ").map((w) => w.trim()).filter(Boolean);
    const add = (what: What, more: Partial<Raw> = {}) => raw.push({ what, t, ...more });
    switch (line.what) {
      case "form_again": add("form_again", { items: words.filter((w) => w !== "yes") }); break;
      case "other_number": add("other_number", { items: words.slice(0, 1), name: words.slice(1).join(", ") }); break;
      case "asked_again": add("asked_again"); reached = {}; break;
      case "call_time": {
        const day = isDay(words[0]);
        add("call_time", day ? { day, slot: isSlot(words[1]) } : { text: words.join(", ") });
        break;
      }
      case "whatsapp": add("whatsapp"); break;
      case "agent_trouble": add("agent_trouble"); break;
      case "cancelled": add("cancelled", { text: String(line.answer || "") }); break;
      case "understood": add(words[0] === "yes" ? "understood" : "doubts", { items: words.slice(1) }); break;
      case "decision":
        if (words[0] === "go_ahead") { add("yes"); reached[1] = new Date(t).toISOString(); }
        if (words[0] === "thinking") add("time", { day: isDay(words[1]) });
        if (words[0] === "not_now") add("no", { items: words.slice(1) });
        break;
      case "step": reached[readStep(words[0])] = new Date(t).toISOString(); break;
      case "team": {
        const [news, name = ""] = words;
        const sameNews = news === outcome;
        const newPerson = first(name) !== first(advisor);
        if (newPerson) add(name ? "advisor" : "no_advisor", { name: name || advisor });
        advisor = name;
        outcome = news;
        // Only the person changed: the new one has not called yet.
        if (sameNews && newPerson) break;
        if (news === "missed" || news === "talked") add(news, { name });
        if (news === "converted") {
          // The CRM's "signed up" is saved as the client's yes too. Show what really happened, once.
          const yes = raw.findIndex((e) => e.what === "yes" && e.t === t);
          if (yes >= 0) raw.splice(yes, 1);
          add("signed_up", { name });
          reached[2] ??= new Date(t).toISOString();
        }
        break;
      }
    }
  }

  // What the team typed by hand has no line in the history.
  const { stage, adviser } = readProgress(c);
  if (adviser && first(adviser.name) !== first(advisor)) raw.push({ what: "advisor", name: adviser.name, t: advisor ? Infinity : started, noTime: true });
  const calls = raw.filter((e) => e.what === "missed" || e.what === "talked" || e.what === "signed_up");
  if (adviser && stage === "missed" && calls.at(-1)?.what !== "missed") raw.push({ what: "missed", name: adviser.name, t: Infinity, noTime: true });
  if (adviser && stage === "talked" && !calls.some((e) => e.what !== "missed")) raw.push({ what: "talked", name: adviser.name, t: Infinity, noTime: true });
  // Requests from before these two got their own line.
  if (c.status === "withdrawn" && !raw.some((e) => e.what === "cancelled")) raw.push({ what: "cancelled", text: c.withdrawalReason || "", t: ms(c.withdrawnAt) || Infinity, ...(c.withdrawnAt ? {} : { noTime: true as const }) });
  const troubleSent = ms(c.agentTroubleSentAt);
  if (troubleSent && !raw.some((e) => e.what === "agent_trouble" && e.t === troubleSent)) raw.push({ what: "agent_trouble", t: troubleSent });

  let part: Part = "call";
  const events = raw
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.t === b.e.t ? a.i - b.i : a.e.t - b.e.t))
    .map(({ e: { t, noTime, ...e } }): ClientEvent => {
      const at = noTime ? null : new Date(t).toISOString();
      if (["form", "form_again", "other_number"].includes(e.what)) return { ...e, at, part: "form" };
      if (noTime && e.what !== "cancelled") return { ...e, at, part: "call" };
      if (["understood", "doubts", "yes", "time", "no", "asked_again"].includes(e.what)) part = "answer";
      if (e.what === "signed_up" && part !== "work") part = "answer";
      const mine = part;
      if (e.what === "yes" || e.what === "signed_up") part = "work";
      return { ...e, at, part: mine };
    })
    .sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
  return { events, reached };
}

// ── One client ──────────────────────────────────────────────────────────────────────────────────────

type Reader = { readCase(id: string): Promise<AppCase | null> };

const notFound = () => new AppError(404, "CLIENT_NOT_FOUND", "This client was not found.");

export const CLIENT_ID = /^[A-Za-z0-9]{10,40}$/;
export function checkClientId(id: unknown): string {
  if (typeof id !== "string" || !CLIENT_ID.test(id)) throw notFound();
  return id;
}

export async function readClient(cases: Reader, app: Pick<AppStore, "readHistory" | "weeks">, id: string, now: Date) {
  const c = await cases.readCase(id);
  if (!c || !isFromApp({ id, data: c })) throw notFound();
  const [lines, weeks] = await Promise.all([app.readHistory(id), app.weeks(id, oldestWeekShown(now))]);
  const byAdmin = new Set((Array.isArray(c.notices) ? c.notices : []).filter((n) => n.kind === "admin").map((n) => n.key));
  return {
    language: c.language || "en",
    email: c.email || "",
    form: {
      ...(c.answers || {}),
      loanType: c.loanType || "",
      amount: c.outstandingAmountRange || "",
      callWindow: c.callWindow || "",
      /** When the client said that we may contact them. */
      allowedAt: isoOf(c.consent?.timestamp),
    },
    /** Every form they sent, the newest first. */
    forms: formsOf(c).map(({ answers, outstandingAmountRange, at, ...f }) => ({ ...answers, ...f, amount: outstandingAmountRange, at: isoOf(at) })).reverse(),
    ...eventsOf(c, lines),
    weeks,
    agentTroubleSentAt: isoOf(c.agentTroubleSentAt),
    notices: noticesForApp(c).map((n) => ({ ...n, byAdmin: byAdmin.has(n.id) })),
    messagesOn: c.messagesOn === true,
  };
}

/** What "Mark done" sends: `{ "stepDone": 2 }`. The last step is the end, so there is nothing after it. */
export function checkStepDone(body: unknown): number {
  const b = (body && typeof body === "object" && !Array.isArray(body) ? body : {}) as Record<string, unknown>;
  const step = b.stepDone;
  if (Object.keys(b).length !== 1 || !Number.isInteger(step) || Number(step) < 1 || Number(step) >= LAST_STEP) {
    throw new AppError(400, "VALIDATION_ERROR", `stepDone must be a step from 1 to ${LAST_STEP - 1}.`);
  }
  return Number(step);
}

/** Moves the work to the next step. Asking twice moves it one time only. The lead for the CRM is not touched. */
export async function markStepDone(store: AppStore, id: string, step: number, admin: string, now: Date): Promise<{ found: Found; moved: boolean }> {
  let moved = false;
  const { c } = await store.update(id, oldestWeekShown(now), (old) => {
    moved = false;
    if (!old || !isFromApp({ id, data: old })) throw notFound();
    if (old.status !== "received" || old.decision !== "go_ahead") throw new AppError(409, "NO_WORK_NOW", "No work is going on for this client.");
    const current = readStep(old.step);
    if (current === step + 1) return { fields: {} };
    if (current !== step) throw new AppError(409, "STEP_CHANGED", "The step was changed in the meantime.");
    moved = true;
    return { fields: { step: step + 1, stepChangedAt: now }, history: [{ what: "step", answer: String(step + 1), by: admin, at: now }] };
  });
  return { found: { id, data: c }, moved };
}
