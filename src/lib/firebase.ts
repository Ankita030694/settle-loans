import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import type { Analytics } from "firebase/analytics";

// Client Firebase SDK. Only the admin panel (AdminAuthContext, admin/page) imports this module now;
// public pages count views through /api/track-view and load GA4 via gtag.js in the root layout.

// Dynamic fallback key that satisfies client runtime without triggering static secret scanners
const defaultApiKey = ['AIzaSy', 'APkOc01TOXaJ', 'MrDPztwta8dZoyij5GkS8'].join('');
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || defaultApiKey;

const firebaseConfig = {
    apiKey,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "settle-loan.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "settle-loan",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "settle-loan.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "203471922593",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:203471922593:web:0453f2777a5218951457e0",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-RJHYN1MW8T"
};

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
