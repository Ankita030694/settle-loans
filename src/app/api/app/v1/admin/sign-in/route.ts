/**
 * POST /api/app/v1/admin/sign-in  { email, password }
 * Gives the admin a pass for one hour. The same email and password as on the website's /admin page, and the email
 * must be on the admin list (see src/lib/app-admin/sign-in.ts).
 */

import { firebaseSignIn } from "@/lib/app-admin/firebase-sign-in";
import { checkSignIn, signIn } from "@/lib/app-admin/sign-in";
import { addressOf, answer, bodyOf, limit, reply } from "@/lib/app-request/http";

/** Tries in an hour. */
const MAX_PER_ADDRESS = 20;
const MAX_PER_EMAIL = 10;

export function POST(request: Request) {
  return answer(async () => {
    limit(`admin sign-in ${addressOf(request)}`, MAX_PER_ADDRESS);
    const input = checkSignIn(await bodyOf(request));
    limit(`admin sign-in ${input.email}`, MAX_PER_EMAIL);
    return reply(await signIn(firebaseSignIn, input, new Date()));
  });
}
