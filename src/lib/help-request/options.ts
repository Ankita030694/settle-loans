/**
 * The choices on the website help form (/get-help), with the three ways each one is written:
 *   - `id`     the short value kept in `app_cases` (the pages read this);
 *   - `crm`    the plain English words written into the lead's note, which the sales team reads in the CRM;
 *   - `legacy` the older wording some `ContactPageForm` fields already use, kept so the CRM reads them as before.
 * Screen wording (English and Hindi) lives in src/components/help/strings.ts.
 */

export type Need = "loan" | "card" | "agents";
export type LoanKind = "card" | "loan" | "app" | "shop" | "home";
export type AmountBand = "under_3" | "3_15" | "15_30" | "30_50" | "over_50";
export type MissedEmis = "none" | "one_or_two" | "three_plus" | "not_sure";
export type Happening = "calls" | "family_or_office" | "home_visit" | "notice" | "none";
export type Money = "full" | "parts" | "not_now" | "not_sure";
export type ContactBy = "call" | "whatsapp";
export type CallSlot = "morning" | "evening";
export type Language = "en" | "hi";

export const NEEDS: Record<Need, { crm: string }> = {
  loan: { crm: "A loan" },
  card: { crm: "A credit card" },
  agents: { crm: "Recovery agents" },
};

/** `loanType` is the lead's loan type in the words the current site funnel already uses. */
export const LOAN_KINDS: Record<LoanKind, { crm: string; loanType: string }> = {
  card: { crm: "Credit card", loanType: "Credit Card Dues" },
  loan: { crm: "Personal loan", loanType: "Personal Loan" },
  app: { crm: "Loan app", loanType: "Payday Loans" },
  shop: { crm: "Business loan", loanType: "Business Loan" },
  home: { crm: "Home, car or gold loan", loanType: "Home, Car or Gold Loan" },
};
export const LOAN_KIND_ORDER: LoanKind[] = ["card", "loan", "app", "shop", "home"];
export const MULTIPLE_LOANS_TYPE = "Multiple Loans (Cards & Personal Loans)";

/** `totalDebt` is the smallest rupee amount in the band, used for the ₹3 lakh rule. */
export const AMOUNT_BANDS: Record<AmountBand, { crm: string; legacy: string; totalDebt: number }> = {
  under_3: { crm: "Under 3 lakh", legacy: "Under ₹3 Lakhs", totalDebt: 0 },
  "3_15": { crm: "₹3 lakh to ₹15 lakh", legacy: "₹3 Lakhs to ₹15 Lakhs", totalDebt: 300000 },
  "15_30": { crm: "₹15 lakh to ₹30 lakh", legacy: "₹15 Lakhs to ₹30 Lakhs", totalDebt: 1500000 },
  "30_50": { crm: "₹30 lakh to ₹50 lakh", legacy: "₹30 Lakhs to ₹50 Lakhs", totalDebt: 3000000 },
  over_50: { crm: "Above ₹50 lakh", legacy: "Above ₹50 Lakhs", totalDebt: 5000000 },
};
export const AMOUNT_BAND_ORDER: AmountBand[] = ["under_3", "3_15", "15_30", "30_50", "over_50"];

export const MISSED_EMIS: Record<MissedEmis, { crm: string }> = {
  none: { crm: "None" },
  one_or_two: { crm: "1 or 2 months" },
  three_plus: { crm: "3 months or more" },
  not_sure: { crm: "Not sure" },
};
export const MISSED_EMIS_ORDER: MissedEmis[] = ["none", "one_or_two", "three_plus", "not_sure"];

export const HAPPENINGS: Record<Happening, { crm: string }> = {
  calls: { crm: "Agents keep calling" },
  family_or_office: { crm: "They called my family or office" },
  home_visit: { crm: "They came to my home" },
  notice: { crm: "Got a legal notice" },
  none: { crm: "None" },
};
export const HAPPENING_ORDER: Happening[] = ["calls", "family_or_office", "home_visit", "notice", "none"];

export const MONEY: Record<Money, { crm: string }> = {
  full: { crm: "Yes, in one go" },
  parts: { crm: "Yes, in parts" },
  not_now: { crm: "Not now" },
  not_sure: { crm: "Not sure" },
};
export const MONEY_ORDER: Money[] = ["full", "parts", "not_now", "not_sure"];

export const CALL_SLOTS: Record<CallSlot, { crm: string; startHour: number; endHour: number }> = {
  morning: { crm: "morning (10 am to 1 pm)", startHour: 10, endHour: 13 },
  evening: { crm: "evening (4 pm to 7 pm)", startHour: 16, endHour: 19 },
};

export const LANGUAGES: Record<Language, { crm: string }> = {
  en: { crm: "English" },
  hi: { crm: "Hindi" },
};

/** The answers a person has given so far. A missing key means "not answered yet". */
export interface HelpAnswers {
  need?: Need;
  loans?: LoanKind[];
  amount?: AmountBand;
  missedEmis?: MissedEmis;
  happening?: Happening[];
  money?: Money;
}

/** Minimum case size (AGENTS.md): total debt of ₹3 lakh or more. */
export const MIN_CASE_RUPEES = 300000;

/**
 * Why the team cannot take this case, or null if it can (or if we do not know yet).
 * Under ₹3 lakh in total, or only a home, car or gold loan.
 */
export function notForUsReason(answers: HelpAnswers): "under_3_lakh" | "secured_only" | null {
  if (answers.amount === "under_3") return "under_3_lakh";
  const loans = answers.loans || [];
  if (loans.length > 0 && loans.every((l) => l === "home")) return "secured_only";
  return null;
}

/** Lead's loan type: the one loan picked, or "Multiple Loans" for two or more. "" when none is picked yet. */
export function loanTypeOf(loans: LoanKind[] | undefined): string {
  const picked = LOAN_KIND_ORDER.filter((k) => (loans || []).includes(k));
  if (picked.length === 0) return "";
  return picked.length === 1 ? LOAN_KINDS[picked[0]].loanType : MULTIPLE_LOANS_TYPE;
}
