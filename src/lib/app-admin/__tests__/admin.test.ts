/**
 * Tests for the admin part of the app's API. They use the in-memory store and a pretend Firebase, so nothing
 * touches the database, and no real password is used.
 *
 *   npx tsc src/lib/app-admin/__tests__/admin.test.ts --outDir /tmp/app-admin-tests \
 *     --rootDir src/lib --module commonjs --target es2022 --strict --esModuleInterop --skipLibCheck --types node
 *   node --test /tmp/app-admin-tests/app-admin/__tests__/admin.test.js
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { allClients, oneClient } from "../../app-request/audience";
import { createAppMemoryStore } from "../../app-request/memory-store";
import { adminNotice, noticesForApp, phoneMessage, withNew } from "../../app-request/notices";
import { AppError, type AppCase } from "../../app-request/record";
import { changeRequest, createRequest, getActive } from "../../app-request/service";
import { checkCreate, checkPatch } from "../../app-request/validate";
import { listLeads } from "../leads";
import { createAdminMemoryStore } from "../memory-store";
import { cancelMessage, changeMessage, checkMessage, checkMessageId, createMessage, listMessages, readMessage } from "../messages";
import { adminCodes, adminOf, checkSignIn, codeOf, refusalOf, signIn, type FirebaseSignIn } from "../sign-in";

/** An hour of an Indian day in December 2026. */
const ist = (day: number, hour: number, minute = 0) => new Date(Date.UTC(2026, 11, day, hour, minute) - 5.5 * 60 * 60 * 1000);
const NOON = ist(26, 12);
const ADMIN = "admin@example.com";
const id = (n: number) => `message${String(n).padStart(13, "0")}`;
const key = (letter: string) => letter.repeat(64);

const refused = (status: number, code?: string) => (err: unknown) =>
  err instanceof AppError && err.status === status && (!code || err.code === code);

const FORM = {
  name: "Rahul", phone: "9876543210", loanType: "Personal Loan", outstandingAmountRange: "₹3 Lakhs to ₹15 Lakhs",
  contactBy: "call", callWindow: "27 Dec 2026, 10 am–1 pm", callDate: "2026-12-27", callSlot: "morning",
  consentGiven: true, consentVersion: "v1", consentTextHash: "c".repeat(64), origin: "home_cta", language: "en",
};

async function clients(...list: { name: string; phone: string; key: string; at?: Date }[]) {
  const app = createAppMemoryStore();
  const ids: string[] = [];
  for (const { name, phone, key: keyHash, at = ist(25, 10) } of list) {
    const { body } = await createRequest(app, checkCreate({ ...FORM, name, phone }), { keyHash, platform: "android", appVersion: "2.0.0" }, { now: at, newCode: () => "4827" });
    assert.ok("caseReview" in body && body.caseReview);
    ids.push(body.caseReview.id);
  }
  const typed = (n: number, fields: Partial<AppCase>) => app.cases.set(ids[n], { ...app.cases.get(ids[n])!, ...fields });
  return { app, ids, typed, store: createAdminMemoryStore(app.cases) };
}
const RAHUL = { name: "Rahul", phone: "9876543210", key: key("a") };
const MEENA = { name: "Meena", phone: "9876543211", key: key("b"), at: ist(26, 9) };

const TO_ALL = { title: "Our office is closed tomorrow", body: "We will call you on Monday.", to: "all" };

// ── Sign in ─────────────────────────────────────────────────────────────────────────────────────────

const PASS = "p".repeat(40);
const firebase: FirebaseSignIn = {
  check: async (_email, password) => {
    if (password !== "right") throw refusalOf("INVALID_LOGIN_CREDENTIALS");
    return { pass: PASS, seconds: 3600 };
  },
  read: async (pass) => {
    if (pass !== PASS) throw new Error("expired");
    return { email: "Admin@Example.com", byPassword: true };
  },
};

const LIST = [codeOf(ADMIN)];

