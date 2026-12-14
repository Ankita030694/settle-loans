import { Metadata } from 'next';
import CannotPayPersonalLoanEmiClient from './CannotPayPersonalLoanEmiClient';

export const metadata: Metadata = {
  title: 'I Cannot Pay My Personal Loan EMI: What Should I Do? (2026 Relief Guide)',
  description: 'Cannot pay your personal loan EMI? Discover immediate 24-hour crisis steps, RBI borrower protection rules, legal notice defense, and how to settle or restructure safely.',
  alternates: {
    canonical: 'https://www.settleloans.in/cannot-pay-personal-loan-emi',
  },
  openGraph: {
    title: 'Cannot Pay Personal Loan EMI? Relief Guide | SettleLoans',
    description: 'Cannot pay your personal loan EMI? Discover immediate 24-hour crisis steps, RBI borrower protection rules, legal notice defense.',
    url: 'https://www.settleloans.in/cannot-pay-personal-loan-emi',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/cannot-pay-personal-loan-emi.jpg',
        width: 1200,
        height: 630,
        alt: 'I Cannot Pay My Personal Loan EMI Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cannot Pay Personal Loan EMI? Immediate Legal Action Guide',
    description: 'Practical emergency steps, RBI anti-harassment rules, moratorium options, and legal debt settlement strategies for distressed borrowers in India.',
    images: ['https://www.settleloans.in/images/infographics/cannot-pay-personal-loan-emi.jpg'],
  },
  keywords: [
    'i cannot pay my personal loan emi what should i do',
    'cannot pay personal loan emi',
    'missed personal loan emi consequences',
    'what happens if i fail to pay personal loan in india',
    'personal loan default rbi guidelines',
    'stop bank recovery agent harassment',
    'personal loan emi bounce charges',
    'personal loan restructuring process',
    'one time settlement personal loan',
    'can police arrest for personal loan default'
  ],
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/cannot-pay-personal-loan-emi#webpage",
      "url": "https://www.settleloans.in/cannot-pay-personal-loan-emi",
      "name": "I Cannot Pay My Personal Loan EMI: What Should I Do? (2026 Relief Guide)",
      "description": "Cannot pay your personal loan EMI? Discover immediate 24-hour crisis steps, RBI borrower protection rules, legal notice defense, and how to settle or restructure safely.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/cannot-pay-personal-loan-emi#breadcrumb"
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
      "@id": "https://www.settleloans.in/cannot-pay-personal-loan-emi#breadcrumb",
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
          "name": "Cannot Pay Personal Loan EMI",
          "item": "https://www.settleloans.in/cannot-pay-personal-loan-emi"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/cannot-pay-personal-loan-emi#article",
      "headline": "I Cannot Pay My Personal Loan EMI: Immediate Emergency Steps, Legal Rights & Relief Options",
      "description": "An exhaustive, legally validated guide for Indian borrowers who cannot pay their personal loan EMI due to job loss, medical crisis, or financial distress. Covers RBI borrower protections, moratorium requests, restructuring, recovery defense, and one-time debt settlement.",
      "image": "https://www.settleloans.in/images/infographics/cannot-pay-personal-loan-emi.jpg",
      "datePublished": "2026-08-19",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/cannot-pay-personal-loan-emi#webpage"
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
      <CannotPayPersonalLoanEmiClient />
    </>
  );
}
