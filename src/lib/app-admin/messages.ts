/**
 * The messages the admin writes in the app: "Send now" and "Schedule", for one client, some clients or all clients.
 *
 * Here they are only checked and saved in `app_messages`. Firebase sends them (folder `firebase_scheduler`,
 * outside this website): "Send now" as soon as it is saved, a scheduled one when its time comes.
 * No database code here.
 */

import { canGet } from "../app-request/audience";
import { isMessageTime } from "../app-request/notices";
import { AppError, indianDay, isoOf, toDate, type AppCase, type Moment } from "../app-request/record";
import { safeText } from "../app-request/validate";

/**
 * waiting: its time has not come. sending: Firebase is sending it now. sent, cancelled: finished.
 * missed: the scheduler was not working at that time, and later the words may no longer be true, so it did not go.
 */
export type MessageStatus = "waiting" | "sending" | "sent" | "cancelled" | "missed";
export type Repeat = "once" | "week" | "month";

/** A client the admin chose: the request in `app_cases`, and the name at that time. */
export interface ChosenClient {
  id: string;
  name: string;
}

/** One document in `app_messages`. */
export interface AdminMessage {
  title: string;
  body: string;
  to: "one" | "some" | "all";
  /** For one client: the request in `app_cases`. */
  caseId: string | null;
  /** For some clients: all of them. Messages from before 28 Dec 2026 do not have this field. */
  clients?: ChosenClient[];
  /** "Rahul", or "Rahul and 2 more". Empty for all clients. */
  clientName: string;
  sendAt: Moment;
  repeat: Repeat;
  /** For "every month": the day the admin chose. The 31st stays the 31st after a shorter month. */
  monthDay: number | null;
  status: MessageStatus;
  /** When Firebase took it, so another run knows that somebody is already sending it. */
  startedAt: Moment | null;
  /** How many clients got it the last time it went. */
  inBell: number;
  onPhone: number;
  failed: number;
  lastSentAt: Moment | null;
  timesSent: number;
  createdBy: string;
  createdAt: Moment;
  updatedAt: Moment;
}
export interface FoundMessage {
  id: string;
  data: AdminMessage;
}

export interface MessageStore {
  readCase(id: string): Promise<AppCase | null>;
  readMessage(id: string): Promise<AdminMessage | null>;
  /** Waiting, being sent now, or missed. */
  openMessages(): Promise<FoundMessage[]>;
  /** False when there is already a message with this id: the app asked twice. */
  createMessage(id: string, m: AdminMessage): Promise<boolean>;
  /** Reads and saves in one go: Firebase may take the message at the same moment. `change` may throw to stop. */
  updateMessage(id: string, change: (m: AdminMessage | null) => Partial<AdminMessage>): Promise<AdminMessage>;
}

/** What the app sends. */
export interface MessageInput {
  title: string;
  body: string;
  to: "one" | "some" | "all";
  /** The chosen clients, each one time. Empty for all clients. */
  caseIds: string[];
  /** Null means now. */
  sendAt: Date | null;
  repeat: Repeat;
}

const TITLE_MAX = 60;
const BODY_MAX = 160;
/** Each of them is read from the database when the message is saved. The app has the same number. */
const CLIENTS_MAX = 100;
const CASE_ID = /^[A-Za-z0-9]{10,40}$/;
const YEAR_MS = 366 * 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
/** The scheduler looks every 10 minutes, the last time at 6:50 pm. */
const STEP_MINUTES = 10;
const REPEATS: Record<Repeat, true> = { once: true, week: true, month: true };
const KNOWN = ["title", "body", "to", "caseId", "caseIds", "sendAt", "repeat"];

function refuse(message: string, code = "VALIDATION_ERROR"): never {
  throw new AppError(400, code, message);
}

export const MESSAGE_ID = /^[A-Za-z0-9]{20,40}$/;
export function checkMessageId(id: unknown): string {
  return typeof id === "string" && MESSAGE_ID.test(id) ? id : refuse("The message id is not right.");
}

