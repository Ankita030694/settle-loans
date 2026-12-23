/**
 * Tests for the phone app's API rules. They use the in-memory store, so nothing touches the database.
 *
 * The site has no test runner, so run them with Node's own:
 *   npx tsc src/lib/app-request/__tests__/app-request.test.ts --outDir /tmp/app-request-tests \
 *     --rootDir src/lib --module commonjs --target es2022 --strict --esModuleInterop --skipLibCheck --types node
 *   node --test /tmp/app-request-tests/app-request/__tests__/app-request.test.js
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { createAppMemoryStore } from "../memory-store";
import { AppError, weekOf, type AppPatch } from "../record";
import { MAX_REQUESTS_PER_NUMBER_PER_DAY, changeRequest, createRequest, getActive, getSettings, saveWeek } from "../service";
import { checkCreate, checkPatch, checkWeek } from "../validate";

/** Tue 22 Dec 2026, 3:30 pm Indian time. */
const TUESDAY = new Date("2026-12-22T10:00:00Z");
const KEY = "a".repeat(64);
const OTHER = "b".repeat(64);
const later = (days: number) => new Date(TUESDAY.getTime() + days * 24 * 60 * 60 * 1000);

/** What the app sends when the person taps "Send my request". */
const FORM = {
  name: "Rahul",
  phone: "9876543210",
  loanType: "Multiple Loans (Cards & Personal Loans)",
  outstandingAmountRange: "₹3 Lakhs to ₹15 Lakhs",
  answers: { need: "loan", loans: ["card", "loan"], missedEmis: "three_plus", happening: ["calls", "notice"], money: "parts" },
  contactBy: "call",
  callWindow: "23 Dec 2026, 10 am–1 pm",
  callDate: "2026-12-23",
  callSlot: "morning",
  consentGiven: true,
  consentVersion: "request-2026-12-v1",
  consentTextHash: "c".repeat(64),
  origin: "home_cta",
  language: "hi",
};

const phone = (keyHash: string | null = KEY) => ({ keyHash, platform: "android", appVersion: "1.0.0" });
const clock = (now = TUESDAY, code = "4827") => ({ now, newCode: () => code });

async function saved() {
  const store = createAppMemoryStore();
  const { status, body } = await createRequest(store, checkCreate(FORM), phone(), clock());
  assert.equal(status, 201);
  assert.ok("caseReview" in body && body.caseReview);
  const { id } = body.caseReview;
  const send = (patch: Record<string, unknown>, now = TUESDAY, key = KEY) => changeRequest(store, id, key, checkPatch(patch), clock(now));
  /** The team types this straight into the database. */
  const typed = (fields: Record<string, unknown>) => store.cases.set(id, { ...store.cases.get(id)!, ...fields });
  return { store, id, send, typed, lead: () => store.leads.get(id)!, active: async (now = TUESDAY) => (await getActive(store, KEY, now)).active };
}

const refused = (status: number, code?: string) => (err: unknown) =>
  err instanceof AppError && err.status === status && (!code || err.code === code);

test("the form makes a request and a lead with the same id", async () => {
  const { store, id, lead, active } = await saved();
  assert.deepEqual([...store.leads.keys()], [id]);
  const l = lead();
  assert.equal(l.source, "SettleLoans App");
  assert.equal(l["Mobile Number"], "9876543210");
  assert.equal(l["Safety code"], "4827");
  assert.equal(l["What is happening"], "Agents keep calling, Got a legal notice");
  assert.equal(l.created, TUESDAY.getTime());
  assert.match(String(l.Queries), /^\[SettleLoans App\] Loan Type: Multiple Loans/);
  const a = await active();
  assert.equal(a?.stage, "received");
  assert.equal(a?.phone, "+919876543210");
  assert.equal(a?.adviser, null);
});

test("the same debt is written in one field only, because the CRM adds the two together", async () => {
  const amounts = async (loanType: string) => {
    const store = createAppMemoryStore();
    await createRequest(store, checkCreate({ ...FORM, loanType }), phone(), clock());
    const [l] = store.leads.values();
    return [l["Total personal loan amount"], l["Total credit card dues"]];
  };
  assert.deepEqual(await amounts("Credit Card Dues"), ["", "₹3 Lakhs to ₹15 Lakhs"]);
  for (const type of ["Personal Loan", "Business Loan", "Payday Loans", "Multiple Loans (Cards & Personal Loans)"]) {
    assert.deepEqual(await amounts(type), ["₹3 Lakhs to ₹15 Lakhs", ""], type);
  }
});

