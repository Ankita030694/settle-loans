import { Metadata } from 'next';
import RecoveryAgentVisitingWorkplaceOfficeClient from './RecoveryAgentVisitingWorkplaceOfficeClient';

export const metadata: Metadata = {
  title: 'Recovery Agent Visiting Workplace? RBI Rules, Legal Rights & How to Stop It (2026)',
  description: 'Are recovery agents threatening to visit your workplace, office, or HR? Stop harassment & settle debt legally with SettleLoans.',
  alternates: {
    canonical: 'https://www.settleloans.in/recovery-agent-visiting-workplace-office',
  },
  openGraph: {
    title: 'Recovery Agent Visiting Workplace? RBI Rules | SettleLoans',
    description: 'Are recovery agents threatening to visit your workplace, office, or HR? Stop harassment & settle debt legally with SettleLoans.',
    url: 'https://www.settleloans.in/recovery-agent-visiting-workplace-office',
    siteName: 'SettleLoans',
    images: [
      {
        url: 'https://www.settleloans.in/images/infographics/recovery-agent-visiting-workplace-office.jpg',
        width: 1200,
        height: 630,
        alt: 'Recovery Agent Visiting Workplace Legal Shield and Protection Guide',
      },
    ],
    locale: 'en_IN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Recovery Agent Visiting Workplace? RBI Rules | SettleLoans',
    description: 'Learn how to stop recovery agents from visiting your office or contacting your HR department. Legal templates, RBI rules, and advocate intervention.',
    images: ['https://www.settleloans.in/images/infographics/recovery-agent-visiting-workplace-office.jpg'],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.settleloans.in/recovery-agent-visiting-workplace-office#webpage",
      "url": "https://www.settleloans.in/recovery-agent-visiting-workplace-office",
      "name": "Recovery Agent Visiting Workplace? RBI Rules, Legal Rights & How to Stop It (2026)",
      "description": "Comprehensive legal guide on dealing with loan recovery agents visiting your workplace, office, or contacting HR. Covers RBI Master Directions, criminal trespass under IPC/BNS, and formal complaint processes.",
      "breadcrumb": {
        "@id": "https://www.settleloans.in/recovery-agent-visiting-workplace-office#breadcrumb"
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
      "@id": "https://www.settleloans.in/recovery-agent-visiting-workplace-office#breadcrumb",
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
          "name": "Recovery Agent Visiting Workplace",
          "item": "https://www.settleloans.in/recovery-agent-visiting-workplace-office"
        }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://www.settleloans.in/recovery-agent-visiting-workplace-office#article",
      "headline": "Recovery Agent Visiting Workplace: Legal Rights, RBI Directives, and Immediate Defense Blueprint",
      "description": "An exhaustive analysis of borrower legal rights when recovery agents threaten to visit their office or contact HR. Details RBI Fair Practices Code, criminal trespass, defamation, advocate notice templates, and debt settlement mechanisms.",
      "image": "https://www.settleloans.in/images/infographics/recovery-agent-visiting-workplace-office.jpg",
      "datePublished": "2026-08-20",
      "dateModified": "2026-12-10",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.settleloans.in/recovery-agent-visiting-workplace-office#webpage"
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
      <RecoveryAgentVisitingWorkplaceOfficeClient />
    </>
  );
}
