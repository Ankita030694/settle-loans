/**
 * Call times a person can pick on the help form. Always Indian time, whatever the visitor's clock says.
 *   Morning 10 am to 1 pm: today's morning is offered only before 9 am.
 *   Evening 4 pm to 7 pm: today's evening is offered only before 3 pm.
 *   Sunday is never offered.
 */

import { CALL_SLOTS, type CallSlot } from "./options";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Today's slot closes this many hours before it starts (9 am for the morning, 3 pm for the evening). */
const CUT_OFF_HOURS_BEFORE = 1;
/** How far ahead a call can be booked. */
const MAX_DAYS_AHEAD = 14;

export interface CallTime {
  /** Indian calendar day, "YYYY-MM-DD". */
  date: string;
  slot: CallSlot;
}

/** A Date whose UTC fields read as Indian date and time. */
const istClock = (ms: number) => new Date(ms + IST_OFFSET_MS);
const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

function parseDay(date: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return dayKey(d) === date ? d : null;
}

/** True when this call time can still be booked at `nowMs`. */
export function isCallTimeOpen(nowMs: number, time: CallTime): boolean {
  const day = parseDay(time.date);
  const slot = CALL_SLOTS[time.slot];
  if (!day || !slot) return false;
  if (day.getUTCDay() === 0) return false;
  const now = istClock(nowMs);
  const today = parseDay(dayKey(now))!;
  const daysAhead = Math.round((day.getTime() - today.getTime()) / DAY_MS);
  if (daysAhead < 0 || daysAhead > MAX_DAYS_AHEAD) return false;
  if (daysAhead > 0) return true;
  const hourNow = now.getUTCHours() + now.getUTCMinutes() / 60;
  return hourNow < slot.startHour - CUT_OFF_HOURS_BEFORE;
}

/** The next `count` call times that can be booked, soonest first. */
export function nextCallTimes(nowMs: number, count = 3): CallTime[] {
  const out: CallTime[] = [];
  const today = parseDay(dayKey(istClock(nowMs)))!;
  for (let i = 0; i <= MAX_DAYS_AHEAD && out.length < count; i++) {
    const date = dayKey(new Date(today.getTime() + i * DAY_MS));
    for (const slot of ["morning", "evening"] as CallSlot[]) {
      if (out.length < count && isCallTimeOpen(nowMs, { date, slot })) out.push({ date, slot });
    }
  }
  return out;
}

/** "24 Dec" for a "YYYY-MM-DD" day ("" if it is not a real day). */
export function shortDay(date: string): string {
  const d = parseDay(date);
  return d ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` : "";
}

/** "24 Dec 2026, 10 am to 1 pm": the call window kept on the request. */
export function callWindowText(time: CallTime): string {
  const d = parseDay(time.date);
  if (!d) return "";
  const hours = time.slot === "morning" ? "10 am to 1 pm" : "4 pm to 7 pm";
  return `${shortDay(time.date)} ${d.getUTCFullYear()}, ${hours}`;
}

/** 0 = Sunday … 6 = Saturday for a "YYYY-MM-DD" day, or -1. */
export function weekdayOf(date: string): number {
  const d = parseDay(date);
  return d ? d.getUTCDay() : -1;
}
