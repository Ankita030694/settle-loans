/**
 * The `ContactPageForm` lead of an app request. The first block has the same fields as every website lead, so
 * the CRM reads it the same way; the "App ..." fields are what the person answered in the app after our call.
 */

import { CALL_SLOTS, HAPPENINGS, LOAN_KINDS, MISSED_EMIS, MONEY, NEEDS, type Happening } from "../help-request/options";
import { formsOf, newHelpOf } from "./forms";
import { DECISIONS, DOUBTS, NO_REASONS, indianTime, isoOf, type AppAnswers, type AppCase } from "./record";

export const APP_LEAD_SOURCE = "SettleLoans App";
export const APP_UTM_SOURCE = "settleloans_app";

const words = <T extends string>(keys: T[] | undefined, table: Record<T, { crm: string }>) =>
  (keys || []).map((k) => table[k]?.crm).filter(Boolean).join(", ");

/** The person's latest answer in a few words. */
export function appAnswerText(c: AppCase): string {
  const newHelp = newHelpOf(c);
  if (newHelp) return `Asked for help again: ${NEEDS[newHelp].crm}`;
  if (c.decision) return DECISIONS[c.decision] || "";
  if (c.understood === false) return "Has doubts, call again";
  if (c.understood === true) return "Understood the call, not decided yet";
  return c.askedAgainAt ? "Asked for help again" : "";
}
const doubtsText = (c: AppCase) => (c.doubts || []).map((d) => DOUBTS[d]).filter(Boolean).join(", ");
const reasonText = (c: AppCase) => (c.noReason ? NO_REASONS[c.noReason] || "" : "");

const answerLines = (a: AppAnswers) => [
  `Came For: ${(a.need && NEEDS[a.need]?.crm) || "Not specified"} | Loans: ${words(a.loans, LOAN_KINDS) || "Not specified"}`,
  `EMIs Missed: ${(a.missedEmis && MISSED_EMIS[a.missedEmis]?.crm) || "Not specified"} | Can Arrange Money: ${(a.money && MONEY[a.money]?.crm) || "Not specified"}`,
  `Happening Now: ${words(a.happening, HAPPENINGS) || "Not specified"}`,
];

/** The note the sales team reads. Lines appear only for what the person has answered. */
export function buildAppNote(c: AppCase): string {
  const a = c.answers;
  const answer = appAnswerText(c);
  const doubts = doubtsText(c);
  const reason = reasonText(c);
  const lines = [
    `[SettleLoans App] Loan Type: ${c.loanType || "Not specified"} | Total Debt Amount: ${c.outstandingAmountRange || "Not specified"}`,
    `Safety Code: ${c.safetyCode} (say or write this first, the borrower sees it in the app)`,
    c.contactBy === "whatsapp" ? "Contact By: WhatsApp only. Do NOT call." : "Contact By: Phone call",
  ];
  if (answer) lines.push(`Answer In App: ${answer} (${indianTime(c.appAnswerAt)})`);
  if (doubts) lines.push(`Wants To Ask Again About: ${doubts}`);
  if (reason) lines.push(`Reason For No: ${reason}`);
  if (c.askAgainOn) lines.push(`Ask Again On: ${c.askAgainOn}. Do NOT call before that.`);
  if (c.agentTrouble) lines.push(`Recovery Agents, ${c.agentTrouble}`);
  if (a) lines.push(...answerLines(a));
  const forms = formsOf(c);
  for (const f of forms.slice(0, -1).reverse()) {
    lines.push(`Earlier Form (${indianTime(f.at)}): ${[`Total Debt Amount: ${f.outstandingAmountRange || "Not specified"}`, ...(f.answers ? answerLines(f.answers) : [])].join(" | ")}`);
  }
  for (const f of forms) {
    if (f.typedPhone) lines.push(`Another Number Typed (${indianTime(f.at)}): ${f.typedPhone} by ${f.typedName}. The number of this lead was not changed.`);
  }
  lines.push(
    `Preferred Call Window: ${c.callWindow || "Within 1 working day"}`,
    `Language: ${c.language === "hi" ? "Hindi" : "English"}`,
    "Mobile Number: As typed in the form, not checked by SMS",
    `Origin: ${c.origin} | Platform: ${c.platform} (${c.appVersion})`,
    `Callback Consent: Given (Version: ${c.consent.version}, UTC: ${c.consent.timestamp})`,
  );
  const note = lines.join("\n");
  if (c.status !== "withdrawn") return note;
  // First of all, so nobody calls a person who cancelled.
  return `[WITHDRAWN BY USER AT ${isoOf(c.withdrawnAt)}]${c.withdrawalReason ? ` Reason: ${c.withdrawalReason}` : ""}\n${note}`;
}

const HARASSMENT: Happening[] = ["calls", "family_or_office", "home_visit"];

/** Everything on the lead except `created` and `updated`, which are set when it is saved. */
export function buildAppLead(c: AppCase): Record<string, string> {
  const note = buildAppNote(c);
  const cancelled = c.status === "withdrawn";
  const byWhatsApp = c.contactBy === "whatsapp";
  const happening = c.answers?.happening || [];
  // One field only: the CRM adds the two together and would count the same debt twice.
  const onlyCards = c.loanType === LOAN_KINDS.card.loanType;

  return {
    "Name": c.name,
    "Mobile Number": c.contactPhone.replace(/^\+91/, ""),
    "Email": c.email || "",
    "City": "",
    "Queries": note,
    "Message": note,
    "Total personal loan amount": onlyCards ? "" : c.outstandingAmountRange,
    "Total credit card dues": onlyCards ? c.outstandingAmountRange : "",
    "question11": happening.some((h) => HARASSMENT.includes(h))
      ? "Facing some harassment"
      : happening.includes("none") ? "No pressure" : "",
    "Legal Notice": happening.includes("notice") ? "Yes" : "",
    "Language": c.language === "hi" ? "Hindi" : "English",
    "Monthly income": "",
    "Employment status": "",
    "Accomodation Status": "",
    "Married": "",
    "Payment to start settlement": "",
    "Full URL": APP_LEAD_SOURCE,
    "UTM Source": APP_UTM_SOURCE,
    "UTM Medium": "",
    "UTM Campaign": "",
    "UTM Term": "",
    "UTM Content": "",
    source: APP_LEAD_SOURCE,

    "Loan type": c.loanType,
    "Amount range": c.outstandingAmountRange,
    "EMIs missed": c.answers?.missedEmis ? MISSED_EMIS[c.answers.missedEmis].crm : "",
    "What is happening": words(happening, HAPPENINGS),
    "Can arrange money": c.answers?.money ? MONEY[c.answers.money].crm : "",
    "Contact by": cancelled ? "Cancelled, do not contact" : byWhatsApp ? "WhatsApp only" : "Phone call",
    "Call date": byWhatsApp ? "" : c.callDate || "",
    "Call time": byWhatsApp || !c.callSlot || !CALL_SLOTS[c.callSlot] ? "" : c.callSlot === "morning" ? "10 am to 1 pm" : "4 pm to 7 pm",
    "Safety code": c.safetyCode,

    "App answer": cancelled ? "" : appAnswerText(c),
    "App answer time": indianTime(c.appAnswerAt),
    "App doubts": doubtsText(c),
    "App reason": reasonText(c),
    "App ask again on": c.askAgainOn || "",
    "App agent trouble": c.agentTrouble || "",
  };
}
