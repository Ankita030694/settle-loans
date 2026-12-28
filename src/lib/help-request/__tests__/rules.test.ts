/**
 * Tests for the help-request rules. They use the in-memory store, so nothing touches the database.
 *
 * The site has no test runner, so run them with Node's own:
 *   npx tsc src/lib/help-request/__tests__/rules.test.ts --outDir /tmp/help-request-tests \
 *     --module commonjs --target es2022 --strict --skipLibCheck --types node --esModuleInterop
 *   node --test /tmp/help-request-tests/__tests__/rules.test.js
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { createMemoryStore } from "../memory-store";
import { buildLeadNote } from "../note";
import { MAX_REQUESTS_PER_NUMBER_PER_DAY, createRequest, readRequest, updateRequest } from "../service";
import { callWindowText, isCallTimeOpen, nextCallTimes } from "../slots";
import { checkCreate, checkUpdate, cleanIndianMobile, type CreateInput } from "../validate";

/** Wed 23 Dec 2026, 12:00 Indian time. */
const NOON_WED = Date.UTC(2026, 11, 23, 6, 30);
const HOUR = 60 * 60 * 1000;
const KEY_HASH = "a".repeat(64);
const OTHER_HASH = "b".repeat(64);

const input = (over: Partial<CreateInput> = {}): CreateInput => ({
  name: "Rahul",
  phone10: "9876543210",
  email: "",
  language: "hi",
  consentVersion: "2026-12-23",
  consentText: "I agree that SettleLoans may call or message me about my loan problem.",
  need: "loan",
  key: "k".repeat(43),
  entryUrl: "https://www.settleloans.in/hdfc-emi-bounce-charges",
  utm: { utm_source: "google", utm_medium: "cpc", utm_campaign: "pl", utm_term: "", utm_content: "" },
  origin: "get_help",
  ...over,
});

const clock = (now: number, code = "4827") => ({ now, newCode: () => code });

async function saved(now = NOON_WED) {
  const store = createMemoryStore();
  const res = await createRequest(store, input(), KEY_HASH, clock(now));
  assert.ok(res.ok);
  return { store, id: res.id };
}

test("basic details alone make a request and a lead with the same id", async () => {
  const { store, id } = await saved();
  const c = store.cases.get(id)!;
  const lead = store.leads.get(id)!;

  assert.equal(c.contactPhone, "+919876543210");
  assert.equal(c.safetyCode, "4827");
  assert.equal(c.status, "received");
  assert.equal(c.consent.agreed, true);
  assert.equal(c.consent.at, NOON_WED);

  assert.equal(lead["Name"], "Rahul");
  assert.equal(lead["Mobile Number"], "9876543210");
  assert.equal(lead["created"], NOON_WED);
  assert.equal(lead["updated"], undefined);
  assert.equal(lead["Full URL"], "https://www.settleloans.in/hdfc-emi-bounce-charges");
  assert.equal(lead["UTM Source"], "google");
  assert.equal(lead["source"], "SettleLoans Website Form");
  assert.equal(
    lead["Queries"],
    ["[Website form] Code: 4827 | Contact: Call, any time", "Came for: A loan", "Other answers: Not filled", "Language: Hindi"].join("\n")
  );
  assert.equal(lead["Message"], lead["Queries"]);
});

