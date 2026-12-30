import Image from "next/image";
import Link from "next/link";
import PhoneMenu from "@/components/PhoneMenu";
import PlayIcon from "@/components/PlayIcon";
import { playStoreUrl } from "@/lib/app-links";

/** The blue header of every page (owner, 2026-12-30). */
const LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Personal loan", href: "/services/personal-loan-settlement" },
  { name: "Credit card", href: "/services/credit-card-settlement" },
  { name: "Harassment help", href: "/how-to-stop-loan-recovery-harassment" },
  { name: "How it works", href: "/how-it-works" },
];

const FOCUS = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60";

export default function AppHeader() {
  return (
    <header className="site-header bg-[#1F5EFF] pb-1.5 pt-3 text-white lg:pb-2 lg:pt-[18px]">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10 min-[87.5rem]:max-w-[1400px]">
        <div className="flex items-center justify-between gap-2 lg:gap-4">
          <Link href="/" aria-label="SettleLoans home" className={`flex items-center gap-2 rounded-full lg:gap-2.5 lg:pr-3 ${FOCUS}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white lg:h-14 lg:w-14">
              <Image src="/logo/logo.svg" alt="" width={46} height={46} priority className="h-9 w-auto lg:h-[46px]" />
            </span>
            <span className="text-lg font-bold lg:text-[22px]">SettleLoans</span>
          </Link>

          <div className="flex items-center gap-2 lg:gap-3 xl:gap-3.5">
            <nav aria-label="Main" className="mr-3 hidden items-center gap-5 text-[15px] font-medium lg:flex xl:mr-4 xl:gap-7 xl:text-base min-[87.5rem]:mr-6 min-[87.5rem]:gap-9 min-[87.5rem]:text-[17px]">
              {LINKS.map((l) => <Link key={l.href} href={l.href} className={`whitespace-nowrap rounded underline-offset-8 hover:underline ${l.href === "/" ? "max-[87.5rem]:hidden" : ""} ${FOCUS}`}>{l.name}</Link>)}
            </nav>
            <a
              href={playStoreUrl("navbar")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)"
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0A2540] px-3 text-white xl:px-4 ${FOCUS}`}
            >
              <PlayIcon className="h-5 w-5 shrink-0" />
              <span className="hidden text-[15px] font-bold min-[360px]:max-lg:inline">Get app</span>
              <span className="hidden text-left leading-none xl:block"><small className="block text-[11px] leading-tight">Get it on</small><b className="block text-[15px] leading-tight">Google Play</b></span>
            </a>
            <Link href="/contact" className={`hidden min-h-[44px] items-center justify-center whitespace-nowrap rounded-full bg-white px-5 font-bold text-[#1F5EFF] lg:flex ${FOCUS}`}>Contact Us</Link>
            <PhoneMenu className="pm-until-lg" />
          </div>
        </div>
      </div>
    </header>
  );
}
