'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const TRACK_URL = '/api/track-view';

/**
 * Counts the view through /api/track-view only (it writes page_views server-side with firebase-admin).
 * No Firebase client SDK here: it used to add Firestore/Auth/Analytics to every page and wrote the same
 * page_views document a second time from the browser.
 */
function sendView(path: string) {
  const body = JSON.stringify({ path, timestamp: Date.now() });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const queued = navigator.sendBeacon(TRACK_URL, new Blob([body], { type: 'application/json' }));
      if (queued) return;
    }
  } catch {
    // fall through to fetch
  }

  fetch(TRACK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export default function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string>('');

  useEffect(() => {
    if (!pathname) return;

    // Ignore admin, api, internal routes
    if (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/_next') ||
      pathname.includes('favicon')
    ) {
      return;
    }

    // Prevent duplicate tracking for identical page in immediate succession
    if (lastTrackedPath.current === pathname) {
      return;
    }

    // Small delay to ensure client navigation has settled
    const timeoutId = setTimeout(() => {
      lastTrackedPath.current = pathname;
      sendView(pathname);
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [pathname]);

  return null;
}
