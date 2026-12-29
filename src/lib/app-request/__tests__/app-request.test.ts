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

import { createAppMemoryStore, type AppMemoryStore } from "../memory-store";
import { forgetPhone, savePhone, sendFormNotice, sendNewNoticesTo, type SendResult, type SendToPhone } from "../messages";
import type { PhoneMessage } from "../notices";
import { AppError, weekOf, type AppPatch } from "../record";
import { MAX_REQUESTS_PER_NUMBER_PER_DAY, changeRequest, createRequest, getActive, getSettings, saveWeek } from "../service";
import { checkCreate, checkPatch, checkPhone, checkWeek } from "../validate";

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

test("two taps make one lead, and a name or an answer can be corrected", async () => {
  const { store, id } = await saved();
  const again = await createRequest(store, checkCreate({ ...FORM, name: "Rahul Sharma", contactBy: "whatsapp" }), phone(), clock(later(0.5), "1111"));
  assert.equal(again.status, 200);
  assert.ok("caseReview" in again.body && again.body.caseReview?.id === id);
  assert.equal(store.leads.size, 1);
  assert.equal(store.leads.get(id)!.Name, "Rahul Sharma");
  assert.equal(store.leads.get(id)!["Safety code"], "4827");
  assert.equal(store.leads.get(id)!.created, TUESDAY.getTime());
  assert.deepEqual([again.body.caseReview.forms.length, again.body.caseReview.newHelp], [1, null]);
});

/** One more form, about recovery agents, from the same phone. */
const agents = (more: Record<string, unknown> = {}) =>
  checkCreate({ ...FORM, answers: { ...FORM.answers, need: "agents", happening: ["home_visit"] }, callDate: "2026-12-30", callSlot: "evening", callWindow: "30 Dec", ...more });

async function sendAgain(store: AppMemoryStore, now: Date, more: Record<string, unknown> = {}, code = "1111") {
  const { status, body } = await createRequest(store, agents(more), phone(), clock(now, code));
  assert.equal(status, 200);
  assert.ok("caseReview" in body && body.caseReview);
  return body.caseReview;
}

test("one more form, days later and with another number: same request, same number, same code, one lead", async () => {
  const { store, id, typed, lead } = await saved();
  typed({ adviserName: "Neha Kapoor", adviserPicture: "woman" });
  const second = await sendAgain(store, later(6), { name: "Ramesh", phone: "9123456780", email: "" });
  assert.deepEqual([second.id, second.phone, second.name, second.safetyCode], [id, "+919876543210", "Rahul", "4827"]);
  assert.deepEqual([second.stage, second.adviser?.name, second.callDate, second.newHelp], ["assigned", "Neha Kapoor", "2026-12-30", "agents"]);
  assert.deepEqual(second.forms, [
    { need: "agents", at: later(6).toISOString(), closed: false },
    { need: "loan", at: TUESDAY.toISOString(), closed: false },
  ]);
  assert.deepEqual([store.cases.size, store.leads.size], [1, 1]);
  assert.equal(lead()["Mobile Number"], "9876543210");
  assert.equal(lead()["App answer"], "Asked for help again: Recovery agents");
  assert.equal(lead().created, TUESDAY.getTime());
  assert.equal(lead().updated, later(6).getTime());
  const note = String(lead().Queries);
  assert.match(note, /Came For: Recovery agents/);
  assert.match(note, /Earlier Form \(2026-12-22 15:30\): Total Debt Amount: ₹3 Lakhs to ₹15 Lakhs \| Came For: A loan/);
  assert.match(note, /Another Number Typed \(2026-12-28 15:30\): \+919123456780 by Ramesh/);
  // Sent two times by a slow connection: still two forms.
  assert.equal((await sendAgain(store, new Date(later(6).getTime() + 60_000))).forms.length, 2);
});

test("one more form while the work goes on: the steps stay, and our call ends the new request for help", async () => {
  const { store, typed, send, active, lead } = await saved();
  typed({ adviserName: "Neha", stage: "talked" });
  await send({ decision: "go_ahead" });
  typed({ step: 3 });
  const second = await sendAgain(store, later(6));
  assert.deepEqual([second.decision, second.step, second.stage, second.newHelp], ["go_ahead", 3, "assigned", "agents"]);
  assert.equal((await send({ decision: "go_ahead" }, later(7))).caseReview.newHelp, "agents");
  typed({ stage: "missed" });
  const moved = await send({ contactBy: "call", callWindow: "31 Dec", callDate: "2026-12-31", callSlot: "morning" }, later(8));
  assert.deepEqual([moved.caseReview.stage, moved.caseReview.newHelp], ["assigned", "agents"]);
  typed({ stage: "talked" });
  const after = (await active(later(9)))!;
  assert.deepEqual([after.newHelp, after.decision, after.step, after.forms.length], [null, "go_ahead", 3, 2]);
  assert.equal(lead()["App answer"], "Asked for help again: Recovery agents");
});

