/**
 * PATCH /api/app/v1/case-review/{id}
 * A new call time, an answer after the call ("Did you understand?", "Yes / I need time / No"), "Send this to
 * Neha", ask for help again, or cancel. Needs the phone's secret key; a wrong key and a missing request get the
 * same reply, so nobody can find out which ids exist.
 */

import { answer, bodyOf, clock, getAppStore, keyHashOf, limit, reply } from "@/lib/app-request/http";
import { changeRequest } from "@/lib/app-request/service";
import { checkId, checkPatch } from "@/lib/app-request/validate";

const MAX_PER_HOUR = 300;

export function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return answer(async () => {
    const keyHash = keyHashOf(request);
    limit(keyHash, MAX_PER_HOUR);
    const id = checkId((await params).id);
    const patch = checkPatch(await bodyOf(request));
    return reply(await changeRequest(await getAppStore(), id, keyHash, patch, clock()));
  });
}
