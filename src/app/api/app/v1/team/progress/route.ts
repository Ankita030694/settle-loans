/**
 * POST /api/app/v1/team/progress
 * The CRM calls this when a SettleLoans lead gets an adviser or a new status, so the person's request in
 * `app_cases` shows who will call and how far it has reached (owner, 2026-12-26). Body:
 *   { "phone": "9876543210", "adviser": "Neha", "outcome": "none|missed|talked|converted", "changedAt": 1798280000000 }
 * It needs the header `Authorization: Bearer <TEAM_SYNC_SECRET>`. Without TEAM_SYNC_SECRET on this server the
 * address does not exist. The reply holds counts only, nothing about the person.
 */

import { timingSafeEqual } from "crypto";
import { hashKey } from "@/lib/help-request/http";
import { answer, bodyOf, getAppStore, reply } from "@/lib/app-request/http";
import { sendNewNoticesTo } from "@/lib/app-request/messages";
import { createPhoneSender } from "@/lib/app-request/push";
import { AppError } from "@/lib/app-request/record";
import { applyTeamNews, checkTeamNews } from "@/lib/app-request/team";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MIN_SECRET_LENGTH = 32;

function fromOurCrm(request: Request): boolean {
  const secret = process.env.TEAM_SYNC_SECRET || "";
  if (secret.length < MIN_SECRET_LENGTH) return false;
  const given = request.headers.get("authorization") || "";
  // Hashed first, so both have the same length.
  return timingSafeEqual(Buffer.from(hashKey(given)), Buffer.from(hashKey(`Bearer ${secret}`)));
}

export function POST(request: Request) {
  return answer(async () => {
    if (!fromOurCrm(request)) throw new AppError(404, "NOT_FOUND", "Not found.");
    const now = new Date();
    const news = checkTeamNews(await bodyOf(request), now);
    const store = await getAppStore();
    const { found, updated, changed } = await applyTeamNews(store, news, now);

    // "Neha will call you" goes to the phone at once. If it cannot, the clock (/notices/send) sends it later.
    const withMessages = changed.filter((f) => f.data.messagesOn === true && f.data.messagesTo);
    if (withMessages.length) {
      try {
        await sendNewNoticesTo(store, await createPhoneSender(), withMessages, now);
      } catch (err) {
        console.error("app-request: the team's news was saved, but the phone message could not be sent now", err);
      }
    }
    return reply({ found, updated });
  });
}
