import { Metadata } from 'next';
import Section138ChequeBounceLoanDefaultClient from './Section138ChequeBounceLoanDefaultClient';

export const metadata: Metadata = {
  title: 'Cheque Bounce Case for Personal Loan Default? Section 138 Defense & Settlement (2026)',
  description: 'Facing a Section 138 cheque bounce case for loan default? Discover legal defense against security cheque misuse and statutory notice replies.',
  alternates: {
    canonical: 'https://www.settleloans.in/section-138-cheque-bounce-loan-default',
  },
  openGraph: {
    title: 'Section 138 Cheque Bounce Loan Defense | SettleLoans',
    description: 'Facing a Section 138 cheque bounce case for personal loan default? Discover legal defense against bounced security cheques (PDC), 15-day notice response.',
    url: 'https://www.settleloans.in/section-138-cheque-bounce-loan-default',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/section-138-cheque-bounce-loan-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Section 138 Cheque Bounce Personal Loan Default Legal Defense and OTS Blueprint',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Section 138 Cheque Bounce Loan Defense | SettleLoans',
    description: 'Facing a Section 138 cheque bounce case for personal loan default? Discover legal defense against bounced security cheques (PDC), 15-day notice response.',
    images: ['https://www.settleloans.in/images/infographics/section-138-cheque-bounce-loan-default.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/section-138-cheque-bounce-loan-default#webpage",
      "url": "https://www.settleloans.in/section-138-cheque-bounce-loan-default",
      "name": "Cheque Bounce Case for Personal Loan Default? Section 138 Defense & Settlement (2026)",
      "description": "Comprehensive legal defense guide for borrowers facing Section 138 Negotiable Instruments Act cheque bounce cases due to personal loan default in India. Covers security cheques, 15-day legal notice reply, bail, and OTS settlement.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/section-138-cheque-bounce-loan-default#breadcrumb"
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
      "@id": "https://www.settleloans.in/section-138-cheque-bounce-loan-default#breadcrumb",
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
          "name": "Section 138 Cheque Bounce Loan Default",
          "item": "https://www.settleloans.in/section-138-cheque-bounce-loan-default"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/section-138-cheque-bounce-loan-default#article",
      "headline": "Section 138 Cheque Bounce Case for Personal Loan Default: Complete Legal Defense & Settlement Guide",
      "description": "An exhaustive, authoritative legal analysis on handling Section 138 NI Act criminal proceedings for personal loan default in India. Explains statutory notice timelines, security cheque defense, Supreme Court precedents, bailable court procedures, and compounding through One-Time Settlement (OTS).",
      "image": "https://www.settleloans.in/images/infographics/section-138-cheque-bounce-loan-default.jpg",
      "datePublished": "2026-08-20",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/section-138-cheque-bounce-loan-default#webpage"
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
      <Section138ChequeBounceLoanDefaultClient />
    </>
  );
}
