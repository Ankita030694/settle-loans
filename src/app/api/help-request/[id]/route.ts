/**
 * GET   /api/help-request/{id}   the request, for the My request page
 * PATCH /api/help-request/{id}   adds answers or the contact choice
 *
 * Both need the secret key that the person's browser made when it saved the request, sent in the
 * `x-request-key` header. A mobile number alone never opens a request. A wrong key and a missing request
 * get the same reply, so nobody can find out which ids exist.
 */

import { checkUpdate } from "@/lib/help-request/validate";
import { readRequest, updateRequest } from "@/lib/help-request/service";
import { getHelpStore } from "@/lib/help-request/store";
import { REQUEST_ID, hashKey, keyFrom, readBody, reply, underHourlyLimit } from "@/lib/help-request/http";

/** Reads and updates one internet address may make in an hour (a full form is about 10 calls). */
const MAX_PER_HOUR = 300;

type Context = { params: Promise<{ id: string }> };

const notFound = () => reply({ success: false, error: "not_found" }, 404);

export async function GET(request: Request, { params }: Context) {
  try {
    if (!underHourlyLimit(request, MAX_PER_HOUR)) return reply({ success: false, error: "too_many" }, 429);
    const { id } = await params;
    const key = keyFrom(request);
    if (!REQUEST_ID.test(id) || !key) return notFound();

    const found = await readRequest(await getHelpStore(), id, hashKey(key));
    return found ? reply({ success: true, request: found }) : notFound();
  } catch (err) {
    console.error("help-request: could not read", err);
    return reply({ success: false, error: "server" }, 500);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    if (!underHourlyLimit(request, MAX_PER_HOUR)) return reply({ success: false, error: "too_many" }, 429);
    const { id } = await params;
    const key = keyFrom(request);
    if (!REQUEST_ID.test(id) || !key) return notFound();

    const now = Date.now();
    const checked = checkUpdate(await readBody(request), now);
    if (!checked.ok) return reply({ success: false, error: "input", field: checked.error }, 400);

    const result = await updateRequest(await getHelpStore(), id, hashKey(key), checked.value, now);
    return result.ok ? reply({ success: true, request: result.request }) : notFound();
  } catch (err) {
    console.error("help-request: could not update", err);
    return reply({ success: false, error: "server" }, 500);
  }
}
