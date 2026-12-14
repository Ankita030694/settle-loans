import type { Metadata } from "next";
import Link from "next/link";
import TableOfContents from "@/components/TableOfContents";
import LoanSettlementAssessmentFunnel from "@/components/LoanSettlementAssessmentFunnel";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Can Recovery Agents Shame Defaulters on Social Media or WhatsApp?",
  description: "Learn your legal rights if recovery agents threaten to post your loan default on Facebook, LinkedIn, or your housing society WhatsApp group. Fight defamation today.",
  alternates: {
    canonical: "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups",
  },
};

export default function SocialMediaShamingDefensePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#webpage",
        "url": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups",
        "name": "Can Recovery Agents Shame Defaulters on Social Media or WhatsApp?",
        "description": "A strong legal guide addressing extreme cyber-harassment and social shaming tactics by loan recovery agents. Learn how to file an FIR and defamation suit.",
        "breadcrumb": { "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#breadcrumb" },
        "inLanguage": "en-IN"
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://www.settleloans.in"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Recovery Agents Social Media Shaming",
            "item": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups"
          }
        ]
      },
      {
        "@type": "Article",
        "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#article",
        "headline": "Can Recovery Agents Shame Defaulters on Social Media or Society WhatsApp Groups?",
        "description": "Understand the Supreme Court's stance on a borrower's right to privacy and how to fight defamation by loan recovery agents.",
        "author": { "@type": "Organization", "@id": "https://www.settleloans.in/#organization", "name": "SettleLoans", "url": "https://www.settleloans.in", "logo": { "@type": "ImageObject", "url": "https://www.settleloans.in/logo/logo1.png", "width": 192, "height": 192 } },
        "publisher": { "@type": "Organization", "@id": "https://www.settleloans.in/#organization", "name": "SettleLoans", "url": "https://www.settleloans.in", "logo": { "@type": "ImageObject", "url": "https://www.settleloans.in/logo/logo1.png", "width": 192, "height": 192 } },
        "datePublished": "2026-07-22",
        "dateModified": "2026-12-10",
        "mainEntityOfPage": { "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#webpage" }, "image": "https://www.settleloans.in/og-image.jpg"
      },
      {
        "@type": "FAQPage",
        "@id": "https://www.settleloans.in/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Can recovery agents post my photo on Facebook?",
            "acceptedAnswer": { "@type": "Answer", "text": "No. Posting a defaulter's photo on Facebook or any social media platform is a gross violation of privacy and constitutes cyberbullying and defamation." }
          },
          {
            "@type": "Question",
            "name": "What can I do if a bank shames me in a society WhatsApp group?",
            "acceptedAnswer": { "@type": "Answer", "text": "You can immediately file a cybercrime FIR against the agents and send a legal notice to the bank for defamation and breach of data privacy." }
          },
          {
            "@type": "Question",
            "name": "Do borrowers have a right to privacy?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes, the Supreme Court of India recognizes the Right to Privacy as a fundamental right under Article 21. Defaulting on a civil loan does not strip you of this right." }
          },
          {
            "@type": "Question",
            "name": "Can I claim damages for defamation by loan recovery agents?",
            "acceptedAnswer": { "@type": "Answer", "text": "Absolutely. If agents publicly disclose your debt to third parties or on social media, you can file a civil suit for heavy damages against both the agency and the bank." }
          },
          {
            "@type": "Question",
            "name": "How do I stop recovery agents from threatening my reputation?",
            "acceptedAnswer": { "@type": "Answer", "text": "Send a strong legal notice through an advocate referencing RBI guidelines and Supreme Court judgments to immediately halt their illegal tactics." }
          },
          {
            "@type": "Question",
            "name": "Are banks liable for the actions of their recovery agents?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes. The RBI has strictly stated that banks are vicariously liable for the actions of their recovery agents. You can drag the bank's management to court." }
          },
          {
            "@type": "Question",
            "name": "Can I complain to the RBI about WhatsApp shaming?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes, you can file a complaint with the RBI Ombudsman, attaching screenshots of the WhatsApp messages or social media posts as evidence of severe harassment." }
          },
          {
            "@type": "Question",
            "name": "Is sharing my loan details with my neighbors illegal?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes. A loan agreement is a confidential contract between you and the lender. Disclosing this to neighbors or society members breaches data confidentiality laws." }
          },
          {
            "@type": "Question",
            "name": "What laws apply against social media harassment by agents?",
            "acceptedAnswer": { "@type": "Answer", "text": "Sections 356(1)/356(2) BNS (formerly Sections 499/500 of the IPC) (Defamation), Section 503 (Criminal Intimidation), and various sections of the Information Technology (IT) Act apply to cyber-harassment." }
          },
          {
            "@type": "Question",
            "name": "Should I pay the EMI if they delete the post?",
            "acceptedAnswer": { "@type": "Answer", "text": "Do not succumb to extortion. Seek legal counsel first. Once they commit a crime like defamation, you have the upper hand to negotiate or file a counter-suit." }
          }
        ]
      }
    ]
  };

  const tocItems = [
    { id: "the-new-low", title: "The New Low: Cyber-Harassment" },
    { id: "right-to-privacy", title: "The Supreme Court & Right to Privacy" },
    { id: "is-it-legal", title: "Is Public Shaming Legal?" },
    { id: "immediate-actions", title: "Immediate Actions to Take" },
    { id: "rbi-guidelines", title: "RBI Guidelines on Defamation" },
    { id: "claiming-damages", title: "How to Claim Damages from Banks" },
    { id: "faqs", title: "Frequently Asked Questions" }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow w-full bg-white selection:bg-[#1F5EFF] selection:text-white" style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Hero Section */}
        <section className="w-full bg-[#2E2E2E] pt-16 pb-8 md:pt-24 md:pb-12 px-4 md:px-8 lg:px-16 relative overflow-hidden">
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <span className="inline-block py-1.5 px-4 rounded-full bg-[#1F5EFF]/10 text-[#1F5EFF] text-sm font-bold mb-6 tracking-wider uppercase">
              Legal Defense Guide
            </span>
            <h1 className="text-3xl md:text-6xl lg:text-7xl font-black text-[#DEDEDE] mb-8 leading-[1.1] tracking-tight">
              Can Recovery Agents Shame Defaulters on <span className="text-[#1F5EFF]">Social Media & WhatsApp?</span>
            </h1>
<p className="mt-3 text-sm opacity-80 text-[#DEDEDE]" data-byline="true">By <a href="/editorial-policy" className="underline underline-offset-2">the SettleLoans team</a> · Updated <time dateTime="2026-12-10">10 December 2026</time></p>
            <p className="text-base md:text-2xl text-[#DEDEDE]/80 mb-10 max-w-3xl mx-auto leading-[1.3] font-normal">
              A strong legal guide addressing extreme cyber-harassment and social shaming tactics. Stop public defamation and claim heavy damages from banks.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/contact" className="w-full sm:w-auto inline-flex items-center justify-center bg-[#1F5EFF] text-white font-bold py-4 px-10 rounded-[10px] hover:scale-105 transition-all duration-300 text-lg shadow-lg">
                Consult an Expert DRT Lawyer
              </Link>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <div className="w-full bg-white border-b border-[#DEDEDE] overflow-x-auto whitespace-nowrap scrollbar-hide">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-xs md:text-sm text-[#747474]">
                <li><Link href="/" className="hover:text-[#1F5EFF] transition-colors">Home</Link></li>
                <li><span className="text-gray-300">/</span></li>
                <li className="font-bold text-[#2E2E2E]">Recovery Agents Social Media Shaming</li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="w-full mx-auto px-4 md:px-8 lg:px-12 py-16 flex flex-col lg:flex-row gap-12 relative text-[var(--color-text-body)]">

          {/* Left Column: TOC */}
          <aside className="hidden lg:block w-1/5 min-w-[240px]">
            <div className="sticky top-24">
              <TableOfContents items={tocItems} />
            </div>
          </aside>

          {/* Middle Column: Content */}
          <article className="w-full lg:w-3/5 flex-1 max-w-none font-sans text-[var(--color-text-body)]">

            <section id="the-new-low" className="scroll-mt-32 mb-16">
              <div className="bg-white rounded-2xl p-8 border border-[#DEDEDE] shadow-sm relative overflow-hidden">
                <h2 className="text-3xl md:text-5xl font-black text-[#2E2E2E] mb-6">
                  The New Low: Cyber-Harassment
                </h2>
                <p className="text-lg leading-relaxed mb-6">
                  In recent years, predatory loan apps, NBFCs, and aggressive bank recovery agents have stooped to a new low: <strong>cyber-harassment and social shaming</strong>. When a borrower misses an EMI, agents no longer just make threatening phone calls; they weaponize the borrower's social reputation.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Agents are increasingly using illegal tactics such as morphing photos, creating fake profiles, and declaring borrowers as "thieves" or "frauds." Even worse is a bank shaming defaulters in a society WhatsApp group or directly messaging their LinkedIn connections.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  These tactics are not just unethical—they are severe criminal offenses. Extorting money by ruining someone's public image crosses the line from a civil dispute over a loan default into the realm of criminal defamation and cybercrime.
                </p>
              </div>
            </section>

            <section id="right-to-privacy" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                The Supreme Court & Right to Privacy
              </h2>
              <p className="text-lg leading-relaxed mb-6">
                Many borrowers falsely believe that defaulting on a loan strips them of their basic rights. This is fundamentally untrue. The Indian legal system strongly protects the dignity of every citizen.
              </p>

              <div className="grid md:grid-cols-2 gap-6 my-8">
                <div className="bg-[#f8faff] p-6 rounded-xl border border-[#DEDEDE]">
                  <h3 className="font-black text-[#1F5EFF] text-lg mb-3">Fundamental Right (Article 21)</h3>
                  <p className="text-gray-700 leading-relaxed">
                    In the landmark <em>Puttaswamy</em> judgment, the Supreme Court of India declared the Right to Privacy as an intrinsic part of the Right to Life and Personal Liberty under Article 21 of the Constitution.
                  </p>
                </div>
                <div className="bg-[#f8faff] p-6 rounded-xl border border-[#DEDEDE]">
                  <h4 className="font-black text-[#1F5EFF] text-lg mb-3">Confidentiality of Debt</h4>
                  <p className="text-gray-700 leading-relaxed">
                    A loan is a confidential, civil contract between the lender and the borrower. The bank has no legal right to publicly broadcast your financial status to your neighbors, relatives, or social media followers.
                  </p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-2xl mb-8 border border-gray-200">
                <p className="text-gray-800 text-lg leading-relaxed">
                  <strong>The Core Principle:</strong> While banks have the right to recover their dues, they must use established legal channels (like Civil Courts or DRT). Using social humiliation as a tool for recovery is entirely unlawful and actionable in court.
                </p>
              </div>
            </section>

            <LoanSettlementAssessmentFunnel />

            <section id="is-it-legal" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                Is Public Shaming Legal? (Spoiler: No)
              </h2>
              <p className="text-lg leading-relaxed mb-6">
                If a recovery agent posted my photo on Facebook or messaged my housing society WhatsApp group, they have committed multiple criminal offenses. Here is exactly why their actions are illegal:
              </p>

              <div className="bg-blue-50 border-l-8 border-[#1F5EFF] p-8 rounded-r-2xl mb-8">
                <h3 className="text-xl font-black text-[#1F5EFF] mb-4">Criminal Defamation & IT Act Violations</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-[#1F5EFF] flex-shrink-0"></div>
                    <span className="text-blue-900"><strong>Sections 356(1) & 356(2) BNS (formerly Section 499 & 500 IPC):</strong> Making or publishing any imputation concerning a person intending to harm their reputation constitutes defamation, punishable with imprisonment.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-[#1F5EFF] flex-shrink-0"></div>
                    <span className="text-blue-900"><strong>Section 351(1) BNS (formerly Section 503 IPC):</strong> Threatening someone with injury to their reputation to force them to pay money is Criminal Intimidation.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-[#1F5EFF] flex-shrink-0"></div>
                    <span className="text-blue-900"><strong>Section 66E IT Act:</strong> Capturing, publishing, or transmitting images of a private area or invading a person's privacy electronically is a severe cybercrime.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-red-50 p-6 rounded-xl border border-red-100 mb-8">
                <h4 className="text-xl font-black text-red-700 mb-3">Extortion under Section 308(1) BNS (formerly Section 383 IPC)</h4>
                <p className="text-red-900 leading-relaxed">
                  When agents threaten to post your details online <em>unless</em> you pay them immediately, they are committing extortion. This is a severe criminal offense where the police are mandated to act swiftly against the perpetrators.
                </p>
              </div>
            </section>

            <section id="immediate-actions" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                Immediate Actions to Take
              </h2>
              <p className="text-lg leading-relaxed mb-6">
                Do not panic, and do not pay them under pressure. Paying them validates their extortion tactics. Instead, fight back using the legal system.
              </p>

              <div className="space-y-12">
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#1F5EFF] text-white flex items-center justify-center font-black text-xl shadow-lg">1</div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#2E2E2E] mb-2">Preserve All Evidence</h3>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Before doing anything else, take screenshots of the WhatsApp messages, Facebook posts, or LinkedIn comments. Record all phone calls where they threaten to defame you. This evidence is crucial for your police complaint and legal notice.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#1F5EFF] text-white flex items-center justify-center font-black text-xl shadow-lg">2</div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#2E2E2E] mb-2">File a Cybercrime FIR</h3>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Report the incident immediately on the National Cyber Crime Reporting Portal (cybercrime.gov.in) or visit your local police station to file an FIR against the recovery agents for extortion, defamation, and IT Act violations.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#1F5EFF] text-white flex items-center justify-center font-black text-xl shadow-lg">3</div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#2E2E2E] mb-2">Send a Legal Notice for Defamation</h3>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Hire a specialized lawyer to draft a stern legal notice addressed directly to the Bank's CEO, Nodal Officer, and the Recovery Agency. Demand the immediate takedown of the posts and claim heavy compensation for mental agony and loss of reputation.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section id="rbi-guidelines" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                RBI Guidelines on Defamation & Harassment
              </h2>
              <p className="text-lg leading-relaxed mb-6">
                The Reserve Bank of India (RBI) is extremely strict regarding recovery practices. They have repeatedly issued circulars warning banks against employing 'musclemen' or resorting to humiliation tactics.
              </p>
              <div className="bg-white p-8 border border-[#DEDEDE] rounded-2xl shadow-sm mb-8">
                <h3 className="text-xl font-bold mb-4 text-[#2E2E2E] underline">Vicarious Liability of Banks</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  A common excuse by banks is that they are not responsible for the actions of third-party recovery agencies. The RBI has completely rejected this. Banks are <strong>vicariously liable</strong> for any illegal acts committed by the recovery agents they hire.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  If you complain to the RBI Ombudsman with proof of social media shaming, the RBI can impose hefty fines on the bank, force them to fire the agency, and compel the bank to compensate you for the harassment.
                </p>
              </div>
            </section>

            <section id="claiming-damages" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                How to Claim Damages from Banks
              </h2>
              <div className="bg-gray-50 p-8 rounded-2xl mb-8 border border-gray-200">
                <p className="text-lg leading-relaxed mb-6 text-gray-800">
                  When a bank destroys your reputation, you don't just have to defend yourself—you can go on the offensive. Here is how:
                </p>
                <ul className="space-y-4">
                  <li className="flex items-center gap-4">
                    <span className="w-2 h-2 rounded-full bg-[#1F5EFF]"></span>
                    <span className="text-lg text-gray-800"><strong>Civil Suit for Defamation:</strong> File a civil suit in the district court claiming monetary damages against the bank for ruining your social standing.</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <span className="w-2 h-2 rounded-full bg-[#1F5EFF]"></span>
                    <span className="text-lg text-gray-800"><strong>Consumer Court:</strong> Approach the Consumer Disputes Redressal Commission for 'deficiency of service' and 'unfair trade practices'.</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <span className="w-2 h-2 rounded-full bg-[#1F5EFF]"></span>
                    <span className="text-lg text-gray-800"><strong>Negotiating Loan Closure:</strong> Banks absolutely hate PR nightmares and RBI penalties. Often, a strong defamation notice forces the bank to quietly waive off the entire loan or settle for a fraction of the amount to make the issue disappear.</span>
                  </li>
                </ul>
              </div>
            </section>

            

            <section id="faqs" className="scroll-mt-32 mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-[#2E2E2E] mb-6">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {((jsonLd["@graph"].find((item: any) => item["@type"] === "FAQPage") as any)?.mainEntity || []).map((faq: { name: string; acceptedAnswer: { text: string } }, index: number) => (
                  <div key={index} className="bg-white border border-[#DEDEDE] rounded-xl p-6 hover:shadow-md transition-shadow">
                    <h3 className="text-xl font-bold text-[#2E2E2E] mb-3">{faq.name}</h3>
                    <p className="text-gray-700 leading-relaxed">{faq.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="bg-[#2E2E2E] text-white p-12 rounded-[40px] text-center mt-24 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[#1F5EFF] opacity-0 group-hover:opacity-5 transition-opacity"></div>
              <h3 className="text-3xl font-black mb-6 relative z-10">Stop the Public Defamation Now</h3>
              <p className="text-xl opacity-90 mb-8 relative z-10 max-w-2xl mx-auto">
                Are recovery agents threatening to post about your loan default in your housing society's WhatsApp group or on social media? Stop the public defamation. Let our lawyers send an immediate legal notice.
              </p>
              <Link href="/contact" className="inline-block bg-[#1F5EFF] text-white font-bold py-4 px-10 rounded-xl hover:scale-105 transition-transform shadow-xl relative z-10">
                Get Legal Help Now
              </Link>
            </div>
            
            <div className="mt-16 pt-8 border-t border-gray-100 text-center">
              <p className="text-gray-400 text-sm italic">
                Disclaimer: The legal information provided is for educational purposes and should not be construed as formal legal advice. Always consult with a practicing advocate regarding specific facts of your harassment case. Results depend on individual case facts.
              </p>
            </div>

          </article>

          {/* Right Column: Context Cards */}
          <aside className="hidden lg:block w-1/5 min-w-[240px]">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#2E2E2E] rounded-3xl p-8 text-center text-white border border-white/10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#1F5EFF]/20 rounded-bl-full group-hover:scale-150 transition-transform"></div>
                <div className="text-xl font-black mb-4 relative z-10">Facing Cyber-Harassment?</div>
                <p className="text-sm opacity-90 mb-6 relative z-10">
                  Do not let them ruin your reputation. Take immediate legal action against the bank.
                </p>
                <Link href="/contact" className="inline-block bg-[#1F5EFF] w-full py-3 rounded-lg font-bold text-sm hover:bg-blue-600 transition-colors relative z-10">
                  Consult a Lawyer
                </Link>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-[#DEDEDE] shadow-sm">
                <div className="text-sm font-black uppercase tracking-widest text-gray-400 border-b pb-4 mb-4">
                  Legal Resources
                </div>
                <ul className="space-y-3">
                  <li>
                    <Link href="/cyber-crime-complaint-illegal-loan-apps-blackmail" className="text-sm text-gray-600 hover:text-[#1F5EFF] flex items-center group">
                      <span className="w-1.5 h-1.5 bg-[#DEDEDE] group-hover:bg-[#1F5EFF] rounded-full mr-3 transition-colors"></span>
                      How to File a Cybercrime FIR
                    </Link>
                  </li>
                  <li>
                    <Link href="/rbi-rules-for-recovery-agents" className="text-sm text-gray-600 hover:text-[#1F5EFF] flex items-center group">
                      <span className="w-1.5 h-1.5 bg-[#DEDEDE] group-hover:bg-[#1F5EFF] rounded-full mr-3 transition-colors"></span>
                      RBI Guidelines on Harassment
                    </Link>
                  </li>
                  <li>
                    <Link href="/recording-recovery-agent-calls-legal-evidence" className="text-sm text-gray-600 hover:text-[#1F5EFF] flex items-center group">
                      <span className="w-1.5 h-1.5 bg-[#DEDEDE] group-hover:bg-[#1F5EFF] rounded-full mr-3 transition-colors"></span>
                      Supreme Court on Privacy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}
