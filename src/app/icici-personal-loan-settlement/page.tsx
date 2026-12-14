import { Metadata } from 'next';
import IciciPersonalLoanSettlementClient from './IciciPersonalLoanSettlementClient';

export const metadata: Metadata = {
  title: 'ICICI Personal Loan Settlement: OTS Rules, Haircut Formula & Process (2026)',
  description: 'Exhaustive guide to ICICI Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense.',
  keywords: [
    'icici bank loan settlement process',
    'icici personal loan settlement',
    'icici bank ots policy',
    'how to settle icici personal loan',
    'icici loan settlement letter format',
    'icici recovery agent harassment',
    'icici credit card settlement process',
    'icici loan settlement percentage',
    'icici personal loan npa settlement',
    'icici one time settlement process',
    'icici lok adalat settlement personal loan',
    'icici bank no dues certificate after settlement',
    'icici central settlement desk contact',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/icici-personal-loan-settlement',
  },
  openGraph: {
    title: 'ICICI Personal Loan Settlement Guide | SettleLoans',
    description: 'Exhaustive guide to ICICI Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense.',
    url: 'https://www.settleloans.in/loan-settlement/icici-bank',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/icici-personal-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: 'ICICI Personal Loan Settlement Process and OTS Haircut Blueprint',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ICICI Personal Loan Settlement Guide | SettleLoans',
    description: 'Technical and legal manual for settling defaulted ICICI Bank personal loans and credit cards under RBI Compromise Settlement frameworks.',
    images: ['https://www.settleloans.in/images/infographics/icici-personal-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/icici-personal-loan-settlement#webpage",
      "url": "https://www.settleloans.in/icici-personal-loan-settlement",
      "name": "ICICI Personal Loan Settlement: OTS Rules, Haircut Formula & Process (2026)",
      "description": "Exhaustive guide to ICICI Bank personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, recovery agent defense, and how to negotiate up to 60% haircut under RBI rules.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/icici-personal-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/icici-personal-loan-settlement#breadcrumb",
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
          "name": "ICICI Personal Loan Settlement",
          "item": "https://www.settleloans.in/loan-settlement/icici-bank"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/icici-personal-loan-settlement#article",
      "headline": "ICICI Personal Loan Settlement: OTS Rules, Haircut Formula & Process",
      "description": "A comprehensive guide on negotiating One-Time Settlements (OTS) with ICICI Bank for personal loans and credit cards, navigating internal provisioning policies, and safeguarding against recovery harassment.",
      "image": "https://www.settleloans.in/images/infographics/icici-personal-loan-settlement.jpg",
      "datePublished": "2026-08-21",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/icici-personal-loan-settlement#webpage"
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
      <IciciPersonalLoanSettlementClient />
    </>
  );
}
