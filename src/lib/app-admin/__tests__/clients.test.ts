/** Tests for the admin's view of one client: where they are now, everything that happened, and "Mark done". In memory only. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { createAppMemoryStore } from "../../app-request/memory-store";
import { AppError, type AppCase, type AppPatch } from "../../app-request/record";
import { changeRequest, createRequest, saveWeek } from "../../app-request/service";
import { applyTeamNews, type Outcome } from "../../app-request/team";
import { checkCreate, checkPatch } from "../../app-request/validate";
import { checkClientId, checkStepDone, markStepDone, placeOf, readClient } from "../clients";
import { listLeads } from "../leads";
import { createAdminMemoryStore } from "../memory-store";

const ist = (day: number, hour: number, minute = 0) => new Date(Date.UTC(2026, 11, day, hour, minute) - 5.5 * 60 * 60 * 1000);
const KEY = "a".repeat(64);
const ADMIN = "admin@example.com";
const refused = (status: number, code: string) => (err: unknown) => err instanceof AppError && err.status === status && err.code === code;

const FORM = {
  name: "Rahul", phone: "9876543210", loanType: "Personal Loan", outstandingAmountRange: "₹3 Lakhs to ₹15 Lakhs",
  contactBy: "call", callWindow: "23 Dec 2026, 10 am–1 pm", callDate: "2026-12-23", callSlot: "morning",
  answers: { need: "card", loans: ["card", "loan"], missedEmis: "three_plus", happening: ["calls"], money: "parts" },
  consentGiven: true, consentVersion: "v1", consentTextHash: "c".repeat(64), origin: "home_cta", language: "en",
};

async function rahul(platform = "android") {
  const app = createAppMemoryStore();
  const { body } = await createRequest(app, checkCreate(FORM), { keyHash: KEY, platform, appVersion: "2.0.0" }, { now: ist(22, 10, 5), newCode: () => "4827" });
  assert.ok("caseReview" in body && body.caseReview);
  const id = body.caseReview.id;
  const admin = createAdminMemoryStore(app.cases);
  return {
    app, admin, id,
    crm: (outcome: Outcome, adviser: string, at: Date) => applyTeamNews(app, { phone10: "9876543210", adviser, outcome, changedAt: at.getTime() }, at),
    taps: (patch: Record<string, unknown>, at: Date) => changeRequest(app, id, KEY, checkPatch(patch) as AppPatch, { now: at, newCode: () => "1111" }),
    typed: (fields: Partial<AppCase>) => app.cases.set(id, { ...app.cases.get(id)!, ...fields }),
    read: (now = ist(26, 12)) => readClient(admin, app, id, now),
    lead: async (now = ist(26, 12)) => (await listLeads(admin, now)).leads[0],
  };
}
const short = (events: Awaited<ReturnType<typeof readClient>>["events"]) => events.map((e) => `${e.part}: ${[e.what, e.name, e.day, e.slot, ...(e.items || []), e.text].filter(Boolean).join(" ")}`);

test("one client from the form to the closed loan, every line with its time", async () => {
  const r = await rahul();
  assert.equal((await r.lead()).place, "new");
  await r.crm("none", "Neha", ist(22, 11, 30));
  assert.equal((await r.lead()).place, "call");
  await r.crm("missed", "Neha", ist(23, 10, 40));
  assert.deepEqual([(await r.lead()).place, (await r.lead()).missed], ["call", true]);
  await r.taps({ contactBy: "call", callWindow: "24 Dec 2026, 4 pm–7 pm", callDate: "2026-12-24", callSlot: "evening" }, ist(23, 10, 55));
  assert.equal((await r.lead()).missed, false);
  await r.crm("talked", "Neha", ist(24, 16, 20));
  assert.equal((await r.lead()).place, "answer");
  await r.taps({ understood: false, doubts: ["fees"] }, ist(24, 16, 45));
  assert.deepEqual([(await r.lead()).place, (await r.lead()).doubts], ["call", ["fees"]]);
  await r.crm("talked", "Neha", ist(25, 11, 10));
  await r.taps({ understood: true }, ist(25, 11, 30));
  assert.equal((await r.lead()).place, "answer");
  await r.taps({ decision: "go_ahead" }, ist(25, 11, 31));
  assert.deepEqual([(await r.lead()).place, (await r.lead()).step], ["yes", 1]);

  for (let step = 1; step <= 5; step += 1) await markStepDone(r.app, r.id, step, ADMIN, ist(26, 9 + step));
  const { events, reached, form, notices } = await r.read();
  assert.deepEqual(short(events), [
    "form: form", "call: advisor Neha", "call: missed Neha", "call: call_time 2026-12-24 evening", "call: talked Neha",
    "answer: doubts fees", "answer: talked Neha", "answer: understood", "answer: yes",
  ]);
  assert.deepEqual([events[0].at, events[4].at, events[8].at], [ist(22, 10, 5), ist(24, 16, 20), ist(25, 11, 31)].map((d) => d.toISOString()));
  assert.deepEqual([reached[1], reached[2], reached[6]], [ist(25, 11, 31), ist(26, 10), ist(26, 14)].map((d) => d.toISOString()));
  assert.deepEqual([form.need, form.amount, form.allowedAt], ["card", "₹3 Lakhs to ₹15 Lakhs", ist(22, 10, 5).toISOString()]);
  assert.deepEqual(notices.map((n) => [n.title.en, n.at, n.byAdmin]), [["Congratulations!", ist(22, 10, 5).toISOString(), false]]);
  assert.deepEqual([(await r.lead()).place, (await r.lead()).lastAt], ["closed", ist(26, 14).toISOString()]);
});

test("Mark done: once, only the step the work is at, and never the lead", async () => {
  const r = await rahul();
  await assert.rejects(markStepDone(r.app, r.id, 1, ADMIN, ist(25, 12)), refused(409, "NO_WORK_NOW"));
  await r.crm("converted", "Neha", ist(25, 11));
  const lead = structuredClone(r.app.leads.get(r.id));
  const before = r.app.cases.get(r.id)!.updatedAt;
  await assert.rejects(markStepDone(r.app, r.id, 1 + 2, ADMIN, ist(25, 12)), refused(409, "STEP_CHANGED"));
  assert.equal((await markStepDone(r.app, r.id, 2, ADMIN, ist(25, 12))).moved, true);
  assert.equal((await markStepDone(r.app, r.id, 2, ADMIN, ist(25, 13))).moved, false); // asked twice
  assert.equal(r.app.cases.get(r.id)!.step, 3);
  assert.deepEqual(r.app.leads.get(r.id), lead);
  // The CRM's rule "did the person act after the missed call" reads updatedAt, so the admin must not change it.
  assert.equal(r.app.cases.get(r.id)!.updatedAt, before);
  assert.deepEqual(r.app.history.get(r.id)!.filter((h) => h.what === "step"), [{ what: "step", answer: "3", by: ADMIN, at: ist(25, 12) }]);

  assert.equal(checkStepDone({ stepDone: 5 }), 5);
  for (const wrong of [null, [], {}, { stepDone: 0 }, { stepDone: 6 }, { stepDone: "2" }, { stepDone: 2.5 }, { stepDone: 2, name: "x" }]) {
    assert.throws(() => checkStepDone(wrong), refused(400, "VALIDATION_ERROR"));
  }
  await r.taps({ status: "withdrawn", reason: "changed_mind" }, ist(26, 10));
  await assert.rejects(markStepDone(r.app, r.id, 3, ADMIN, ist(26, 11)), refused(409, "NO_WORK_NOW"));
});

test("signed up in the CRM is shown as that, and not as a tap of the client", async () => {
  const r = await rahul();
  await r.crm("talked", "Neha", ist(24, 16));
  await r.crm("converted", "Neha", ist(25, 11));
  const { events, reached } = await r.read();
  assert.deepEqual(short(events), ["form: form", "call: advisor Neha", "call: talked Neha", "answer: signed_up Neha"]);
  assert.equal(reached[2], ist(25, 11).toISOString());
  // The database may give lines of the same moment back in another order.
  r.app.history.get(r.id)!.reverse();
  assert.deepEqual((await r.read()).events, events);
  // A new advisor with the same status has not called yet.
  await r.crm("converted", "Arjun", ist(26, 10));
  assert.deepEqual(short((await r.read()).events).slice(4), ["work: advisor Arjun"]);
});

test("needs time, no, WhatsApp, agents, cancel, and sending the form again", async () => {
  const r = await rahul();
  await r.taps({ contactBy: "whatsapp", callWindow: "On WhatsApp" }, ist(22, 10, 30));
  await r.crm("talked", "Pooja", ist(22, 12));
  await r.taps({ decision: "thinking", askAgainOn: "2026-12-26" }, ist(22, 13));
  assert.deepEqual([(await r.lead(ist(25, 23))).askNow, (await r.lead(ist(26, 0, 5))).askNow, (await r.lead()).place], [false, true, "time"]);
  await r.taps({ decision: "not_now", noReason: "fees_high" }, ist(22, 14));
  assert.deepEqual([(await r.lead()).place, (await r.lead()).noReason, (await r.lead()).parts], ["no", "fees_high", 3]);
  await saveWeek(r.app, r.id, KEY, { calls: 6, homeVisit: false, notice: true, threat: false, family: false }, ist(22, 15));
  await r.taps({ sendAgentTrouble: true }, ist(22, 15, 5));
  await createRequest(r.app, checkCreate(FORM), { keyHash: KEY, platform: "android", appVersion: "2.0.0" }, { now: ist(22, 16), newCode: () => "1" });
  assert.equal((await r.lead()).place, "call");
  await r.taps({ status: "withdrawn", reason: "changed_mind" }, ist(23, 9));
  await r.taps({ status: "withdrawn" }, ist(23, 10)); // cancelled twice, written once
  const { events, weeks, agentTroubleSentAt } = await r.read();
  assert.deepEqual(short(events), [
    "form: form", "form: form_again card", "call: whatsapp", "call: advisor Pooja", "call: talked Pooja", "answer: time 2026-12-26",
    "answer: no fees_high", "answer: agent_trouble", "answer: asked_again", "answer: cancelled changed_mind",
  ]);
  assert.deepEqual([weeks.length, weeks[0].calls, agentTroubleSentAt], [1, 6, ist(22, 15, 5).toISOString()]);
  assert.deepEqual([(await r.lead()).place, (await r.lead()).canGet, (await r.lead()).parts], ["cancelled", false, 1]);
});

test("typed by hand in the database: shown, but without a time", async () => {
  const r = await rahul();
  r.typed({ adviserName: "Arjun Mehta", stage: "Talked" });
  assert.deepEqual((await r.read()).events.slice(1), [
    { what: "advisor", name: "Arjun Mehta", at: null, part: "call" }, { what: "talked", name: "Arjun Mehta", at: null, part: "call" },
  ]);
  r.typed({ stage: "missed" });
  assert.deepEqual(short((await r.read()).events), ["form: form", "call: advisor Arjun Mehta", "call: missed Arjun Mehta"]);
  r.typed({ status: "withdrawn", withdrawnAt: null, withdrawalReason: null });
  assert.equal((await r.read()).events.at(-1)!.what, "cancelled");
  assert.equal(placeOf({ status: "received", decision: null, step: "x", stage: "talked", adviserName: "", adviserPicture: "" }), "new");
});

test("only clients of the app, and only a right id", async () => {
  const web = await rahul("web");
  await assert.rejects(web.read(), refused(404, "CLIENT_NOT_FOUND"));
  await assert.rejects(markStepDone(web.app, web.id, 1, ADMIN, ist(26, 9)), refused(404, "CLIENT_NOT_FOUND"));
  await assert.rejects(readClient(web.admin, web.app, "nobody0000000000", ist(26, 9)), refused(404, "CLIENT_NOT_FOUND"));
  for (const wrong of ["", "a/b", "../x", "x".repeat(41), 5]) assert.throws(() => checkClientId(wrong), refused(404, "CLIENT_NOT_FOUND"));
});

test("one more form: one client in the list, both forms, and the work goes on", async () => {
  const r = await rahul();
  await r.crm("converted", "Neha", ist(23, 11));
  await markStepDone(r.app, r.id, 2, ADMIN, ist(24, 12));
  const more = { ...FORM, name: "Ramesh", phone: "9123456780", answers: { need: "agents", happening: ["home_visit"] }, callDate: "2026-12-27", callSlot: "evening" };
  await createRequest(r.app, checkCreate(more), { keyHash: KEY, platform: "android", appVersion: "2.0.0" }, { now: ist(26, 11), newCode: () => "9999" });
  const { leads, clients } = await listLeads(r.admin, ist(26, 12));
  assert.deepEqual([leads.length, clients], [1, 1]);
  assert.deepEqual([leads[0].place, leads[0].step, leads[0].newHelp, leads[0].code, leads[0].phone], ["yes", 3, "agents", "4827", "+919876543210"]);
  const { events, forms, form } = await r.read();
  assert.deepEqual(short(events).slice(0, 3), ["form: form", "form: form_again agents", "form: other_number Ramesh +919123456780"]);
  assert.deepEqual(forms.map((f) => [f.need, f.callDate, f.amount, f.typedPhone]), [["agents", "2026-12-27", FORM.outstandingAmountRange, "+919123456780"], ["card", "2026-12-23", FORM.outstandingAmountRange, undefined]]);
  assert.equal(form.need, "agents");

  await r.crm("talked", "Neha", ist(27, 17));
  assert.deepEqual([(await r.lead(ist(27, 18))).newHelp, (await r.lead(ist(27, 18))).step], [null, 3]);
  // A new advisor later does not bring the finished one back.
  await r.crm("none", "Arjun", ist(28, 10));
  assert.equal((await r.lead(ist(28, 11))).newHelp, null);
});
