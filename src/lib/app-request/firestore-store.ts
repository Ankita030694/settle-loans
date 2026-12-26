/**
 * App requests in Firestore, project `settle-loan`: `app_cases` (the request, with its `history` and `weeks`
 * lists), `ContactPageForm` (the lead, same id) and `app_settings/main` (typed by the team). Server only.
 *
 * It only ever writes the app's own documents. It never reads, changes or deletes a lead that came from the
 * website's form or WhatsApp.
 */

import type { firestore } from "firebase-admin";
import { readWeek, toDate, type AppCase, type HistoryLine } from "./record";
import type { AppStore } from "./service";

const MAX_HISTORY = 300;

export function createFirestoreStore(db: firestore.Firestore): AppStore {
  const cases = db.collection("app_cases");
  const leads = db.collection("ContactPageForm");
  // One filter only in each search, so no extra index is needed; the caller narrows the rest.
  const find = async (field: string, value: string) =>
    (await cases.where(field, "==", value).get()).docs.map((d) => ({ id: d.id, data: d.data() as AppCase }));
  const weeksFrom = (id: string, oldest: string) => cases.doc(id).collection("weeks").where("weekStart", ">=", oldest);
  const read = (snap: firestore.QuerySnapshot) =>
    snap.docs.map((d) => readWeek(d.id, d.data())).sort((a, b) => a.weekStart.localeCompare(b.weekStart));

  return {
    async settings() {
      const snap = await db.collection("app_settings").doc("main").get();
      return snap.exists ? (snap.data() ?? null) : null;
    },
    findByKey: (keyHash) => find("requestKeyHash", keyHash),
    findByPhone: (contactPhone) => find("contactPhone", contactPhone),
    newId: () => cases.doc().id,
    async create(id, c, lead, history) {
      const batch = db.batch();
      const ref = cases.doc(id);
      batch.create(ref, c as unknown as firestore.DocumentData);
      batch.create(leads.doc(id), lead);
      history.forEach((h) => batch.create(ref.collection("history").doc(), h));
      await batch.commit();
    },
    update(id, oldest, change) {
      const ref = cases.doc(id);
      return db.runTransaction(async (txn) => {
        const snap = await txn.get(ref);
        const c = snap.exists ? (snap.data() as AppCase) : null;
        const weeks = c ? read(await txn.get(weeksFrom(id, oldest))) : [];
        const save = change(c, weeks);
        if (Object.keys(save.fields).length) txn.set(ref, save.fields as firestore.DocumentData, { merge: true });
        // merge: `created` and anything the team added to the lead stay as they are.
        if (save.lead) txn.set(leads.doc(id), save.lead, { merge: true });
        (save.history || []).forEach((h) => txn.set(ref.collection("history").doc(), h));
        return { c: { ...(c as AppCase), ...save.fields }, weeks };
      });
    },
    weeks: async (id, oldest) => read(await weeksFrom(id, oldest).get()),
    async saveWeek(id, week, answer) {
      await cases.doc(id).collection("weeks").doc(week).set(answer);
    },
    async readHistory(id) {
      const snap = await cases.doc(id).collection("history").orderBy("at").limitToLast(MAX_HISTORY).get();
      return snap.docs.map((d) => ({ ...(d.data() as HistoryLine), at: toDate(d.get("at")) ?? new Date(0) }));
    },
  };
}
