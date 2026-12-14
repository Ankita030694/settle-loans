import { Metadata } from 'next';
import WhatIsHaircutClient from './WhatIsHaircutClient';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: 'What Is a Haircut in Loan Settlement? Meaning, Formula & RBI Limits (2026)',
  description: 'Understand what a haircut means in loan settlement, how Indian banks calculate NPA write-off discounts, RBI compromise guidelines, and how to negotiate maximum debt reduction.',
  keywords: [
    'haircut meaning in loan settlement',
    'what is haircut in banking loan settlement',
    'loan settlement haircut percentage calculation',
    'rbi guidelines on haircut in loan settlement',
    'how much haircut can bank give in ots',
    'npa haircut formula in india',
    'compromise settlement haircut limits',
    'bank debt settlement discount percentage',
    'personal loan settlement haircut calculator',
    'doubtful npa provisioning haircut rbi',
    'how to negotiate loan haircut with bank',
    'one time settlement haircut rules 2026',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/what-is-haircut-in-loan-settlement',
  },
  openGraph: {
    title: 'What Is a Haircut in Loan Settlement? | SettleLoans',
    description: 'Understand what a haircut means in loan settlement, how Indian banks calculate NPA write-off discounts, RBI compromise guidelines.',
    url: 'https://www.settleloans.in/what-is-haircut-in-loan-settlement',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/what-is-haircut-in-loan-settlement.jpg',
        width: 1200,
        height: 630,
        alt: 'What Is a Haircut in Loan Settlement Guide and Infographic Blueprint',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What Is a Haircut in Loan Settlement? | SettleLoans',
    description: 'Learn what a debt haircut means in bank loan settlement, internal NPA provisioning rules, RBI compromise frameworks, and how waivers are negotiated.',
    images: ['https://www.settleloans.in/images/infographics/what-is-haircut-in-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/what-is-haircut-in-loan-settlement#webpage",
      "url": "https://www.settleloans.in/what-is-haircut-in-loan-settlement",
      "name": "What Is a Haircut in Loan Settlement? Meaning, Formula & RBI Limits (2026)",
      "description": "Understand what a haircut means in loan settlement, how Indian banks calculate NPA write-off discounts, RBI compromise guidelines, and how to negotiate maximum debt reduction.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/what-is-haircut-in-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/what-is-haircut-in-loan-settlement#breadcrumb",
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
          "name": "What Is Haircut in Loan Settlement",
          "item": "https://www.settleloans.in/what-is-haircut-in-loan-settlement"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/what-is-haircut-in-loan-settlement#article",
      "headline": "What Is a Haircut in Loan Settlement? Meaning, Calculation & RBI Guidelines",
      "description": "An exhaustive technical and legal manual explaining the concept of debt haircuts in Indian banking, NPA provisioning mechanics, RBI compromise settlement rules, and how to secure maximum debt reductions.",
      "image": "https://www.settleloans.in/images/infographics/what-is-haircut-in-loan-settlement.jpg",
      "datePublished": "2026-08-22",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/what-is-haircut-in-loan-settlement#webpage"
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
      <WhatIsHaircutClient />
    </>
  );
}
