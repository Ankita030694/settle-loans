/**
 * GET /api/app/v1/case-review/active
 * This phone's open request as it is now, for "My request" in the app, or null when there is none.
 */

import { answer, getAppStore, keyHashOf, limit, reply } from "@/lib/app-request/http";
import { getActive } from "@/lib/app-request/service";

export const dynamic = "force-dynamic";

const MAX_PER_HOUR = 300;

export function GET(request: Request) {
  return answer(async () => {
    const keyHash = keyHashOf(request);
    limit(keyHash, MAX_PER_HOUR);
    return reply(await getActive(await getAppStore(), keyHash, new Date()));
  });
}
