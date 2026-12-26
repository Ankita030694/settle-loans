/** GET /api/app/v1/admin/messages: the messages that are waiting to go, the next one first. */

import { forAdmin } from "@/lib/app-admin/http";
import { listMessages } from "@/lib/app-admin/messages";
import { reply } from "@/lib/app-request/http";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return forAdmin(request, async (store) => reply({ messages: await listMessages(store) }));
}
