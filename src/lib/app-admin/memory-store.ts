/** A stand-in for the database, for the tests and for a trial on a developer's computer. Never used in production. */

import { toDate, type AppCase } from "../app-request/record";
import type { AdminStore } from "./firestore-store";
import type { AdminMessage } from "./messages";

export interface AdminMemoryStore extends AdminStore {
  messages: Map<string, AdminMessage>;
}

/** `cases` are the requests of the app's own stand-in, so a form sent in the trial is a lead here. */
export function createAdminMemoryStore(cases: Map<string, AppCase>): AdminMemoryStore {
  const messages = new Map<string, AdminMessage>();
  const time = (c: AppCase) => toDate(c.createdAt)?.getTime() ?? 0;
  return {
    messages,
    newestCases: async (max) => [...cases.entries()].map(([id, data]) => ({ id, data })).sort((a, b) => time(b.data) - time(a.data)).slice(0, max),
    readCase: async (id) => cases.get(id) ?? null,
    readMessage: async (id) => messages.get(id) ?? null,
    openMessages: async () =>
      [...messages.entries()].filter(([, m]) => ["waiting", "sending", "missed"].includes(m.status)).map(([id, data]) => ({ id, data })),
    async createMessage(id, m) {
      if (messages.has(id)) return false;
      messages.set(id, m);
      return true;
    },
    async updateMessage(id, change) {
      const old = messages.get(id) ?? null;
      const next = { ...(old as AdminMessage), ...change(old) };
      messages.set(id, next);
      return next;
    },
  };
}
