/**
 * The notifications a client gets about their request. The first one comes with the form. The others are worked
 * out from what the team types in `app_cases` (the caller's name, a missed call, the next step). They are kept
 * there in the list `notices`, and shown behind the bell in the app. The same words go to the phone when the client said yes to messages. What the
 * admin writes in the app is kept in the same list.
 *
 * The scheduler in Firebase has a copy of this file: after a change here run `npm run copy-rules` in
 * `firebase_scheduler/functions` and deploy it again.
 *
 * Anyone near a locked phone can read these words, so they never mention a loan, an amount or the safety code.
 * No database code here.
 */

import type { CallSlot } from "../help-request/options";
import { indianDay, isoOf, LAST_STEP, readProgress, readStep, toDate, weekOf, type AppCase, type Moment } from "./record";

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_KEPT = 30;
const MAX_FROM_ADMIN = 20;

/** Messages go to phones only between these hours, Indian time. */
export const FIRST_HOUR = 9;
export const LAST_HOUR = 19;
const CALL_DAY_HOUR = 9;
const ASK_AGAIN_HOUR = 10;
const WEEK_HOUR = 10;

type Kind = "form" | "caller" | "call_today" | "missed" | "question" | "photos" | "step" | "week" | "start" | "admin";

export interface Notice {
  /** What happened, in one line of text. The same key is never added twice. */
  key: string;
  kind: Kind;
  /** The caller's first name, or "". */
  name: string;
  whatsapp: boolean;
  /** The call's day, "YYYY-MM-DD". */
  day: string | null;
  slot: CallSlot | null;
  step: number;
  at: Moment;
  /** Only for "admin": the admin's own words. They are shown as typed, in every language. */
  title?: string;
  body?: string;
}

type Both = { en: string; hi: string };

/** What the app gets. `{day}` in the words is replaced by "Today", "Tomorrow" or the date when they are read. */
export interface NoticeForApp {
  id: string;
  at: string;
  /** A picture in the app: assets/art/<art>.png. */
  art: string;
  /** The page a tap opens. */
  opens: "request" | "week";
  day: string | null;
  title: Both;
  body: Both;
}

const msOf = (value: Moment | null | undefined) => toDate(value)?.getTime() ?? 0;
/** This hour of an Indian day. */
const atHour = (day: string, hour: number) => new Date(`${day}T${String(hour).padStart(2, "0")}:00:00+05:30`);
const slotEnds = (slot: CallSlot | null) => (slot === "morning" ? 13 : 19);
/** Someone may type the day by hand in the database, so anything but a day is left out. */
const dayOf = (value: unknown) => (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : null);
/** False when the call time is over. Then we say "Within 1 working day" and not a day that has passed. */
const isAhead = (day: string | null, slot: CallSlot | null, now: Date) => day !== null && now < atHour(day, slotEnds(slot));
const firstName = (name: string | undefined) => (name || "").trim().split(/\s+/)[0];

/**
 * What the client should know now. It follows the same order as "My request" in the app, so a notification
 * never says something the page behind it does not.
 */
export function dueNotices(c: AppCase, now: Date): Notice[] {
  if (c.status !== "received" || c.decision === "not_now") return [];
  const { stage, adviser } = readProgress(c);
  const step = readStep(c.step);
  const answered = msOf(c.appAnswerAt);
  const callDay = dayOf(c.callDate);
  const slot = c.callSlot || null;
  const callIsAhead = isAhead(callDay, slot, now);
  const about = {
    name: firstName(adviser?.name),
    whatsapp: c.contactBy === "whatsapp",
    day: callIsAhead ? callDay : null,
    slot,
    step,
    at: now,
  };

  if (stage === "missed") return [{ ...about, key: `missed:${answered}:${callDay ?? ""}:${slot ?? ""}`, kind: "missed" }];

  if (c.decision === "thinking") {
    const day = dayOf(c.askAgainOn);
    const at = day && atHour(day, ASK_AGAIN_HOUR);
    return at && now >= at ? [{ ...about, key: `start:${day}`, kind: "start", at }] : [];
  }

  const due: Notice[] = [];
  const saidYes = c.decision === "go_ahead";
  if (saidYes && step > 1) due.push({ ...about, key: `step:${msOf(c.askedAgainAt)}:${step}`, kind: step === 2 ? "photos" : "step" });
  if (!saidYes && stage === "assigned") due.push({ ...about, key: `caller:${about.name.toLowerCase()}`, kind: "caller" });
  if (!saidYes && stage === "talked" && c.understood !== true) due.push({ ...about, key: `question:${answered}`, kind: "question" });

  if (adviser && !about.whatsapp && (saidYes || stage === "assigned") && about.day === indianDay(now)) {
    const at = atHour(about.day, CALL_DAY_HOUR);
    if (now >= at) due.push({ ...about, key: `call_today:${about.day}`, kind: "call_today", at });
  }

  // "Did recovery agents trouble you this week?": every Monday from the first one after the client said yes, until the
  // work is finished. Only on the Monday itself, and not to someone who has told us already.
  const monday = weekOf(now).start;
  const askAt = atHour(monday, WEEK_HOUR);
  if (saidYes && step < LAST_STEP && monday === indianDay(now) && now >= askAt && answered < askAt.getTime() && c.lastWeekStart !== monday) {
    due.push({ ...about, key: `week:${monday}`, kind: "week", at: askAt });
  }
  return due;
}