test("one more form after a talk, a no, a closed loan or a cancel starts from the first call, with the same code", async () => {
  for (const before of [
    { stage: "talked" }, { stage: "talked", understood: true }, { stage: "talked", decision: "not_now", noReason: "other" },
    { stage: "talked", decision: "thinking", askAgainOn: "2027-01-05" }, { stage: "talked", decision: "go_ahead", step: 6 },
    { status: "withdrawn", withdrawnAt: TUESDAY, withdrawalReason: "x", stage: "talked", decision: "go_ahead", step: 3 },
  ]) {
    const { store, id, typed, lead } = await saved();
    typed({ adviserName: "Neha", ...before });
    const c = await sendAgain(store, later(3));
    const name = JSON.stringify(before);
    assert.deepEqual([c.id, c.safetyCode, c.phone, c.status, c.stage, c.decision, c.understood, c.step], [id, "4827", "+919876543210", "received", "assigned", null, null, 1], name);
    assert.equal(c.forms[1].closed, before.step === 6 && !before.status, name);
    assert.equal(store.leads.size, 1, name);
    assert.doesNotMatch(String(lead().Queries), /WITHDRAWN/, name);
    assert.equal(lead()["Contact by"], "Phone call", name);
    assert.ok(!Object.values(store.cases.get(id)!).includes(undefined as never), name);
  }
});

test("the app knows whose phone it is, also after a cancel, and other phones do not", async () => {
  const { store, send } = await saved();
  const me = { name: "Rahul", phone: "+919876543210", safetyCode: "4827" };
  assert.deepEqual((await getActive(store, KEY, TUESDAY)).client, me);
  await send({ status: "withdrawn" });
  const { active, client } = await getActive(store, KEY, TUESDAY);
  assert.deepEqual([active, client], [null, me]);
  assert.equal((await getActive(store, OTHER, TUESDAY)).client, null);
});

test("a request from before forms were kept, and one with two requests on one phone", async () => {
  const { store, id, typed } = await saved();
  typed({ forms: undefined, safetyCode: "" });
  assert.deepEqual((await getActive(store, KEY, TUESDAY)).active!.forms.map((f) => f.need), ["loan"]);
  const old = { ...store.cases.get(id)!, contactPhone: "+919123456780", createdAt: later(-9), safetyCode: "3333" };
  store.cases.set("older000000000000001", old);
  const c = await sendAgain(store, later(3), {}, "5555");
  assert.deepEqual([c.id, c.forms.map((f) => f.need), c.safetyCode], [id, ["agents", "loan"], "5555"]);
  assert.equal(store.cases.get("older000000000000001"), old);
});

