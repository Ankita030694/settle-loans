import { Metadata } from 'next';
import NaviAppLoanSettlementClient from './NaviAppLoanSettlementClient';

export const metadata: Metadata = {
  title: 'Navi App Personal Loan Settlement: OTS Rules, Bounce Fees & Legal Defense (2026)',
  description: 'Exhaustive legal guide to Navi app personal loan settlement. Learn how Navi Finserv NBFC lending works, stop automated calling & NACH bounce fees.',
  keywords: [
    'navi app personal loan settlement',
    'navi loan settlement process',
    'navi finserv loan settlement',
    'how to settle navi personal loan',
    'navi loan nach bounce charges',
    'navi app recovery agent harassment',
    'navi personal loan legal notice section 25 pssa',
    'navi loan ots settlement percentage',
    'navi loan settlement letter format',
    'navi finserv nodalofficer complaint',
    'navi loan default cibil impact',
    'navi loan no dues certificate ndc'
  ],
  alternates: {
    canonical: 'https://www.settleloans.in/navi-app-loan-settlement',
  },
  openGraph: {
    title: 'Navi App Personal Loan Settlement Guide | SettleLoans',
    description: 'Exhaustive legal guide to Navi app personal loan settlement. Learn how Navi Finserv NBFC lending works, stop automated calling & NACH bounce fees.',
    url: 'https://www.settleloans.in/navi-app-loan-settlement',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/navi-app-loan-settlement.jpg',
        width: 1200,
        height: 675,
        alt: 'Navi App Personal Loan Settlement Process, NACH Bounce Defense, and OTS Haircut Blueprint',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Navi App Personal Loan Settlement Guide | SettleLoans',
    description: 'Technical and legal defense manual for settling defaulted Navi app personal loans up to ₹20 Lakhs under RBI compromise frameworks and Fair Practices Code.',
    images: ['https://www.settleloans.in/images/infographics/navi-app-loan-settlement.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/navi-app-loan-settlement#webpage",
      "url": "https://www.settleloans.in/navi-app-loan-settlement",
      "name": "Navi App Personal Loan Settlement: OTS Rules, Bounce Fees & Legal Defense (2026)",
      "description": "Exhaustive legal guide to Navi app personal loan settlement. Learn how Navi Finserv NBFC lending works, stop automated calling & NACH bounce fees, handle Section 25 PSSA notices, and negotiate a one-time settlement.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/navi-app-loan-settlement#breadcrumb"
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
      "@id": "https://www.settleloans.in/navi-app-loan-settlement#breadcrumb",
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
          "name": "Navi App Loan Settlement",
          "item": "https://www.settleloans.in/navi-app-loan-settlement"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/navi-app-loan-settlement#article",
      "headline": "Navi App Personal Loan Settlement: OTS Process, NACH Bounce Defense & 50-65% Haircut",
      "description": "An exhaustive technical and legal manual on resolving defaulted Navi personal loans up to ₹20 Lakhs, curbing aggressive tele-calling bots, countering Section 25 PSSA notices, and executing a formal RBI-compliant One-Time Settlement with Navi Finserv Limited.",
      "image": "https://www.settleloans.in/images/infographics/navi-app-loan-settlement.jpg",
      "datePublished": "2026-08-24",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/navi-app-loan-settlement#webpage"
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
      <NaviAppLoanSettlementClient />
    </>
  );
}
