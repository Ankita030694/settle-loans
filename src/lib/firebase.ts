import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import type { Analytics } from "firebase/analytics";
import { firebaseConfig } from "./firebase-config";

// Client Firebase SDK. Only the admin panel (AdminAuthContext, admin/page) imports this module now;
// public pages count views through /api/track-view and load GA4 via gtag.js in the root layout.

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

/**
 * Firebase Analytics is no longer initialised as an import side effect (GA4 is collected by gtag.js,
 * loaded lazily in src/app/layout.tsx). Call this only if a screen really needs the Analytics SDK;
 * it is code-split and loaded on demand.
 */
let analyticsPromise: Promise<Analytics | null> | null = null;
function loadAnalytics(): Promise<Analytics | null> {
    if (typeof window === 'undefined') return Promise.resolve(null);
    if (!analyticsPromise) {
        analyticsPromise = import("firebase/analytics")
            .then(async ({ getAnalytics, isSupported }) => ((await isSupported()) ? getAnalytics(app) : null))
            .catch(() => null);
    }
    return analyticsPromise;
}

/** @deprecated Kept so existing imports still compile; always null. Use loadAnalytics() instead. */
const analytics: Promise<Analytics | null> | null = null;

export { app, db, auth, analytics, loadAnalytics };
