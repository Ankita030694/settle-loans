/**
 * GET /api/app/v1/notices/send
 * Sends new notifications to the phones that said yes. A clock must call this every few minutes, with the header
 * `Authorization: Bearer <CRON_SECRET>` (Vercel's own clock sends it by itself when CRON_SECRET is set). Without
 * CRON_SECRET this address does nothing; the list behind the bell in the app works all the same.
 */

import { timingSafeEqual } from "crypto";
import { hashKey } from "@/lib/help-request/http";
import { answer, getAppStore, reply } from "@/lib/app-request/http";
import { sendNewNotices } from "@/lib/app-request/messages";
import { createPhoneSender } from "@/lib/app-request/push";
import { AppError } from "@/lib/app-request/record";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function fromOurClock(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = request.headers.get("authorization") || "";
  // Hashed first, so both have the same length.
  return timingSafeEqual(Buffer.from(hashKey(given)), Buffer.from(hashKey(`Bearer ${secret}`)));
}

export function GET(request: Request) {
  return answer(async () => {
    if (!fromOurClock(request)) throw new AppError(404, "NOT_FOUND", "Not found.");
    return reply(await sendNewNotices(await getAppStore(), await createPhoneSender(), new Date()));
  });
}
