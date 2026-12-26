/**
 * Tests for the team's news from the CRM (team.ts). They use the in-memory store, so nothing touches the database.
 *
 * Run them the same way as app-request.test.ts:
 *   npx tsc src/lib/app-request/__tests__/team.test.ts --outDir /tmp/app-request-tests \
 *     --rootDir src/lib --module commonjs --target es2022 --strict --esModuleInterop --skipLibCheck --types node
 *   node --test /tmp/app-request-tests/app-request/__tests__/team.test.js
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { createAppMemoryStore } from "../memory-store";
import { savePhone, sendNewNoticesTo, type SendResult } from "../messages";
import type { PhoneMessage } from "../notices";
import { AppError } from "../record";
import { changeRequest, createRequest, getActive } from "../service";
import { applyTeamNews, checkTeamNews, type Outcome } from "../team";
import { checkCreate, checkPatch } from "../validate";

/** Tue 22 Dec 2026, 3:30 pm Indian time. */
const TUESDAY = new Date("2026-12-22T10:00:00Z");
const KEY = "a".repeat(64);
const minutes = (n: number) => new Date(TUESDAY.getTime() + n * 60 * 1000);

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
  language: "en",
};

const clock = (now = TUESDAY) => ({ now, newCode: () => "4827" });

async function saved() {
  const store = createAppMemoryStore();
  const { body } = await createRequest(store, checkCreate(FORM), { keyHash: KEY, platform: "android", appVersion: "1.0.0" }, clock());
  assert.ok("caseReview" in body && body.caseReview);
  const { id } = body.caseReview;
  /** What the CRM sends, `at` minutes after the request. */
  const news = (outcome: Outcome, adviser: string, at: number, phone = "9876543210") =>
    applyTeamNews(store, checkTeamNews({ phone, adviser, outcome, changedAt: minutes(at).getTime() }, minutes(at)), minutes(at));
  const tap = (patch: Record<string, unknown>, at: number) => changeRequest(store, id, KEY, checkPatch(patch), clock(minutes(at)));
  return { store, id, news, tap, c: () => store.cases.get(id)!, active: async (at = 0) => (await getActive(store, KEY, minutes(at))).active! };
}

test("an adviser in the CRM shows as \"Neha will call you\", by first name only", async () => {
  const { news, c, active, store, id } = await saved();
  const leadBefore = JSON.stringify(store.leads.get(id));

  assert.deepEqual(await news("none", "Neha Kapoor", 5).then((r) => [r.found, r.updated]), [1, 1]);
  assert.deepEqual([c().adviserName, c().stage], ["Neha", "assigned"]);
  const app = await active(6);
  assert.deepEqual([app.stage, app.adviser?.name], ["assigned", "Neha"]);
  assert.equal(app.notices[0].title.en, "Neha will call you");

  // The lead is not written, so nothing goes back to the CRM.
  assert.equal(JSON.stringify(store.leads.get(id)), leadBefore);
  assert.deepEqual(store.history.get(id)!.map((h) => [h.what, h.answer]), [["team", "none, Neha"]]);
});

test("the same news twice, or older news after newer, changes nothing", async () => {
  const { news, c } = await saved();
  await news("talked", "Neha", 20);
  assert.equal((await news("talked", "Neha", 20)).updated, 0);
  assert.equal((await news("none", "Ravi", 10)).updated, 0);
  assert.deepEqual([c().adviserName, c().stage], ["Neha", "talked"]);
});

test("not answering shows as a missed call, and a new time puts the request back in line", async () => {
  const { news, tap, c, active } = await saved();
  await news("none", "Neha", 5);
  await news("missed", "Neha", 30);
  assert.equal((await active(31)).stage, "missed");

  await tap({ contactBy: "call", callDate: "2026-12-24", callSlot: "evening", callWindow: "24 Dec 2026, 4 pm–7 pm" }, 40);
  assert.equal(c().stage, "assigned");
});

test("a missed call that reaches us late does not undo the new time the person already chose", async () => {
  const { news, tap, c } = await saved();
  await news("none", "Neha", 5);
  await tap({ contactBy: "call", callDate: "2026-12-24", callSlot: "evening", callWindow: "24 Dec 2026, 4 pm–7 pm" }, 40);
  // The CRM marked "not answering" at minute 30, but its message got through only after the person's tap.
  assert.equal((await news("missed", "Neha", 30)).updated, 1);
  assert.deepEqual([c().stage, c().teamChangedAt], ["assigned", minutes(30).getTime()]);
});

test("after a call the app asks its question; a callback or a reset puts the person back to waiting", async () => {
  const { news, active } = await saved();
  await news("none", "Neha", 5);
  await news("talked", "Neha", 60);
  const app = await active(61);
  assert.equal(app.stage, "talked");
  assert.equal(app.notices[0].title.en, "One easy question for you");

  await news("none", "Neha", 90);
  assert.equal((await active(91)).stage, "assigned");
});

