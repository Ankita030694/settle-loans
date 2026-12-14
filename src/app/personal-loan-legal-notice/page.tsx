import { Metadata } from 'next';
import PersonalLoanLegalNoticeClient from './PersonalLoanLegalNoticeClient';

export const metadata: Metadata = {
  title: 'Legal Notice for Personal Loan Default: Real Consequences & Reply Guide (2026)',
  description: 'Received a legal notice for personal loan default in India? Discover if you can go to jail, Section 138 vs Section 25 PSS Act, 15-day reply procedure.',
  keywords: [
    'legal notice for personal loan default',
    'personal loan legal notice reply format',
    'will I go to jail for personal loan default in India',
    'section 138 personal loan notice',
    'section 25 pss act loan bounce',
    'lok adalat personal loan notice',
    'fake legal notice by recovery agents',
    'how to respond to bank legal notice for personal loan',
    'personal loan settlement after legal notice',
    'rbi guidelines for bank legal notices',
    'civil vs criminal personal loan default'
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/personal-loan-legal-notice',
  },
  openGraph: {
    title: 'Legal Notice for Personal Loan Default | SettleLoans',
    description: 'Received a legal notice for personal loan default in India? Discover if you can go to jail, Section 138 vs Section 25 PSS Act, 15-day reply procedure.',
    url: 'https://www.settleloans.in/personal-loan-legal-notice',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/personal-loan-settlement-lawyer.jpg',
        width: 1200,
        height: 630,
        alt: 'Legal Notice for Personal Loan Default Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Legal Notice for Personal Loan Default | SettleLoans',
    description: 'Received a legal notice for personal loan default in India? Discover if you can go to jail, Section 138 vs Section 25 PSS Act, 15-day reply procedure.',
    images: ['https://www.settleloans.in/images/infographics/personal-loan-settlement-lawyer.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/personal-loan-legal-notice#webpage",
      "url": "https://www.settleloans.in/personal-loan-legal-notice",
      "name": "Legal Notice for Personal Loan Default: Real Consequences & Reply Guide (2026)",
      "description": "Received a legal notice for personal loan default in India? Discover if you can go to jail, Section 138 vs Section 25 PSS Act, 15-day reply procedure, fake notice identification, and RBI-backed settlement options.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/personal-loan-legal-notice#breadcrumb"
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
      "@id": "https://www.settleloans.in/personal-loan-legal-notice#breadcrumb",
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
          "name": "Legal Notice for Personal Loan Default",
          "item": "https://www.settleloans.in/personal-loan-legal-notice"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/personal-loan-legal-notice#article",
      "headline": "Legal Notice for Personal Loan Default: Real Consequences, Reply Format & Legal Protection",
      "description": "An authoritative, forensic guide on handling bank legal notices for personal loan defaults in India. Learn the difference between civil default and criminal liability, Section 138 NI Act vs. Section 25 PSS Act, how to reply within 15 days, and how to negotiate a One-Time Settlement.",
      "image": "https://www.settleloans.in/images/infographics/personal-loan-settlement-lawyer.jpg",
      "datePublished": "2026-08-19",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/personal-loan-legal-notice#webpage"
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
      <PersonalLoanLegalNoticeClient />
    </>
  );
}
