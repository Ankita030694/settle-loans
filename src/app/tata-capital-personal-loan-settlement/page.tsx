import { Metadata } from 'next';
import TataCapitalPersonalLoanSettlementClient from './TataCapitalPersonalLoanSettlementClient';

export const metadata: Metadata = {
  title: 'Tata Capital Personal Loan Settlement: OTS Rules, Bounce Charges & Legal Rights (2026)',
  description: 'Comprehensive guide to Tata Capital personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, NACH bounce defense.',
  keywords: [
    'tata capital loan settlement process',
    'tata capital personal loan settlement',
    'tata capital ots policy',
    'how to stop tata capital bounce charges',
    'tata capital recovery agent harassment',
    'tata capital section 25 legal notice',
    'tata capital loan settlement percentage',
    'tata capital dropline flexi loan settlement',
    'tata capital loan settlement letter format',
    'tata capital npa settlement process',
    'tata capital no dues certificate after settlement',
    'tata capital nodal officer escalation',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/tata-capital-personal-loan-settlement',
  },
  openGraph: {
    title: 'Tata Capital Personal Loan Settlement | SettleLoans',
    description: 'Comprehensive guide to Tata Capital personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, NACH bounce defense.',
    url: 'https://www.settleloans.in/tata-capital-personal-loan-settlement',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/tata-capital-personal-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: 'Tata Capital Personal Loan Settlement Process and OTS Haircut Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tata Capital Personal Loan Settlement | SettleLoans',
    description: 'Technical and legal manual for settling defaulted Tata Capital personal loans and consumer credit facilities under RBI Compromise Settlement frameworks.',
    images: ['https://www.settleloans.in/images/infographics/tata-capital-personal-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/tata-capital-personal-loan-settlement#webpage",
      "url": "https://www.settleloans.in/tata-capital-personal-loan-settlement",
      "name": "Tata Capital Personal Loan Settlement: OTS Rules, Bounce Charges & Legal Rights (2026)",
      "description": "Comprehensive guide to Tata Capital personal loan settlement. Understand internal OTS policies, NPA provisioning timelines, NACH bounce defense, and how to negotiate up to 60% haircut under RBI rules.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/tata-capital-personal-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/tata-capital-personal-loan-settlement#breadcrumb",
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
          "name": "Tata Capital Personal Loan Settlement",
          "item": "https://www.settleloans.in/tata-capital-personal-loan-settlement"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/tata-capital-personal-loan-settlement#article",
      "headline": "Tata Capital Personal Loan Settlement: OTS Rules, Bounce Charges & Legal Rights",
      "description": "A comprehensive strategic guide on negotiating One-Time Settlements (OTS) with Tata Capital Limited, navigating internal provisioning policies, halting NACH bounce fees, and safeguarding against recovery harassment.",
      "image": "https://www.settleloans.in/images/infographics/tata-capital-personal-loan-settlement.jpg",
      "datePublished": "2026-08-24",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/tata-capital-personal-loan-settlement#webpage"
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
      <TataCapitalPersonalLoanSettlementClient />
    </>
  );
}