test("converted counts as the person's yes and opens the road at step 2", async () => {
  const { news, c, active, store, id } = await saved();
  await news("none", "Neha", 5);
  await news("converted", "Neha", 120);
  assert.deepEqual([c().stage, c().decision, c().understood, c().step], ["talked", "go_ahead", true, 2]);
  const app = await active(121);
  assert.deepEqual([app.decision, app.step], ["go_ahead", 2]);
  assert.equal(app.notices[0].title.en, "Please send 2 photos");
  assert.deepEqual(store.history.get(id)!.slice(-2).map((h) => h.what), ["decision", "team"]);

  // A step the team typed by hand is never moved back.
  store.cases.set(id, { ...c(), step: 4 });
  await news("converted", "Neha", 130);
  assert.equal(c().step, 4);
});

test("converted after the person said no still counts as yes", async () => {
  const { news, tap, c } = await saved();
  await news("talked", "Neha", 60);
  await tap({ understood: true }, 61);
  await tap({ decision: "not_now", noReason: "fees_high" }, 62);
  await news("converted", "Neha", 200);
  assert.deepEqual([c().decision, c().noReason], ["go_ahead", null]);
});

test("a new adviser replaces the old one and drops the old picture; no adviser goes back to \"we have your request\"", async () => {
  const { news, c, store, id, active } = await saved();
  await news("none", "Neha", 5);
  store.cases.set(id, { ...c(), adviserPicture: "woman" });
  await news("none", "Neha", 6);
  assert.equal(c().adviserPicture, "woman");
  await news("none", "Ravi Sales", 10);
  assert.deepEqual([c().adviserName, c().adviserPicture], ["Ravi", ""]);
  await news("none", "", 15);
  assert.deepEqual([(await active(16)).stage, (await active(16)).adviser], ["received", null]);
});

test("another number, and a cancelled request, are left alone", async () => {
  const { news, tap, c } = await saved();
  assert.deepEqual(await news("none", "Neha", 5, "9876500000").then((r) => [r.found, r.updated]), [0, 0]);
  await tap({ status: "withdrawn" }, 10);
  assert.deepEqual(await news("talked", "Neha", 20).then((r) => [r.found, r.updated]), [0, 0]);
  assert.deepEqual([c().adviserName, c().stage], ["", "received"]);
});

test("a website request gets the adviser and the stage, but no answer is put in its mouth", async () => {
  const { news, c, store, id } = await saved();
  store.cases.set(id, { ...c(), platform: "web" });
  await news("converted", "Neha", 30);
  assert.deepEqual([c().adviserName, c().stage, c().step, c().decision], ["Neha", "talked", 2, null]);
});

test("the phone gets the message at once when the person said yes to messages", async () => {
  const { news, store } = await saved();
  await savePhone(store, KEY, { on: true, address: "fid_abcdefghijklmnop", language: "en" }, TUESDAY);
  const out: PhoneMessage[] = [];
  const send = async (_to: string, m: PhoneMessage): Promise<SendResult> => { out.push(m); return "sent"; };

  const { changed } = await news("none", "Neha", 5);
  assert.deepEqual(await sendNewNoticesTo(store, send, changed, minutes(5)), { sent: 1, gone: 0, failed: 0, resting: false });
  assert.equal(out[0].title, "Neha will call you");
  // The clock, running later, does not send it a second time.
  assert.equal((await sendNewNoticesTo(store, send, changed, minutes(8))).sent, 0);
  // At night nothing is sent.
  await news("talked", "Neha", 600);
  assert.equal((await sendNewNoticesTo(store, send, changed, minutes(600))).resting, true);
});

test("only the four known fields and known values are accepted", async () => {
  const good = { phone: "+91 98765 43210", adviser: "Neha Kapoor", outcome: "talked", changedAt: TUESDAY.getTime() };
  assert.deepEqual(checkTeamNews(good, TUESDAY), { phone10: "9876543210", adviser: "Neha", outcome: "talked", changedAt: TUESDAY.getTime() });
  assert.equal(checkTeamNews({ ...good, adviser: "" }, TUESDAY).adviser, "");

  const refused = (err: unknown) => err instanceof AppError && err.status === 400;
  const wrong = [
    null, [], "x",
    { ...good, phone: "12345" },
    { ...good, adviser: 5 },
    { ...good, adviser: "<b>Neha</b>" },
    { ...good, adviser: "https://x.in" },
    { ...good, adviser: "12345" },
    { ...good, outcome: "closed" },
    { ...good, outcome: "toString" },
    { ...good, changedAt: "today" },
    { ...good, changedAt: TUESDAY.getTime() + 60 * 60 * 1000 },
    { ...good, changedAt: 5 },
    { ...good, stage: "talked" },
    { ...good, name: "Rahul" },
  ];
  for (const w of wrong) assert.throws(() => checkTeamNews(w, TUESDAY), refused, JSON.stringify(w));
});
