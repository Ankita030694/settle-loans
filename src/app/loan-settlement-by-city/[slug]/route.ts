// The auto-generated locality pages under /loan-settlement-by-city were retired on 2026-09-19.
// Cities with a real page are 301'd in next.config.ts; everything else is permanently gone (410),
// which tells search engines to drop the URL instead of treating a catch-all redirect as a soft 404.
export function GET() {
  return new Response('This page has been permanently removed.', {
    status: 410,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}
