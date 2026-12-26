/**
 * /api/app/v1/admin/clients/{id}
 * GET:   everything about one client: the form, what happened with its time, the weeks with agents, the notifications.
 * PATCH: { "stepDone": 2 } means step 2 of the work is done. The client's app then shows step 3, and tells them.
 */

import { checkClientId, checkStepDone, markStepDone, readClient } from "@/lib/app-admin/clients";
import { forAdmin } from "@/lib/app-admin/http";
import { leadForAdmin } from "@/lib/app-admin/leads";
import { bodyOf, getAppStore, reply, tellPhones } from "@/lib/app-request/http";
import { AppError } from "@/lib/app-request/record";
import type { AdminStore } from "@/lib/app-admin/firestore-store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Params = { params: Promise<{ id: string }> };
const idOf = async ({ params }: Params) => checkClientId((await params).id);

async function clientNow(store: AdminStore, id: string, now: Date) {
  const data = await store.readCase(id);
  if (!data) throw new AppError(404, "CLIENT_NOT_FOUND", "This client was not found.");
  return { ...leadForAdmin({ id, data }, now), ...(await readClient({ readCase: async () => data }, await getAppStore(), id, now)) };
}

export function GET(request: Request, params: Params) {
  return forAdmin(request, async (store, _admin, now) => reply({ client: await clientNow(store, await idOf(params), now) }));
}

export function PATCH(request: Request, params: Params) {
  return forAdmin(request, async (store, admin, now) => {
    const id = await idOf(params);
    const step = checkStepDone(await bodyOf(request));
    const app = await getAppStore();
    const { found, moved } = await markStepDone(app, id, step, admin, now);
    if (moved) await tellPhones(app, [found], now);
    return reply({ client: await clientNow(store, id, now) });
  });
}