test("sign in: only a right password of an email on the list", async () => {
  assert.deepEqual(adminCodes(" Admin@Example.com, second@example.com\n"), [codeOf(ADMIN), codeOf("second@example.com")]);
  // Nothing typed on the server: the list in the code. It holds codes only, never an email.
  for (const nothing of ["", " , ", "not an email"]) {
    assert.ok(adminCodes(nothing).length > 0);
    for (const code of adminCodes(nothing)) assert.match(code, /^[0-9a-f]{64}$/);
    assert.ok(!adminCodes(nothing).includes(codeOf(ADMIN)));
  }
  const ok = await signIn(firebase, checkSignIn({ email: " Admin@example.com ", password: "right" }), NOON, LIST);
  assert.deepEqual(ok, { pass: PASS, email: ADMIN, until: ist(26, 13).toISOString() });
  await assert.rejects(signIn(firebase, { email: ADMIN, password: "wrong" }, NOON, LIST), refused(401, "WRONG_LOGIN"));
  // Somebody else with an account and the right password: the same reply, and Firebase is not even asked.
  const never: FirebaseSignIn = { ...firebase, check: async () => assert.fail("asked") };
  await assert.rejects(signIn(never, { email: "other@example.com", password: "right" }, NOON, LIST), refused(401, "WRONG_LOGIN"));
  // With an empty list, nobody gets in.
  await assert.rejects(signIn(never, { email: ADMIN, password: "right" }, NOON, []), refused(503, "ADMIN_NOT_SET_UP"));
  for (const wrong of [null, "x", {}, { email: ADMIN }, { email: "admin", password: "right" }, { email: ADMIN, password: 5 }, { email: ADMIN, password: "x".repeat(201) }]) {
    assert.throws(() => checkSignIn(wrong), refused(401), JSON.stringify(wrong));
  }
  assert.equal(refusalOf("TOO_MANY_ATTEMPTS_TRY_LATER : Access was disabled").status, 429);
  assert.equal(refusalOf("API_KEY_INVALID").status, 502);
});

test("every call needs a good pass, from an email that is still on the list", async () => {
  assert.equal(await adminOf(firebase, `Bearer ${PASS}`, LIST), ADMIN);
  for (const wrong of [null, "", PASS, "Bearer ", `Bearer ${"q".repeat(40)}`, `Basic ${PASS}`]) {
    await assert.rejects(adminOf(firebase, wrong, LIST), refused(401, "ADMIN_SIGN_IN"), String(wrong));
  }
  await assert.rejects(adminOf(firebase, `Bearer ${PASS}`, [codeOf("other@example.com")]), refused(401));
  await assert.rejects(adminOf(firebase, `Bearer ${PASS}`, []), refused(401));
  await assert.rejects(adminOf({ ...firebase, read: async () => ({ email: ADMIN, byPassword: false }) }, `Bearer ${PASS}`, LIST), refused(401));
  await assert.rejects(adminOf({ ...firebase, read: async () => ({ byPassword: true }) }, `Bearer ${PASS}`, LIST), refused(401));
});

// ── Leads ───────────────────────────────────────────────────────────────────────────────────────────

test("leads: from the app only, newest first, with the advisor and the code, how far they have come, and no form answers", async () => {
  const { store, typed, app, ids } = await clients(RAHUL, MEENA);
  typed(0, { adviserName: "Neha Kapoor", adviserPicture: "woman" });
  app.cases.set("fromwebsite", { ...app.cases.get(ids[0])!, platform: "web", name: "Website person" });
  const { leads, clients: count, more } = await listLeads(store, NOON);
  assert.deepEqual(leads.map((l) => [l.name, l.phone, l.advisor, l.picture, l.code, l.place === "cancelled", l.canGet]), [
    ["Meena", "+919876543211", "", null, "4827", false, true],
    ["Rahul", "+919876543210", "Neha Kapoor", "woman", "4827", false, true],
  ]);
  assert.deepEqual([count, more], [2, false]);
  assert.deepEqual(Object.keys(leads[0]).sort(), [
    "advisor", "askAgainOn", "askNow", "at", "callDate", "callSlot", "canGet", "code", "contactBy", "doubts", "id", "lastAt", "loanType",
    "missed", "name", "newHelp", "noReason", "parts", "phone", "picture", "place", "step",
  ]);

  typed(1, { status: "withdrawn" });
  const later = await listLeads(store, NOON);
  assert.deepEqual([later.leads[0].place === "cancelled", later.leads[0].canGet, later.clients], [true, false, 1]);
  assert.deepEqual([(await listLeads(store, NOON, 2)).more, (await listLeads(store, NOON, 2)).clients], [true, null]);
});

