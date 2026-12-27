/**
 * Small helpers shared by the app's API routes (/api/app/v1/...). Server only.
 *
 * There is no robot check here: reCAPTCHA works only in a web page. The limits below, and the one per mobile
 * number in service.ts, stand in for it.
 */

import { randomInt, randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { hashKey, keyFrom, readBody } from "../help-request/http";
import { isTrialStore } from "../help-request/store";
import { createAppMemoryStore, type AppMemoryStore } from "./memory-store";
import { sendFormNotice, sendNewNoticesTo } from "./messages";
import { createPhoneSender } from "./push";
import { AppError } from "./record";
import { tooMany, type AppStore, type Clock, type Found, type Phone } from "./service";

/** Replies are private to one person: never stored on the way, never listed by Google. */
const PRIVATE_HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export const reply = (body: object, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { ...PRIVATE_HEADERS, ...headers } });

const globalForTrial = globalThis as typeof globalThis & { __appTrialStore?: AppMemoryStore };

export async function getAppStore(): Promise<AppStore> {
  if (isTrialStore()) return (globalForTrial.__appTrialStore ||= createAppMemoryStore());
  const [{ adminDb }, { createFirestoreStore }] = await Promise.all([import("@/lib/firebase-admin"), import("./firestore-store")]);
  if (!adminDb) throw new Error("The database is not set up on this server");
  return createFirestoreStore(adminDb);
}

/** The team changed these requests: tells the clients now. If that fails, the scheduler in Firebase does it later. */
export async function tellPhones(store: AppStore, changed: Found[], now: Date) {
  const withMessages = changed.filter((f) => f.data.messagesOn === true && f.data.messagesTo);
  if (!withMessages.length) return;
  try {
    await sendNewNoticesTo(store, await createPhoneSender(), withMessages, now);
  } catch (err) {
    console.error("app-request: the change was saved, but the phone message could not be sent now", err);
  }
}

/** "Your form is sent" on the client's phone. The form itself is saved, so a fault here is never shown to them. */
export async function tellFormCame(store: AppStore, keyHash: string, now: Date) {
  try {
    await sendFormNotice(store, createPhoneSender, keyHash, now);
  } catch (err) {
    console.error("app-request: the form is saved, but its phone message could not be sent", err);
  }
}

export const clock = (): Clock => ({ now: new Date(), newCode: () => String(randomInt(1000, 10000)) });

const label = (v: string | null) => (v || "").replace(/[^A-Za-z0-9._+ -]/g, "").slice(0, 40) || "unknown";

/** The phone that sent this. Its secret key proves "this is the phone that sent the request". */
export function phoneOf(request: Request): Phone {
  const key = keyFrom(request);
  return {
    keyHash: key ? hashKey(key) : null,
    platform: label(request.headers.get("x-app-platform")),
    appVersion: label(request.headers.get("x-app-version")),
  };
}

/** For calls about a request that is already sent: without the key there is nothing to show. */
export function keyHashOf(request: Request): string {
  const { keyHash } = phoneOf(request);
  if (!keyHash) throw new AppError(401, "AUTH_MISSING_TOKEN", "The request key is missing.");
  return keyHash;
}

export async function bodyOf(request: Request): Promise<unknown> {
  const body = await readBody(request);
  if (body === null) throw new AppError(400, "INVALID_JSON", "The message could not be read.");
  return body;
}

const HOUR_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

/**
 * At most `max` calls an hour from one sender. Counted in this server's memory, so it is a first guard only.
 * New requests are counted by internet address; everything else by the phone's key, because thousands of people
 * on one mobile network share an address.
 */
export function limit(who: string, max: number, now = Date.now()) {
  const name = hashKey(who).slice(0, 24);
  const recent = (hits.get(name) || []).filter((t) => now - t < HOUR_MS);
  if (recent.length >= max) throw tooMany();
  recent.push(now);
  hits.set(name, recent);
  if (hits.size > 5000) for (const [k, times] of hits) if (!times.some((t) => now - t < HOUR_MS)) hits.delete(k);
}
export const addressOf = (request: Request) => (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";

/** Turns every fault into the one shape the app reads: `{ error: { code, message, requestId } }`. */
export async function answer(work: () => Promise<Response>): Promise<Response> {
  try {
    return await work();
  } catch (err) {
    const requestId = randomUUID();
    if (err instanceof AppError) {
      const wait: Record<string, string> = err.status === 429 ? { "Retry-After": "600" } : {};
      return reply({ error: { code: err.code, message: err.message, requestId } }, err.status, wait);
    }
    console.error(`app-request: fault ${requestId}`, err);
    return reply({ error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred.", requestId } }, 500);
  }
}