test("later answers rewrite the note, stamp `updated`, and never touch `created`", async () => {
  const { store, id } = await saved();
  const later = NOON_WED + 5 * 60 * 1000;

  const res = await updateRequest(store, id, KEY_HASH, {
    answers: { loans: ["loan", "card"], amount: "15_30", missedEmis: "three_plus", happening: ["notice", "calls"], money: "parts" },
    contact: { by: "call", date: "2026-12-24", slot: "morning" },
  }, later);
  assert.ok(res.ok);

  const lead = store.leads.get(id)!;
  assert.equal(lead["created"], NOON_WED);
  assert.equal(lead["updated"], later);
  assert.equal(
    lead["Queries"],
    [
      "[Website form] Code: 4827 | Call: 24 Dec, morning (10 am to 1 pm)",
      "Came for: A loan",
      "Loans: Credit card, Personal loan",
      "Total owed: ₹15 lakh to ₹30 lakh",
      "EMIs missed: 3 months or more",
      "Trouble now: Agents keep calling, Got a legal notice",
      "Can pay: Yes, in parts",
      "Language: Hindi",
    ].join("\n")
  );
  // Legacy fields the CRM reads today.
  assert.equal(lead["Total personal loan amount"], "₹15 Lakhs to ₹30 Lakhs");
  assert.equal(lead["Total credit card dues"], "");
  assert.equal(lead["Legal Notice"], "Yes");
  assert.equal(lead["question11"], "Facing some harassment");
  assert.equal(lead["Loan type"], "Multiple Loans (Cards & Personal Loans)");

  const c = store.cases.get(id)!;
  assert.equal(c.totalDebt, 1500000);
  assert.equal(c.callWindow, "24 Dec 2026, 10 am to 1 pm");
  assert.equal(c.loanType, "Multiple Loans (Cards & Personal Loans)");
  assert.deepEqual(store.history.get(id)!.map((h) => h.what), ["details", "need", "loans", "missedEmis", "happening", "money", "amount", "contact"]);
});

test("the same answers again write nothing", async () => {
  const { store, id } = await saved();
  await updateRequest(store, id, KEY_HASH, { answers: { missedEmis: "none" } }, NOON_WED + 1000);
  const before = JSON.stringify(store.leads.get(id));
  const historyBefore = store.history.get(id)!.length;

  const res = await updateRequest(store, id, KEY_HASH, { answers: { missedEmis: "none" } }, NOON_WED + 9000);
  assert.ok(res.ok);
  assert.equal(JSON.stringify(store.leads.get(id)), before);
  assert.equal(store.history.get(id)!.length, historyBefore);
});

test("a request opens only with the key of the browser that made it", async () => {
  const { store, id } = await saved();
  assert.equal(await readRequest(store, id, OTHER_HASH), null);
  assert.equal((await readRequest(store, id, KEY_HASH))?.safetyCode, "4827");

  const res = await updateRequest(store, id, OTHER_HASH, { answers: { money: "full" } }, NOON_WED + 1000);
  assert.deepEqual(res, { ok: false, error: "not_found" });
  assert.equal(store.cases.get(id)!.answers.money, undefined);
  assert.deepEqual(await updateRequest(store, "nosuchrequest00", KEY_HASH, { answers: { money: "full" } }, NOON_WED), { ok: false, error: "not_found" });
});

test("what the browser gets back never holds the number, the key fingerprint or the ad details", async () => {
  const { store, id } = await saved();
  const seen = JSON.stringify(await readRequest(store, id, KEY_HASH));
  assert.ok(!seen.includes("9876543210"));
  assert.ok(!seen.includes(KEY_HASH));
  assert.ok(!seen.includes("google"));
});

test("tapping twice, or starting again the same day in the same browser, stays one lead", async () => {
  const { store, id } = await saved();
  const again = await createRequest(store, input({ name: "Rahul Kumar", need: "card" }), KEY_HASH, clock(NOON_WED + HOUR, "9999"));
  assert.ok(again.ok);
  assert.equal(again.id, id);
  assert.equal(again.reused, true);
  assert.equal(store.leads.size, 1);
  assert.equal(store.cases.get(id)!.safetyCode, "4827");
  assert.equal(store.leads.get(id)!["Name"], "Rahul Kumar");
  assert.equal(store.leads.get(id)!["created"], NOON_WED);
  assert.equal(store.leads.get(id)!["updated"], NOON_WED + HOUR);
  assert.match(String(store.leads.get(id)!["Queries"]), /Came for: A credit card/);
});

test("another browser, or the next day, makes a new request", async () => {
  const { store, id } = await saved();
  const other = await createRequest(store, input(), OTHER_HASH, clock(NOON_WED + HOUR, "1111"));
  assert.ok(other.ok);
  assert.notEqual(other.id, id);

  const nextDay = await createRequest(store, input(), KEY_HASH, clock(NOON_WED + 25 * HOUR, "2222"));
  assert.ok(nextDay.ok);
  assert.equal(nextDay.reused, false);
  assert.equal(store.leads.size, 3);
});