test("all clients: each phone once, not the cancelled ones, not \"No, not now\", not the website's own forms", async () => {
  const { app, typed, ids } = await clients(
    RAHUL, { ...MEENA }, { name: "Rahul again", phone: "9876543212", key: key("c"), at: ist(26, 10) },
    { name: "Suresh", phone: "9876543213", key: key("d") }, { name: "Sunita", phone: "9876543214", key: key("e") }, { name: "Web", phone: "9876543215", key: key("f") },
  );
  // From before 26 Dec 2026, when another number on the same phone was a new request.
  typed(2, { requestKeyHash: key("a") });
  typed(3, { status: "withdrawn" });
  typed(4, { decision: "not_now" });
  typed(5, { platform: "web" });
  const all = [...app.cases].map(([caseId, data]) => ({ id: caseId, data }));
  assert.deepEqual(allClients(all).map((c) => c.data.name).sort(), ["Meena", "Rahul again"]);
  // One client: the request their phone shows now.
  assert.equal(oneClient(all.filter((c) => c.data.requestKeyHash === key("a")))?.id, ids[2]);
  assert.equal(oneClient(all.filter((c) => c.data.requestKeyHash === key("e")))?.id, ids[4]);
  assert.equal(oneClient(all.filter((c) => c.data.requestKeyHash === key("d"))), null);
});

// ── Messages ────────────────────────────────────────────────────────────────────────────────────────

test("send now: saved one time as \"sending\", for Firebase to send", async () => {
  const { store, ids } = await clients(RAHUL);
  const input = checkMessage({ title: " Please send 2 photos ", body: "Open the app\nto see which ones.", to: "one", caseId: ids[0] }, NOON);
  const m = await createMessage(store, id(1), input, ADMIN, NOON);
  assert.deepEqual([m.title, m.body, m.clientName, m.status, m.sendAt], ["Please send 2 photos", "Open the app to see which ones.", "Rahul", "sending", NOON.toISOString()]);
  // The connection broke and the app asks again: still one message.
  assert.equal((await createMessage(store, id(1), input, ADMIN, ist(26, 12, 1))).sendAt, NOON.toISOString());
  assert.equal(store.messages.size, 1);
  assert.equal(store.messages.get(id(1))!.createdBy, ADMIN);
  await assert.rejects(createMessage(store, id(1), input, "second@example.com", NOON), refused(409));
  await assert.rejects(cancelMessage(store, id(1), NOON), refused(409, "MESSAGE_IS_GONE"));
});

test("send now is possible at any hour, also at night", async () => {
  const { store } = await clients(RAHUL);
  for (const [n, at] of [ist(26, 19), ist(26, 23, 59), ist(27, 0), ist(27, 3), ist(27, 8, 59), ist(27, 9)].entries()) {
    const m = await createMessage(store, id(n), checkMessage(TO_ALL, at), ADMIN, at);
    assert.deepEqual([m.status, m.sendAt], ["sending", at.toISOString()]);
  }
});

