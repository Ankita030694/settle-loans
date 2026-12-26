/** Sends one message to one phone through Firebase Cloud Messaging, project `settle-loan`. Server only. */

import type { SendToPhone } from "./messages";

const PICTURES = "https://www.settleloans.in/app-notice";
/** The app makes this channel when it opens (MainActivity.kt). */
const CHANNEL = "request_updates";
const GONE = new Set(["messaging/registration-token-not-registered", "messaging/invalid-registration-token"]);

export async function createPhoneSender(): Promise<SendToPhone> {
  const [{ adminDb }, { getMessaging }] = await Promise.all([import("@/lib/firebase-admin"), import("firebase-admin/messaging")]);
  if (!adminDb) throw new Error("Firebase is not set up on this server");
  const messaging = getMessaging();

  return async (address, m) => {
    const imageUrl = `${PICTURES}/${m.art}.png`;
    try {
      await messaging.send({
        // Firebase takes an installation ID here too. Newer versions of firebase-admin call this field `fid`.
        token: address,
        notification: { title: m.title, body: m.body, imageUrl },
        data: { id: m.id, opens: m.opens },
        android: {
          priority: "high",
          ttl: m.until.getTime() - Date.now(),
          // The same tag replaces a message on the phone instead of adding a second one.
          notification: { channelId: CHANNEL, icon: "ic_notice", color: "#1F5EFF", tag: m.id },
        },
        apns: {
          headers: { "apns-expiration": String(Math.floor(m.until.getTime() / 1000)) },
          payload: { aps: { sound: "default", mutableContent: true } },
          fcmOptions: { imageUrl },
        },
      });
      return "sent";
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      if (GONE.has(code)) return "gone";
      console.error("app-request: Firebase refused a message", code || err);
      return "failed";
    }
  };
}
