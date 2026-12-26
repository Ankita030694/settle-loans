/** GET /api/app/v1/admin/leads: the clients of the app, newest first, with the place they are at now, the advisor and the code. */

import { forAdmin } from "@/lib/app-admin/http";
import { listLeads } from "@/lib/app-admin/leads";
import { reply } from "@/lib/app-request/http";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return forAdmin(request, async (store, _admin, now) => reply(await listLeads(store, now)));
}