test("under 3 lakh, or without a yes, nothing is saved", async () => {
  const store = createAppMemoryStore();
  for (const outstandingAmountRange of ["Under ₹3 Lakhs", undefined]) {
    const { status, body } = await createRequest(store, checkCreate({ ...FORM, outstandingAmountRange }), phone(), clock());
    assert.equal(status, 200);
    assert.equal(body.eligible, false);
  }
  await assert.rejects(createRequest(store, checkCreate({ ...FORM, consentGiven: false }), phone(), clock()), refused(400, "CONSENT_REQUIRED"));
  assert.equal(store.cases.size + store.leads.size, 0);
});

test("wrong or unknown words are refused, and a newer app's extra field is not", () => {
  for (const wrong of [
    { name: "R" }, { name: "<b>Rahul</b>" }, { phone: "12345" }, { phone: undefined }, { email: "no" }, { loanType: "House" },
    { outstandingAmountRange: "lots" }, { answers: { need: "house" } }, { contactBy: "pigeon" }, { callDate: "2026-02-31" },
  ]) {
    assert.throws(() => checkCreate({ ...FORM, ...wrong }), refused(400), JSON.stringify(wrong));
  }
  for (const name of ["Rahul ABCDE1234F", "Rahul 1234 5678 9012"]) {
    assert.throws(() => checkCreate({ ...FORM, name }), refused(400, "PROHIBITED_PII_DETECTED"));
  }
  assert.equal(checkCreate({ ...FORM, somethingNew: true }).name, "Rahul");
});

test("two taps make one lead; another number on the same phone is another lead", async () => {
  const { store, id } = await saved();
  const again = await createRequest(store, checkCreate({ ...FORM, name: "Rahul Sharma", contactBy: "whatsapp" }), phone(), clock(later(0.5), "1111"));
  assert.equal(again.status, 200);
  assert.ok("caseReview" in again.body && again.body.caseReview?.id === id);
  assert.equal(store.leads.size, 1);
  assert.equal(store.leads.get(id)!.Name, "Rahul Sharma");
  assert.equal(store.leads.get(id)!["Safety code"], "4827");
  assert.equal(store.leads.get(id)!.created, TUESDAY.getTime());
  assert.equal((await createRequest(store, checkCreate({ ...FORM, phone: "9123456780" }), phone(), clock())).status, 201);
});

test("one number cannot be sent again and again from other phones", async () => {
  const store = createAppMemoryStore();
  for (let i = 0; i < MAX_REQUESTS_PER_NUMBER_PER_DAY; i++) await createRequest(store, checkCreate(FORM), phone(null), clock());
  await assert.rejects(createRequest(store, checkCreate(FORM), phone(null), clock()), refused(429));
});

test("the team types a name and a stage by hand, and typing mistakes do no harm", async () => {
  const { typed, active, send } = await saved();
  typed({ adviserName: " Neha Kapoor ", adviserPicture: "Woman" });
  assert.deepEqual((await active())?.adviser, { name: "Neha Kapoor", picture: "woman" });
  assert.equal((await active())?.stage, "assigned");
  typed({ stage: "missed" });
  assert.equal((await active())?.stage, "missed");
  const moved = await send({ contactBy: "call", callWindow: "24 Dec 2026, 4–7 pm", callDate: "2026-12-24", callSlot: "evening" });
  assert.equal(moved.caseReview.stage, "assigned");
  typed({ stage: "finished!!", step: "six" });
  assert.equal((await active())?.stage, "assigned");
  assert.equal((await active())?.step, 1);
});

test("after the call: doubts bring another call, then yes clears the old time", async () => {
  const { store, id, typed, send, lead } = await saved();
  typed({ adviserName: "Neha", stage: "talked" });
  const doubt = await send({ understood: false, doubts: ["cibil", "fees"], contactBy: "call", callWindow: "x day", callDate: "2026-12-24", callSlot: "evening" });
  assert.equal(doubt.caseReview.stage, "assigned");
  assert.equal(lead()["App answer"], "Has doubts, call again");
  assert.equal(lead()["App doubts"], "CIBIL score, Fees");
  assert.equal(lead().updated, TUESDAY.getTime());

  typed({ stage: "talked" });
  await send({ understood: true });
  const yes = await send({ decision: "go_ahead" });
  assert.equal(yes.caseReview.callDate, null);
  assert.equal(yes.caseReview.stage, "talked");
  assert.equal(lead()["App answer"], "Yes, wants to start");
  assert.deepEqual(store.history.get(id)!.map((h) => `${h.what}: ${h.answer}`), ["understood: no, cibil, fees", "understood: yes", "decision: go_ahead"]);
});

