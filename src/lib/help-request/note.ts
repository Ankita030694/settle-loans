/**
 * Turns a help request into (1) the note the sales team reads in the CRM and (2) the `ContactPageForm` lead.
 *
 * Owner decisions, 2026-12-23:
 *   - every answer goes into the lead's note, in simple words, no short codes or computer dates;
 *   - the safety code and how to contact the person come first (the CRM table shows only the start of the note);
 *   - the old lead fields stay filled the way the current site funnel fills them, so the CRM shows what it shows today.
 *
 * Keep the shape "[Tag] Words: answer | Words: answer" with one answer per line. The CRM's lead scoring reads
 * answers written like this (letters and spaces before the colon, no digits), and only the first 200 characters.
 */

import {
  AMOUNT_BANDS,
  CALL_SLOTS,
  HAPPENINGS,
  HAPPENING_ORDER,
  LANGUAGES,
  LOAN_KINDS,
  LOAN_KIND_ORDER,
  MISSED_EMIS,
  MONEY,
  NEEDS,
  loanTypeOf,
  notForUsReason,
  type AmountBand,
  type CallSlot,
  type ContactBy,
  type HelpAnswers,
  type Language,
} from "./options";
import { shortDay } from "./slots";

export const NOTE_TAG = "[Website form]";
export const LEAD_SOURCE = "SettleLoans Website Form";

export interface Consent {
  agreed: true;
  /** Version of the sentence the person agreed to. */
  version: string;
  /** The exact sentence shown. */
  text: string;
  /** When they agreed, epoch ms. */
  at: number;
}

export interface Utm {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
}

export const EMPTY_UTM: Utm = { utm_source: "", utm_medium: "", utm_campaign: "", utm_term: "", utm_content: "" };

/** One request in `app_cases`. Field names follow the plan's Part C. */
export interface HelpCase {
  name: string;
  /** "+91" and 10 digits. */
  contactPhone: string;
  email: string;
  language: Language;
  answers: Omit<HelpAnswers, "amount">;
  loanType: string;
  /** The amount band in the site funnel's own words, e.g. "₹3 Lakhs to ₹15 Lakhs". "" until answered. */
  outstandingAmountRange: string;
  totalDebt: number;
  contactBy: ContactBy;
  /** Indian calendar day "YYYY-MM-DD", or "" for WhatsApp and for "call, any time". */
  callDate: string;
  callSlot: CallSlot | "";
  callWindow: string;
  safetyCode: string;
  /** SHA-256 of the secret kept in the person's browser. The secret itself is never stored. */
  requestKeyHash: string;
  consent: Consent;
  latestConsent: Consent;
  status: "received" | "withdrawn";
  /** Typed by the team, never by these routes after creation: received, assigned, missed, talked. */
  stage: string;
  adviserName: string;
  adviserPicture: string;
  step: number;
  platform: "web";
  origin: string;
  entryUrl: string;
  utm: Utm;
  createdAt: number;
  updatedAt: number;
}

/** The amount band behind a stored `outstandingAmountRange`. */
export function amountBandOf(range: string): AmountBand | undefined {
  return (Object.keys(AMOUNT_BANDS) as AmountBand[]).find((band) => AMOUNT_BANDS[band].legacy === range);
}

/** All answers of a request, with the amount band put back in. */
export function answersOf(c: Pick<HelpCase, "answers" | "outstandingAmountRange">): HelpAnswers {
  const amount = amountBandOf(c.outstandingAmountRange);
  return amount ? { ...c.answers, amount } : { ...c.answers };
}

function contactLine(c: Pick<HelpCase, "contactBy" | "callDate" | "callSlot">): string {
  if (c.contactBy === "whatsapp") return "Contact: WhatsApp only";
  const day = shortDay(c.callDate);
  if (day && c.callSlot) return `Call: ${day}, ${CALL_SLOTS[c.callSlot].crm}`;
  return "Contact: Call, any time";
}

