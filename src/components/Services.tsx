import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';

/*
 * Home "services" block (owner, 2026-12-28 redesign). Six compact cards in a grid in place of the sideways
 * strip of tall glass cards over a photo: no background picture, no backdrop blur, no drop-shadow filters.
 * The long description is shown from tablet width up; phones get the title, the four points and the link.
 */

const services = [
  {
    title: "Personal Loan Settlement",
    description: "We recognize that life's financial challenges can be unpredictable. Our experts negotiate with lenders to secure manageable settlement plans for your unsecured personal loans.",
    href: "/services/personal-loan-settlement",
    pointers: [
      "Strategic talks",
      "Debt Restructuring",
      "Legal Compliance",
      "Verified Loan Closure"
    ]
  },
  {
    title: "Credit Card Settlement",
    description: "Credit card debt can be overwhelming due to high interest rates. We secure an affordable One-Time Settlement (OTS), helping you save money and improve your financial outlook.",
    href: "/services/credit-card-settlement",
    pointers: [
      "Principal Reduction",
      "Interest Waiver",
      "CIBIL Impact Management",
      "Final No-Dues Certificate"
    ]
  },
  {
    title: "Business Loan Settlement",
    description: "When cash flow drops, business loan EMIs pile up quickly. We negotiate with the lender for a settlement or a repayment plan that the business can carry.",
    href: "/business-loan-settlement",
    pointers: [
      "Asset Protection",
      "Business Debt Relief",
      "Negotiated Repayment",
      "Commercial Compliance"
    ]
  },
  {
    title: "Car Loan Settlement",
    description: "Since car loans are secured, a default risks asset loss. We negotiate reduced balances and manageable payments, easing the fear of losing your vehicle while restoring stability.",
    href: "/contact",
    pointers: [
      "Prevent Seizure",
      "Balance Reduction",
      "Payment Restructuring",
      "Asset Preservation"
    ]
  },
  {
    title: "App Loan Settlement",
    description: "Stop aggressive, illegal harassment from digital lending apps immediately. We provide legal representation to secure a final, RBI-compliant One-Time Settlement (OTS).",
    href: "/app-loan-settlement",
    pointers: [
      "Harassment Protection",
      "RBI Compliance",
      "OTS talks",
      "Digital Privacy"
    ]
  },
  {
    title: "NBFC Loan Settlement",
    description: "NBFCs follow their own settlement policies and often move to arbitration early. We handle the talks and the paperwork through to a written closure.",
    href: "/services/nbfc-loan-settlement",
    pointers: [
      "Policy Expertise",
      "Arbitration Support",
      "Structured Settlement",
      "Formal Closure"
    ]
  }
];

export default function Services() {
  return (
    <section id="services" className="cv-auto scroll-mt-24 bg-[#F3F7FF] py-14 md:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-4xl text-center md:mb-14">
          <h3 className="text-[30px] font-black leading-[1.1] tracking-tight text-[#0A2540] sm:text-4xl lg:text-[52px]">
            Trusted by Thousands to Resolve Loans with Confidence
          </h3>
          <p className="mx-auto mt-4 max-w-3xl text-[17px] leading-relaxed text-[#0A2540]/75 md:text-xl">
            End-to-end settlement solutions designed to reduce stress, protect your rights, and guide you toward verified loan closure.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="flex flex-col rounded-2xl border border-[#C7D9FF] bg-white p-4 sm:p-6">
              <h3 className="text-[17px] font-bold leading-snug text-[#0A2540] sm:text-xl">{service.title}</h3>
              <p className="mt-3 hidden text-[15px] leading-relaxed text-[#0A2540]/75 md:block">{service.description}</p>
              <ul className="mt-3 flex flex-col gap-2 sm:mt-4">
                {service.pointers.map((pointer) => (
                  <li key={pointer} className="flex items-start gap-2 text-[13px] font-medium leading-snug text-[#0A2540] sm:text-[15px]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F5EFF]" strokeWidth={3} aria-hidden="true" />
                    {pointer}
                  </li>
                ))}
              </ul>
              <Link
                href={service.href || '/contact'}
                className="mt-auto flex items-center gap-1.5 pt-4 text-[15px] font-bold text-[#1F5EFF] hover:underline focus-visible:outline-none focus-visible:underline sm:pt-5"
              >
                Enquire Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
