import type { Metadata } from "next";
import Hero from "@/components/Hero";
import SettlementLetters from "@/components/SettlementLetters";
import ProcessSection from "@/components/ProcessSection";
import Services from "@/components/Services";
import BankGrid from "@/components/BankGrid";
import FAQ from "@/components/FAQ";
import HelpStarter from "@/components/help/HelpStarter";
import StickyHelpBar from "@/components/help/StickyHelpBar";
import AppDownloadBanner from "@/components/AppDownloadBanner";

export const metadata: Metadata = {
  title: "Loan Settlement & Debt Relief Services | SettleLoans",
  description:
    "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
  alternates: {
    canonical: "https://www.settleloans.in/",
  },
  openGraph: {
    title: "Loan Settlement & Debt Relief Services | SettleLoans",
    description:
      "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
    url: "https://www.settleloans.in/",
    siteName: "SettleLoans",
    type: "website",
    images: [{ url: "https://www.settleloans.in/og-image.jpg", width: 1200, height: 630, alt: "SettleLoans" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://www.settleloans.in/twitter-image.jpg"],
    title: "Loan Settlement & Debt Relief Services | SettleLoans",
    description:
      "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
  },
};

const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.settleloans.in/#website",
  "url": "https://www.settleloans.in/",
  "name": "SettleLoans",
  "inLanguage": "en-IN",
  "publisher": { "@id": "https://www.settleloans.in/#organization" }
};

/*
 * Home (owner, 2026-12-28 redesign). One way to ask for help on the whole page: the start of the help form,
 * in the hero and again at the end. Both save the same request that /get-help saves and then open it.
 * Order: hero + form, settlement letters, process, services, banks, FAQ, form again, Android app.
 */
export default function Home() {
  return (
    <main className="min-h-screen bg-white selection:bg-[#1F5EFF] selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />

      <div data-help-start="">
        <Hero />
      </div>
      <SettlementLetters />
      <ProcessSection />
      <Services />
      <BankGrid />
      <FAQ />

      <section className="cv-auto bg-[#2E2E2E] px-4 py-14 sm:px-6 md:py-20 lg:px-8" aria-label="Get free help">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-4 text-center lg:text-left">
            <p className="text-[30px] font-black leading-[1.1] text-[#F2F2F2] sm:text-4xl lg:text-5xl">Tell us your problem in a minute</p>
            <p className="text-[17px] leading-relaxed text-[#DEDEDE] md:text-xl">
              Tap a few pictures. No sign-in and no SMS code. We never ask for PAN, Aadhaar or a bank OTP.
            </p>
          </div>
          <div data-help-start="" className="mx-auto w-full max-w-[460px] lg:mx-0 lg:justify-self-end">
            <HelpStarter origin="home_bottom" askNeed />
          </div>
        </div>
      </section>

      {/* Link to the Android app on Google Play (owner, 2026-12-26). */}
      <div className="bg-white pt-14 md:pt-20">
        <AppDownloadBanner place="home" />
      </div>

      <StickyHelpBar />
    </main>
  );
}
