/**
 * A stand-in for the database that keeps app requests in memory. Used by the tests, and for trying the app on a
 * developer's machine (HELP_FORM_STORE=memory) without writing anything to the live database. Never used in
 * production.
 */

import { readWeek, type AppCase, type HistoryLine } from "./record";
import type { AppStore } from "./service";

export interface AppMemoryStore extends AppStore {
  typedSettings: Record<string, unknown> | null;
  cases: Map<string, AppCase>;
  leads: Map<string, Record<string, unknown>>;
  history: Map<string, HistoryLine[]>;
}

export function createAppMemoryStore(): AppMemoryStore {
  const cases = new Map<string, AppCase>();
  const leads = new Map<string, Record<string, unknown>>();
  const history = new Map<string, HistoryLine[]>();
  const weeks = new Map<string, Map<string, Record<string, unknown>>>();
  let counter = 0;

  const search = (test: (c: AppCase) => boolean) => [...cases.entries()].filter(([, c]) => test(c)).map(([id, data]) => ({ id, data }));
  const weeksOf = (id: string, oldest: string) =>
    [...(weeks.get(id) || new Map<string, Record<string, unknown>>()).entries()]
      .map(([week, w]) => readWeek(week, w))
      .filter((w) => w.weekStart >= oldest)
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart));

  const store: AppMemoryStore = {
    typedSettings: null,
    cases,
    leads,
    history,
    settings: async () => store.typedSettings,
    findByKey: async (keyHash) => search((c) => c.requestKeyHash === keyHash),
    findByPhone: async (contactPhone) => search((c) => c.contactPhone === contactPhone),
    findWithMessagesOn: async () => search((c) => c.messagesOn === true),
    newId() {
      counter += 1;
      return `trial${String(counter).padStart(15, "0")}`;
    },
    async create(id, c, lead, lines) {
      cases.set(id, c);
      leads.set(id, lead);
      history.set(id, [...lines]);
    },
    async update(id, oldest, change) {
      const c = cases.get(id) || null;
      const recent = weeksOf(id, oldest);
      const save = change(c, recent);
      const next = { ...(c as AppCase), ...save.fields };
      cases.set(id, next);
      if (save.lead) leads.set(id, { ...(leads.get(id) || {}), ...save.lead });
      history.set(id, [...(history.get(id) || []), ...(save.history || [])]);
      return { c: next, weeks: recent };
    },
    weeks: async (id, oldest) => weeksOf(id, oldest),
    async saveWeek(id, week, answer) {
      const mine = weeks.get(id) || new Map<string, Record<string, unknown>>();
      mine.set(week, answer);
      weeks.set(id, mine);
    },
  };
  return store;
}
