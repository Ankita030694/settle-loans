/**
 * A stand-in for the database that keeps help requests in memory. Used by the tests and for trying the form
 * on a developer's machine (HELP_FORM_STORE=memory) without writing anything to the live database.
 * Never used in production.
 */

import type { HelpCase } from "./note";
import type { HelpStore, HistoryEntry } from "./service";

export interface MemoryStore extends HelpStore {
  cases: Map<string, HelpCase>;
  leads: Map<string, Record<string, unknown>>;
  history: Map<string, HistoryEntry[]>;
}

/** `show` prints each lead as it is written, so a developer trying the form can read what the CRM would get. */
export function createMemoryStore(show = false): MemoryStore {
  const cases = new Map<string, HelpCase>();
  const leads = new Map<string, Record<string, unknown>>();
  const history = new Map<string, HistoryEntry[]>();
  let counter = 0;

  return {
    cases,
    leads,
    history,
    async findByPhone(contactPhone) {
      return [...cases.entries()].filter(([, c]) => c.contactPhone === contactPhone).map(([id, data]) => ({ id, data }));
    },
    async get(id) {
      return cases.get(id) || null;
    },
    newId() {
      counter += 1;
      return `trial${String(counter).padStart(15, "0")}`;
    },
    async create(id, c, lead, entries) {
      if (cases.has(id) || leads.has(id)) throw new Error("already exists");
      cases.set(id, c);
      leads.set(id, lead);
      history.set(id, [...entries]);
      if (show) console.log(`[trial store] new lead ${id}\n${JSON.stringify(lead, null, 2)}`);
    },
    async update(id, change) {
      const c = cases.get(id);
      if (!c) return null;
      const ch = change(c);
      if (!ch) return c;
      const next = { ...c, ...ch.fields };
      cases.set(id, next);
      leads.set(id, { ...(leads.get(id) || {}), ...ch.lead });
      history.set(id, [...(history.get(id) || []), ...ch.history]);
      if (show) console.log(`[trial store] lead ${id} updated at ${String(ch.lead.updated)}\n${String(ch.lead.Queries)}`);
      return next;
    },
  };
}
