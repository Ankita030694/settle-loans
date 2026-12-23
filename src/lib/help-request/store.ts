/**
 * Where help requests are kept: Firestore project `settle-loan`, collections `app_cases` (the request, with
 * its `history` list) and `ContactPageForm` (the lead, same id). Server only.
 */

import type { HelpCase } from "./note";
import type { HelpStore } from "./service";
import { createMemoryStore, type MemoryStore } from "./memory-store";

const CASES = "app_cases";
const LEADS = "ContactPageForm";

async function firestoreStore(): Promise<HelpStore> {
  const { adminDb } = await import("@/lib/firebase-admin");
  if (!adminDb) throw new Error("The database is not set up on this server");
  const cases = adminDb.collection(CASES);
  const leads = adminDb.collection(LEADS);

  return {
    async findByPhone(contactPhone) {
      // One equality filter only, so no extra index is needed; the caller narrows by time.
      const snap = await cases.where("contactPhone", "==", contactPhone).get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as HelpCase }));
    },
    async get(id) {
      const snap = await cases.doc(id).get();
      return snap.exists ? (snap.data() as HelpCase) : null;
    },
    newId() {
      return cases.doc().id;
    },
    async create(id, c, lead, history) {
      const batch = adminDb.batch();
      const ref = cases.doc(id);
      batch.create(ref, c);
      batch.create(leads.doc(id), lead);
      history.forEach((h) => batch.create(ref.collection("history").doc(), h));
      await batch.commit();
    },
    async update(id, change) {
      const ref = cases.doc(id);
      return adminDb.runTransaction(async (txn) => {
        const snap = await txn.get(ref);
        if (!snap.exists) return null;
        const c = snap.data() as HelpCase;
        const ch = change(c);
        if (!ch) return c;
        txn.update(ref, ch.fields as Record<string, unknown>);
        // merge: `created` and anything else already on the lead stay as they are.
        txn.set(leads.doc(id), ch.lead, { merge: true });
        ch.history.forEach((h) => txn.create(ref.collection("history").doc(), h));
        return { ...c, ...ch.fields };
      });
    },
  };
}

const globalForTrial = globalThis as typeof globalThis & { __helpTrialStore?: MemoryStore };

/** True when requests are kept in memory for a trial instead of the database (never in production). */
export const isTrialStore = () => process.env.HELP_FORM_STORE === "memory" && process.env.NODE_ENV !== "production";

export async function getHelpStore(): Promise<HelpStore> {
  if (isTrialStore()) {
    globalForTrial.__helpTrialStore ||= createMemoryStore(true);
    return globalForTrial.__helpTrialStore;
  }
  return firestoreStore();
}
