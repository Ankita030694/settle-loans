import { Metadata } from 'next';
import HdfcPersonalLoanSettlementClient from './HdfcPersonalLoanSettlementClient';

export const metadata: Metadata = {
  title: 'HDFC Personal Loan Settlement: OTS Rules, Haircut Formula & Legal Process (2026)',
  description: 'Exhaustive guide to HDFC Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense.',
  keywords: [
    'hdfc bank personal loan settlement process',
    'hdfc personal loan settlement',
    'hdfc bank ots policy',
    'how to settle hdfc personal loan',
    'hdfc loan settlement letter format',
    'hdfc recovery agent harassment',
    'hdfc credit card settlement process',
    'hdfc loan settlement percentage',
    'hdfc personal loan npa settlement',
    'hdfc one time settlement process',
    'hdfc lok adalat settlement personal loan',
    'hdfc bank no dues certificate after settlement',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/hdfc-personal-loan-settlement',
  },
  openGraph: {
    title: 'HDFC Personal Loan Settlement Guide | SettleLoans',
    description: 'Exhaustive guide to HDFC Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense.',
    url: 'https://www.settleloans.in/loan-settlement/hdfc-bank',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/hdfc-personal-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: 'HDFC Personal Loan Settlement Process and OTS Haircut Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HDFC Personal Loan Settlement Guide | SettleLoans',
    description: 'Technical and legal manual for settling defaulted HDFC Bank personal loans and credit cards under RBI Compromise Settlement frameworks.',
    images: ['https://www.settleloans.in/images/infographics/hdfc-personal-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/hdfc-personal-loan-settlement#webpage",
      "url": "https://www.settleloans.in/hdfc-personal-loan-settlement",
      "name": "HDFC Personal Loan Settlement: OTS Rules, Haircut Formula & Legal Process (2026)",
      "description": "Exhaustive guide to HDFC Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense, and how to negotiate up to 60% haircut under RBI rules.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/hdfc-personal-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/hdfc-personal-loan-settlement#breadcrumb",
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
          "name": "HDFC Personal Loan Settlement",
          "item": "https://www.settleloans.in/loan-settlement/hdfc-bank"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/hdfc-personal-loan-settlement#article",
      "headline": "HDFC Personal Loan Settlement: OTS Rules, Haircut Formula & Legal Process",
      "description": "A comprehensive guide on negotiating One-Time Settlements (OTS) with HDFC Bank for personal loans and credit cards, navigating internal provisioning policies, and safeguarding against recovery harassment.",
      "image": "https://www.settleloans.in/images/infographics/hdfc-personal-loan-settlement.jpg",
      "datePublished": "2026-08-21",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/hdfc-personal-loan-settlement#webpage"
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
      <HdfcPersonalLoanSettlementClient />
    </>
  );
}
