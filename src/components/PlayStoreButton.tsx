import { Smartphone } from "lucide-react";
import { playStoreUrl, type AppLinkPlace } from "@/lib/app-links";

/**
 * Link to the SettleLoans Android app on Google Play. Plain markup with no hooks, so it works in
 * server and client components alike. Text only: no Google artwork, no rating or download counts.
 */
const LOOKS = {
  dark: "bg-[#0A2540] text-white hover:bg-[#12365C] focus-visible:ring-[#1F5EFF]/40",
  blue: "bg-[#1F5EFF] text-white hover:bg-[#1648CC] focus-visible:ring-[#1F5EFF]/40",
  white: "bg-white text-[#0A2540] hover:bg-[#E3EDFF] focus-visible:ring-white/50",
  outline: "border-2 border-[#1F5EFF] bg-white text-[#1F5EFF] hover:bg-[#E3EDFF] focus-visible:ring-[#1F5EFF]/30",
} as const;

export default function PlayStoreButton({
  place,
  look = "dark",
  small = "Get the Android app on",
  className = "",
  onClick,
}: {
  place: AppLinkPlace;
  look?: keyof typeof LOOKS;
  /** The small line above "Google Play". */
  small?: string;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={playStoreUrl(place)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)"
      className={`inline-flex min-h-[56px] items-center justify-center gap-3 rounded-2xl px-5 py-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 ${LOOKS[look]} ${className}`}
    >
      <Smartphone className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px] font-medium uppercase tracking-wide opacity-80">{small}</span>
        <span className="text-[17px] font-bold">Google Play</span>
      </span>
    </a>
  );
}
