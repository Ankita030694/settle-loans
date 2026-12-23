/**
 * Small helpers shared by the help-request routes. Server only.
 */

import { createHash, randomInt } from "crypto";
import { NextResponse } from "next/server";

/** Replies are private to one person: never stored by a browser or a proxy, never listed by Google. */
const PRIVATE_HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: PRIVATE_HEADERS });
}

/** The fingerprint of the browser's secret key. Only this is stored. */
export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

/** A 4-digit safety code, "0000" to "9999". */
export const newSafetyCode = () => String(randomInt(0, 10000)).padStart(4, "0");

export const REQUEST_KEY = /^[A-Za-z0-9_-]{32,128}$/;
export const REQUEST_ID = /^[A-Za-z0-9]{10,40}$/;

/** The secret key the browser sends with every call after the first. "" when missing or malformed. */
export function keyFrom(request: Request): string {
  const key = request.headers.get("x-request-key") || "";
  return REQUEST_KEY.test(key) ? key : "";
}

/**
 * Robot check (reCAPTCHA v3), the same rule as /api/contact: a token is needed whenever the secret is set,
 * and the score must be 0.5 or more.
 */
export async function passesRobotCheck(token: unknown): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }).toString(),
    });
    const json = (await res.json()) as { success?: boolean; score?: number };
    return Boolean(json.success) && (json.score ?? 0) >= 0.5;
  } catch (err) {
    console.error("help-request: robot check could not be reached", err);
    return false;
  }
}

const HOUR_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

/**
 * At most `max` calls an hour from one internet address. Counted in this server's memory, so it is a
 * first guard only: the site runs on several short-lived servers, and each keeps its own count.
 * The address itself is not kept, only its fingerprint.
 */
export function underHourlyLimit(request: Request, max: number, now = Date.now()): boolean {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const who = hashKey(ip).slice(0, 24);
  const recent = (hits.get(who) || []).filter((t) => now - t < HOUR_MS);
  if (recent.length >= max) {
    hits.set(who, recent);
    return false;
  }
  recent.push(now);
  hits.set(who, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (!times.some((t) => now - t < HOUR_MS)) hits.delete(k);
  }
  return true;
}

/** Reads a JSON body of a sane size. null when it is missing, too big or not JSON. */
export async function readBody(request: Request): Promise<unknown | null> {
  try {
    const raw = await request.text();
    if (!raw || raw.length > 20000) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
