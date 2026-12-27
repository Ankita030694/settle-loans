/**
 * POST /api/app/v1/case-review
 * "Send my request" in the phone app. Saves the request (`app_cases`) and its lead (`ContactPageForm`, same id)
 * together. Under ₹3 lakh nothing is saved.
 */

import { after } from "next/server";
import { addressOf, answer, bodyOf, clock, getAppStore, limit, phoneOf, reply, tellFormCame } from "@/lib/app-request/http";
import { createRequest } from "@/lib/app-request/service";
import { checkCreate } from "@/lib/app-request/validate";

/** New requests one internet address may send in an hour. */
const MAX_PER_HOUR = 60;

export function POST(request: Request) {
  return answer(async () => {
    limit(`new ${addressOf(request)}`, MAX_PER_HOUR);
    const input = checkCreate(await bodyOf(request));
    const [store, phone, time] = [await getAppStore(), phoneOf(request), clock()];
    const { status, body } = await createRequest(store, input, phone, time);
    // One more form from a phone we know. A new phone gives its address a moment later (phone/route.ts).
    const { keyHash } = phone;
    if (keyHash && "caseReview" in body) after(() => tellFormCame(store, keyHash, time.now));
    return reply(body, status);
  });
}
