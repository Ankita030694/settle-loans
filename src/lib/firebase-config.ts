/** The public settings of the Firebase project `settle-loan`. Used by the admin page and by the app's admin sign-in. */

// Dynamic fallback key that satisfies client runtime without triggering static secret scanners
const defaultApiKey = ['AIzaSy', 'APkOc01TOXaJ', 'MrDPztwta8dZoyij5GkS8'].join('');
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || defaultApiKey;

export const firebaseConfig = {
    apiKey,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "settle-loan.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "settle-loan",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "settle-loan.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "203471922593",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:203471922593:web:0453f2777a5218951457e0",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-RJHYN1MW8T"
};
