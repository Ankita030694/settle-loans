/**
 * One phone is one client: one mobile number, one safety code and one lead, however many forms they send.
 *
 * A second form (for recovery agents, or for one more loan) goes into the request that is already there. The
 * number and the code of the first form stay for ever. No database code here.
 */

import { NEEDS, type Need } from "../help-request/options";
import {
  LAST_STEP, applyAnswers, noAnswers, readProgress, readStep, toDate,
  type AppCase, type AppConsent, type AppForm, type HistoryLine,
} from "./record";
import type { AppCreate } from "./validate";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_FORMS_KEPT = 20;

type FormFields = Pick<
  AppCase,
  "answers" | "loanType" | "outstandingAmountRange" | "contactBy" | "callDate" | "callSlot" | "callWindow"
>;

const isNeed = (v: unknown): v is Need => typeof v === "string" && Object.prototype.hasOwnProperty.call(NEEDS, v);
const needOf = (c: Pick<AppCase, "answers">): Need => (isNeed(c.answers?.need) ? c.answers.need : "loan");

/** The form that is in the request's own fields now. */
export const formOf = (c: FormFields, at: AppForm["at"]): AppForm => ({
  need: needOf(c),
  answers: c.answers ?? null,
  loanType: c.loanType || "",
  outstandingAmountRange: c.outstandingAmountRange || "",
  contactBy: c.contactBy || "call",
  callDate: c.callDate ?? null,
  callSlot: c.callSlot ?? null,
  callWindow: c.callWindow || "",
  at,
});

/** Every form of this client, the oldest first. A request from before forms were kept has one. */
export const formsOf = (c: FormFields & Pick<AppCase, "forms" | "createdAt">): AppForm[] =>
  Array.isArray(c.forms) && c.forms.length ? c.forms : [formOf(c, c.createdAt)];

/** What the client asked for in one more form, until the team has talked to them about it. */
export function newHelpOf(c: Pick<AppCase, "newHelp" | "stage" | "adviserName" | "adviserPicture">): Need | null {
  return isNeed(c.newHelp) && readProgress(c).stage !== "talked" ? c.newHelp : null;
}

export const formsToday = (c: AppCase, now: Date) =>
  formsOf(c).filter((f) => now.getTime() - (toDate(f.at)?.getTime() ?? 0) <= DAY_MS).length;

/** What one more form changes on the request of the same phone. */
export function joinForm(
  old: AppCase,
  input: AppCreate,
  phone: { platform: string; appVersion: string },
  consent: AppConsent,
  now: Date,
  newCode: () => string,
): { fields: Partial<AppCase>; history: HistoryLine[] } {
  const forms = formsOf(old);
  const last = forms[forms.length - 1];
  const { stage } = readProgress(old);
  const cancelled = old.status === "withdrawn";
  const closed = old.decision === "go_ahead" && readStep(old.step) === LAST_STEP;
  // Someone who cancelled, said "no" or "I need time", or whose loan is closed, starts from the first call again.
  const startsOver = cancelled || closed || old.decision === "not_now" || old.decision === "thinking";
  const goesOn = old.decision === "go_ahead" && !startsOver;

  const typed = {
    loanType: input.loanType,
    outstandingAmountRange: input.amountRange,
    answers: input.answers ?? old.answers ?? null,
    contactBy: input.contactBy ?? old.contactBy ?? "call",
    callDate: input.callDate ?? null,
    callSlot: input.callSlot ?? null,
    callWindow: input.callWindow,
  };
  // The second form of a new app has no box for the number. An older app has one: the number of the first form
  // stays, and the team sees what was typed.
  const sameNumber = input.contactPhone === old.contactPhone;
  const form: AppForm = { ...formOf(typed, now), ...(sameNumber ? {} : { typedName: input.name, typedPhone: input.contactPhone }) };

  // Sent two times, or a wrong answer corrected before our call: that is still the same form.
  const waitsForCall = goesOn ? newHelpOf(old) !== null : stage !== "talked";
  const again =
    !startsOver && waitsForCall && last.need === form.need && now.getTime() - (toDate(last.at)?.getTime() ?? 0) <= DAY_MS;

  const before = closed ? forms.map((f) => ({ ...f, closed: true as const })) : forms;
  const reset = startsOver ? applyAnswers(old, { askAgain: true }, now) : { change: {}, history: [] };
  const callAgain = old.adviserName ? "assigned" : "received";

  const fields: Partial<AppCase> = {
    ...typed,
    ...(sameNumber ? { name: input.name } : {}),
    email: input.email || old.email || "",
    totalDebt: input.totalDebt,
    language: input.language,
    latestConsent: consent,
    origin: input.origin,
    platform: phone.platform,
    appVersion: phone.appVersion,
    status: "received",
    safetyCode: old.safetyCode || newCode(),
    updatedAt: now,
    ...reset.change,
    forms: again
      ? [...before.slice(0, -1), { ...form, at: last.at }]
      : [before[0], ...before.slice(1).slice(-(MAX_FORMS_KEPT - 2)), form],
    ...(again
      ? stage === "missed" ? { stage: "assigned" } : {}
      : { stage: callAgain, newHelp: form.need, appAnswerAt: now, ...(goesOn ? {} : noAnswers()) }),
    ...(cancelled ? { withdrawalReason: null, withdrawnAt: null } : {}),
  };

  const history: HistoryLine[] = [{ what: "form_again", answer: again ? "yes" : form.need, at: now }, ...reset.history];
  if (!sameNumber) history.push({ what: "other_number", answer: `${input.contactPhone}, ${input.name}`, at: now });
  return { fields, history };
}
