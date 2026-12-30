/** The Google Play triangle. Decorative: the link around it says where it goes. */
export default function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#00D2FF" d="M3.6 1.8c-.4.3-.6.8-.6 1.4v17.6c0 .6.2 1.1.6 1.4L13.3 12 3.6 1.8Z" />
      <path fill="#00F076" d="m16.8 8.4-11.3-6.5c-.7-.4-1.4-.4-1.9-.1L13.3 12l3.5-3.6Z" />
      <path fill="#FFCE00" d="M20.5 10.5 16.8 8.4 13.3 12l3.5 3.6 3.7-2.1c1.2-.7 1.2-2.3 0-3Z" />
      <path fill="#FF3A44" d="M3.6 22.2c.5.3 1.2.3 1.9-.1l11.3-6.5L13.3 12 3.6 22.2Z" />
    </svg>
  );
}
