"use client";

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GoogleReCaptchaContext, GoogleReCaptchaProvider } from "react-google-recaptcha-v3";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

// First real interaction starts the reCAPTCHA download. Passive readers never pay for it.
// Only interactions with a form control start the download, so readers who just scroll never pay for it.
const INTERACTION_EVENTS = ["pointerdown", "keydown", "focusin"] as const;
const FORM_TARGET = "form, input, select, textarea, label, [role=\"radio\"], [role=\"dialog\"]";

// Stable object: the provider re-runs its effect when JSON.stringify(scriptProps) changes.
const SCRIPT_PROPS = { async: true, defer: true, appendTo: "head" as const };

// How long a form submit waits for the script if the user submits before it has finished loading.
const READY_TIMEOUT_MS = 10000;

type GrecaptchaWindow = Window & {
  grecaptcha?: { execute?: (siteKey: string, options: { action?: string }) => PromiseLike<string> };
};

/**
 * Re-provides GoogleReCaptchaContext so useGoogleReCaptcha() in the forms always gets an executeRecaptcha:
 * - it starts the script download if nothing has triggered it yet,
 * - waits (up to READY_TIMEOUT_MS) for the provider to report grecaptcha ready,
 * - executes with the site key explicitly. The library's own executeRecaptcha uses a clientId ref that is
 *   initialised from the first reCaptchaKey value only, which is "" here because the key arrives later.
 * Resolves "" if reCAPTCHA cannot load (same outcome as before when the script was blocked).
 */
function ReCaptchaBridge({
  requestLoad,
  children,
}: {
  requestLoad: () => void;
  children: React.ReactNode;
}) {
  const { executeRecaptcha: libraryExecute } = useContext(GoogleReCaptchaContext);
  const readyRef = useRef(false);
  const waitersRef = useRef<Array<() => void>>([]);

  useEffect(() => {
    readyRef.current = Boolean(libraryExecute);
    if (libraryExecute && waitersRef.current.length > 0) {
      const waiters = waitersRef.current;
      waitersRef.current = [];
      waiters.forEach((resolve) => resolve());
    }
  }, [libraryExecute]);

  const executeRecaptcha = useCallback(
    async (action?: string): Promise<string> => {
      if (!SITE_KEY) return "";
      requestLoad();

      if (!readyRef.current) {
        await new Promise<void>((resolve) => {
          const done = () => {
            window.clearTimeout(timer);
            resolve();
          };
          const timer = window.setTimeout(() => {
            waitersRef.current = waitersRef.current.filter((fn) => fn !== done);
            resolve();
          }, READY_TIMEOUT_MS);
          waitersRef.current.push(done);
        });
      }

      const grecaptcha = (window as GrecaptchaWindow).grecaptcha;
      if (!readyRef.current || typeof grecaptcha?.execute !== "function") {
        console.warn("reCAPTCHA did not load in time; submitting without a token.");
        return "";
      }

      try {
        return await grecaptcha.execute(SITE_KEY, { action });
      } catch (err) {
        console.warn("reCAPTCHA execute failed:", err);
        return "";
      }
    },
    [requestLoad]
  );

  const value = useMemo(() => ({ executeRecaptcha }), [executeRecaptcha]);

  return <GoogleReCaptchaContext.Provider value={value}>{children}</GoogleReCaptchaContext.Provider>;
}

export default function ReCaptchaWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  // Empty until the first interaction: the provider skips script injection while the key is falsy
  // and injects it when the key becomes defined. The provider itself stays mounted the whole time,
  // so the page tree below it is never remounted.
  const [activeKey, setActiveKey] = useState("");

  const requestLoad = useCallback(() => {
    if (SITE_KEY) setActiveKey(SITE_KEY);
  }, []);

  useEffect(() => {
    if (!SITE_KEY) {
      console.warn("reCAPTCHA site key is not defined. Form submissions will fail if backend enforces reCAPTCHA.");
      return;
    }

    let done = false;
    const onFirstInteraction = (event: Event) => {
      const target = event.target as Element | null;
      if (!target || typeof target.closest !== "function" || !target.closest(FORM_TARGET)) return;
      if (done) return;
      done = true;
      removeListeners();
      setActiveKey(SITE_KEY);
    };
    const removeListeners = () => {
      INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, onFirstInteraction, true));
    };

    INTERACTION_EVENTS.forEach((type) =>
      window.addEventListener(type, onFirstInteraction, { capture: true, passive: true })
    );
    return removeListeners;
  }, []);

  return (
    <GoogleReCaptchaProvider reCaptchaKey={activeKey} scriptProps={SCRIPT_PROPS}>
      <ReCaptchaBridge requestLoad={requestLoad}>{children}</ReCaptchaBridge>
    </GoogleReCaptchaProvider>
  );
}
