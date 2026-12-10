import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Editorial Policy | How SettleLoans Writes and Checks Its Guides",
  description: "How SettleLoans researches, reviews, dates and corrects its loan settlement guides, which sources we rely on, and how to report a mistake.",
  alternates: {
    canonical: "https://www.settleloans.in/editorial-policy",
  },
};

const BASE = "https://www.settleloans.in";

export default function EditorialPolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${BASE}/editorial-policy#webpage`,
        "url": `${BASE}/editorial-policy`,
        "name": "SettleLoans Editorial Policy",
        "inLanguage": "en-IN",
        "datePublished": "2026-12-10",
        "dateModified": "2026-12-10",
        "publisher": { "@id": `${BASE}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE },
          { "@type": "ListItem", "position": 2, "name": "Editorial Policy", "item": `${BASE}/editorial-policy` },
        ],
      },
    ],
  };

  const rules: { title: string; text: string }[] = [
    {
      title: "Primary sources first",
      text: "Legal and regulatory statements are checked against the primary source: RBI circulars and master directions on rbi.org.in, the bare acts on indiacode.nic.in, and each lender's published schedule of charges. Where a page relies on one of these, it names or links it.",
    },
    {
      title: "Current law only",
      text: "Since 1 July 2024 the Bharatiya Nyaya Sanhita (BNS) and Bharatiya Nagarik Suraksha Sanhita (BNSS) have replaced the Indian Penal Code and the Code of Criminal Procedure. Our pages cite the BNS and BNSS sections, mentioning the old IPC or CrPC number only for reference.",
    },
    {
      title: "Draft is not law",
      text: "We do not describe a draft circular, a consultation paper or a news report as rules that are already in force. If something is proposed, the page says so and gives the date it is expected to apply, if known.",
    },
    {
      title: "No promised outcomes",
      text: "Every lender decides each settlement on its own facts. We describe ranges seen in practice with that caveat and never guarantee a waiver percentage, a timeline or a credit-score result.",
    },
    {
      title: "Honest dates",
      text: "The published date is when a page first went live. The updated date changes only when the substance of the page changes, not for layout or link edits. Lender fee tables show the date they were last checked.",
    },
    {
      title: "No ratings or testimonials we cannot show",
      text: "We do not publish star ratings, review counts or client testimonials on this site, and we do not mark up our pages with review data.",
    },
    {
      title: "Related businesses",
      text: "SettleLoans is run by the same team as AMA Legal Solutions and CredSettle. When a page mentions those brands, it is mentioning a related business, not giving an independent review.",
    },
    {
      title: "Review",
      text: "Pages on legal process, recovery rules and court or tribunal procedure are reviewed by our in-house advocates before publication and when the underlying law changes.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen pt-20">
      <main className="flex-grow w-full bg-white selection:bg-[#1F5EFF] selection:text-white" style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="w-full bg-[#2E2E2E] py-16 md:py-24 px-4 md:px-8 lg:px-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-black text-[#DEDEDE] mb-6 leading-tight tracking-tight">Editorial Policy</h1>
            <p className="text-lg md:text-xl text-[#DEDEDE]/80 max-w-2xl mx-auto leading-relaxed">
              How we research, check, date and correct the guides on SettleLoans.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 md:px-8 py-16">
          <div className="prose prose-lg max-w-none text-[#2E2E2E]">
            <p className="mb-10 leading-relaxed">
              People read our guides when they are under financial and legal pressure, so accuracy matters more than volume. These are the rules every page on this site follows.
            </p>
            {rules.map((r) => (
              <section key={r.title} className="mb-10">
                <h2 className="text-2xl font-black mb-4">{r.title}</h2>
                <p className="leading-relaxed">{r.text}</p>
              </section>
            ))}
            <section id="corrections" className="mb-10">
              <h2 className="text-2xl font-black mb-4">Corrections</h2>
              <p className="leading-relaxed">
                If you spot a mistake, email <a href="mailto:info@settleloans.in" className="text-[#1F5EFF]">info@settleloans.in</a> with the page address and what is wrong. We check every report and update the page, and its updated date, when the report is correct.
              </p>
            </section>
            <p className="text-sm text-[#747474] border-t border-[#DEDEDE] pt-6">
              Policy effective 10 December 2026. See also <Link href="/about" className="text-[#1F5EFF]">About SettleLoans</Link>.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
