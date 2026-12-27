/**
 * PUT    /api/app/v1/phone  { on, address, language }: yes or no to messages on this phone.
 * DELETE /api/app/v1/phone: "Delete my data" in the app. Deletes the notifications and the phone's address.
 */

import { after } from "next/server";
import { answer, bodyOf, getAppStore, keyHashOf, limit, reply, tellFormCame } from "@/lib/app-request/http";
import { forgetPhone, savePhone } from "@/lib/app-request/messages";
import { checkPhone } from "@/lib/app-request/validate";

const MAX_PER_HOUR = 300;

export function PUT(request: Request) {
  return answer(async () => {
    const keyHash = keyHashOf(request);
    limit(keyHash, MAX_PER_HOUR);
    const choice = checkPhone(await bodyOf(request));
    const [store, now] = [await getAppStore(), new Date()];
    const result = await savePhone(store, keyHash, choice, now);
    // Right after the first form: now the phone can be told that the form has come.
    if (choice.on && result.saved) after(() => tellFormCame(store, keyHash, now));
    return reply(result);
  });
}

export function DELETE(request: Request) {
  return answer(async () => {
    const keyHash = keyHashOf(request);
    limit(keyHash, MAX_PER_HOUR);
    return reply(await forgetPhone(await getAppStore(), keyHash, new Date()));
  });
}
