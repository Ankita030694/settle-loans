import type { Metadata } from "next";
import Hero from "@/components/Hero";
import SettlementLetters from "@/components/SettlementLetters";
import LoanSettlementAssessmentFunnel from "@/components/LoanSettlementAssessmentFunnel";
import ProcessSection from "@/components/ProcessSection";
import Services from "@/components/Services";
import BankGrid from "@/components/BankGrid";
import FAQ from "@/components/FAQ";
import ContactForm from "@/components/ContactForm";
import GetHelpBanner from "@/components/help/GetHelpBanner";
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

export default function Home() {
  return (
    <main className="min-h-screen relative overflow-hidden bg-[var(--background)] selection:bg-[var(--color-primary)] selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      
      {/* Premium Background Effects - Removed for Monochrome Theme */}
      <div className="absolute inset-0 z-0">
         {/* Clean White Background */}
      </div>

      <div className="relative z-10">
        <Hero />
        {/* Link to the new picture help form (owner, 2026-12-23). Nothing else on this page changed. */}
        <GetHelpBanner />
        <SettlementLetters />
        <LoanSettlementAssessmentFunnel variant="full" />
        <ProcessSection />
        <Services />
        <BankGrid />
        <FAQ/>
        {/* Link to the Android app on Google Play (owner, 2026-12-26). Nothing else on this page changed. */}
        <AppDownloadBanner place="home" />

        <ContactForm />

       
      </div>
    </main>
  );
}
