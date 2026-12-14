import { Metadata } from 'next';
import TenLakhPersonalLoanSettlementClient from './TenLakhPersonalLoanSettlementClient';

export const metadata: Metadata = {
  title: 'How to Settle 10 Lakh Personal Loan: Legal Notice Defense (2026)',
  description: 'Complete legal guide to 10 Lakh personal loan settlement in India. Handle Section 138 notices, stop harassment, and negotiate a settlement based on your case.',
  keywords: [
    '10 lakh loan settlement process',
    'how to settle 10 lakh personal loan',
    '10 lakh personal loan ots percentage',
    'settle 10 lakh loan for 4 lakh',
    'personal loan 10 lakh default settlement',
    '10 lakh loan legal notice section 25 pssa',
    '10 lakh personal loan section 138 cheque bounce',
    '10 lakh loan recovery agent harassment',
    'rbi compromise settlement rules 10 lakh loan',
    '10 lakh personal loan debt haircut',
    '10 lakh loan settlement cibil impact',
    'lok adalat 10 lakh personal loan settlement',
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/10-lakh-personal-loan-settlement',
  },
  openGraph: {
    title: 'How to Settle 10 Lakh Personal Loan in India | SettleLoans',
    description: 'Complete legal guide to 10 lakh loan settlement process in India. Learn how to handle Section 25 PSSA and Section 138 notices, stop recovery harassment.',
    url: 'https://www.settleloans.in/10-lakhs-loan-settlement',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/10-lakh-personal-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: '10 Lakh Personal Loan Settlement Process, Legal Notice Defense, and OTS Haircut Matrix',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How to Settle 10 Lakh Personal Loan in India | SettleLoans',
    description: 'Technical and legal manual for settling defaulted ₹10 Lakh personal loans across Indian banks and NBFCs under RBI compromise settlement frameworks.',
    images: ['https://www.settleloans.in/images/infographics/10-lakh-personal-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/10-lakh-personal-loan-settlement#webpage",
      "url": "https://www.settleloans.in/10-lakh-personal-loan-settlement",
      "name": "How to Settle 10 Lakh Personal Loan: Legal Notice Defense & 40-50% Haircut (2026)",
      "description": "Complete legal guide to 10 lakh loan settlement process in India. Learn how to handle Section 25 PSSA and Section 138 notices, stop recovery harassment, calculate 40%–50% OTS haircuts, and obtain a zero-balance NDC.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/10-lakh-personal-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/10-lakh-personal-loan-settlement#breadcrumb",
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
          "name": "How to Settle 10 Lakh Personal Loan",
          "item": "https://www.settleloans.in/10-lakh-personal-loan-settlement"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/10-lakh-personal-loan-settlement#article",
      "headline": "How to Settle 10 Lakh Personal Loan: Legal Notice Defense & 40-50% Haircut",
      "description": "A comprehensive strategic guide on resolving a ₹10 Lakh personal loan default in India, managing aggressive collection agency escalation, replying to statutory legal notices under Section 25 PSSA and Section 138 NI Act, and securing a formal bank OTS sanction letter.",
      "image": "https://www.settleloans.in/images/infographics/10-lakh-personal-loan-settlement.jpg",
      "datePublished": "2026-08-22",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/10-lakh-personal-loan-settlement#webpage"
      },
      "author": { "@type": "Person", "@id": "https://www.settleloans.in/authors/ashish-jhangra#person", "name": "Ashish Jhangra", "url": "https://www.settleloans.in/authors/ashish-jhangra" },
      "publisher": { "@type": "Organization", "@id": "https://www.settleloans.in/#organization", "name": "SettleLoans", "url": "https://www.settleloans.in", "logo": { "@type": "ImageObject", "url": "https://www.settleloans.in/logo/logo1.png", "width": 192, "height": 192 } }
    }
  ]
};

export default function TenLakhPersonalLoanSettlementPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <TenLakhPersonalLoanSettlementClient />
    </>
  );
}
