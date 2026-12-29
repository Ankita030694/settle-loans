import Image from "next/image";
import Link from "next/link";
import PhoneMenu from "@/components/PhoneMenu";

/** The blue header of the app-style pages. Navbar shows it on the addresses in lib/app-style. */
const LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Personal loan", href: "/services/personal-loan-settlement" },
  { name: "Credit card", href: "/services/credit-card-settlement" },
  { name: "Harassment help", href: "/how-to-stop-loan-recovery-harassment" },
  { name: "How it works", href: "/how-it-works" },
];

const FOCUS = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60";
const CONTACT = `flex min-h-[44px] items-center justify-center rounded-full bg-white px-6 font-bold text-[#1F5EFF] ${FOCUS}`;

export default function AppHeader() {
  return (
    <header className="bg-[#1F5EFF] pb-1.5 pt-3 text-white lg:pb-2 lg:pt-[18px]">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10">
        <div className="flex items-center justify-between gap-6">
          <Link href="/" aria-label="SettleLoans home" className={`flex items-center gap-2.5 rounded-full pr-3 ${FOCUS}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white lg:h-14 lg:w-14">
              <Image src="/logo/logo.svg" alt="" width={46} height={46} priority className="h-9 w-auto lg:h-[46px]" />
            </span>
            <span className="text-lg font-bold lg:text-[22px]">SettleLoans</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-5 text-[17px] font-medium lg:flex xl:gap-[26px]">
            {LINKS.map((l) => <Link key={l.href} href={l.href} className={`whitespace-nowrap rounded underline-offset-8 hover:underline max-xl:text-[15px] ${l.href === "/" ? "max-xl:hidden" : ""} ${FOCUS}`}>{l.name}</Link>)}
            <Link href="/contact" className={`${CONTACT} whitespace-nowrap`}>Contact Us</Link>
          </nav>

          <PhoneMenu className="pm-until-lg" />
        </div>
      </div>
    </header>
  );
}