/** The note the sales team reads. Lines appear only for questions the person has answered. */
export function buildLeadNote(c: Pick<HelpCase, "safetyCode" | "contactBy" | "callDate" | "callSlot" | "language" | "answers" | "outstandingAmountRange">): string {
  const answers = answersOf(c);
  const reason = notForUsReason(answers);
  const head = `${NOTE_TAG} Code: ${c.safetyCode}`;
  const lines: string[] = reason
    ? [`${head} | Not for us: ${reason === "under_3_lakh" ? "Under 3 lakh" : "Only home, car or gold loan"}`, contactLine(c)]
    : [`${head} | ${contactLine(c)}`];

  if (answers.need) lines.push(`Came for: ${NEEDS[answers.need].crm}`);

  const loans = LOAN_KIND_ORDER.filter((k) => (answers.loans || []).includes(k));
  const happening = HAPPENING_ORDER.filter((h) => (answers.happening || []).includes(h));
  const more: string[] = [];
  if (loans.length) more.push(`Loans: ${loans.map((k) => LOAN_KINDS[k].crm).join(", ")}`);
  if (answers.amount) more.push(`Total owed: ${AMOUNT_BANDS[answers.amount].crm}`);
  if (answers.missedEmis) more.push(`EMIs missed: ${MISSED_EMIS[answers.missedEmis].crm}`);
  if (happening.length) more.push(`Trouble now: ${happening.map((h) => HAPPENINGS[h].crm).join(", ")}`);
  if (answers.money) more.push(`Can pay: ${MONEY[answers.money].crm}`);
  lines.push(...(more.length ? more : ["Other answers: Not filled"]));

  lines.push(`Language: ${LANGUAGES[c.language].crm}`);
  return lines.join("\n");
}

const HARASSMENT: ReadonlyArray<string> = ["calls", "family_or_office", "home_visit"];

/**
 * The `ContactPageForm` lead for a request, without `created` / `updated` (the store sets those).
 * The first block is exactly the record shape of /api/contact, which the CRM sync reads.
 */
export function buildLeadFields(c: HelpCase): Record<string, string> {
  const answers = answersOf(c);
  const note = buildLeadNote(c);
  const happening = answers.happening || [];
  const loans = answers.loans || [];

  // One field only, so the CRM (which adds the two together) does not count the same debt twice.
  // Under ₹3 lakh is left blank: the CRM would read "Under ₹3 Lakhs" as ₹3 lakh.
  const dues = answers.amount && answers.amount !== "under_3" ? AMOUNT_BANDS[answers.amount].legacy : "";
  const duesAreCards = loans.includes("card") && !loans.includes("loan");

  return {
    "Accomodation Status": "",
    "City": "",
    "Email": c.email,
    "Employment status": "",
    "Language": LANGUAGES[c.language].crm,
    "Married": "",
    "Mobile Number": c.contactPhone.replace(/^\+91/, ""),
    "Monthly income": "",
    "Name": c.name,
    "Payment to start settlement": "",
    "Queries": note,
    "Message": note,
    "Total credit card dues": duesAreCards ? dues : "",
    "Total personal loan amount": duesAreCards ? "" : dues,
    "question11": happening.some((h) => HARASSMENT.includes(h))
      ? "Facing some harassment"
      : happening.includes("none") ? "No pressure" : "",
    "Legal Notice": happening.includes("notice") ? "Yes" : "",
    "Full URL": c.entryUrl,
    "UTM Source": c.utm.utm_source,
    "UTM Medium": c.utm.utm_medium,
    "UTM Campaign": c.utm.utm_campaign,
    "UTM Term": c.utm.utm_term,
    "UTM Content": c.utm.utm_content,
    source: LEAD_SOURCE,

    // The answers in normal words (plan, Part C). The CRM does not read these yet.
    "Loan type": loanTypeOf(answers.loans),
    "Amount range": c.outstandingAmountRange,
    "EMIs missed": answers.missedEmis ? MISSED_EMIS[answers.missedEmis].crm : "",
    "What is happening": HAPPENING_ORDER.filter((h) => happening.includes(h)).map((h) => HAPPENINGS[h].crm).join(", "),
    "Can arrange money": answers.money ? MONEY[answers.money].crm : "",
    "Contact by": c.contactBy === "whatsapp" ? "WhatsApp" : "Phone call",
    "Call date": c.callDate,
    "Call time": c.callSlot ? (c.callSlot === "morning" ? "10 am to 1 pm" : "4 pm to 7 pm") : "",
    "Safety code": c.safetyCode,
  };
}
