import { Metadata } from 'next';
import CanIGoToJailForLoanDefaultClient from './CanIGoToJailForLoanDefaultClient';

export const metadata: Metadata = {
  title: 'Can I Go to Jail for Loan Default in India? What Really Happens If You Stop Paying (2026)',
  description: 'Terrified of going to jail for personal loan default in India? Discover the legal reality: Civil debt vs criminal fraud, Supreme Court protections.',
  alternates: {
    canonical: 'https://www.settleloans.in/can-i-go-to-jail-for-loan-default',
  },
  openGraph: {
    title: 'Can You Go to Jail for Loan Default? | SettleLoans',
    description: 'Terrified of going to jail for personal loan default in India? Discover the legal reality: Civil debt vs criminal fraud, Supreme Court protections.',
    url: 'https://www.settleloans.in/can-i-go-to-jail-for-loan-default',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/can-i-go-to-jail-for-loan-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Can I Go to Jail for Loan Default in India Legal Reality and Defense Blueprint',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Can You Go to Jail for Loan Default? | SettleLoans',
    description: 'Terrified of going to jail for personal loan default in India? Discover the legal reality: Civil debt vs criminal fraud, Supreme Court protections.',
    images: ['https://www.settleloans.in/images/infographics/can-i-go-to-jail-for-loan-default.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default#webpage",
      "url": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default",
      "name": "Can I Go to Jail for Loan Default in India? What Really Happens If You Stop Paying (2026)",
      "description": "Comprehensive legal and consumer rights guide addressing borrower fears of arrest and imprisonment for personal loan default in India. Details civil versus criminal liability, Section 138 NI Act, Section 25 PSSA, RBI anti-harassment mandates, and One-Time Settlement exits.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default#breadcrumb"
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
      "@id": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default#breadcrumb",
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
          "name": "Can I Go to Jail for Loan Default",
          "item": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default#article",
      "headline": "Can I Go to Jail for Loan Default in India? What Happens If You Stop Paying Personal Loans",
      "description": "An exhaustive, authoritative legal breakdown of personal loan defaults in India. Explains why inability to pay is purely a civil dispute, dismantles recovery agent arrest threats, analyzes Section 138 NI Act and Section 25 PSSA, and details structured debt settlement as the ultimate clean exit.",
      "image": "https://www.settleloans.in/images/infographics/can-i-go-to-jail-for-loan-default.jpg",
      "datePublished": "2026-08-20",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/can-i-go-to-jail-for-loan-default#webpage"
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
      <CanIGoToJailForLoanDefaultClient />
    </>
  );
}