test("one mobile number can start 10 requests a day, not 11", async () => {
  const store = createMemoryStore();
  for (let i = 0; i < MAX_REQUESTS_PER_NUMBER_PER_DAY; i++) {
    const res = await createRequest(store, input(), `${i}`.padStart(64, "c"), clock(NOON_WED + i * 1000));
    assert.ok(res.ok);
  }
  const res = await createRequest(store, input(), "d".repeat(64), clock(NOON_WED + 60000));
  assert.deepEqual(res, { ok: false, error: "too_many" });
  assert.equal(store.leads.size, MAX_REQUESTS_PER_NUMBER_PER_DAY);
});

test("under 3 lakh, or only a home, car or gold loan, is marked on the first line of the note", async () => {
  const { store, id } = await saved();
  const res = await updateRequest(store, id, KEY_HASH, { answers: { loans: ["loan"], amount: "under_3" } }, NOON_WED + 1000);
  assert.ok(res.ok);
  assert.equal(res.request.notForUs, "under_3_lakh");
  const lead = store.leads.get(id)!;
  assert.match(String(lead["Queries"]), /^\[Website form\] Code: 4827 \| Not for us: Under 3 lakh\n/);
  // Left blank on purpose: the CRM would read "Under ₹3 Lakhs" as ₹3 lakh.
  assert.equal(lead["Total personal loan amount"], "");
  assert.equal(lead["Total credit card dues"], "");

  const b = await saved();
  const secured = await updateRequest(b.store, b.id, KEY_HASH, { answers: { loans: ["home"] } }, NOON_WED + 1000);
  assert.ok(secured.ok);
  assert.equal(secured.request.notForUs, "secured_only");
  assert.match(String(b.store.leads.get(b.id)!["Queries"]), /Not for us: Only home, car or gold loan/);
});

test("card-only debt goes in the card field, so the CRM does not count it twice", async () => {
  const { store, id } = await saved();
  await updateRequest(store, id, KEY_HASH, { answers: { loans: ["card"], amount: "3_15" } }, NOON_WED + 1000);
  const lead = store.leads.get(id)!;
  assert.equal(lead["Total credit card dues"], "₹3 Lakhs to ₹15 Lakhs");
  assert.equal(lead["Total personal loan amount"], "");
  assert.equal(lead["Loan type"], "Credit Card Dues");
});

test("the note stays in the shape the CRM's scoring reads: no digits before a colon, answers first", () => {
  const note = buildLeadNote({
    safetyCode: "0042", contactBy: "whatsapp", callDate: "", callSlot: "", language: "en",
    answers: { need: "agents", loans: ["app"], missedEmis: "one_or_two", happening: ["home_visit"], money: "not_sure" },
    outstandingAmountRange: "Above ₹50 Lakhs",
  });
  assert.match(note, /^\[Website form\] Code: 0042 \| Contact: WhatsApp only\n/);
  for (const part of note.replace(/^\[[^\]]+\]\s*/, "").split(/\||\n/)) {
    assert.match(part.trim(), /^[A-Za-z ]+: .+/, `not "Words: answer": ${part}`);
  }
});

