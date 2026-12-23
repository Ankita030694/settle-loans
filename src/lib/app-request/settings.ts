/**
 * The settings the app asks for when it opens. The team types the changing ones by hand in the Firebase
 * console, in `app_settings/main`; a blank or wrongly typed line is just left out.
 */

import { MIN_CASE_RUPEES } from "../help-request/options";

export const RESPONSE_PROMISE = { en: "Within 1 working day", hi: "1 वर्किंग डे में" };

export interface AppSettings {
  minDebt: number;
  currency: string;
  responsePromise: { en: string; hi: string };
  /** 10 digits, or 0 and 10 digits. Shown so people know which calls are really ours. */
  officeNumbers: string[];
  feeText: { en: string; hi: string };
  feeCovers: { en: string[]; hi: string[] };
  payTo: string;
  helpline: { name: string; number: string };
  disclosures: { privacyPolicyUrl: string; appRunBy: string; legalServicesBy: string };
  /** `whatsappContact` false hides the WhatsApp choice, for when nobody can answer there. */
  featureSwitches: { freeCaseReview: boolean; whatsappContact: boolean };
}

const text = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "");
/** A list, or one text with new lines or commas between. "₹5,000" stays whole. */
const list = (v: unknown, max: number, between = /\n|,(?!\d)/) =>
  (Array.isArray(v) ? v : [v]).flatMap((x) => (typeof x === "string" ? x.split(between) : [])).map(text).filter(Boolean).slice(0, max);
/** On unless someone clearly typed that it is off. */
const isOn = (v: unknown) => !(v === false || /^(no|off|false)$/i.test(text(v)));

export function readSettings(typed: Record<string, unknown> | null): AppSettings {
  const raw = typed || {};
  const fees = { en: text(raw.feesEnglish), hi: text(raw.feesHindi) };
  const covers = { en: list(raw.feesCoverEnglish, 3), hi: list(raw.feesCoverHindi, 3) };
  return {
    minDebt: MIN_CASE_RUPEES,
    currency: "INR",
    responsePromise: RESPONSE_PROMISE,
    officeNumbers: list(raw.officeNumbers, 10, /[\n,;]/),
    // One language is enough: it is then shown in both.
    feeText: { en: fees.en || fees.hi, hi: fees.hi || fees.en },
    feeCovers: { en: covers.en.length ? covers.en : covers.hi, hi: covers.hi.length ? covers.hi : covers.en },
    payTo: text(raw.companyPaymentName),
    helpline: { name: "Tele-MANAS", number: "14416" },
    disclosures: {
      privacyPolicyUrl: "https://www.settleloans.in/privacy-policy",
      appRunBy: "SettleLoans",
      legalServicesBy: "AMA Legal Solutions",
    },
    featureSwitches: { freeCaseReview: true, whatsappContact: isOn(raw.whatsappContact) },
  };
}
