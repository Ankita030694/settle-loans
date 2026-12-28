/**
 * What the person's browser keeps and sends for the help form. Browser only.
 *
 * The browser holds: the id of the request, a long secret key that proves "this is the browser that made
 * it" (the server keeps only a fingerprint), the chosen language, and the page and ad the person came from.
 * Nothing typed (name, number) is kept here after it is sent.
 */

import type { HelpAnswers, Language, Need } from "./options";
import type { PublicRequest } from "./service";
import type { ContactChoice } from "./validate";

const REQUEST_SLOT = "sl_help_request";
const LANGUAGE_SLOT = "sl_help_language";
const ENTRY_SLOT = "sl_help_entry";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export type { PublicRequest };

export interface SavedRequest {
  id: string;
  key: string;
}

/** Why a call failed, in the four kinds the person is told about. */
export type Problem = "offline" | "server" | "too_many" | "input" | "not_found";

export type CallResult<T> = { ok: true; value: T } | { ok: false; problem: Problem; field?: string };

function read<T>(storage: Storage | undefined, slot: string): T | null {
  try {
    const raw = storage?.getItem(slot);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(storage: Storage | undefined, slot: string, value: unknown) {
  try {
    storage?.setItem(slot, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the form still works for this visit.
  }
}

const local = () => (typeof window === "undefined" ? undefined : window.localStorage);
const session = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

export function savedRequest(): SavedRequest | null {
  const saved = read<SavedRequest>(local(), REQUEST_SLOT);
  return saved && typeof saved.id === "string" && typeof saved.key === "string" ? saved : null;
}

export function forgetRequest() {
  try {
    local()?.removeItem(REQUEST_SLOT);
    announceRequestChange();
  } catch {
    // nothing to forget
  }
}

export function savedLanguage(): Language {
  return read<Language>(local(), LANGUAGE_SLOT) === "hi" ? "hi" : "en";
}

export function saveLanguage(language: Language) {
  write(local(), LANGUAGE_SLOT, language);
}

/**
 * Lets a page know, without a reload, whether this browser holds a request (for useSyncExternalStore).
 * Other tabs fire "storage"; this tab is told by `announceRequestChange`.
 */
const REQUEST_EVENT = "sl-help-request-change";

export function watchSavedRequest(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(REQUEST_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(REQUEST_EVENT, onChange);
  };
}

export const hasSavedRequest = (): boolean => savedRequest() !== null;

function announceRequestChange() {
  try {
    window.dispatchEvent(new Event(REQUEST_EVENT));
  } catch {
    // Only a hint for the page; never worth failing for.
  }
}

/** 32 random bytes as text: the secret key for one request. */
function newKey(): string {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  let text = "";
  bytes.forEach((b) => { text += String.fromCharCode(b); });
  return window.btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export interface Entry {
  fullUrl: string;
  utmParameters: Record<(typeof UTM_KEYS)[number], string>;
}

function utmFrom(search: string): Entry["utmParameters"] | null {
  const params = new URLSearchParams(search);
  const out = { utm_source: "", utm_medium: "", utm_campaign: "", utm_term: "", utm_content: "" };
  let any = false;
  UTM_KEYS.forEach((k) => {
    out[k] = params.get(k) || "";
    if (out[k]) any = true;
  });
  return any ? out : null;
}

/**
 * The page and the ad the person came from. Worked out once per visit and kept for the tab, so it is the
 * same on every step. The page is the site page that led here (or this page, for someone who landed here).
 */
export function entry(): Entry {
  const kept = read<Entry>(session(), ENTRY_SLOT);
  if (kept?.fullUrl) return kept;

  const here = new URL(window.location.href);
  let from: URL | null = null;
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === here.origin && !ref.pathname.startsWith("/get-help") && !ref.pathname.startsWith("/my-request")) from = ref;
  } catch {
    from = null;
  }

  const page = from || here;
  const found: Entry = {
    fullUrl: `${page.origin}${page.pathname}`,
    utmParameters: utmFrom(here.search) || (from ? utmFrom(from.search) : null) || { utm_source: "", utm_medium: "", utm_campaign: "", utm_term: "", utm_content: "" },
  };
  write(session(), ENTRY_SLOT, found);
  return found;
}

/**
 * Notes the page a person is on as the page that led them to the form. Call it when they tap a link to
 * /get-help: moving between pages of this site does not reload the browser, so the form cannot see the
 * page they came from by itself. An ad noted earlier in the visit is kept if this page's address has none.
 */
export function rememberEntry() {
  try {
    const here = new URL(window.location.href);
    if (here.pathname.startsWith("/get-help") || here.pathname.startsWith("/my-request")) return;
    const kept = read<Entry>(session(), ENTRY_SLOT);
    write(session(), ENTRY_SLOT, {
      fullUrl: `${here.origin}${here.pathname}`,
      utmParameters: utmFrom(here.search) || kept?.utmParameters || { utm_source: "", utm_medium: "", utm_campaign: "", utm_term: "", utm_content: "" },
    } satisfies Entry);
  } catch {
    // Never let this stop the link from opening.
  }
}

async function call<T>(url: string, init: RequestInit): Promise<CallResult<T>> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store" });
  } catch {
    return { ok: false, problem: "offline" };
  }
  let body: { success?: boolean; error?: string; field?: string } & Record<string, unknown> = {};
  try {
    body = await res.json();
  } catch {
    return { ok: false, problem: "server" };
  }
  if (res.ok && body.success) return { ok: true, value: body as unknown as T };
  if (res.status === 429) return { ok: false, problem: "too_many" };
  if (res.status === 404) return { ok: false, problem: "not_found" };
  if (res.status === 400) return { ok: false, problem: "input", field: body.field || body.error };
  return { ok: false, problem: "server" };
}