const kept = (c: AppCase): Notice[] => (Array.isArray(c.notices) ? c.notices : []);

/** The ones that are not in the client's list yet. */
export function newNotices(c: AppCase, now: Date): Notice[] {
  const old = kept(c);
  const fresh = dueNotices(c, now).filter((n) => !old.some((o) => o.key === n.key));
  // "Neha will call you: Today" already says it, so no second one on the same day.
  const toldToday = [...old, ...fresh].some((n) => n.kind === "caller" && indianDay(toDate(n.at) ?? now) === indianDay(now));
  return toldToday ? fresh.filter((n) => n.kind !== "call_today") : fresh;
}

/** What the admin wrote, as one line in a client's list. `key` holds the message and its time, so it is added once. */
export const adminNotice = (key: string, title: string, body: string, at: Date): Notice => ({
  key, kind: "admin", name: "", whatsapp: false, day: null, slot: null, step: 1, at, title, body,
});

/** The first one: the form has come. Its key holds the time, so one more form brings a new line. */
export const formNotice = (now: Date): Notice => ({
  key: `form:${now.getTime()}`, kind: "form", name: "", whatsapp: false, day: null, slot: null, step: 1, at: now,
});

/** The one for the newest form. Null for forms from before 27 Dec 2026, and after "Delete my data". */
export const lastFormNotice = (c: AppCase): Notice | null => kept(c).find((n) => n.kind === "form") ?? null;

/**
 * An automatic notification is made again when it is not in the list, so the admin's messages must never push one
 * out: the two are counted apart.
 */
export function withNew(c: AppCase, fresh: Notice[]): Notice[] {
  let [admin, automatic] = [0, 0];
  // Last Monday's "this week" is over.
  const old = fresh.some((n) => n.kind === "week") ? kept(c).filter((n) => n.kind !== "week") : kept(c);
  return [...fresh, ...old].filter((n) => (n.kind === "admin" ? ++admin <= MAX_FROM_ADMIN : ++automatic <= MAX_KEPT));
}

const HOURS: Record<CallSlot, Both> = {
  morning: { en: "10 am - 1 pm", hi: "10 - 1 बजे" },
  evening: { en: "4 - 7 pm", hi: "4 - 7 बजे" },
};

type Words = Pick<NoticeForApp, "art" | "title" | "body">;

function wordsOf(n: Notice, picture: string | null): Words {
  const who = n.name;
  const hours = HOURS[n.slot ?? "evening"];
  const words = (art: string, en: [string, string], hi: [string, string]): Words => ({
    art,
    title: { en: en[0], hi: hi[0] },
    body: { en: en[1], hi: hi[1] },
  });
  // Every title and every body is one short line, so all boxes behind the bell have the same height (owner, 2026-12-27).
  switch (n.kind) {
    case "form":
      return words("reply", ["Congratulations!", "We have your request"], ["बधाई हो!", "आपकी रिक्वेस्ट मिल गई"]);
    case "caller": {
      if (n.whatsapp) {
        return words("wa", [`${who} will message you`, "Please reply on WhatsApp"], [`${who} का मैसेज आएगा`, "WhatsApp पर जवाब दें"]);
      }
      const face = picture === "woman" ? "adviser_a" : picture === "man" ? "adviser_b" : "call";
      const when = n.day ? { en: `{day}, ${hours.en}`, hi: `{day}, ${hours.hi}` } : { en: "Within 1 working day", hi: "1 वर्किंग डे में" };
      return words(face, [`${who} will call you`, when.en], [`आपको ${who} का कॉल आएगा`, when.hi]);
    }
    case "call_today":
      return words("call", [`${who} will call you`, `{day}, ${hours.en}`], [`आपको ${who} का कॉल आएगा`, `{day}, ${hours.hi}`]);
    case "missed":
      return n.whatsapp
        ? words("wa", [`${who} is waiting`, "Please reply on WhatsApp"], [`${who} को जवाब चाहिए`, "WhatsApp पर जवाब दें"])
        : words("missed", [`${who} called you`, "Choose a new time"], [`${who} का कॉल आया था`, "नया समय चुनें"]);
    case "question":
      return words("ask", ["One easy question", "Please tap to answer"], ["एक आसान सवाल", "टैप करके जवाब दें"]);
    case "photos":
      return words("papers", ["Please send 2 photos", "Tap to see which ones"], ["कृपया 2 फ़ोटो भेजें", "कौन सी, टैप करके देखें"]);
    case "step":
      if (n.step === LAST_STEP) return words("closed", ["Congratulations!", "All 6 steps are done"], ["बधाई हो!", "सभी 6 कदम पूरे हुए"]);
      return words("plan", [`You are on step ${n.step} of 6`, "See what comes next"], [`6 में से कदम ${n.step}`, "आगे क्या है, देखें"]);
    case "week":
      return words("ask", ["This week's question", "It takes only 1 minute"], ["इस हफ़्ते का सवाल", "सिर्फ़ 1 मिनट लगेगा"]);
    case "admin":
      return words("wa", [n.title ?? "", n.body ?? ""], [n.title ?? "", n.body ?? ""]);
    case "start":
      return words("morning", ["Do you want to start?", "You asked for time"], ["क्या हम शुरू करें?", "आपने समय मांगा था"]);
  }
}

