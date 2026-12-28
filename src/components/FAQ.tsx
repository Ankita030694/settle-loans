import React from 'react';

/*
 * The answers open and close with the browser's own <details>, so this block needs no JavaScript and no
 * animation library (it used to load framer-motion for a height animation). Same questions, answers and
 * FAQPage data as before. "Request help" now goes to the help form at the top of the page.
 */

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items?: FAQItem[];
  title?: string;
  description?: string;
}

const defaultFaqs = [
  {
    question: "What types of loans can SettleLoans help with?",
    answer: "We specialize in settling unsecured loans such as personal loans, credit card debts, and business loans. We also provide legal representation for dealing with digital lending apps and NBFC loans."
  },
  {
    question: "How long does the settlement process usually take?",
    answer: "The timeline typically ranges from 3 to 12 months, depending on the number of creditors, the outstanding amount, and the talks phase with the lenders."
  },
  {
    question: "Will recovery calls stop once I start the process?",
    answer: "Yes. Once you enroll, we provide a legal shield by filing formal RBI complaints against abusive lenders and diverting recovery calls to our legal team."
  },
  {
    question: "Is SettleLoans a bank or financial institution?",
    answer: "No, SettleLoans is a professional debt settlement and legal advisory firm. We represent borrowers to negotiate with banks and NBFCs for a legal and final settlement of their debts."
  }
];

const FAQ: React.FC<FAQProps> = ({
  items = defaultFaqs,
  title = "Frequently Asked Questions",
  description = "Clear answers to help you understand our process, pricing, and what to expect at every step."
}) => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": items.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section id="faq" className="cv-auto scroll-mt-24 bg-[#F3F7FF] py-14 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-20">

          {/* Left Column */}
          <div className="space-y-5 lg:w-[45%]">
            <h3 className="text-[34px] font-black leading-[1.05] tracking-tight text-[#0A2540] sm:text-5xl lg:text-[56px]">
              {title.split(' ').map((word, i) => (
                <React.Fragment key={i}>
                  {word}{' '}
                  {i === 1 && <br className="hidden md:block" />}
                </React.Fragment>
              ))}
            </h3>
            <p className="max-w-md text-[17px] leading-relaxed text-[#0A2540]/75 md:text-xl">
              {description}
            </p>

            <a
              href="#get-help-start"
              className="inline-flex h-[52px] items-center justify-center rounded-full bg-[#1F5EFF] px-8 text-[17px] font-bold text-white transition-colors duration-150 hover:bg-[#1648CC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30"
            >
              Request help
            </a>
          </div>

          {/* Right Column (Accordion) */}
          <div className="w-full space-y-3 lg:w-[55%]">
            {items.map((faq, index) => (
              <details
                key={index}
                name="faq"
                open={index === 0}
                className="group rounded-2xl border border-[#C7D9FF] bg-white open:border-[#1F5EFF]"
              >
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 text-[#0A2540] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/30 sm:px-7 [&::-webkit-details-marker]:hidden">
                  <span className="text-[17px] font-bold leading-snug md:text-xl">
                    {faq.question}
                  </span>
                  <svg className="shrink-0 text-[#1F5EFF] transition-transform duration-150 group-open:rotate-90" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <div className="px-5 pb-5 text-[16px] leading-relaxed text-[#0A2540]/80 sm:px-7 md:text-[17px]">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default FAQ;