export interface BasicDetails {
  firstName: string;
  phone: string;
  email: string;
  language: Language;
  need?: Need;
  consent: { agreed: true; version: string; text: string };
  recaptchaToken: string;
  /** Which form sent this: "get_help" (the default), "home_hero", "page_funnel" and so on. Letters, digits and _ only. */
  origin?: string;
}

/** Saves the basic details. The browser keeps the id and the key only after the server says "saved". */
export async function sendBasicDetails(details: BasicDetails): Promise<CallResult<{ request: PublicRequest; isNew: boolean }>> {
  // The same key again means "the same browser": a second tap updates the first request.
  const key = savedRequest()?.key || newKey();
  const result = await call<{ id: string; request: PublicRequest; isNew: boolean }>("/api/help-request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...details, ...entry(), key, origin: details.origin || "get_help" }),
  });
  if (!result.ok) return result;
  write(local(), REQUEST_SLOT, { id: result.value.id, key });
  announceRequestChange();
  return { ok: true, value: { request: result.value.request, isNew: result.value.isNew } };
}

/** Adds answers or the contact choice to the saved request. */
export async function sendMore(saved: SavedRequest, more: { answers?: HelpAnswers; contact?: ContactChoice }): Promise<CallResult<PublicRequest>> {
  const result = await call<{ request: PublicRequest }>(`/api/help-request/${saved.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-request-key": saved.key },
    body: JSON.stringify({ answers: more.answers || {}, contact: more.contact }),
  });
  return result.ok ? { ok: true, value: result.value.request } : result;
}

export async function loadRequest(saved: SavedRequest): Promise<CallResult<PublicRequest>> {
  const result = await call<{ request: PublicRequest }>(`/api/help-request/${saved.id}`, {
    headers: { "x-request-key": saved.key },
  });
  return result.ok ? { ok: true, value: result.value.request } : result;
}

type Tags = Window & { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void };

/**
 * Tells Google and Facebook "one lead", with no name, number or answers. Call it only after the server
 * has said the request is saved, and only for a new request.
 */
export function countLead(form = "get_help") {
  try {
    const w = window as Tags;
    w.gtag?.("event", "generate_lead", { form });
    w.fbq?.("track", "Lead");
  } catch {
    // An ad tag that fails must never break the form.
  }
}
