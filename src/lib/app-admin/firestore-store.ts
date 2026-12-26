/** The admin's part of the database, project `settle-loan`. It only reads `app_cases`, and writes only `app_messages`
 * ("Mark done" goes through the app's own store). Server only. */

import type { firestore } from "firebase-admin";
import type { AppCase } from "../app-request/record";
import { LEAD_FIELDS, type LeadCase, type LeadStore } from "./leads";
import type { AdminMessage, MessageStore } from "./messages";

export type AdminStore = LeadStore & MessageStore;

/** Firestore's code for "there is already a document with this id". */
const ALREADY_EXISTS = 6;

export function createAdminFirestoreStore(db: firestore.Firestore): AdminStore {
  const cases = db.collection("app_cases");
  const messages = db.collection("app_messages");
  const readOne = async <T>(ref: firestore.DocumentReference) => {
    const snap = await ref.get();
    return snap.exists ? (snap.data() as T) : null;
  };

  return {
    async newestCases(max) {
      const snap = await cases.orderBy("createdAt", "desc").limit(max).select(...LEAD_FIELDS).get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as LeadCase }));
    },
    readCase: (id) => readOne<AppCase>(cases.doc(id)),
    readMessage: (id) => readOne<AdminMessage>(messages.doc(id)),
    async openMessages() {
      const snap = await messages.where("status", "in", ["waiting", "sending", "missed"]).get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as AdminMessage }));
    },
    async createMessage(id, m) {
      try {
        await messages.doc(id).create(m as unknown as firestore.DocumentData);
        return true;
      } catch (err) {
        if ((err as { code?: number }).code === ALREADY_EXISTS) return false;
        throw err;
      }
    },
    updateMessage(id, change) {
      const ref = messages.doc(id);
      return db.runTransaction(async (txn) => {
        const snap = await txn.get(ref);
        const old = snap.exists ? (snap.data() as AdminMessage) : null;
        const fields = change(old);
        if (Object.keys(fields).length) txn.update(ref, fields as firestore.DocumentData);
        return { ...(old as AdminMessage), ...fields };
      });
    },
  };
}
