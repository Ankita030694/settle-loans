/**
 * PUT /api/app/v1/case-review/{id}/week
 * What recovery agents did this week. Answering again replaces this week's answer.
 */

import { answer, bodyOf, getAppStore, keyHashOf, limit, reply } from "@/lib/app-request/http";
import { saveWeek } from "@/lib/app-request/service";
import { checkId, checkWeek } from "@/lib/app-request/validate";

const MAX_PER_HOUR = 300;

export function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return answer(async () => {
    const keyHash = keyHashOf(request);
    limit(keyHash, MAX_PER_HOUR);
    const id = checkId((await params).id);
    const week = checkWeek(await bodyOf(request));
    return reply(await saveWeek(await getAppStore(), id, keyHash, week, new Date()));
  });
}
