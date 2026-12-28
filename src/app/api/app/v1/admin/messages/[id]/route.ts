/**
 * /api/app/v1/admin/messages/{id}. The app makes the id, so asking twice never sends a message twice.
 * PUT:    a new message, { title, body, to, sendAt, repeat }, with `caseId` for one client or `caseIds` for some.
 *         Without `sendAt` it goes now.
 * PATCH:  changes a message that has not gone yet. The same fields.
 * DELETE: cancels a message that has not gone yet.
 * GET:    one message, to see how many clients got it.
 *
 * It is only saved here, in `app_messages`. Firebase sends it.
 */

import { forAdmin } from "@/lib/app-admin/http";
import { cancelMessage, changeMessage, checkMessage, checkMessageId, createMessage, readMessage } from "@/lib/app-admin/messages";
import { bodyOf, reply } from "@/lib/app-request/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };
const idOf = async ({ params }: Params) => checkMessageId((await params).id);

export function PUT(request: Request, params: Params) {
  return forAdmin(request, async (store, admin, now) => {
    const id = await idOf(params);
    return reply({ message: await createMessage(store, id, checkMessage(await bodyOf(request), now), admin, now) });
  });
}

export function PATCH(request: Request, params: Params) {
  return forAdmin(request, async (store, _admin, now) => {
    const id = await idOf(params);
    return reply({ message: await changeMessage(store, id, checkMessage(await bodyOf(request), now), now) });
  });
}

export function DELETE(request: Request, params: Params) {
  return forAdmin(request, async (store, _admin, now) => reply({ message: await cancelMessage(store, await idOf(params), now) }));
}

export function GET(request: Request, params: Params) {
  return forAdmin(request, async (store) => reply({ message: await readMessage(store, await idOf(params)) }));
}
