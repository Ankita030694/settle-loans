import { Metadata } from 'next';
import SbiPersonalLoanSettlementClient from './SbiPersonalLoanSettlementClient';

export const metadata: Metadata = {
  title: 'SBI Personal Loan Settlement: OTS Rules, Rin Samadhan Scheme & Lok Adalat (2026)',
  description: 'Exhaustive guide to State Bank of India (SBI) personal loan settlement. Understand PSU OTS policies, Rin Samadhan scheme, SARB escalation.',
  keywords: [
    'sbi personal loan settlement online',
    'sbi personal loan settlement',
    'sbi rin samadhan scheme',
    'sbi ots policy personal loan',
    'how to settle sbi personal loan',
    'sbi loan settlement percentage',
    'sbi sarb branch loan settlement',
    'sbi lok adalat settlement personal loan',
    'sbi xpress credit loan default settlement',
    'sbi loan settlement no dues certificate',
    'sbi recovery agent rules',
    'state bank of india one time settlement process',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/sbi-personal-loan-settlement',
  },
  openGraph: {
    title: 'SBI Personal Loan Settlement Guide | SettleLoans',
    description: 'Exhaustive guide to State Bank of India (SBI) personal loan settlement. Understand PSU OTS policies, Rin Samadhan scheme, SARB escalation.',
    url: 'https://www.settleloans.in/loan-settlement/sbi',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/sbi-personal-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: 'State Bank of India (SBI) Personal Loan Settlement Process and OTS Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SBI Personal Loan Settlement Guide | SettleLoans',
    description: 'Exhaustive guide to State Bank of India (SBI) personal loan settlement. Understand PSU OTS policies, Rin Samadhan scheme, SARB escalation.',
    images: ['https://www.settleloans.in/images/infographics/sbi-personal-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/sbi-personal-loan-settlement#webpage",
      "url": "https://www.settleloans.in/sbi-personal-loan-settlement",
      "name": "SBI Personal Loan Settlement: OTS Rules, Rin Samadhan Scheme & Lok Adalat (2026)",
      "description": "Exhaustive guide to State Bank of India (SBI) personal loan settlement. Understand PSU OTS policies, Rin Samadhan scheme, SARB escalation, Lok Adalat compromise, and legal defense under RBI rules.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/sbi-personal-loan-settlement#breadcrumb"
      },
      "inLanguage": "en-IN",
      "isPartOf": {
        "@type": "WebSite",
        "@id": "https://www.settleloans.in/#website",
        "name": "SettleLoans",
        "url": "https://www.settleloans.in"
      }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.settleloans.in/sbi-personal-loan-settlement#breadcrumb",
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
          "name": "SBI Personal Loan Settlement",
          "item": "https://www.settleloans.in/loan-settlement/sbi"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/sbi-personal-loan-settlement#article",
      "headline": "SBI Personal Loan Settlement: OTS Rules, Rin Samadhan Scheme & Lok Adalat",
      "description": "A comprehensive guide on negotiating One-Time Settlements (OTS) with State Bank of India (SBI) for personal loans and Xpress Credit, navigating PSU Rin Samadhan schemes, SARB branch transfers, and Lok Adalat conciliation.",
      "image": "https://www.settleloans.in/images/infographics/sbi-personal-loan-settlement.jpg",
      "datePublished": "2026-08-21",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/sbi-personal-loan-settlement#webpage"
      },
      "author": { "@type": "Person", "@id": "https://www.settleloans.in/authors/ashish-jhangra#person", "name": "Ashish Jhangra", "url": "https://www.settleloans.in/authors/ashish-jhangra" },
      "publisher": { "@type": "Organization", "@id": "https://www.settleloans.in/#organization", "name": "SettleLoans", "url": "https://www.settleloans.in", "logo": { "@type": "ImageObject", "url": "https://www.settleloans.in/logo/logo1.png", "width": 192, "height": 192 } }
    },
    { "@type": "Organization", "@id": "https://www.settleloans.in/#organization", "name": "SettleLoans", "url": "https://www.settleloans.in", "logo": { "@type": "ImageObject", "url": "https://www.settleloans.in/logo/logo1.png", "width": 192, "height": 192 } }
  ]
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <SbiPersonalLoanSettlementClient />
    </>
  );
}