test("one phone cannot send forms again and again", async () => {
  const { store } = await saved();
  const needs = ["agents", "card"];
  for (let i = 1; i < MAX_REQUESTS_PER_NUMBER_PER_DAY; i++) await sendAgain(store, new Date(TUESDAY.getTime() + i * 1000), { answers: { need: needs[i % 2] } });
  await assert.rejects(sendAgain(store, later(0.5)), refused(429));
  for (let day = 2; day < 40; day++) await sendAgain(store, later(day));
  const [c] = store.cases.values();
  assert.deepEqual([c.forms!.length, c.forms![0].need], [20, "loan"]);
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
  assert.deepEqual(store.history.get(id)!.map((h) => `${h.what}: ${h.answer}`), ["understood: no, cibil, fees", "call_time: 2026-12-24, evening", "understood: yes", "decision: go_ahead"]);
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

// ── Notifications ───────────────────────────────────────────────────────────────────────────────────

/** An hour of an Indian day in December 2026. */
const ist = (day: number, hour: number, minute = 0) => new Date(Date.UTC(2026, 11, day, hour, minute) - 5.5 * 60 * 60 * 1000);
const ADDRESS = "dGhpc0lzQVRlc3RJZA";
const phoneYes = (language: "en" | "hi" = "en") => ({ on: true as const, address: ADDRESS, language });

function pretendSender(result: SendResult = "sent") {
  const out: (PhoneMessage & { to: string })[] = [];
  return { out, send: async (to: string, m: PhoneMessage) => (out.push({ to, ...m }), result) };
}

test("the bell: each thing that happens is one line, and it is never added twice", async () => {
  const { typed, active, send } = await saved();
  const list = async (now: Date) => (await active(now))!.notices.map((n) => `${n.title.en} | ${n.body.en}`);
  const FORM_LINE = "Congratulations! | We have your request";
  assert.deepEqual(await list(ist(22, 16)), [FORM_LINE]);

  typed({ adviserName: "Neha Kapoor" });
  const first = (await active(ist(22, 17)))!.notices;
  assert.equal(first.length, 2);
  assert.deepEqual([first[0].title.en, first[0].body.en, first[0].day, first[0].art, first[0].opens], ["Neha will call you", "{day}, 10 am - 1 pm", "2026-12-23", "call", "request"]);
  assert.deepEqual([first[0].title.hi, first[0].body.hi], ["आपको Neha का कॉल आएगा", "{day}, 10 - 1 बजे"]);
  // A correction of the name and the picture changes the line; it does not add one.
  typed({ adviserName: "neha kapur", adviserPicture: "woman" });
  const again = (await active(ist(22, 18)))!.notices;
  assert.deepEqual([again.length, again[0].art, again[0].at], [2, "adviser_a", first[0].at]);

  assert.equal((await list(ist(23, 8, 59))).length, 2);
  assert.equal((await list(ist(23, 9, 30)))[0], "neha will call you | {day}, 10 am - 1 pm");
  typed({ adviserName: "Neha Kapoor", stage: "missed" });
  assert.equal((await list(ist(23, 13)))[0], "Neha called you | Choose a new time");
  // The client picks the new time, so there is nothing to tell. The first line shows the new day.
  await send({ contactBy: "call", callWindow: "24 Dec 2026, 4–7 pm", callDate: "2026-12-24", callSlot: "evening" }, ist(23, 14));
  const moved = (await active(ist(23, 15)))!.notices;
  assert.equal(moved.length, 4);
  assert.equal(moved.at(-2)!.day, "2026-12-24");
  typed({ stage: "talked" });
  assert.equal((await list(ist(24, 18)))[0], "One easy question | Please tap to answer");
  await send({ understood: true }, ist(24, 18, 5));
  await send({ decision: "go_ahead" }, ist(24, 18, 6));
  assert.equal((await list(ist(24, 19))).length, 5);
  typed({ step: 2 });
  assert.equal((await list(ist(26, 12)))[0], "Please send 2 photos | Tap to see which ones");
  typed({ step: "4" });
  assert.equal((await list(ist(28, 12)))[0], "You are on step 4 of 6 | See what comes next");
  // The 28th is a Monday, so that week's question is there too.
  assert.equal((await list(ist(28, 13))).length, 8);
  assert.equal((await list(ist(28, 13))).at(-1), FORM_LINE);
});

test("the bell: every Monday from 10 am the question for this week, only after a yes and until the work is finished", async () => {
  const { store, id, typed, active, send } = await saved();
  const WEEK = "This week's question";
  const NOTHING = { calls: 0, homeVisit: false, notice: false, threat: false, family: false };
  const weeks = async (now: Date) => (await active(now))!.notices.filter((n) => n.title.en === WEEK);
  typed({ adviserName: "Neha", stage: "talked" });
  assert.equal((await weeks(ist(28, 11))).length, 0, "no yes yet");
  // The yes came on this Monday after 10 am, so the first question is on the next one.
  await send({ decision: "go_ahead" }, ist(28, 12));
  assert.equal((await weeks(ist(28, 13))).length, 0);
  assert.equal((await weeks(ist(35, 9, 59))).length, 0);
  const first = await weeks(ist(35, 10, 1));
  assert.deepEqual([first.length, first[0].opens, first[0].at, first[0].body.en], [1, "week", ist(35, 10).toISOString(), "It takes only 1 minute"]);
  assert.equal((await weeks(ist(37, 12))).length, 1);
  // A week later the old line goes and the new one comes, so there is never more than one.
  const second = await weeks(ist(42, 11));
  assert.deepEqual([second.length, second[0].at], [1, ist(42, 10).toISOString()]);

  // Someone who told us before 10 am is not asked. A Tuesday brings nothing.
  await saveWeek(store, id, KEY, NOTHING, ist(49, 9));
  assert.equal((await weeks(ist(49, 11)))[0].at, ist(42, 10).toISOString());
  assert.equal((await weeks(ist(50, 11)))[0].at, ist(42, 10).toISOString());
  // All steps are done: nobody is asked any more.
  typed({ step: 6 });
  assert.equal((await weeks(ist(56, 11)))[0].at, ist(42, 10).toISOString());
});

test("the bell: the last step says that all is done, and not that something comes next", async () => {
  const { typed, active, send } = await saved();
  typed({ adviserName: "Neha", stage: "talked" });
  await send({ decision: "go_ahead" }, ist(22, 17));
  typed({ step: 5 });
  assert.equal((await active(ist(23, 11)))!.notices[0].title.en, "You are on step 5 of 6");
  typed({ step: 6 });
  const [done] = (await active(ist(24, 11)))!.notices;
  assert.deepEqual([done.title.en, done.body.en, done.title.hi, done.body.hi, done.art, done.opens],
    ["Congratulations!", "All 6 steps are done", "बधाई हो!", "सभी 6 कदम पूरे हुए", "closed", "request"]);
});

test("the bell: a call time that is over is not promised, and strange typing does no harm", async () => {
  const { typed, active } = await saved();
  typed({ adviserName: "Neha" });
  assert.equal((await active(ist(23, 13, 1)))!.notices[0].body.en, "Within 1 working day");
  typed({ callDate: "tomorrow", adviserName: "Arjun" });
  assert.deepEqual((await active(ist(23, 14)))!.notices.map((n) => n.title.en), ["Arjun will call you", "Neha will call you", "Congratulations!"]);
  typed({ notices: "oops" });
  assert.equal((await active(ist(23, 15)))!.notices.length, 1);
});

test("the bell: needs time is asked on the day; no, and a cancelled request, bring nothing new", async () => {
  const { typed, active, send } = await saved();
  typed({ adviserName: "Neha", stage: "talked" });
  await active(ist(22, 16));
  await send({ decision: "thinking" }, ist(22, 17));
  assert.equal((await active(ist(29, 9, 59)))!.notices.length, 2);
  assert.equal((await active(ist(29, 10)))!.notices[0].title.en, "Do you want to start?");
  await send({ decision: "not_now", noReason: "other" }, ist(29, 11));
  typed({ step: 3 });
  assert.equal((await active(ist(30, 12)))!.notices.length, 3);
  await send({ status: "withdrawn" }, ist(30, 13));
  assert.equal(await active(ist(30, 14)), null);
});

test("the words never mention a loan, an amount or the code", async () => {
  const seen: string[] = [];
  for (const contactBy of ["call", "whatsapp"]) {
    for (const change of [
      { stage: "assigned" }, { stage: "missed" }, { stage: "talked" }, { stage: "assigned", callDate: "2026-12-22", callSlot: "evening" },
      { decision: "go_ahead", step: 2 }, { decision: "go_ahead", step: 5 }, { decision: "go_ahead", step: 6 }, { decision: "thinking", askAgainOn: "2026-12-21" },
    ]) {
      const { typed, active } = await saved();
      typed({ adviserName: "Neha", contactBy, ...change });
      // A Monday, for the question of the week.
      for (const n of (await active(ist(28, 12)))!.notices) seen.push(n.title.en, n.title.hi, n.body.en, n.body.hi);
    }
  }
  assert.ok(seen.length >= 50, String(seen.length));
  for (const words of seen) assert.doesNotMatch(words, /loan|lakh|₹|debt|settle|emi|4827|code|undefined|null|लोन|लाख|कोड|कर्ज/i);
});

/** Sends for every request in the pretend database, as after news from the CRM. */
const sendNewNotices = (store: AppMemoryStore, send: SendToPhone, now: Date) =>
  sendNewNoticesTo(store, send, [...store.cases].map(([id, data]) => ({ id, data })), now);

test("to the phone: only after a yes, once, in the right language, from 9 am to 7 pm", async () => {
  const { store, typed, active } = await saved();
  const { out, send } = pretendSender();
  typed({ adviserName: "Neha" });
  assert.equal((await sendNewNotices(store, send, ist(22, 16))).sent, 0);
  assert.deepEqual(await savePhone(store, KEY, checkPhone(phoneYes("hi")), ist(22, 20)), { saved: true });
  assert.deepEqual(await sendNewNotices(store, send, ist(22, 20)), { sent: 0, gone: 0, failed: 0, resting: true });
  assert.equal((await sendNewNotices(store, send, ist(23, 8, 59))).resting, true);

  await Promise.all([sendNewNotices(store, send, ist(23, 9)), sendNewNotices(store, send, ist(23, 9))]);
  await sendNewNotices(store, send, ist(23, 9, 5));
  assert.deepEqual(out.map((m) => [m.to, m.title, m.body]), [[ADDRESS, "आपको Neha का कॉल आएगा", "आज, 10 - 1 बजे"]]);
  assert.equal(out[0].until.getTime(), ist(24, 0).getTime());
  // What the phone got is behind the bell too.
  assert.equal((await active(ist(23, 10)))!.notices.length, 2);

  // Seen in the open app first: the phone does not ring for it later.
  typed({ stage: "missed" });
  await active(ist(23, 13));
  await sendNewNotices(store, send, ist(23, 13, 5));
  assert.equal(out.length, 1);
});

test("to the phone: tomorrow and later days read as in the app, and the call day has its own message", async () => {
  const { store, typed } = await saved();
  const { out, send } = pretendSender();
  await savePhone(store, KEY, phoneYes(), ist(22, 10));
  typed({ adviserName: "Neha", callDate: "2026-12-26", callSlot: "evening" });
  await sendNewNotices(store, send, ist(22, 11));
  await sendNewNotices(store, send, ist(26, 9));
  typed({ adviserName: "Arjun", callDate: "2026-12-27", callSlot: "morning" });
  await sendNewNotices(store, send, ist(26, 10));
  assert.deepEqual(out.map((m) => `${m.title} | ${m.body}`), [
    "Neha will call you | Sat 26 Dec, 4 - 7 pm",
    "Neha will call you | Today, 4 - 7 pm",
    "Arjun will call you | Tomorrow, 10 am - 1 pm",
  ]);
  assert.equal(out[1].until.getTime(), ist(26, 19).getTime());
});

test("to the phone: a removed app and a no stop the messages, and one fault does not stop the others", async () => {
  const { store, id, typed } = await saved();
  await savePhone(store, KEY, phoneYes(), ist(22, 10));
  typed({ adviserName: "Neha" });
  assert.equal((await sendNewNotices(store, pretendSender("gone").send, ist(22, 11))).gone, 1);
  assert.deepEqual([store.cases.get(id)!.messagesOn, store.cases.get(id)!.messagesTo], [false, null]);

  await savePhone(store, KEY, phoneYes(), ist(22, 12));
  await savePhone(store, KEY, checkPhone({ on: false }), ist(22, 13));
  typed({ stage: "missed" });
  const no = pretendSender();
  await sendNewNotices(store, no.send, ist(22, 14));
  assert.equal(no.out.length, 0);

  await savePhone(store, KEY, phoneYes(), ist(22, 15));
  const other = await createRequest(store, checkCreate({ ...FORM, phone: "9123456780" }), phone(OTHER), clock());
  assert.ok("caseReview" in other.body && other.body.caseReview);
  await savePhone(store, OTHER, phoneYes(), ist(22, 15));
  store.cases.set(other.body.caseReview.id, { ...store.cases.get(other.body.caseReview.id)!, adviserName: "Arjun" });
  let calls = 0;
  const log = console.error;
  console.error = () => {};
  try {
    const result = await sendNewNotices(store, async () => { if (!calls++) throw new Error("line is down"); return "sent"; }, ist(22, 16));
    assert.deepEqual([result.sent, result.failed], [1, 1]);
  } finally {
    console.error = log;
  }
});

test("delete my data: the notifications and the address go, the request stays, and other phones are not touched", async () => {
  const { store, id, typed, active } = await saved();
  await savePhone(store, KEY, phoneYes(), ist(22, 10));
  typed({ adviserName: "Neha" });
  assert.equal((await active(ist(22, 11)))!.notices.length, 2);
  assert.equal((await active(ist(22, 11)))!.messagesOn, true);
  await forgetPhone(store, OTHER, ist(22, 12));
  assert.equal(store.cases.get(id)!.notices!.length, 2);
  assert.deepEqual(await savePhone(store, OTHER, phoneYes(), ist(22, 12)), { saved: false });

  assert.deepEqual(await forgetPhone(store, KEY, ist(22, 12)), { deleted: true });
  const c = store.cases.get(id)!;
  assert.deepEqual([c.notices, c.messagesOn, c.messagesTo, c.name, c.status], [[], false, null, "Rahul", "received"]);
  assert.equal(store.leads.size, 1);
  const { out, send } = pretendSender();
  await sendNewNotices(store, send, ist(22, 13));
  assert.equal(out.length, 0);
});

test("your form is sent: to a new phone once, as soon as its address is known, also at night, and in its language", async () => {
  const night = ist(22, 23, 10);
  const store = createAppMemoryStore();
  await createRequest(store, checkCreate(FORM), phone(), clock(night));
  const { out, send } = pretendSender();
  let opened = 0;
  const tell = (now: Date, key = KEY) => sendFormNotice(store, async () => (opened++, send), key, now);
  // No yes yet: it is behind the bell, and Firebase is not even opened.
  await tell(night);
  assert.deepEqual([out.length, opened], [0, 0]);

  await savePhone(store, KEY, phoneYes("hi"), ist(22, 23, 11));
  await tell(ist(22, 23, 11), OTHER);
  await Promise.all([tell(ist(22, 23, 11)), tell(ist(22, 23, 11))]);
  await tell(ist(22, 23, 12));
  assert.deepEqual(out.map((m) => [m.to, m.title, m.body, m.art, m.opens]), [[ADDRESS, "बधाई हो!", "आपकी रिक्वेस्ट मिल गई", "reply", "request"]]);
  // The same line as behind the bell, so the app does not show it two times.
  const { notices } = (await getActive(store, KEY, ist(22, 23, 13))).active!;
  assert.deepEqual(notices.map((n) => n.id), [out[0].id]);
  // The scheduler does not send it again in the morning.
  await sendNewNotices(store, send, ist(23, 9));
  assert.equal(out.length, 1);

  // Then the team chooses who calls: that is the next one.
  const [id] = [...store.cases.keys()];
  store.cases.set(id, { ...store.cases.get(id)!, adviserName: "Neha" });
  await sendNewNotices(store, send, ist(23, 9, 30));
  assert.deepEqual(out.map((m) => m.title), ["बधाई हो!", "आपको Neha का कॉल आएगा"]);
});

test("your form is sent: each new form brings one, a slow internet does not bring two, and old forms bring none", async () => {
  const { store, id, active } = await saved();
  const { out, send } = pretendSender();
  const tell = (now: Date) => sendFormNotice(store, async () => send, KEY, now);
  const minutes = (n: number) => new Date(TUESDAY.getTime() + n * 60 * 1000);
  const form = (now: Date, change = {}) => createRequest(store, checkCreate({ ...FORM, ...change }), phone(), clock(now));
  // Said yes to messages two hours after the form: the bell has it, the phone does not ring for old news.
  await savePhone(store, KEY, phoneYes(), minutes(120));
  await tell(minutes(120));
  assert.equal(out.length, 0);

  await form(minutes(130), { contactBy: "whatsapp", callDate: undefined, callSlot: undefined, callWindow: "WhatsApp" });
  await tell(minutes(130));
  await form(minutes(131), { contactBy: "whatsapp", callDate: undefined, callSlot: undefined, callWindow: "WhatsApp" });
  await tell(minutes(131));
  assert.deepEqual(out.map((m) => m.body), ["We have your request"]);
  assert.equal((await active(minutes(140)))!.notices.length, 2);

  // The app was removed from the phone: its address is forgotten.
  await form(minutes(200));
  await sendFormNotice(store, async () => pretendSender("gone").send, KEY, minutes(200));
  assert.deepEqual([store.cases.get(id)!.messagesOn, store.cases.get(id)!.messagesTo], [false, null]);

  // A request from before this was built has no such line, and gets none later.
  const { formTold: _, ...before } = store.cases.get(id)!;
  store.cases.set(id, { ...before, notices: [] });
  await savePhone(store, KEY, phoneYes(), minutes(201));
  await tell(minutes(201));
  assert.deepEqual([out.length, (await active(minutes(202)))!.notices.length], [1, 0]);
});

test("a phone's yes must have a real address, and its address is never sent back", async () => {
  for (const wrong of [{}, { on: "yes" }, { on: true }, { on: true, address: "short" }, { on: true, address: "x".repeat(401) }, { on: true, address: "a b c d e f g h" }, { on: false, more: 1 }, { ...phoneYes(), language: "fr" }]) {
    assert.throws(() => checkPhone(wrong), refused(400), JSON.stringify(wrong));
  }
  const { store, active } = await saved();
  await savePhone(store, KEY, phoneYes(), TUESDAY);
  assert.equal(JSON.stringify(await active()).includes(ADDRESS), false);
});
