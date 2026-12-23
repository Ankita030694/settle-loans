/**
 * POST /api/help-request
 * Saves a help request as soon as the person gives a first name and a mobile number (owner decision,
 * 2026-12-23: basic details first, everything else is an add-on). Writes the request to `app_cases` and
 * the lead to `ContactPageForm` together, under the same id.
 */

import { checkCreate } from "@/lib/help-request/validate";
import { createRequest } from "@/lib/help-request/service";
import { getHelpStore, isTrialStore } from "@/lib/help-request/store";
import { hashKey, newSafetyCode, passesRobotCheck, readBody, reply, underHourlyLimit } from "@/lib/help-request/http";

/** New requests one internet address may start in an hour. */
const MAX_PER_HOUR = 60;

export async function POST(request: Request) {
  try {
    if (!underHourlyLimit(request, MAX_PER_HOUR)) return reply({ success: false, error: "too_many" }, 429);

    const body = await readBody(request);
    const checked = checkCreate(body);
    if (!checked.ok) return reply({ success: false, error: "input", field: checked.error }, 400);

    const token = (body as { recaptchaToken?: unknown }).recaptchaToken;
    if (!isTrialStore() && !(await passesRobotCheck(token))) return reply({ success: false, error: "robot" }, 400);

    const store = await getHelpStore();
    const result = await createRequest(store, checked.value, hashKey(checked.value.key), {
      now: Date.now(),
      newCode: newSafetyCode,
    });
    if (!result.ok) return reply({ success: false, error: "too_many" }, 429);

    return reply({ success: true, id: result.id, request: result.request, isNew: !result.reused });
  } catch (err) {
    console.error("help-request: could not save", err);
    return reply({ success: false, error: "server" }, 500);
  }
}