test("needs time: 7 days unless another day is picked, never a past day; no: a reason, and a way back", async () => {
  const { typed, send, lead } = await saved();
  typed({ adviserName: "Neha", stage: "talked" });
  assert.equal((await send({ decision: "thinking" })).caseReview.askAgainOn, "2026-12-29");
  assert.equal((await send({ decision: "thinking", askAgainOn: "2027-01-05" })).caseReview.askAgainOn, "2027-01-05");
  await assert.rejects(send({ decision: "thinking", askAgainOn: "2026-12-22" }), refused(400, "ASK_AGAIN_DAY_INVALID"));

  await send({ decision: "not_now", noReason: "fees_high" });
  assert.equal(lead()["App reason"], "Fees are high");
  const back = await send({ askAgain: true, contactBy: "whatsapp", callWindow: "WhatsApp only, no call" });
  assert.equal(back.caseReview.decision, null);
  assert.equal(back.caseReview.stage, "assigned");
  assert.equal(lead()["App answer"], "Asked for help again");
  assert.equal(lead()["Contact by"], "WhatsApp only");
});

test("recovery agents: one answer a week, on the lead only when the person sends it", async () => {
  const { store, id, send, lead } = await saved();
  await saveWeek(store, id, KEY, checkWeek({ calls: 4, homeVisit: true }), later(-7));
  await saveWeek(store, id, KEY, checkWeek({ calls: 9 }), TUESDAY);
  const last = await saveWeek(store, id, KEY, checkWeek({ calls: 6, notice: true }), TUESDAY);
  assert.deepEqual(last.caseReview.weeks.map((w) => [w.week, w.calls]), [["2026-W51", 4], ["2026-W52", 6]]);
  assert.equal(lead()["App agent trouble"], "");
  assert.ok((await send({ sendAgentTrouble: true })).caseReview.agentTroubleSentAt);
  assert.equal(lead()["App agent trouble"], "Last 4 weeks: 10 calls, 1 home visit, 1 notice");
  // A new answer has not been sent yet.
  assert.equal((await saveWeek(store, id, KEY, checkWeek({}), TUESDAY)).caseReview.agentTroubleSentAt, null);
  assert.equal(weekOf(new Date("2027-01-03T20:00:00Z")).id, "2027-W01");
});

test("cancel: the team is told not to contact, and the request is closed", async () => {
  const { store, id, send, lead, active } = await saved();
  await send({ status: "withdrawn" });
  assert.equal(await active(), null);
  assert.equal(lead()["Contact by"], "Cancelled, do not contact");
  assert.match(String(lead().Queries), /^\[WITHDRAWN BY USER AT 2026-12-22T/);
  await assert.rejects(send({ decision: "go_ahead" }), refused(409));
  await assert.rejects(saveWeek(store, id, KEY, checkWeek({ calls: 1 }), TUESDAY), refused(409));
});

test("only the phone that sent the request can see or change it", async () => {
  const { store, id, send } = await saved();
  assert.equal((await getActive(store, OTHER, TUESDAY)).active, null);
  await assert.rejects(send({ decision: "go_ahead" }, TUESDAY, OTHER), refused(404));
  await assert.rejects(changeRequest(store, "trial999999999999999", KEY, { status: "withdrawn" } as AppPatch, clock()), refused(404));
  await assert.rejects(saveWeek(store, id, OTHER, checkWeek({ calls: 1 }), TUESDAY), refused(404));
  assert.equal(JSON.stringify((await getActive(store, KEY, TUESDAY)).active).includes(KEY), false);
});

test("mixed-up changes are refused", () => {
  for (const wrong of [{}, { decision: "maybe" }, { understood: "yes" }, { understood: true, doubts: ["fees"] }, { noReason: "other" }, { decision: "go_ahead", askAgainOn: "2026-12-29" }, { step: 6 }, { adviserName: "Me" }]) {
    assert.throws(() => checkPatch(wrong), refused(400), JSON.stringify(wrong));
  }
  for (const wrong of [{ calls: -1 }, { calls: 1.5 }, { calls: 1000 }, { notice: "yes" }, { note: "x" }, []]) {
    assert.throws(() => checkWeek(wrong), refused(400), JSON.stringify(wrong));
  }
});

test("settings: typed by the team, blank lines left out, and the app opens even without the database", async () => {
  const store = createAppMemoryStore();
  assert.deepEqual((await getSettings(async () => store)).officeNumbers, []);
  store.typedSettings = { officeNumbers: "01140000000, 9876543210", feesEnglish: " ₹5,000 ", feesCoverEnglish: ["Bank work", "", 7], whatsappContact: "No" };
  const s = await getSettings(async () => store);
  assert.deepEqual(s.officeNumbers, ["01140000000", "9876543210"]);
  assert.deepEqual(s.feeText, { en: "₹5,000", hi: "₹5,000" });
  assert.deepEqual(s.feeCovers.hi, ["Bank work"]);
  assert.equal(s.featureSwitches.whatsappContact, false);
  assert.equal(s.minDebt, 300000);
  const log = console.error;
  console.error = () => {};
  try {
    assert.equal((await getSettings(() => Promise.reject(new Error("no database")))).minDebt, 300000);
  } finally {
    console.error = log;
  }
});
