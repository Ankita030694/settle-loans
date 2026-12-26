/** Asks Firebase about the admin's password and pass. Server only. The password is never kept or written in a log. */

import { firebaseConfig } from "../firebase-config";
import { AppError } from "../app-request/record";
import { refusalOf, type FirebaseSignIn } from "./sign-in";

/** Set only when someone tries this with Firebase's own test server on their computer. */
const testServer = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const ADDRESS = `${testServer ? `http://${testServer}/` : "https://"}identitytoolkit.googleapis.com/v1/accounts:signInWithPassword`;

export const firebaseSignIn: FirebaseSignIn = {
  async check(email, password) {
    const res = await fetch(`${ADDRESS}?key=${firebaseConfig.apiKey}`, {
      method: "POST",
      // The key may be limited to our own website, and this is our own website.
      headers: { "Content-Type": "application/json", Referer: "https://www.settleloans.in/" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as { idToken?: string; expiresIn?: string; error?: { message?: string } };
    if (res.ok && json.idToken) return { pass: json.idToken, seconds: Number(json.expiresIn) || 3600 };
    const refusal = refusalOf(json.error?.message || "");
    if (refusal.status === 502) console.error("app-admin: Firebase refused a sign-in", res.status, json.error?.message);
    throw refusal;
  },

  async read(pass) {
    const [{ adminDb }, { getAuth }] = await Promise.all([import("@/lib/firebase-admin"), import("firebase-admin/auth")]);
    if (!adminDb) throw new AppError(500, "INTERNAL_SERVER_ERROR", "Firebase is not set up on this server.");
    const token = await getAuth().verifyIdToken(pass);
    return { email: token.email, byPassword: token.firebase?.sign_in_provider === "password" };
  },
};
