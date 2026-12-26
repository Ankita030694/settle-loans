/**
 * The SettleLoans Android app on Google Play ("Settle Loans" by AMA Legal Solutions).
 * Listing checked live on 2026-12-26. There is no iPhone app yet, so every link says Android / Google Play.
 */
export const ANDROID_APP_ID = "com.settleLoans.app";

export const PLAY_STORE_LISTING = `https://play.google.com/store/apps/details?id=${ANDROID_APP_ID}`;

/** Where on the site a link sits. Shows up as the campaign in Play Console's acquisition report. */
export type AppLinkPlace = "footer" | "navbar" | "home" | "thank-you" | "my-request" | "contact" | "about";

/**
 * The listing address with Play's install referrer, so installs that start on the website can be told
 * apart by placement. Only fixed labels go in the address, never anything about the person.
 */
export function playStoreUrl(place: AppLinkPlace): string {
  const referrer = `utm_source=settleloans.in&utm_medium=website&utm_campaign=${place}`;
  return `${PLAY_STORE_LISTING}&referrer=${encodeURIComponent(referrer)}`;
}