/** The team may add the picture later, and the client may move the call: then the line follows the request. */
function asItIsNow(n: Notice, c: AppCase): { notice: Notice; picture: string | null } {
  const { adviser } = readProgress(c);
  if (n.kind !== "caller" || !adviser || firstName(adviser.name).toLowerCase() !== n.name.toLowerCase()) return { notice: n, picture: null };
  const day = dayOf(c.callDate);
  const moved = isAhead(day, c.callSlot, toDate(n.at) ?? new Date(0)) ? { day, slot: c.callSlot } : {};
  return { notice: { ...n, whatsapp: c.contactBy === "whatsapp", ...moved }, picture: adviser.picture };
}

function forApp(n: Notice, c: AppCase): NoticeForApp {
  const { notice, picture } = asItIsNow(n, c);
  return { id: n.key, at: isoOf(n.at) ?? "", opens: n.kind === "week" ? "week" : "request", day: notice.day, ...wordsOf(notice, picture) };
}

/** The client's list for the bell, newest first. */
export const noticesForApp = (c: AppCase): NoticeForApp[] =>
  kept(c)
    .map((n) => forApp(n, c))
    .sort((a, b) => b.at.localeCompare(a.at));

// ── To the phone ────────────────────────────────────────────────────────────────────────────────────

export interface PhoneMessage {
  id: string;
  art: string;
  opens: string;
  title: string;
  body: string;
  /** After this the words are no longer true, so a phone that was off must not get them. */
  until: Date;
}

const DAYS: Both[] = [
  { en: "Sun", hi: "रविवार" }, { en: "Mon", hi: "सोमवार" }, { en: "Tue", hi: "मंगलवार" }, { en: "Wed", hi: "बुधवार" },
  { en: "Thu", hi: "गुरुवार" }, { en: "Fri", hi: "शुक्रवार" }, { en: "Sat", hi: "शनिवार" },
];
const MONTHS: Both[] = [
  { en: "Jan", hi: "जनवरी" }, { en: "Feb", hi: "फ़रवरी" }, { en: "Mar", hi: "मार्च" }, { en: "Apr", hi: "अप्रैल" },
  { en: "May", hi: "मई" }, { en: "Jun", hi: "जून" }, { en: "Jul", hi: "जुलाई" }, { en: "Aug", hi: "अगस्त" },
  { en: "Sep", hi: "सितंबर" }, { en: "Oct", hi: "अक्टूबर" }, { en: "Nov", hi: "नवंबर" }, { en: "Dec", hi: "दिसंबर" },
];

/** "Today", "Tomorrow" or "Wed 30 Dec", the same words as in the app. */
function dayText(day: string, now: Date, hi: boolean): string {
  if (day === indianDay(now)) return hi ? "आज" : "Today";
  if (day === indianDay(now, 1)) return hi ? "कल" : "Tomorrow";
  const date = new Date(`${day}T00:00:00Z`);
  const [d, m] = [DAYS[date.getUTCDay()], MONTHS[date.getUTCMonth()]];
  return hi ? `${d.hi}, ${date.getUTCDate()} ${m.hi}` : `${d.en} ${date.getUTCDate()} ${m.en}`;
}

export const isMessageTime = (now: Date) => {
  const day = indianDay(now);
  return now >= atHour(day, FIRST_HOUR) && now < atHour(day, LAST_HOUR);
};

export function phoneMessage(n: Notice, c: AppCase, now: Date): PhoneMessage {
  const { id, art, opens, title, body, day } = forApp(n, c);
  const language = c.messagesLanguage ?? c.language;
  const hi = language === "hi";
  const read = (text: Both) => (hi ? text.hi : text.en).replace("{day}", day ? dayText(day, now, hi) : "");
  const midnight = atHour(indianDay(now, 1), 0);
  const until =
    n.kind === "call_today" ? atHour(indianDay(now), slotEnds(n.slot)) : body.en.includes("{day}") ? midnight : new Date(now.getTime() + 2 * DAY_MS);
  // Never "do not keep it at all": the phone may be in a tunnel.
  return { id, art, opens, title: read(title), body: read(body), until: new Date(Math.max(until.getTime(), now.getTime() + HOUR_MS / 4)) };
}
