/**
 * Who gets what the admin writes in the app. The scheduler in Firebase has a copy of this file (see notices.ts).
 *
 * The bell in the app shows only the newest open request of a phone, so a message goes into that request.
 * No database code here.
 */

import { toDate, type AppCase } from "./record";

export interface Client {
  id: string;
  data: Pick<AppCase, "status" | "requestKeyHash" | "createdAt"> & Partial<Pick<AppCase, "platform" | "decision">>;
}

const timeOf = (c: Client) => toDate(c.data.createdAt)?.getTime() ?? 0;

/** Requests from the website's own form are in `app_cases` too, but those people do not have the app. */
export const isFromApp = (c: Client) => c.data.platform !== "web";

/** Has an open request in the app, so there is a bell that can show the message. */
export const canGet = (c: Client) => isFromApp(c) && c.data.status === "received" && Boolean(c.data.requestKeyHash);

/** "All clients": each phone once, and nobody who said "No, not now". */
export function allClients<T extends Client>(cases: T[]): T[] {
  const newest = new Map<string, T>();
  for (const c of cases) {
    if (!canGet(c)) continue;
    const phone = c.data.requestKeyHash as string;
    const other = newest.get(phone);
    if (!other || timeOf(c) > timeOf(other)) newest.set(phone, c);
  }
  return [...newest.values()].filter((c) => c.data.decision !== "not_now");
}

/** "One client": the request their phone shows now. `samePhone` is every request of that phone. */
export const oneClient = <T extends Client>(samePhone: T[]): T | null =>
  samePhone.filter(canGet).sort((a, b) => timeOf(b) - timeOf(a))[0] ?? null;
