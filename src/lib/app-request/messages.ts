/**
 * Messages on the client's phone. The phone tells us its address (its Firebase installation ID) only after the
 * client said yes, and we forget it when they turn messages off, delete their data or remove the app.
 *
 * No database or Firebase code here: the store and the sender are passed in, so this can be tested.
 */

import { isMessageTime, newNotices, phoneMessage, withNew, type Notice, type PhoneMessage } from "./notices";
import { oldestWeekShown, type AppCase } from "./record";
import type { AppStore, Found } from "./service";
import type { PhoneChoice } from "./validate";

/** "gone": the app is not on that phone any more. */
export type SendResult = "sent" | "gone" | "failed";
export type SendToPhone = (address: string, message: PhoneMessage) => Promise<SendResult>;

const NO_MESSAGES = { messagesOn: false, messagesTo: null } satisfies Partial<AppCase>;

/** Yes or no to messages, for this phone's open requests. */
export async function savePhone(store: AppStore, keyHash: string, choice: PhoneChoice, now: Date) {
  const mine = (await store.findByKey(keyHash)).filter((f) => f.data.status === "received");
  const fields: Partial<AppCase> = choice.on
    ? { messagesOn: true, messagesTo: choice.address, messagesLanguage: choice.language }
    : { ...NO_MESSAGES };
  for (const f of mine) await store.update(f.id, oldestWeekShown(now), (c) => ({ fields: c ? fields : {} }));
  return { saved: mine.length > 0 };
}

/** "Delete my data" in the app: the notifications and the phone's address go. The request itself stays with the team. */
export async function forgetPhone(store: AppStore, keyHash: string, now: Date) {
  for (const f of await store.findByKey(keyHash)) {
    await store.update(f.id, oldestWeekShown(now), (c) => ({ fields: c ? { ...NO_MESSAGES, notices: [] } : {} }));
  }
  return { deleted: true };
}

/**
 * Sends what is new to every phone that said yes. Something must call this every few minutes. A notification is
 * put in the client's list first and sent after that, so two calls at the same moment can never send it twice.
 */
export async function sendNewNotices(store: AppStore, send: SendToPhone, now: Date) {
  if (!isMessageTime(now)) return { sent: 0, gone: 0, failed: 0, resting: true };
  return sendNewNoticesTo(store, send, await store.findWithMessagesOn(), now);
}

/** The same for these requests only: used right after the team's news, so the client need not wait for the clock. */
export async function sendNewNoticesTo(store: AppStore, send: SendToPhone, requests: Found[], now: Date) {
  const count = { sent: 0, gone: 0, failed: 0 };
  if (!isMessageTime(now)) return { ...count, resting: true };

  for (const f of requests) {
    try {
      if (!newNotices(f.data, now).length) continue;
      let fresh: Notice[] = [];
      const { c } = await store.update(f.id, oldestWeekShown(now), (old) => {
        fresh = old?.messagesOn && old.messagesTo ? newNotices(old, now) : [];
        return { fields: old && fresh.length ? { notices: withNew(old, fresh) } : {} };
      });
      for (const n of fresh) {
        const result = await send(c.messagesTo as string, phoneMessage(n, c, now));
        count[result] += 1;
        if (result === "gone") {
          // Unless the phone gave a new address in the meantime.
          await store.update(f.id, oldestWeekShown(now), (old) => ({ fields: old?.messagesTo === c.messagesTo ? NO_MESSAGES : {} }));
          break;
        }
      }
    } catch (err) {
      // One client's fault must not stop the others.
      console.error(`app-request: notification for ${f.id} failed`, err);
      count.failed += 1;
    }
  }
  return { ...count, resting: false };
}