test("schedule: waits, can be changed and cancelled, and the next one to go is first", async () => {
  const { store, ids } = await clients(RAHUL);
  const make = (n: number, more: object) => createMessage(store, id(n), checkMessage({ ...TO_ALL, ...more }, NOON), ADMIN, NOON);
  await make(1, { sendAt: ist(31, 11).toISOString(), repeat: "month" });
  await make(2, { sendAt: ist(28, 11).toISOString() });
  await make(3, { sendAt: ist(28, 10).toISOString(), repeat: "week" });
  assert.deepEqual((await listMessages(store)).map((m) => [m.id, m.repeat, m.status]), [[id(3), "week", "waiting"], [id(2), "once", "waiting"], [id(1), "month", "waiting"]]);
  assert.equal(store.messages.get(id(1))!.monthDay, 31);

  const changed = await changeMessage(store, id(2), checkMessage({ title: "New words", body: "For Rahul only.", to: "one", caseId: ids[0], sendAt: ist(29, 16, 10).toISOString() }, NOON), NOON);
  assert.deepEqual([changed.title, changed.clientName, changed.sendAt, changed.status], ["New words", "Rahul", ist(29, 16, 10).toISOString(), "waiting"]);

  assert.equal((await cancelMessage(store, id(3), NOON)).status, "cancelled");
  assert.equal((await cancelMessage(store, id(3), NOON)).status, "cancelled");
  assert.deepEqual((await listMessages(store)).map((m) => m.id), [id(2), id(1)]);
  await assert.rejects(changeMessage(store, id(3), checkMessage({ ...TO_ALL, sendAt: ist(28, 11).toISOString() }, NOON), NOON), refused(409, "MESSAGE_IS_GONE"));

  // One that did not go in time can get a new time.
  store.messages.set(id(1), { ...store.messages.get(id(1))!, status: "missed" });
  assert.equal((await changeMessage(store, id(1), checkMessage({ ...TO_ALL, sendAt: ist(30, 11).toISOString() }, NOON), NOON)).status, "waiting");
  assert.equal(store.messages.get(id(1))!.monthDay, null);

  // Firebase has taken it: too late to change.
  store.messages.set(id(2), { ...store.messages.get(id(2))!, status: "sending" });
  await assert.rejects(cancelMessage(store, id(2), NOON), refused(409));
  await assert.rejects(cancelMessage(store, id(9), NOON), refused(404));
  await assert.rejects(readMessage(store, id(9)), refused(404));
  assert.equal((await readMessage(store, id(2))).status, "sending");
});

test("a client who has no open request in the app cannot be chosen", async () => {
  const { app, store, ids, typed } = await clients(RAHUL, MEENA);
  const to = (caseId: string) => createMessage(store, id(1), checkMessage({ ...TO_ALL, to: "one", caseId }, NOON), ADMIN, NOON);
  await assert.rejects(to("trial999999999999999"), refused(404, "CLIENT_NOT_FOUND"));
  await changeRequest(app, ids[0], key("a"), checkPatch({ status: "withdrawn" }), { now: NOON, newCode: () => "1111" });
  await assert.rejects(to(ids[0]), refused(404, "CLIENT_NOT_FOUND"));
  typed(1, { platform: "web" });
  await assert.rejects(to(ids[1]), refused(404, "CLIENT_NOT_FOUND"));
  assert.equal(store.messages.size, 0);
});

test("some clients: each one time, with their names, and still right in the app that knows only one client", async () => {
  const { app, store, ids } = await clients(RAHUL, MEENA, { name: "Suresh", phone: "9876543213", key: key("d") });
  const input = (more: object) => checkMessage({ ...TO_ALL, to: "some", ...more }, NOON);
  const all = ids.map((caseId) => ({ id: caseId, name: app.cases.get(caseId)!.name }));
  const m = await createMessage(store, id(1), input({ caseIds: [...ids, ids[0]] }), ADMIN, NOON);
  assert.deepEqual([m.to, m.clients, m.caseId, m.clientName], ["some", all, ids[0], "Rahul and 2 more"]);
  const saved = store.messages.get(id(1))!;
  assert.deepEqual([saved.to, saved.caseId, saved.clients, saved.status], ["some", null, all, "sending"]);

  // One chosen client is the same as before. Changing the message forgets who was chosen first.
  const later = { sendAt: ist(28, 11).toISOString() };
  await createMessage(store, id(2), input({ caseIds: ids, ...later }), ADMIN, NOON);
  const one = await changeMessage(store, id(2), input({ caseIds: [ids[1]], ...later }), NOON);
  assert.deepEqual([one.to, one.caseId, one.clientName, one.clients], ["one", ids[1], "Meena", [all[1]]]);
  assert.deepEqual([store.messages.get(id(2))!.caseId, store.messages.get(id(2))!.clients], [ids[1], []]);
  const everyone = await changeMessage(store, id(2), checkMessage({ ...TO_ALL, ...later }, NOON), NOON);
  assert.deepEqual([everyone.to, everyone.caseId, everyone.clientName, everyone.clients], ["all", null, "", []]);

  // Saved before 28 Dec 2026, without `clients`.
  const { clients: _none, ...old } = { ...store.messages.get(id(2))!, to: "one" as const, caseId: ids[0], clientName: "Rahul" };
  store.messages.set(id(3), old);
  assert.deepEqual((await readMessage(store, id(3))).clients, [all[0]]);

  // One of them has cancelled: the admin is told who, and nothing is saved.
  await changeRequest(app, ids[1], key("b"), checkPatch({ status: "withdrawn" }), { now: NOON, newCode: () => "1111" });
  await assert.rejects(createMessage(store, id(4), input({ caseIds: ids }), ADMIN, NOON), { message: "Meena has no open request. Please remove this client." });
  await assert.rejects(createMessage(store, id(4), input({ caseIds: [ids[0], "trial999999999999999"] }), ADMIN, NOON), refused(404, "CLIENT_NOT_FOUND"));
  assert.equal(store.messages.has(id(4)), false);

  const many = (n: number) => Array.from({ length: n }, (_, i) => `trial${String(i).padStart(15, "0")}`);
  assert.equal(input({ caseIds: many(100) }).caseIds.length, 100);
  for (const caseIds of [undefined, [], "x", ids[0], [5], [ids[0], "../x"], [ids[0], null], many(101)]) assert.throws(() => input({ caseIds }), refused(400), JSON.stringify(caseIds));
});