function words(v: unknown, max: number, name: string): string {
  if (typeof v !== "string" || !v.trim()) refuse(`${name} is empty.`);
  if (v.trim().length > max) refuse(`${name} can have ${max} letters.`);
  if (/[<>{}]/.test(v)) refuse(`${name} has a sign that cannot be used.`);
  return safeText(v, max, name);
}

/** A time the scheduler works at, in the next year. */
function checkTime(v: unknown, now: Date): Date {
  const at = new Date(typeof v === "string" ? v : NaN);
  if (Number.isNaN(at.getTime())) refuse("sendAt must be a time.");
  const ist = new Date(at.getTime() + IST_OFFSET_MS);
  const onStep = ist.getUTCMinutes() % STEP_MINUTES === 0 && ist.getUTCSeconds() === 0 && ist.getUTCMilliseconds() === 0;
  if (!isMessageTime(at) || !onStep) refuse("Choose a time from 9 am to 6:50 pm, in steps of 10 minutes.");
  if (at <= now) refuse("This time is over.", "TIME_IS_OVER");
  if (at.getTime() - now.getTime() > YEAR_MS) refuse("Choose a day in the next 12 months.");
  return at;
}

/** One client comes as `caseId`, some clients as `caseIds`. */
function checkClients(b: Record<string, unknown>): string[] {
  if (b.to === "all") return [];
  const ids = b.to === "one" ? [b.caseId] : b.caseIds;
  if (!Array.isArray(ids) || !ids.length || ids.some((id) => typeof id !== "string" || !CASE_ID.test(id))) refuse("Choose a client.");
  const each = [...new Set(ids as string[])];
  return each.length > CLIENTS_MAX ? refuse(`You can choose up to ${CLIENTS_MAX} clients.`) : each;
}

export function checkMessage(body: unknown, now: Date): MessageInput {
  if (!body || typeof body !== "object" || Array.isArray(body)) refuse("The message could not be read.", "INVALID_JSON");
  const b = body as Record<string, unknown>;
  if (Object.keys(b).some((k) => !KNOWN.includes(k))) refuse("There is a field in the message that is not known.");
  if (b.to !== "one" && b.to !== "some" && b.to !== "all") refuse("Choose who should get it.");
  const caseIds = checkClients(b);
  const to = b.to === "some" && caseIds.length === 1 ? "one" : b.to;
  const sendAt = b.sendAt === undefined || b.sendAt === null ? null : checkTime(b.sendAt, now);
  const repeat = b.repeat ?? "once";
  if (typeof repeat !== "string" || !Object.prototype.hasOwnProperty.call(REPEATS, repeat)) refuse("repeat is not one of the choices.");
  if (!sendAt && repeat !== "once") refuse("A message that goes now goes one time.");
  return { title: words(b.title, TITLE_MAX, "Title"), body: words(b.body, BODY_MAX, "Message"), to, caseIds, sendAt, repeat: repeat as Repeat };
}

const chosenIn = (m: AdminMessage): ChosenClient[] => (m.clients?.length ? m.clients : m.caseId ? [{ id: m.caseId, name: m.clientName }] : []);

/**
 * What the app shows. Apps up to 2.0.1 (25) know only `caseId`, and without it they show "All clients".
 * So with some clients they get the first one, and the name says how many more there are.
 */
export const messageForApp = (id: string, m: AdminMessage) => ({
  id,
  title: m.title,
  body: m.body,
  to: m.to,
  caseId: chosenIn(m)[0]?.id ?? null,
  clientName: m.clientName,
  clients: chosenIn(m),
  sendAt: isoOf(m.sendAt),
  repeat: m.repeat,
  status: m.status,
  inBell: m.inBell || 0,
  onPhone: m.onPhone || 0,
  failed: m.failed || 0,
  lastSentAt: isoOf(m.lastSentAt),
});

