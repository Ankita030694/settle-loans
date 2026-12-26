/**
 * What the sales team did, as the CRM tells us: who has the lead and how the call went. Until now the team typed
 * `adviserName`, `stage` and `step` by hand in `app_cases`; this fills them from the CRM (owner, 2026-12-26).
 *
 * The CRM sends only a mobile number, the adviser's first name, one of four outcomes and the time of its change.
 * Nothing here touches the lead (`ContactPageForm`), so nothing goes back to the CRM and there is no loop.
 * No database code here.
 */

import { cleanIndianMobile } from "../help-request/validate";
import { AppError, applyAnswers, oldestWeekShown, readStep, toDate, type AppCase, type HistoryLine } from "./record";
import type { AppStore, Found } from "./service";

/**
 * How the last call went, in the CRM's eyes:
 *   none      - nothing known about a call yet (no status, or a callback is planned);
 *   missed    - the person did not pick up;
 *   talked    - they spoke;
 *   converted - the person signed up.
 * Leads closed as a wrong fit are not sent at all (owner, 2026-12-26).
 */
export const OUTCOMES = { none: true, missed: true, talked: true, converted: true } as const;
export type Outcome = keyof typeof OUTCOMES;

export interface TeamNews {
  /** 10 digits. */
  phone10: string;
  /** The adviser's first name, or "" when nobody has the lead. */
  adviser: string;
  outcome: Outcome;
  /** When this changed in the CRM, epoch ms. Older news never replaces newer. */
  changedAt: number;
}

const refuse = (message: string): never => {
  throw new AppError(400, "VALIDATION_ERROR", message);
};

/** One clock may be a little ahead of the other. */
const CLOCK_SLACK_MS = 10 * 60 * 1000;
const KNOWN = ["phone", "adviser", "outcome", "changedAt"];

/** Nothing here trusts the sender: only these four fields, and only known values. */
export function checkTeamNews(body: unknown, now: Date): TeamNews {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new AppError(400, "INVALID_JSON", "The message could not be read.");
  const b = body as Record<string, unknown>;
  if (Object.keys(b).some((k) => !KNOWN.includes(k))) refuse("There is a field in the message that is not known.");

  const phone10 = cleanIndianMobile(b.phone);
  if (!phone10) refuse("phone must be an Indian mobile number.");

  if (typeof b.adviser !== "string") refuse("adviser must be text. Send \"\" when nobody has the lead.");
  // The first name only (owner, 2026-12-26): "Ashish Sales" is shown as "Ashish".
  const adviser = String(b.adviser).trim().split(/\s+/)[0].slice(0, 30);
  if (adviser && (/[<>{}|\]\[]|https?:/i.test(adviser) || !/\p{L}/u.test(adviser))) refuse("adviser is not a name.");

  if (typeof b.outcome !== "string" || !Object.prototype.hasOwnProperty.call(OUTCOMES, b.outcome)) refuse("outcome is not one of the choices.");

  const changedAt = Number(b.changedAt);
  if (!Number.isInteger(changedAt) || changedAt < Date.UTC(2026, 0, 1) || changedAt > now.getTime() + CLOCK_SLACK_MS) {
    refuse("changedAt must be the time of the change, in milliseconds.");
  }
  return { phone10, adviser, outcome: b.outcome as Outcome, changedAt };
}

/**
 * The fields one piece of news changes on one request, or null when the request already knows it (the CRM sends
 * a change again when it is not sure we got it).
 */
export function teamChange(old: AppCase, news: TeamNews, now: Date): { fields: Partial<AppCase>; history: HistoryLine[] } | null {
  if (Number(old.teamChangedAt) >= news.changedAt) return null;

  const fields: Partial<AppCase> = { adviserName: news.adviser, teamChangedAt: news.changedAt, teamSyncedAt: now };
  const history: HistoryLine[] = [];
  // The picture belongs to the person, so it goes when the name changes.
  if ((old.adviserName || "").trim().split(/\s+/)[0].toLowerCase() !== news.adviser.toLowerCase()) fields.adviserPicture = "";

  // Our call about what they asked for in one more form is done.
  if (news.outcome === "talked" || news.outcome === "converted") fields.newHelp = null;

  const personActedAt = toDate(old.updatedAt)?.getTime() ?? 0;
  switch (news.outcome) {
    case "none":
      fields.stage = news.adviser ? "assigned" : "received";
      break;
    case "missed":
      // They already picked a new time after that call: the request is back in line, so it stays there.
      if (personActedAt <= news.changedAt) fields.stage = "missed";
      break;
    case "talked":
      fields.stage = "talked";
      break;
    case "converted": {
      fields.stage = "talked";
      fields.step = Math.max(readStep(old.step), 2);
      // Signing up with the team counts as the person's yes (owner, 2026-12-26). The website's own requests have
      // no answer pages yet, so only the app's requests get it.
      if (old.platform !== "web" && old.decision !== "go_ahead") {
        const yes = applyAnswers(old, { decision: "go_ahead" }, now);
        Object.assign(fields, yes.change);
        history.push(...yes.history);
      }
      break;
    }
  }

  history.push({ what: "team", answer: [news.outcome, news.adviser].filter(Boolean).join(", "), at: now });
  return { fields, history };
}

/** Brings every open request of this mobile number up to date. Cancelled requests are left alone. */
export async function applyTeamNews(store: AppStore, news: TeamNews, now: Date) {
  const open = (await store.findByPhone(`+91${news.phone10}`)).filter((f) => f.data.status === "received");
  const changed: Found[] = [];
  for (const f of open) {
    let did = false;
    const { c } = await store.update(f.id, oldestWeekShown(now), (old) => {
      const change = old && old.status === "received" ? teamChange(old, news, now) : null;
      did = change !== null;
      return change ? { fields: change.fields, history: change.history } : { fields: {} };
    });
    if (did) changed.push({ id: f.id, data: c });
  }
  return { found: open.length, updated: changed.length, changed };
}
