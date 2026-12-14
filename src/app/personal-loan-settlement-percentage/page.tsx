import { Metadata } from 'next';
import PersonalLoanSettlementPercentageClient from './PersonalLoanSettlementPercentageClient';

export const metadata: Metadata = {
  title: 'What Percentage is Personal Loan Settlement in India? (2026 OTS Guide)',
  description:
    'Wondering what percentage is personal loan settlement in India? Discover average settlement percentages (30%–50%), bank discount formulas.',
  keywords: [
    'what percentage is personal loan settlement',
    'personal loan settlement percentage in india',
    'average personal loan settlement discount',
    'how much discount on loan settlement',
    'personal loan one time settlement formula',
    'bank loan settlement percentage calculation',
    'how much to pay for personal loan settlement',
    'settle personal loan at 30 percent',
    'nbfc loan settlement percentage',
    'settleloans debt settlement calculator'
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/personal-loan-settlement-percentage',
  },
  openGraph: {
    title: 'Personal Loan Settlement Percentage Guide | SettleLoans',
    description:
      'Wondering what percentage is personal loan settlement in India? Discover average settlement percentages (30%–50%), bank discount formulas.',
    url: 'https://www.settleloans.in/personal-loan-settlement-percentage',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/personal-loan-settlement-percentage.jpg',
        width: 1200,
        height: 630,
        alt: 'What Percentage is Personal Loan Settlement in India - SettleLoans Comprehensive Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Personal Loan Settlement Percentage Guide | SettleLoans',
    description:
      'Wondering what percentage is personal loan settlement in India? Discover average settlement percentages (30%–50%), bank discount formulas.',
    images: ['https://www.settleloans.in/images/infographics/personal-loan-settlement-percentage.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/personal-loan-settlement-percentage#webpage",
      "url": "https://www.settleloans.in/personal-loan-settlement-percentage",
      "name": "What Percentage is Personal Loan Settlement in India? (2026 OTS Guide)",
      "description": "Wondering what percentage is personal loan settlement in India? Discover average settlement percentages (30%–50%), bank discount formulas, NPA timelines & fund planning guide.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/personal-loan-settlement-percentage#breadcrumb"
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
      "@id": "https://www.settleloans.in/personal-loan-settlement-percentage#breadcrumb",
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
          "name": "Personal Loan Settlement Percentage",
          "item": "https://www.settleloans.in/personal-loan-settlement-percentage"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/personal-loan-settlement-percentage#article",
      "headline": "What Percentage is Personal Loan Settlement in India? (2026 Average Discounts, OTS Formulas & Fund Planning)",
      "description": "An exhaustive, authoritative guide explaining what percentage banks and NBFCs accept for personal loan settlement in India. Covers average 30%–50% settlement benchmarks, RBI NPA provisioning formulas, bank-by-bank negotiation flexibility, and fund planning blueprints.",
      "image": "https://www.settleloans.in/images/infographics/personal-loan-settlement-percentage.jpg",
      "datePublished": "2026-08-19",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/personal-loan-settlement-percentage#webpage"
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
      <PersonalLoanSettlementPercentageClient />
    </>
  );
}
