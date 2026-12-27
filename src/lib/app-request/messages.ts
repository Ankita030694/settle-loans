/**
 * Messages on the client's phone. The phone tells us its address (its Firebase installation ID) only after the
 * client said yes, and we forget it when they turn messages off, delete their data or remove the app.
 *
 * "Your form is sent" and the news after the team's work go from here at once. Nothing here runs by itself. The
 * scheduler is in Firebase (folder `firebase_scheduler`, outside this website): every 10 minutes it reads the same
 * requests in `app_cases` and sends what is new.
 *
 * No database or Firebase code here: the store and the sender are passed in, so this can be tested.
 */

import { isMessageTime, lastFormNotice, newNotices, phoneMessage, withNew, type Notice, type PhoneMessage } from "./notices";
import { oldestWeekShown, toDate, type AppCase } from "./record";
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

/** The app is not on that phone any more. Unless the phone gave a new address in the meantime. */
const forgetAddress = (store: AppStore, id: string, address: string | null | undefined, now: Date) =>
  store.update(id, oldestWeekShown(now), (old) => ({ fields: old?.messagesTo === address ? NO_MESSAGES : {} }));

/** After this "Your form is sent" is old news for the phone. It stays behind the bell. */
const FORM_IS_NEW_MS = 60 * 60 * 1000;

function formNewsFor(c: AppCase | null, now: Date): Notice[] {
  if (c?.status !== "received" || !c.messagesOn || !c.messagesTo) return [];
  const n = lastFormNotice(c);
  const isNew = n && n.key !== c.formTold && now.getTime() - (toDate(n.at)?.getTime() ?? 0) < FORM_IS_NEW_MS;
  return isNew ? [n] : [];
}

/**
 * "Your form is sent". It goes when the form comes, or a moment later when a new phone has given its address. The
 * client has just tapped "Send", so it goes at any hour, also at night.
 */
export async function sendFormNotice(store: AppStore, openSender: () => Promise<SendToPhone>, keyHash: string, now: Date) {
  for (const f of await store.findByKey(keyHash)) {
    if (!formNewsFor(f.data, now).length) continue;
    const send = await openSender();
    let fresh: Notice[] = [];
    // Marked first and sent after that, so two calls at the same moment never send it twice.
    const { c } = await store.update(f.id, oldestWeekShown(now), (old) => {
      fresh = formNewsFor(old, now);
      return { fields: fresh.length ? { formTold: fresh[0].key } : {} };
    });
    for (const n of fresh) {
      if ((await send(c.messagesTo as string, phoneMessage(n, c, now))) === "gone") await forgetAddress(store, f.id, c.messagesTo, now);
    }
  }
}

/**
 * Sends what is new on these requests: used right after the CRM's news, so the client need not wait for the
 * scheduler. A notification is put in the client's list first and sent after that, so it can never go twice, not
 * even when the scheduler runs at the same moment.
 */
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
          await forgetAddress(store, f.id, c.messagesTo, now);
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
