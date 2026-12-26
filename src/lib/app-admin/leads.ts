/** The clients of the app, for the admin: who they are, how far they have come, the advisor and the safety code. No database code here. */

import { allClients, canGet, isFromApp } from "../app-request/audience";
import { isoOf, readProgress, type AppCase } from "../app-request/record";
import { lastChange, progressOf } from "./clients";

/** Only what the list shows is read, so a client's form and notifications stay in the database. */
export const LEAD_FIELDS = [
  "name", "phone", "contactPhone", "loanType", "createdAt", "adviserName", "adviserPicture", "stage", "safetyCode",
  "status", "platform", "decision", "requestKeyHash", "step", "understood", "doubts", "noReason", "askAgainOn", "contactBy",
  "callDate", "callSlot", "updatedAt", "teamSyncedAt", "stepChangedAt", "newHelp",
] as const;
export type LeadCase = Pick<AppCase, (typeof LEAD_FIELDS)[number]>;

export interface LeadStore {
  /** The newest requests in `app_cases`, newest first, `max` at most. */
  newestCases(max: number): Promise<{ id: string; data: LeadCase }[]>;
}

export const MAX_CASES = 2000;

export function leadForAdmin(c: { id: string; data: LeadCase }, now: Date) {
  const { adviser } = readProgress(c.data);
  return {
    id: c.id,
    name: c.data.name || "",
    phone: c.data.contactPhone || c.data.phone || "",
    loanType: c.data.loanType || "",
    at: isoOf(c.data.createdAt),
    lastAt: lastChange(c.data),
    advisor: adviser?.name ?? "",
    picture: adviser?.picture ?? null,
    code: c.data.safetyCode || "",
    ...progressOf(c.data, now),
    /** False when there is no bell that could show a message. */
    canGet: canGet(c),
  };
}

export async function listLeads(store: LeadStore, now: Date, max = MAX_CASES) {
  const cases = await store.newestCases(max);
  const more = cases.length >= max;
  return {
    leads: cases.filter(isFromApp).map((c) => leadForAdmin(c, now)),
    /** How many get a message for "All clients". Null when there are too many to count here. */
    clients: more ? null : allClients(cases).length,
    /** True when older leads are left out. */
    more,
  };
}