/** Who gets it, as it is saved. Every chosen client must have an open request now. */
async function receivers(store: MessageStore, { to, caseIds }: MessageInput): Promise<Pick<AdminMessage, "to" | "caseId" | "clients" | "clientName">> {
  const clients = await Promise.all(
    caseIds.map(async (id) => {
      const c = await store.readCase(id);
      if (c && canGet({ id, data: c })) return { id, name: c.name };
      const who = to === "one" ? "This client" : c?.name || "One of these clients";
      throw new AppError(404, "CLIENT_NOT_FOUND", `${who} has no open request.${to === "one" ? "" : " Please remove this client."}`);
    }),
  );
  return {
    to,
    caseId: to === "one" ? clients[0].id : null,
    clients: to === "some" ? clients : [],
    clientName: !clients.length ? "" : to === "one" ? clients[0].name : `${clients[0].name} and ${clients.length - 1} more`,
  };
}

const timing = (input: MessageInput, now: Date): Pick<AdminMessage, "sendAt" | "repeat" | "monthDay" | "status" | "startedAt"> => ({
  sendAt: input.sendAt ?? now,
  repeat: input.repeat,
  monthDay: input.repeat === "month" && input.sendAt ? Number(indianDay(input.sendAt).slice(8)) : null,
  status: input.sendAt ? "waiting" : "sending",
  startedAt: input.sendAt ? null : now,
});

/**
 * Saves a new message. `id` is made by the app, so a second try after a bad connection never sends it twice.
 * "Send now" goes at any hour, also at night: the admin decides. Only a scheduled one has its hours (see checkTime).
 */
export async function createMessage(store: MessageStore, id: string, input: MessageInput, admin: string, now: Date) {
  const m: AdminMessage = {
    title: input.title,
    body: input.body,
    ...(await receivers(store, input)),
    ...timing(input, now),
    inBell: 0,
    onPhone: 0,
    failed: 0,
    lastSentAt: null,
    timesSent: 0,
    createdBy: admin,
    createdAt: now,
    updatedAt: now,
  };
  if (await store.createMessage(id, m)) return messageForApp(id, m);
  const first = await store.readMessage(id);
  if (!first || first.createdBy !== admin) throw new AppError(409, "ID_IS_USED", "Please try again.");
  return messageForApp(id, first);
}

const notFound = () => new AppError(404, "MESSAGE_NOT_FOUND", "This message was not found.");
/** Only until it goes. */
function stillOpen(m: AdminMessage | null): AdminMessage {
  if (!m) throw notFound();
  if (m.status !== "waiting" && m.status !== "missed") throw new AppError(409, "MESSAGE_IS_GONE", "This message has already gone, or was cancelled.");
  return m;
}

export async function changeMessage(store: MessageStore, id: string, input: MessageInput, now: Date) {
  if (!input.sendAt) refuse("Choose a day and a time.");
  const who = await receivers(store, input);
  const m = await store.updateMessage(id, (old) => {
    stillOpen(old);
    return { title: input.title, body: input.body, ...who, ...timing(input, now), updatedAt: now };
  });
  return messageForApp(id, m);
}

export async function cancelMessage(store: MessageStore, id: string, now: Date) {
  const m = await store.updateMessage(id, (old) => (old?.status === "cancelled" ? {} : (stillOpen(old), { status: "cancelled", updatedAt: now })));
  return messageForApp(id, m);
}

/** The next one to go comes first. */
export async function listMessages(store: MessageStore) {
  const at = (f: FoundMessage) => toDate(f.data.sendAt)?.getTime() ?? 0;
  return (await store.openMessages()).sort((a, b) => at(a) - at(b)).map((f) => messageForApp(f.id, f.data));
}

export async function readMessage(store: MessageStore, id: string) {
  const m = await store.readMessage(id);
  if (!m) throw notFound();
  return messageForApp(id, m);
}
