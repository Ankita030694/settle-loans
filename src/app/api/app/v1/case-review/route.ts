/**
 * POST /api/app/v1/case-review
 * "Send my request" in the phone app. Saves the request (`app_cases`) and its lead (`ContactPageForm`, same id)
 * together. Under ₹3 lakh nothing is saved.
 */

import { addressOf, answer, bodyOf, clock, getAppStore, limit, phoneOf, reply } from "@/lib/app-request/http";
import { createRequest } from "@/lib/app-request/service";
import { checkCreate } from "@/lib/app-request/validate";

/** New requests one internet address may send in an hour. */
const MAX_PER_HOUR = 60;

export function POST(request: Request) {
  return answer(async () => {
    limit(`new ${addressOf(request)}`, MAX_PER_HOUR);
    const input = checkCreate(await bodyOf(request));
    const { status, body } = await createRequest(await getAppStore(), input, phoneOf(request), clock());
    return reply(body, status);
  });
}