test("wrong messages are refused", () => {
  const wrong = [
    null, [], "x", {}, { ...TO_ALL, title: "" }, { ...TO_ALL, title: "x".repeat(61) }, { ...TO_ALL, body: "   " }, { ...TO_ALL, body: "x".repeat(161) },
    { ...TO_ALL, title: "<b>Hello</b>" }, { ...TO_ALL, body: "See you on {day}" }, { ...TO_ALL, body: "Card 4111 1111 1111 1111" }, { ...TO_ALL, title: 5 },
    { ...TO_ALL, to: "some" }, { ...TO_ALL, to: "one" }, { ...TO_ALL, to: "one", caseId: "../x" }, { ...TO_ALL, status: "sent" },
    { ...TO_ALL, repeat: "week" }, { ...TO_ALL, sendAt: ist(28, 11).toISOString(), repeat: "day" }, { ...TO_ALL, sendAt: 5 }, { ...TO_ALL, sendAt: "tomorrow" },
    { ...TO_ALL, sendAt: ist(28, 8, 50).toISOString() }, { ...TO_ALL, sendAt: ist(28, 19).toISOString() }, { ...TO_ALL, sendAt: ist(28, 11, 5).toISOString() },
    { ...TO_ALL, sendAt: ist(26, 11, 50).toISOString() }, { ...TO_ALL, sendAt: ist(400, 11).toISOString() },
  ];
  for (const w of wrong) assert.throws(() => checkMessage(w, NOON), refused(400), JSON.stringify(w));
  for (const at of [ist(27, 9), ist(27, 18, 50)]) assert.equal(checkMessage({ ...TO_ALL, sendAt: at.toISOString() }, NOON).sendAt?.getTime(), at.getTime());
  for (const w of [undefined, "short", "../../../../etc/passwd", "a".repeat(41)]) assert.throws(() => checkMessageId(w), refused(400), String(w));
});

test("the admin's words are in the bell and on the phone exactly as typed, in both languages", async () => {
  const { app, ids, typed } = await clients(RAHUL);
  const line = adminNotice(`admin:${id(1)}:1`, "Our office is closed tomorrow", "We will call you on Monday.", NOON);
  typed(0, { adviserName: "Neha", language: "hi", notices: withNew(app.cases.get(ids[0])!, [line]) });
  const { notices } = (await getActive(app, key("a"), ist(26, 13))).active!;
  assert.equal(notices.length, 3);
  const mine = notices.find((n) => n.id === `admin:${id(1)}:1`)!;
  assert.deepEqual([mine.title.en, mine.title.hi, mine.body.hi, mine.art, mine.opens, mine.day], ["Our office is closed tomorrow", "Our office is closed tomorrow", "We will call you on Monday.", "wa", "request", null]);
  const c = app.cases.get(ids[0])!;
  assert.equal(noticesForApp(c).length, 3);
  const m = phoneMessage(line, c, NOON);
  assert.deepEqual([m.title, m.body, m.until.getTime()], ["Our office is closed tomorrow", "We will call you on Monday.", ist(28, 12).getTime()]);
});