test("call times: Indian clock, never Sunday, today's slot closes an hour before it starts", () => {
  const at = (h: number, m = 0) => Date.UTC(2026, 11, 23, h, m) - 5.5 * HOUR; // Wed 23 Dec, Indian time
  assert.equal(isCallTimeOpen(at(8, 59), { date: "2026-12-23", slot: "morning" }), true);
  assert.equal(isCallTimeOpen(at(9, 0), { date: "2026-12-23", slot: "morning" }), false);
  assert.equal(isCallTimeOpen(at(14, 59), { date: "2026-12-23", slot: "evening" }), true);
  assert.equal(isCallTimeOpen(at(15, 0), { date: "2026-12-23", slot: "evening" }), false);
  assert.equal(isCallTimeOpen(at(12), { date: "2026-12-27", slot: "morning" }), false); // Sunday
  assert.equal(isCallTimeOpen(at(12), { date: "2026-12-22", slot: "evening" }), false); // yesterday
  assert.equal(isCallTimeOpen(at(12), { date: "2026-02-30", slot: "evening" }), false); // not a day

  assert.deepEqual(nextCallTimes(at(12)), [
    { date: "2026-12-23", slot: "evening" },
    { date: "2026-12-24", slot: "morning" },
    { date: "2026-12-24", slot: "evening" },
  ]);
  // Saturday 7 pm: Sunday is skipped.
  assert.deepEqual(nextCallTimes(Date.UTC(2026, 11, 26, 19) - 5.5 * HOUR, 2), [
    { date: "2026-12-28", slot: "morning" },
    { date: "2026-12-28", slot: "evening" },
  ]);
  // 1 am Indian time on the 24th is still the 23rd in London: the Indian day wins.
  assert.equal(nextCallTimes(Date.UTC(2026, 11, 23, 19, 30))[0].date, "2026-12-24");
  assert.equal(callWindowText({ date: "2026-12-24", slot: "evening" }), "24 Dec 2026, 4 pm to 7 pm");
});

test("what the browser sends is checked again", () => {
  assert.equal(cleanIndianMobile("+91 98765 43210"), "9876543210");
  assert.equal(cleanIndianMobile("09876543210"), "9876543210");
  assert.equal(cleanIndianMobile("5876543210"), "");
  assert.equal(cleanIndianMobile("98765"), "");

  const good = {
    firstName: "  राहुल ", phone: "9876543210", language: "hi", key: "k".repeat(43),
    consent: { agreed: true, version: "2026-12-23", text: "I agree." },
    fullUrl: "https://evil.example/x", utmParameters: { utm_source: "fb", junk: "x" },
  };
  const ok = checkCreate(good);
  assert.ok(ok.ok);
  assert.equal(ok.value.name, "राहुल");
  assert.equal(ok.value.entryUrl, ""); // not our site
  assert.deepEqual(Object.keys(ok.value.utm).sort(), ["utm_campaign", "utm_content", "utm_medium", "utm_source", "utm_term"]);

  assert.deepEqual(checkCreate({ ...good, firstName: "R" }), { ok: false, error: "name" });
  assert.deepEqual(checkCreate({ ...good, firstName: "<b>Rahul</b>" }), { ok: false, error: "name" });
  assert.deepEqual(checkCreate({ ...good, phone: "12345" }), { ok: false, error: "phone" });
  assert.deepEqual(checkCreate({ ...good, email: "not-an-email" }), { ok: false, error: "email" });
  assert.deepEqual(checkCreate({ ...good, consent: { agreed: false, version: "1", text: "x" } }), { ok: false, error: "consent" });
  assert.deepEqual(checkCreate({ ...good, key: "short" }), { ok: false, error: "key" });

  const none = checkUpdate({ answers: { happening: ["none", "calls"] } }, NOON_WED);
  assert.ok(none.ok);
  assert.deepEqual(none.value.answers.happening, ["calls"]);
  assert.deepEqual(checkUpdate({ answers: { money: "lots" } }, NOON_WED), { ok: false, error: "answers" });
  assert.deepEqual(checkUpdate({ answers: { loans: [] } }, NOON_WED), { ok: false, error: "answers" });
  assert.deepEqual(checkUpdate({}, NOON_WED), { ok: false, error: "answers" });
  assert.deepEqual(checkUpdate({ contact: { by: "call", date: "2026-12-27", slot: "morning" } }, NOON_WED), { ok: false, error: "contact" });
  assert.deepEqual(checkUpdate({ contact: { by: "call", date: "2026-12-24" } }, NOON_WED), { ok: false, error: "contact" });
  assert.ok(checkUpdate({ contact: { by: "whatsapp" } }, NOON_WED).ok);
  assert.ok(checkUpdate({ contact: { by: "call" } }, NOON_WED).ok);
});
