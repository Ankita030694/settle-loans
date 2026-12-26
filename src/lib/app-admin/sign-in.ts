/**
 * Who may use the admin part of the app. The email and password are the same as on the website's own /admin page
 * (Firebase, project `settle-loan`).
 *
 * A right password is not enough: the email must also be on the admin list, because Firebase lets anyone make an
 * account. Put only emails on the list that already have an account, and take an email off it before its account is
 * deleted: otherwise somebody else could make an account with that email.
 */

import { createHash } from "crypto";
import { AppError } from "../app-request/record";

/** This code is public on GitHub, so an admin's email is never written in it, only this code made from the email. */
export const codeOf = (email: string) => createHash("sha256").update(`settleloans app admin ${email.trim().toLowerCase()}`).digest("hex");

/**
 * The admin list. To make a new code, run:
 *   node -e "console.log(require('crypto').createHash('sha256').update('settleloans app admin '+process.argv[1].trim().toLowerCase()).digest('hex'))" name@example.com
 */
const ADMINS = [
  // Set by the owner on 2026-12-26.
  "98701b095cc838700418dc17285b0cb26adf896b2bfaebc6e9c84a81aa517e05",
];

/** APP_ADMIN_EMAILS on the server (emails with commas between them) is used in place of the list above, if it is set. */
export function adminCodes(typed = process.env.APP_ADMIN_EMAILS): string[] {
  const emails = (typed || "").split(/[\s,;]+/).filter((e) => e.includes("@"));
  return emails.length ? emails.map(codeOf) : ADMINS;
}

export interface FirebaseSignIn {
  /** Asks Firebase if the password is right. */
  check(email: string, password: string): Promise<{ pass: string; seconds: number }>;
  /** Reads a pass that Firebase made. Throws when it is false or too old. */
  read(pass: string): Promise<{ email?: string; byPassword: boolean }>;
}

const wrong = () => new AppError(401, "WRONG_LOGIN", "The email or the password is not right.");
export const signInAgain = () => new AppError(401, "ADMIN_SIGN_IN", "Please sign in again.");

export function checkSignIn(body: unknown): { email: string; password: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!/^[^\s@]{1,100}@[^\s@]{1,150}$/.test(email) || typeof b.password !== "string" || !b.password || b.password.length > 200) throw wrong();
  return { email, password: b.password };
}

export async function signIn(firebase: FirebaseSignIn, input: { email: string; password: string }, now: Date, admins = adminCodes()) {
  if (!admins.length) throw new AppError(503, "ADMIN_NOT_SET_UP", "No admin is set on the server yet.");
  // The same reply as for a wrong password, so nobody can find out who the admins are.
  if (!admins.includes(codeOf(input.email))) throw wrong();
  const { pass, seconds } = await firebase.check(input.email, input.password);
  return { pass, email: input.email, until: new Date(now.getTime() + seconds * 1000).toISOString() };
}

/** The admin who sent this call. Checked again on every call. */
export async function adminOf(firebase: FirebaseSignIn, authorization: string | null, admins = adminCodes()): Promise<string> {
  const pass = /^Bearer ([A-Za-z0-9._-]{20,4000})$/.exec(authorization || "")?.[1];
  if (!pass) throw signInAgain();
  const { email, byPassword } = await firebase.read(pass).catch(() => ({ email: undefined, byPassword: false }));
  const name = (email || "").toLowerCase();
  if (!byPassword || !name || !admins.includes(codeOf(name))) throw signInAgain();
  return name;
}

/** Firebase's answer when the password is not right, in words the app knows. */
export function refusalOf(code: string): AppError {
  const reason = code.split(" ")[0];
  if (["INVALID_LOGIN_CREDENTIALS", "INVALID_PASSWORD", "EMAIL_NOT_FOUND", "INVALID_EMAIL", "USER_DISABLED"].includes(reason)) return wrong();
  if (reason === "TOO_MANY_ATTEMPTS_TRY_LATER") return new AppError(429, "RATE_LIMITED", "Too many tries. Please wait and try again.");
  return new AppError(502, "SIGN_IN_FAILED", "Sign in did not work. Please try again.");
}
