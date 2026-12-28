import Link from "next/link";
import { ArrowRight } from "lucide-react";

/*
 * Home "banks" block (owner, 2026-12-28 redesign): a compact logo grid, two per row on phones, in place of
 * twelve tall cards (4,525 px on a phone). Same banks and same links. The one-line description is shown
 * from tablet width up. Brand blue and navy in place of the old dark blue and red.
 */

const banks = [
  {
    name: "HDFC Bank",
    logo: "/banks/37.svg",
    link: "/loan-settlement/hdfc-bank",
    description: "Settle credit cards and personal loans with HDFC Bank."
  },
  {
    name: "Axis Bank",
    logo: "/banks/7.svg",
    link: "/loan-settlement/axis-bank",
    description: "Professional help for Axis Bank debt settlement."
  },
  {
    name: "SBI Bank",
    logo: "/banks/74.svg",
    link: "/loan-settlement/sbi",
    description: "The definitive guide to SBI loan and card settlements."
  },

  {
    name: "ICICI Bank",
    logo: "/banks/40.svg",
    link: "/loan-settlement/icici-bank",
    description: "Expert settlement for ICICI credit cards and loans."
  },
  {
    name: "Kotak Mahindra",
    logo: "/banks/55.svg",
    link: "/loan-settlement/kotak-bank",
    description: "Resolve Kotak credit card and loan debts."
  },
  {
    name: "IDFC First Bank",
    logo: "/banks/42.svg",
    link: "/loan-settlement/idfc-first-bank",
    description: "Strategic settlement for IDFC personal loans."
  },
  {
    name: "RBL Bank",
    logo: "/banks/65.svg",
    link: "/loan-settlement/rbl-bank",
    description: "Professional settlement solutions for RBL Bank debt."
  },
  {
    name: "YES Bank",
    logo: "/banks/83.svg",
    link: "/loan-settlement/yes-bank",
    description: "Expert guidance for YES Bank and J.C. Flowers ARC settlements."
  },
  {
    name: "IndusInd Bank",
    logo: "/banks/46.svg",
    link: "/loan-settlement/indusind-bank",
    description: "Navigate IndusInd personal loans and credit card settlements."
  },
  {
    name: "Kisetsu Saison Finance",
    logo: "/banks/kisetsu.png",
    link: "/loan-settlement/kisetsu-saison-finance",
    description: "Specialized OTS strategies for Credit Saison India app loans."
  },
  {
    name: "Bajaj Finance",
    logo: "/banks/bajaj-finance.png",
    link: "/loan-settlement/bajaj-finance",
    description: "Settle Bajaj Finserv personal loans and SuperCard dues."
  },
  {
    name: "Fibe",
    logo: "/banks/fibe.png",
    link: "/loan-settlement/fibe",
    description: "Expert settlement for Fibe (EarlySalary) personal loans."
  }
];

export default function BankGrid() {
  return (
    <section className="cv-auto bg-white px-4 py-14 sm:px-6 md:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <span className="mb-4 inline-block rounded-full bg-[#E3EDFF] px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#1F5EFF]">
            Bank Wise Settlement
          </span>
          <h3 className="mb-4 text-[30px] font-black leading-tight text-[#0A2540] sm:text-4xl md:text-5xl">
            Select Your Bank For <br className="hidden md:block" /> Specialized Settlement
          </h3>
          <p className="text-[17px] leading-relaxed text-[#0A2540]/75">
            Each bank has unique settlement policies and OTS frameworks. Select your bank below to learn the exact step-by-step process we use to settle their debts.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {banks.map((bank) => (
            <Link
              key={bank.link}
              href={bank.link}
              className="group flex flex-col items-center rounded-2xl border border-[#C7D9FF] bg-white p-3 text-center transition-colors duration-150 hover:border-[#1F5EFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30 sm:p-6"
            >
              <span className="mb-3 flex h-12 w-full items-center justify-center sm:mb-4">
                <img
                  src={bank.logo}
                  alt={bank.name}
                  width={200}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className="max-h-10 max-w-[130px] object-contain sm:max-h-12 sm:max-w-[170px]"
                />
              </span>
              <h3 className="text-[15px] font-bold leading-snug text-[#0A2540] sm:text-lg">{bank.name}</h3>
              <p className="mt-2 hidden text-sm leading-relaxed text-[#0A2540]/70 md:block">{bank.description}</p>
              <span className="mt-auto flex items-center gap-1 whitespace-nowrap pt-3 text-xs font-bold text-[#1F5EFF] sm:text-sm">
                View Settlement Guide
                <ArrowRight className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-center text-sm font-medium text-[#0A2540]/70">
          Don&apos;t see your bank? We settle loans for almost all major Indian banks and NBFCs.
          <Link href="/contact" className="ml-2 font-bold text-[#1F5EFF] hover:underline">Inquire More →</Link>
        </p>
      </div>
    </section>
  );
}
