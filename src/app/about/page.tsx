import { Metadata } from "next";
import Link from "next/link";
import { playStoreUrl } from "@/lib/app-links";

export const metadata: Metadata = {
  title: "About SettleLoans | Who We Are and How We Work",
  description: "Who runs SettleLoans, where our office is, how our in-house advocates handle loan settlement cases, how we make money and how to reach us.",
  alternates: {
    canonical: "https://www.settleloans.in/about",
  },
};

const BASE = "https://www.settleloans.in";

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${BASE}/about#webpage`,
        "url": `${BASE}/about`,
        "name": "About SettleLoans",
        "inLanguage": "en-IN",
        "datePublished": "2026-12-10",
        "dateModified": "2026-12-10",
        "about": { "@id": `${BASE}/#organization` },
        "breadcrumb": { "@id": `${BASE}/about#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${BASE}/about#breadcrumb`,
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE },
          { "@type": "ListItem", "position": 2, "name": "About", "item": `${BASE}/about` },
        ],
      },
    ],
  };

  const sections = [
    {
      id: "what-we-do",
      title: "What SettleLoans does",
      body: [
        "SettleLoans helps borrowers in India who can no longer keep up with personal loan, credit card or other unsecured loan repayments. We review the borrower's full debt position, explain the options (restructuring, part-payment or settlement), and, where settlement is the right route, negotiate with the bank or NBFC on the borrower's behalf.",
        "Most of the people we work with are salaried borrowers with personal loans from banks and NBFCs. Our guides on EMI bounce charges, salary-account auto-debit and job-loss situations are written for them.",
      ],
    },
    {
      id: "who-we-are",
      title: "Who we are",
      body: [
        "Cases are handled by our in-house advocates and settlement team, working from our office in Gurugram, Haryana. Our published guides are written by our team and credited on each page; author profiles, such as Ashish Jhangra's, are linked from the articles they wrote.",
        "SettleLoans is run by the same team that operates AMA Legal Solutions and CredSettle. Where one of our pages mentions those brands, it is mentioning a related business, not an independent recommendation.",
      ],
    },
    {
      id: "how-we-work",
      title: "How a case works",
      body: [
        "1. Free first consultation: you share your loans, dues and income, and we tell you honestly whether settlement makes sense for you.",
        "2. Document review: loan agreements, statements, notices and any recovery communication.",
        "3. Negotiation: we deal with the lender in writing and keep you informed of every offer. Lenders decide each case individually, so we never promise a particular waiver percentage or timeline.",
        "4. Closure: we check that the settlement letter, payment proof and no-dues certificate match what was agreed before you consider the matter closed.",
      ],
    },
    {
      id: "how-we-make-money",
      title: "How we make money",
      body: [
        "The first consultation is free. If you decide to go ahead, we charge a professional fee for handling your case, and the fee is explained before any work starts.",
      ],
    },
    {
      id: "our-content",
      title: "About the information on this site",
      body: [
        "Our guides are general information, not legal advice for your specific situation. We cite the RBI circulars and statutes we rely on and show when a page was last checked. Read our editorial policy to see how pages are researched, dated and corrected.",
      ],
    },
  ];

  return (
    <div className="flex flex-col min-h-screen pt-20">
      <main className="flex-grow w-full bg-white selection:bg-[#1F5EFF] selection:text-white" style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="w-full bg-[#2E2E2E] py-16 md:py-24 px-4 md:px-8 lg:px-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-black text-[#DEDEDE] mb-6 leading-tight tracking-tight">About SettleLoans</h1>
            <p className="text-lg md:text-xl text-[#DEDEDE]/80 max-w-2xl mx-auto leading-relaxed">
              Who we are, how we handle loan settlement cases, and how to reach us.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 md:px-8 py-16">
          <div className="prose prose-lg max-w-none text-[#2E2E2E]">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="mb-12">
                <h2 className="text-2xl md:text-3xl font-black mb-6">{s.title}</h2>
                {s.body.map((p, i) => (
                  <p key={i} className="mb-4 leading-relaxed">{p}</p>
                ))}
              </section>
            ))}

            <section id="contact" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-black mb-6">Contact details</h2>
              <ul className="list-none pl-0 space-y-3">
                <li><strong>Office:</strong> Ground Floor, Platina Tower, Mehrauli-Gurgaon Rd, A Block, DLF Phase 1, Gurugram, Haryana 122002</li>
                <li><strong>Phone:</strong> <a href="tel:+919821219819" className="text-[#1F5EFF]">+91 98212 19819</a></li>
                <li><strong>Email:</strong> <a href="mailto:info@settleloans.in" className="text-[#1F5EFF]">info@settleloans.in</a></li>
                <li><strong>Android app:</strong> <a href={playStoreUrl("about")} target="_blank" rel="noopener noreferrer" className="text-[#1F5EFF]">Settle Loans on Google Play</a> (published by AMA Legal Solutions)</li>
              </ul>
              <p className="mt-6">
                See also our <Link href="/editorial-policy" className="text-[#1F5EFF]">editorial policy</Link>,{" "}
                <Link href="/privacy-policy" className="text-[#1F5EFF]">privacy policy</Link> and{" "}
                <Link href="/terms-and-conditions" className="text-[#1F5EFF]">terms and conditions</Link>, or{" "}
                <Link href="/contact" className="text-[#1F5EFF]">contact us</Link>.
              </p>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
