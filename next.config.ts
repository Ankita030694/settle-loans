import type { NextConfig } from "next";
import path from "path";
import fs from "fs";

// 2026-12-14 prune list (see src/data/seo-prune.json). Read here so redirects, 410s and the sitemap share one source.
const prune: { redirects: Record<string, string>; gone: string[]; noindex: string[] } = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "src/data/seo-prune.json"), "utf8"),
);
const goneSet = new Set(prune.gone);
type RedirectRule = Awaited<ReturnType<NonNullable<NextConfig["redirects"]>>>[number];

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  reactCompiler: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self' https: data: 'unsafe-inline' 'unsafe-eval';",
          },
        ],
      },
      {
        source: '/_next/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      // Long-lived caching for static files served from /public (not pages, not /_next).
      {
        source: '/:path((?!_next/).+\\.(?:svg|png|jpg|jpeg|webp|avif|gif|ico|woff2))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }],
      },
      {
        source: '/(.*)',
        headers: [{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' }],
      },
      // Utility routes that must never be indexed (2026-12-10 SEO audit).
      {
        source: '/admin',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/thank-you',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      },
      // My request shows private things about one person (help form, 2026-12-23).
      {
        source: '/my-request',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/my-request/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async rewrites() {
    return {
      // Retired location pages answer 410 Gone through the existing /loan-settlement-by-city/[slug] handler.
      beforeFiles: prune.gone.map((source) => ({ source, destination: '/loan-settlement-by-city/gone' })),
      afterFiles: [
        {
          source: '/sitemap',
          destination: '/html-sitemap',
        },
      ],
      fallback: [],
    };
  },
  async redirects() {
    const legacy: RedirectRule[] = [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'settleloans.in',
          },
        ],
        destination: 'https://www.settleloans.in/:path*',
        permanent: true,
      },
      // 2026-12-10 SEO audit: consolidate same-intent pages into the strongest URL.
      {
        source: '/personal-loan-settlement-services',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-company',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/how-to-improve-cibil-score',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      // Client case-study pages retired (owner decision 2026-12-10: no testimonials on the site).
      {
        source: '/case-study-hdfc-personal-loan-settlement',
        destination: '/loan-settlement/hdfc-bank',
        permanent: true,
      },
      {
        source: '/case-study-icici-credit-card-settlement',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/case-study-kotak-credit-card-settlement',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/case-study-bajaj-finance-harassment-stopped',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/case-study-axis-bank-business-loan-settlement',
        destination: '/loan-settlement/axis-bank',
        permanent: true,
      },
      {
        source: '/case-study-cibil-status-settled-to-closed',
        destination: '/remove-settled-status-from-cibil',
        permanent: true,
      },
      {
        source: '/case-study-25-lakh-multiple-bank-settlement',
        destination: '/multiple-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/case-study-multiple-app-loan-settlement',
        destination: '/app-loan-settlement',
        permanent: true,
      },
      {
        source: '/case-study-nri-loan-settlement-from-dubai',
        destination: '/nri-personal-loan-settlement-india',
        permanent: true,
      },
      {
        source: '/case-study-sbi-lok-adalat-settlement',
        destination: '/loan-settlement/sbi',
        permanent: true,
      },
      // RBI's final recovery directions take effect 1 Jan 2027 (issued 6 Aug 2026); the 'July 2026' pages described a draft as law.
      {
        source: '/rbi-new-recovery-guidelines-july-2026',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-july-2026-recovery-guidelines',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/can-recovery-agents-visit-home-on-sunday-or-holidays',
        destination: '/recovery-agent-home-visit-rules',
        permanent: true,
      },
      {
        source: '/is-it-legal-for-recovery-agents-to-visit-home-on-sundays-or-public-holidays',
        destination: '/recovery-agent-home-visit-rules',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-calling-after-7pm-complaint',
        destination: '/rbi-guidelines-calling-after-7pm',
        permanent: true,
      },
      {
        source: '/recovery-agent-calling-late-night-rbi-violation',
        destination: '/rbi-guidelines-calling-after-7pm',
        permanent: true,
      },
      {
        source: '/can-i-go-to-jail-for-loan-default-in-india',
        destination: '/can-i-go-to-jail-for-loan-default',
        permanent: true,
      },
      {
        source: '/can-police-arrest-you-for-personal-loan-or-credit-card-default-in-india',
        destination: '/can-i-go-to-jail-for-loan-default',
        permanent: true,
      },
      {
        source: '/bank-fir-for-loan-default-reality-check',
        destination: '/bank-filed-fir-for-loan-default',
        permanent: true,
      },
      {
        source: '/5-lakh-personal-loan-settlement',
        destination: '/5-lakhs-loan-settlement',
        permanent: true,
      },
      {
        source: '/10-lakh-personal-loan-settlement',
        destination: '/10-lakhs-loan-settlement',
        permanent: true,
      },
      {
        source: '/krazybee-services-nbfc-loan-settlement',
        destination: '/kreditbee-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/krazybee',
        destination: '/kreditbee-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/bajaj-fin',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/how-to-remove-settled-status-from-cibil-report-by-paying-outstanding-dues',
        destination: '/remove-settled-status-from-cibil',
        permanent: true,
      },
      {
        source: '/remove-post-write-off-settled-remark-cibil',
        destination: '/remove-settled-status-from-cibil',
        permanent: true,
      },
      {
        source: '/personal-loan-settle-kaise-kare',
        destination: '/loan-settlement-process-in-hindi',
        permanent: true,
      },
      {
        source: '/blog',
        destination: '/',
        permanent: true,
      },
      {
        source: '/services',
        destination: '/#services',
        permanent: true,
      },
      {
        source: '/services/anti-harassment',
        destination: '/ignoring-calls-of-recovery-agent',
        permanent: true,
      },
      {
        source: '/services/business-debt-settlement',
        destination: '/business-loan-settlement',
        permanent: true,
      },
      {
        source: '/services/credit-score-improvement',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/kisan-credit-card-settlement',
        destination: '/loan-settlement',
        permanent: true,
      },
      {
        source: '/arbitration-for-loan-settlement',
        destination: '/bank-arbitration-notice-loan',
        permanent: true,
      },
      {
        source: '/best-lawyer-for-debt-recovery-tribunal-case',
        destination: '/best-lawyer-for-drt-case-defence-for-bank-loan-recovery',
        permanent: true,
      },
      {
        source: '/best-lawyer-for-loan-recovery-defence',
        destination: '/best-lawyer-for-bank-loan-recovery-defence',
        permanent: true,
      },
      {
        source: '/calculate-loan-settlement-amount-formula-and-tools',
        destination: '/loan-settlement-amount-calculator',
        permanent: true,
      },
      {
        source: '/can-i-get-loan-after-settlement',
        destination: '/faqs/can-i-get-loan-after-settlement',
        permanent: true,
      },
      {
        source: '/contact-us',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/credit-card-settlement',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/debt-restructuring-vs-settlement',
        destination: '/compare-different-debt-management-and-settlement-programs-available-to-indian-consumers',
        permanent: true,
      },
      {
        source: '/faqs/loan-settlement-letter-format-india',
        destination: '/loan-settlement-letter-format-noc-format',
        permanent: true,
      },
      {
        source: '/faqs/what-is-loan-settlement-process-in-india',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/how-to-handle-a-loan-settlement-by-yourself-a-brief-guide',
        destination: '/can-i-settle-my-loan-without-a-lawyer',
        permanent: true,
      },
      {
        source: '/how-to-handle-recovery-agent-harrasement',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-initiate-a-full-and-final-settlement-discussion-with-my-bank',
        destination: '/how-can-i-initiate-a-full-and-final-settlement-discussion-with-my-bank',
        permanent: true,
      },
      {
        source: '/how-to-negotiate-personal-loan-settlement',
        destination: '/faqs/how-to-negotiate-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/how-to-rebuild-credit-score-after-loan-settlement',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/how-to-remove-loan-default-from-cibil-finances-india',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/how-to-stop-e-auction-by-bank',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/how-to-stop-harassment-by-loan-collection-agents-in-india',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-stop-recovery-agent-home-visit',
        destination: '/recovery-agent-home-visit-rules',
        permanent: true,
      },
      {
        source: '/is-is-possible-to-settle-joint-loan',
        destination: '/faqs/joint-loan-settlement-co-borrower-implications',
        permanent: true,
      },
      {
        source: '/is-loan-settlement-a-good-option',
        destination: '/is-loan-settlement-a-good-option-for-borrowers',
        permanent: true,
      },
      {
        source: '/loan-settlement-fees-and-success-rates-in-india',
        destination: '/compare-debt-settlement-fees-and-success-rate',
        permanent: true,
      },
      {
        source: '/loan-settlement-process-step-by-step-guide',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/loan-settlement/bangalore',
        destination: '/loan-settlement/bengaluru',
        permanent: true,
      },
      {
        source: '/medical-emergency-loan-settlement',
        destination: '/loan-settlement-during-medical-emergency',
        permanent: true,
      },
      {
        source: '/negotiation-tactics-for-debt-settlement',
        destination: '/find-debt-settlement-services-known-for-effective-negotiation',
        permanent: true,
      },
      {
        source: '/npa-loan-settlement-process',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/ots-loan-settlement-process',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/personal-loan-recovery-process-by-banks-in-india',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-process',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-2002-overview',
        destination: '/bad-loan-recovery-strategy',
        permanent: true,
      },
      {
        source: '/what-is-one-time-settlement-ots-in-banking',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/what-to-do-when-recovery-agent-calls-you',
        destination: '/recovery-agents-threatening-me-what-to-do',
        permanent: true,
      },
      {
        source: '/top-rated-loan-settlement-consultants-for-small-business-loans-page',
        destination: '/top-rated-loan-settlement-consultants-for-small-business-loans',
        permanent: true,
      },
      {
        source: '/what-documents-needed-for-debt-settlement-services',
        destination: '/what-documents-are-needed-for-debt-settlement-services',
        permanent: true,
      },
      // City & Locality Nuanced Redirects
      {
        source: '/loan-settlement-by-city/mumbai',
        destination: '/loan-settlement/mumbai',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-mumbai',
        destination: '/loan-settlement/mumbai',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/delhi',
        destination: '/loan-settlement/delhi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/delhi-ncr',
        destination: '/loan-settlement/delhi',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-delhi-ncr',
        destination: '/loan-settlement/delhi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/bengaluru',
        destination: '/loan-settlement/bengaluru',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/bangalore',
        destination: '/loan-settlement/bengaluru',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-bangalore',
        destination: '/loan-settlement/bengaluru',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/hyderabad',
        destination: '/personal-loan-settlement-hyderabad',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/pune',
        destination: '/loan-settlement/pune',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-pune',
        destination: '/loan-settlement/pune',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/chennai',
        destination: '/loan-settlement/chennai',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-chennai',
        destination: '/loan-settlement/chennai',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/kolkata',
        destination: '/personal-loan-settlement-kolkata',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/ahmedabad',
        destination: '/personal-loan-settlement-ahmedabad',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/jaipur',
        destination: '/personal-loan-settlement-jaipur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/chandigarh',
        destination: '/loan-settlement/chandigarh',
        permanent: true,
      },
      {
        source: '/personal-loan-settlement-chandigarh',
        destination: '/loan-settlement/chandigarh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/lucknow',
        destination: '/personal-loan-settlement-lucknow',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/indore',
        destination: '/personal-loan-settlement-indore',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/kochi',
        destination: '/personal-loan-settlement-kochi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/surat',
        destination: '/personal-loan-settlement-surat',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/noida',
        destination: '/loan-settlement/noida',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/gurgaon',
        destination: '/loan-settlement/gurgaon',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/salem',
        destination: '/personal-loan-settlement-salem',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/hubli-dharwad',
        destination: '/personal-loan-settlement-hubli-dharwad',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/trichy',
        destination: '/personal-loan-settlement-trichy',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/aurangabad',
        destination: '/personal-loan-settlement-aurangabad',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/mysore',
        destination: '/personal-loan-settlement-mysore',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/tamil-nadu',
        destination: '/loan-settlement/tamil-nadu',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/telangana',
        destination: '/loan-settlement/telangana',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/haryana',
        destination: '/loan-settlement/haryana',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/gujarat',
        destination: '/loan-settlement/gujarat',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/west-bengal',
        destination: '/loan-settlement/west-bengal',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/uttar-pradesh',
        destination: '/loan-settlement/uttar-pradesh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/punjab',
        destination: '/loan-settlement/punjab',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/karnataka',
        destination: '/loan-settlement/karnataka',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/maharashtra',
        destination: '/loan-settlement/maharashtra',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/odisha',
        destination: '/loan-settlement/odisha',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/madhya-pradesh',
        destination: '/loan-settlement/madhya-pradesh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/rajasthan',
        destination: '/loan-settlement/rajasthan',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/andhra-pradesh',
        destination: '/loan-settlement/andhra-pradesh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/kerala',
        destination: '/loan-settlement/kerala',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/chhattisgarh',
        destination: '/loan-settlement/chhattisgarh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/himachal-pradesh',
        destination: '/loan-settlement/himachal-pradesh',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/assam',
        destination: '/loan-settlement/assam',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/meghalaya',
        destination: '/loan-settlement/meghalaya',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/uttarakhand',
        destination: '/loan-settlement/uttarakhand',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/bihar',
        destination: '/loan-settlement/bihar',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/jharkhand',
        destination: '/loan-settlement/jharkhand',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/goa',
        destination: '/loan-settlement/goa',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/agra',
        destination: '/personal-loan-settlement-agra',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/bhopal',
        destination: '/personal-loan-settlement-bhopal',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/bhubaneswar',
        destination: '/personal-loan-settlement-bhubaneswar',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/coimbatore',
        destination: '/personal-loan-settlement-coimbatore',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/dehradun',
        destination: '/personal-loan-settlement-dehradun',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/guwahati',
        destination: '/personal-loan-settlement-guwahati',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/gwalior',
        destination: '/personal-loan-settlement-gwalior',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/jalandhar',
        destination: '/personal-loan-settlement-jalandhar',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/jamshedpur',
        destination: '/personal-loan-settlement-jamshedpur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/jodhpur',
        destination: '/personal-loan-settlement-jodhpur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/kanpur',
        destination: '/personal-loan-settlement-kanpur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/ludhiana',
        destination: '/personal-loan-settlement-ludhiana',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/madurai',
        destination: '/personal-loan-settlement-madurai',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/meerut',
        destination: '/personal-loan-settlement-meerut',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/nagpur',
        destination: '/personal-loan-settlement-nagpur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/nashik',
        destination: '/personal-loan-settlement-nashik',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/patna',
        destination: '/personal-loan-settlement-patna',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/prayagraj',
        destination: '/personal-loan-settlement-prayagraj',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/allahabad',
        destination: '/personal-loan-settlement-prayagraj',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/raipur',
        destination: '/personal-loan-settlement-raipur',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/rajkot',
        destination: '/personal-loan-settlement-rajkot',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/ranchi',
        destination: '/personal-loan-settlement-ranchi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/trivandrum',
        destination: '/personal-loan-settlement-trivandrum',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/thiruvananthapuram',
        destination: '/personal-loan-settlement-trivandrum',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/vadodara',
        destination: '/personal-loan-settlement-vadodara',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/baroda',
        destination: '/personal-loan-settlement-vadodara',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/varanasi',
        destination: '/personal-loan-settlement-varanasi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/vijayawada',
        destination: '/personal-loan-settlement-vijayawada',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/visakhapatnam',
        destination: '/personal-loan-settlement-visakhapatnam',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city/vizag',
        destination: '/personal-loan-settlement-visakhapatnam',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-city',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      // Bank Nuanced Redirects & Canonical Consolidation
      {
        source: '/sbi-personal-loan-settlement',
        destination: '/loan-settlement/sbi',
        permanent: true,
      },
      {
        source: '/hdfc-personal-loan-settlement',
        destination: '/loan-settlement/hdfc-bank',
        permanent: true,
      },
      {
        source: '/icici-personal-loan-settlement',
        destination: '/loan-settlement/icici-bank',
        permanent: true,
      },
      {
        source: '/axis-bank-personal-loan-settlement',
        destination: '/loan-settlement/axis-bank',
        permanent: true,
      },
      {
        source: '/kotak-bank-personal-loan-settlement',
        destination: '/loan-settlement/kotak-bank',
        permanent: true,
      },
      {
        source: '/rbl-bank-credit-card-loan-settlement',
        destination: '/loan-settlement/rbl-bank',
        permanent: true,
      },
      {
        source: '/bajaj-finance-personal-loan-settlement',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/idfc-first-bank-loan-settlement',
        destination: '/loan-settlement/idfc-first-bank',
        permanent: true,
      },
      {
        source: '/indusind-bank-personal-loan-settlement',
        destination: '/loan-settlement/indusind-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/sbi',
        destination: '/loan-settlement/sbi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/sbi-bank',
        destination: '/loan-settlement/sbi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/state-bank-of-india',
        destination: '/loan-settlement/sbi',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/hdfc',
        destination: '/loan-settlement/hdfc-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/hdfc-bank',
        destination: '/loan-settlement/hdfc-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/icici',
        destination: '/loan-settlement/icici-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/icici-bank',
        destination: '/loan-settlement/icici-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/axis',
        destination: '/loan-settlement/axis-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/axis-bank',
        destination: '/loan-settlement/axis-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/kotak',
        destination: '/loan-settlement/kotak-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/kotak-bank',
        destination: '/loan-settlement/kotak-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/kotak-mahindra',
        destination: '/loan-settlement/kotak-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/idfc',
        destination: '/loan-settlement/idfc-first-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/idfc-bank',
        destination: '/loan-settlement/idfc-first-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/idfc-first-bank',
        destination: '/loan-settlement/idfc-first-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/bajaj',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/bajaj-finance',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/bajaj-finserv',
        destination: '/loan-settlement/bajaj-finance',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/rbl',
        destination: '/loan-settlement/rbl-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/rbl-bank',
        destination: '/loan-settlement/rbl-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/indusind',
        destination: '/loan-settlement/indusind-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/indusind-bank',
        destination: '/loan-settlement/indusind-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/yes-bank',
        destination: '/loan-settlement/yes-bank',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/pnb',
        destination: '/pnb-personal-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/punjab-national-bank',
        destination: '/pnb-personal-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/tata-capital',
        destination: '/tata-capital-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/poonawalla-fincorp',
        destination: '/poonawalla-fincorp-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/poonawala-fin',
        destination: '/poonawalla-fincorp-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/smfg-india-credit',
        destination: '/smfg-india-credit-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/smfg',
        destination: '/smfg-india-credit-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/kissht',
        destination: '/kissht-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/iifl-finance',
        destination: '/iifl-finance-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/indifi',
        destination: '/indifi-business-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/ring-app',
        destination: '/ring-app-loan-default-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/flexiloans',
        destination: '/flexiloans-business-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/standard-chartered',
        destination: '/standard-chartered-loan-credit-card-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/aditya-birla',
        destination: '/aditya-birla-finance-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/aditya-birla-fin',
        destination: '/aditya-birla-finance-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/navi',
        destination: '/navi-app-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/navi-finserv',
        destination: '/navi-app-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/mpokket',
        destination: '/mpokket-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/incred',
        destination: '/incred-personal-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/stashfin',
        destination: '/stashfin-loan-default-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/kreditbee',
        destination: '/kreditbee-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/moneyview',
        destination: '/moneyview-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/lendingkart',
        destination: '/lendingkart-business-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/dmi-finance-pvt-ltd',
        destination: '/dmi-finance-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/dmi-finance',
        destination: '/dmi-finance-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/zestmoney',
        destination: '/zestmoney-dmi-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/freo',
        destination: '/freo-moneytap-credit-line-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/moneytap',
        destination: '/freo-moneytap-credit-line-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/hero-fincorp',
        destination: '/hero-fincorp-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/au-small-fin-bank-ltd',
        destination: '/au-small-finance-bank-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/au-small-finance-bank',
        destination: '/au-small-finance-bank-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/equitas',
        destination: '/equitas-small-finance-bank-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/ujjivan',
        destination: '/ujjivan-small-finance-bank-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/canara-bank',
        destination: '/canara-bank-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/bank-of-baroda',
        destination: '/bank-of-baroda-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/union-bank-of-india',
        destination: '/union-bank-of-india-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/hsbc',
        destination: '/hsbc-personal-loan-credit-card-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/american-express',
        destination: '/american-express-amex-credit-card-settlement-india',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/fibe',
        destination: '/loan-settlement/fibe',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/early-salary',
        destination: '/loan-settlement/fibe',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/iifl',
        destination: '/iifl-finance-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/cashe',
        destination: '/cashe-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/federal-bank',
        destination: '/federal-bank-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/loan-settlement-by-bank/sbi-card',
        destination: '/sbi-card-credit-card-settlement-process',
        permanent: true,
      },
      {
        source: '/eligibility-checker-for-loan-settlement',
        destination: '/what-are-the-eligibility-criteria-for-loan-settlement-programs-by-lending-platforms',
        permanent: true,
      },
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/free-consultation-loan-settlement',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/loan-settlement-fees',
        destination: '/compare-debt-settlement-fees-and-success-rate',
        permanent: true,
      },
      {
        source: '/eligibility',
        destination: '/what-are-the-eligibility-criteria-for-loan-settlement-programs-by-lending-platforms',
        permanent: true,
      },
      {
        source: '/resources',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/harassment-by-recovery-agents',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/html/privacy-policy.html',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/services/loan-settlement',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/service/free-credit-report',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/blog/credit-information',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/blog/how-to-neotiate-a-lump-sum',
        destination: '/faqs/how-to-negotiate-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/static/media/Terms_and_Conditions.ef33aeceb3258dd6ff40.pdf',
        destination: '/terms-and-conditions',
        permanent: true,
      },
      {
        source: '/static/media/Privacy_Policy.d267c00ea98943bba513.pdf',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/blog/how-to-rebuild-your-credit-score',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/service/cibil-building-programme',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/service/settlement-and-foreclosure',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/blog/impact-of-bank-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/faq',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/blog/bank-lied',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/blog/debt-liberation',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/blogs',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/service/personal-loan',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/20-lakh-personal-loan-settlement',
        destination: '/10-lakhs-loan-settlement',
        permanent: true,
      },
      {
        source: '/all-legal-notices',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/anti-harassment-letter',
        destination: '/police-complaint-format-recovery-agent-harassment',
        permanent: true,
      },
      {
        source: '/auto-loan',
        destination: '/overdue-payment-for-auto-loan',
        permanent: true,
      },
      {
        source: '/auto-loan-settlement',
        destination: '/overdue-payment-for-auto-loan',
        permanent: true,
      },
      {
        source: '/auto-loans',
        destination: '/overdue-payment-for-auto-loan',
        permanent: true,
      },
      {
        source: '/bajaj-finance-npa-status',
        destination: '/loan-npa-status',
        permanent: true,
      },
      {
        source: '/bank-filed-fir-for-loan-default-reality-check',
        destination: '/bank-filed-fir-for-loan-default',
        permanent: true,
      },
      {
        source: '/bank-ots-settlement-process',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/bank-recovery-agent-pareshan-kare-to-kya-kare',
        destination: '/bank-recovery-agent-threatening-me',
        permanent: true,
      },
      {
        source: '/bankers-right-of-set-off-explained',
        destination: '/can-banks-freeze-my-upi-phonepe-gpay-account-for-personal-loan-recovery#right-of-set-off',
        permanent: true,
      },
      {
        source: '/bank-set-off-clause-loan-recovery',
        destination: '/can-banks-freeze-my-upi-phonepe-gpay-account-for-personal-loan-recovery#right-of-set-off',
        permanent: true,
      },
      {
        source: '/banking-ombudsman-complaint',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/best-personal-loan-settlement-company',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/blog/138-ni-act-cheque-bounce',
        destination: '/cheque-bounce',
        permanent: true,
      },
      {
        source: '/blog/credit-card-default',
        destination: '/legal-action-for-credit-card-default',
        permanent: true,
      },
      {
        source: '/blog/fake-legal-notice-format',
        destination: '/bank-sent-legal-notice-for-loan-what-to-do',
        permanent: true,
      },
      {
        source: '/blog/negotiate-late-payment-fees',
        destination: '/penalty-waiver-request-letter',
        permanent: true,
      },
      {
        source: '/late-payment-charges-waiver-request-format',
        destination: '/penalty-waiver-request-letter',
        permanent: true,
      },
      {
        source: '/blog/rbi-guidelines-for-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/blog/what-is-loan-settlement',
        destination: '/what-is-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/bnpl-default-legal-notice-settlement-guide',
        destination: '/wilful-defaulter-notice-reply-and-settlement-defense',
        permanent: true,
      },
      {
        source: '/business-loan',
        destination: '/business-loan-settlement',
        permanent: true,
      },
      {
        source: '/business-loan-recovery-process',
        destination: '/flexiloans-business-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/business-loans',
        destination: '/business-loan-settlement',
        permanent: true,
      },
      {
        source: '/can-another-bank-freeze-my-salary-account-for-a-different-bank-loan-default',
        destination: '/can-bank-freeze-salary-account-for-credit-card-payment-default',
        permanent: true,
      },
      {
        source: '/can-bajaj-finace-contact-guarantor-for-recovery',
        destination: '/can-banks-contact-guarantor-for-recovery',
        permanent: true,
      },
      {
        source: '/can-banks-sue-for-unpaid-loans',
        destination: '/can-bank-file-case-for-personal-loan',
        permanent: true,
      },
      {
        source: '/check-free-cibil',
        destination: '/check-free-cibil-score',
        permanent: true,
      },
      {
        source: '/cibil-defaulter-list',
        destination: '/check-cibil-defaulter-list',
        permanent: true,
      },
      {
        source: '/cibil-score-after-default',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/cibil-score-after-settlement',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/consultation',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/consumer-court-bank-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/corporate-veil-in-banking-law',
        destination: '/can-bank-freeze-company-current-account-for-directors-personal-loan-default',
        permanent: true,
      },
      {
        source: '/credit-card-debt-relief',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/credit-card-debt-settlement',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/credit-card-debt-settlement-process',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/credit-card-default-legal-action',
        destination: '/credit-card-partial-payment',
        permanent: true,
      },
      {
        source: '/credit-card-settlement-process',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/credit-card-settlement-process-india',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/credit-education',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/credit-repair',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/credit-scores',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/cybercrime-complaint-process',
        destination: '/cyber-crime-complaint-illegal-loan-apps-blackmail',
        permanent: true,
      },
      {
        source: '/dealing-with-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/dealing-with-recovery-agents',
        destination: '/ignoring-calls-of-recovery-agent',
        permanent: true,
      },
      {
        source: '/debt-settlement',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/debt-settlement-services',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/defamation-by-recovery-agents',
        destination: '/how-to-identify-fake-recovery-agents',
        permanent: true,
      },
      {
        source: '/difference-between-civil-and-criminal-liability-in-loans',
        destination: '/faqs/difference-between-loan-write-off-and-loan-settlements',
        permanent: true,
      },
      {
        source: '/difference-between-settled-and-written-off-cibil',
        destination: '/remove-settled-status-from-cibil',
        permanent: true,
      },
      {
        source: '/dispute-credit-score',
        destination: '/cibil-dispute-wrong-overdue-entry',
        permanent: true,
      },
      {
        source: '/drt-appeal-process',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/drt-lawyer',
        destination: '/best-lawyer-for-drt-case-defence-for-bank-loan-recovery',
        permanent: true,
      },
      {
        source: '/drt-stay-order',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/drt-stay-order-process',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/drt-stay-order-rules-and-deposit-requirements',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/drt-stay-order-on-bank-auction-process',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/duplicate-noc-application',
        destination: '/download-noc-for-secured-loan',
        permanent: true,
      },
      {
        source: '/emi-bounce-charges',
        destination: '/personal-loan-emi-bounce-charges',
        permanent: true,
      },
      {
        source: '/federal-bank-loan-settlement',
        destination: '/federal-bank-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/filing-defamation-cases',
        destination: '/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups',
        permanent: true,
      },
      {
        source: '/defamation-case-against-bank-recovery-agents',
        destination: '/can-recovery-agents-shame-defaulters-on-social-media-or-society-whatsapp-groups',
        permanent: true,
      },
      {
        source: '/guidelines',
        destination: '/bank-loan-settlement-guidelines',
        permanent: true,
      },
      {
        source: '/guides',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/guides/business-loan-foreclosure',
        destination: '/business-loan-foreclosure-letter',
        permanent: true,
      },
      {
        source: '/guides/how-to-file-ombudsman-complaint',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/guides/how-to-get-noc',
        destination: '/download-noc-for-secured-loan',
        permanent: true,
      },
      {
        source: '/guides/personal-loan-closure',
        destination: '/personal-loan-settlement-vs-closure',
        permanent: true,
      },
      {
        source: '/guides/personal-loan-settlement',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/guides/rbi-guidelines-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/guides/what-is-npa',
        destination: '/loan-npa-status',
        permanent: true,
      },
      {
        source: '/harassment-by-recovery-agents-rights',
        destination: '/can-recovery-agents-come-home',
        permanent: true,
      },
      {
        source: '/home-loan-one-time-settlement',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/home-loan-settlement-process-before-auction',
        destination: '/cashe-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/how-does-settlement-affect-cibil',
        destination: '/does-settlement-impact-a-co-borrower',
        permanent: true,
      },
      {
        source: '/how-to-deal-with-loan-recovery-agents',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-deal-with-recovery-agent-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-deal-with-recovery-agents',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-file-a-complaint-with-banking-ombudsman',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-file-banking-ombudsman-complaint',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-file-case-in-drt',
        destination: '/best-lawyer-for-drt-case-defence-for-bank-loan-recovery',
        permanent: true,
      },
      {
        source: '/how-to-file-complaint-against-recovery-agents',
        destination: '/police-complaint-format-recovery-agent-harassment',
        permanent: true,
      },
      {
        source: '/how-to-file-cybercrime-fir',
        destination: '/cyber-crime-complaint-illegal-loan-apps-blackmail',
        permanent: true,
      },
      {
        source: '/how-to-file-cyber-crime-complaint-for-loan-app-harassment',
        destination: '/cyber-crime-complaint-illegal-loan-apps-blackmail',
        permanent: true,
      },
      {
        source: '/how-to-file-rbi-ombudsman-complaint',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-file-sa-in-drt',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/how-to-file-securitisation-application-under-section-17-of-sarfaesi',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/how-to-challenge-sarfaesi-auction-in-drt-section-17-appeal',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/how-to-file-writ-petition-against-bank',
        destination: '/high-court-writ-petition-against-bank-recovery-harassment',
        permanent: true,
      },
      {
        source: '/how-to-negotiate-loan-settlement',
        destination: '/faqs/how-to-negotiate-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/how-to-read-cibil-report-for-loans',
        destination: '/how-to-improve-cibil-score-after-loan-settlement',
        permanent: true,
      },
      {
        source: '/how-to-remove-settled-status-from-cibil',
        destination: '/remove-settled-status-from-cibil',
        permanent: true,
      },
      {
        source: '/how-to-reply-to-arbitration-notice',
        destination: '/bank-arbitration-notice-loan',
        permanent: true,
      },
      {
        source: '/how-to-reply-to-section-138-notice',
        destination: '/section-138-cheque-bounce-loan-default',
        permanent: true,
      },
      {
        source: '/reply-to-section-138-notice-format-download',
        destination: '/section-138-cheque-bounce-loan-default',
        permanent: true,
      },
      {
        source: '/how-to-settle-a-personal-loan',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/how-to-settle-loan',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/how-to-settle-personal-loan',
        destination: '/faqs/how-to-settle-loan',
        permanent: true,
      },
      {
        source: '/how-to-stop-recovery-agents',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/illegal-bank-recovery-agent-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/illegal-possession-by-bank',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/impact-of-loan-settlement-on-credit-score',
        destination: '/personal-loan-settlement-cibil-impact',
        permanent: true,
      },
      {
        source: '/improve-cibil-score',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/it-professional-debt-settlement-guide',
        destination: '/it-professionals-personal-loan-debt-settlement',
        permanent: true,
      },
      {
        source: '/kisan-credit-card-loan-default-rules',
        destination: '/loan-settlement',
        permanent: true,
      },
      {
        source: '/legal',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/legal-guides',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/legal-heir-liability-for-personal-loan-default',
        destination: '/loan-guarantor-legal-liability-when-primary-borrower-defaults-in-india',
        permanent: true,
      },
      {
        source: '/legal-notice-for-loan-default',
        destination: '/legal-notice-for-loan-recovery',
        permanent: true,
      },
      {
        source: '/legal-notice-for-personal-loan-default',
        destination: '/lok-adalat-notice-for-personal-loan',
        permanent: true,
      },
      {
        source: '/legal-notice-format',
        destination: '/legal-notice-for-loan-recovery',
        permanent: true,
      },
      {
        source: '/legal-notices',
        destination: '/personal-loan-legal-notice',
        permanent: true,
      },
      {
        source: '/legal-rights',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/legal-rights-of-defaulters',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/loan-closure',
        destination: '/personal-loan-settlement-vs-closure',
        permanent: true,
      },
      {
        source: '/loan-default',
        destination: '/loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-foreclosure-letter',
        destination: '/business-loan-foreclosure-letter',
        permanent: true,
      },
      {
        source: '/loan-guides',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/loan-relief',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/loan-settlement-after-bank-files-civil-suit',
        destination: '/loan-settlement-after-settlement-failed',
        permanent: true,
      },
      {
        source: '/loan-settlement-process',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/loans',
        destination: '/loan-settlement',
        permanent: true,
      },
      {
        source: '/lok-adalat-loan-settlement',
        destination: '/lok-adalat-me-loan-settlement-kaise-kare',
        permanent: true,
      },
      {
        source: '/npa-account-regularisation',
        destination: '/loan-npa-status',
        permanent: true,
      },
      {
        source: '/npa-account-rules',
        destination: '/loan-npa-status',
        permanent: true,
      },
      {
        source: '/npa-account-settlement',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/npa-classification',
        destination: '/loan-npa-status',
        permanent: true,
      },
      {
        source: '/one-time-settlement-process',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/one-time-settlement-process-for-loans',
        destination: '/loan-settlement-process-in-india',
        permanent: true,
      },
      {
        source: '/personal-loan-default',
        destination: '/personal-loan-legal-notice',
        permanent: true,
      },
      {
        source: '/personal-loan-default-legal-action',
        destination: '/personal-loan-legal-notice',
        permanent: true,
      },
      {
        source: '/personal-loan-negotiation',
        destination: '/faqs/how-to-negotiate-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/personal-loan-prepayment-calculator',
        destination: '/loan-settlement-amount-calculator',
        permanent: true,
      },
      {
        source: '/personal-loan-recovery-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/personal-loan-vs-line-of-credit',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/personal-loans',
        destination: '/services/personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/pnb-personal-loan-settlement',
        destination: '/pnb-personal-loan-settlement-process',
        permanent: true,
      },
      {
        source: '/property-auction',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-for-loan-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-for-loan-recovery-agents-in-india',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-loan-closure',
        destination: '/personal-loan-settlement-vs-closure',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-loan-default',
        destination: '/bank-loan-settlement-guidelines',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-loan-recovery',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-on-fair-recovery-practices',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-on-loan-recovery',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-on-loan-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-on-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-guidelines-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/rbi-ombudsman-complaint',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/rbi-ombudsman-complaint-guide',
        destination: '/rbi-ombudsman-complaint-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/rbi-recovery-agent-guidelines',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/recovery-agent-threatening-me',
        destination: '/bank-recovery-agent-threatening-me',
        permanent: true,
      },
      {
        source: '/right-to-privacy-loan-defaults',
        destination: '/recording-recovery-agent-calls-legal-evidence',
        permanent: true,
      },
      {
        source: '/rto-form-35-guide',
        destination: '/download-noc-for-secured-loan',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-defense',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-guide',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-guidelines',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-notice',
        destination: '/how-to-reply-sarfaesi-notice',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-property-auction',
        destination: '/sarfaesi-act-bajaj-finance-property-action-notice',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-property-possession',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/sarfaesi-act-rules',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/section-138-cheque-bounce',
        destination: '/section-138-cheque-bounce-loan-default',
        permanent: true,
      },
      {
        source: '/section-60-cpc-protection-from-attachment',
        destination: '/bank-filed-civil-suit-for-loan-recovery-order-37-cpc-summons',
        permanent: true,
      },
      {
        source: '/send-a-legal-notice',
        destination: '/legal-notice-for-loan-recovery',
        permanent: true,
      },
      {
        source: '/send-legal-notice',
        destination: '/legal-notice-for-loan-recovery',
        permanent: true,
      },
      {
        source: '/services/cibil-repair',
        destination: '/credit-score-improvement',
        permanent: true,
      },
      {
        source: '/services/cibil-score-after-loan-settlement',
        destination: '/how-to-improve-cibil-score-after-loan-settlement',
        permanent: true,
      },
      {
        source: '/services/credit-card-settlement-process',
        destination: '/services/credit-card-settlement',
        permanent: true,
      },
      {
        source: '/services/how-to-stop-recovery-agent-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/services/legal-notice',
        destination: '/legal-notice-for-loan-recovery',
        permanent: true,
      },
      {
        source: '/services/rbi-guidelines-for-loan-defaulters',
        destination: '/top-10-rbi-rules-for-loan-defaulters-rights',
        permanent: true,
      },
      {
        source: '/settle-loan-legally',
        destination: '/startup-loan-legal-advisory',
        permanent: true,
      },
      {
        source: '/settled-vs-closed-cibil-status',
        destination: '/personal-loan-settlement-vs-closure',
        permanent: true,
      },
      {
        source: '/settlement-impact-on-cibil-score',
        destination: '/does-settlement-impact-a-co-borrower',
        permanent: true,
      },
      {
        source: '/settlement-request-letter',
        destination: '/personal-loan-settlement-letter-format',
        permanent: true,
      },
      {
        source: '/stop-bank-auction',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/stop-bank-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/stop-recovery-agent-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/stop-recovery-agents',
        destination: '/rbi-rules-for-recovery-agents',
        permanent: true,
      },
      {
        source: '/stop-recovery-harassment',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/supreme-court-judgments-on-cheque-bounce',
        destination: '/section-138-cheque-bounce-loan-default',
        permanent: true,
      },
      {
        source: '/supreme-court-judgments-on-section-65b',
        destination: '/recording-recovery-agent-calls-legal-evidence',
        permanent: true,
      },
      {
        source: '/symbolic-possession-rules',
        destination: '/sarfaesi-act-bajaj-finance-property-action-notice#symbolic-possession',
        permanent: true,
      },
      {
        source: '/symbolic-vs-physical-possession',
        destination: '/sarfaesi-act-bajaj-finance-property-action-notice#symbolic-possession',
        permanent: true,
      },
      {
        source: '/templates',
        destination: '/all-queries',
        permanent: true,
      },
      {
        source: '/understanding-co-borrower-vs-guarantor',
        destination: '/can-banks-contact-guarantor-for-recovery',
        permanent: true,
      },
      {
        source: '/understanding-emi-calculations',
        destination: '/arrear-emi-meaning-vs-overdue',
        permanent: true,
      },
      {
        source: '/understanding-sarfaesi-act-rules',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/unsecured-loan-settlement',
        destination: '/unsecured-business-loan-settlement',
        permanent: true,
      },
      {
        source: '/what-is-loan-settlement',
        destination: '/what-is-personal-loan-settlement',
        permanent: true,
      },
      {
        source: '/what-to-do-if-bank-account-frozen-for-loan-default',
        destination: '/bank-freeze-salary-account-loan-default',
        permanent: true,
      },
      {
        source: '/what-to-do-when-loan-recovery-agents-harass-you',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/what-to-do-when-recovery-agents-harass-you',
        destination: '/how-to-stop-loan-recovery-harassment',
        permanent: true,
      },
      {
        source: '/what-to-do-when-you-receive-sarfaesi-act-section-13-4-possession-notice',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/what-to-do-when-bank-issues-sarfaesi-symbolic-possession-notice',
        destination: '/auction-notice-challenge',
        permanent: true,
      },
      {
        source: '/can-i-go-to-jail-for-not-paying-personal-loan',
        destination: '/can-i-go-to-jail-for-loan-default',
        permanent: true,
      },
      {
        source: '/how-it-works',
        destination: '/#process',
        permanent: true,
      },
      {
        source: '/how-do-loan-recovery-agents-get-my-details-when-my-friend-defaults-to-pay-and-call-me-asking-for-his-information',
        destination: '/how-recovery-agents-get-your-number-when-friend-defaults',
        permanent: true,
      },
      {
        source: '/faqs/is-it-possible-to-settle-a-joint-loan-and-what-are-the-implications-for-co-borrowers',
        destination: '/faqs/joint-loan-settlement-co-borrower-implications',
        permanent: true,
      },
      {
        source: '/faqs/find-debt-settlement-services-known-for-effective-talks',
        destination: '/faqs/find-debt-settlement-services-known-for-effective-negotiation',
        permanent: true,
      },
      {
        source: '/find-debt-settlement-services-known-for-effective-talks',
        destination: '/faqs/find-debt-settlement-services-known-for-effective-negotiation',
        permanent: true,
      },
      {
        source: '/how-to-start-a-loan-settlement-request-through-a-banks-online-portal',
        destination: '/how-to-initiate-a-loan-settlement-request-through-a-banks-online-portal',
        permanent: true,
      },
      {
        source: '/available-loan-settlement-plans-for-salaried-people-via-fintech-apps',
        destination: '/available-loan-settlement-plans-for-salaried-individuals-via-fintech-apps',
        permanent: true,
      },
      {
        source: '/how-can-i-start-a-full-and-final-settlement-discussion-with-my-bank',
        destination: '/how-can-i-initiate-a-full-and-final-settlement-discussion-with-my-bank',
        permanent: true,
      },
      {
        source: '/best-lawyer-for-records-review-of-loan-agreement',
        destination: '/best-lawyer-for-documentation-review-of-loan-agreement',
        permanent: true,
      },
      {
        source: '/best-lawyer-for-loan-recovery-records',
        destination: '/best-lawyer-for-loan-recovery-documentation',
        permanent: true,
      },
      {
        source: '/loan-default-emi-foreclosure-help',
        destination: '/loan-default-emi-foreclosure-assistance',
        permanent: true,
      },
      {
        source: '/bounce-charges-legal-limit-rbi',
        destination: '/stop-emi-bounce-cycle-for-good',
        permanent: true,
      },
    ];

    // Older redirects must not chain into a page that was merged or removed on 2026-12-14:
    // re-point them at the final URL, and drop the ones whose target is now 410.
    const resolved = legacy
      .filter((rule) => !goneSet.has(rule.destination))
      .map((rule) => (prune.redirects[rule.destination] ? { ...rule, destination: prune.redirects[rule.destination] } : rule));
    const merged: RedirectRule[] = Object.entries(prune.redirects).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
    return [...resolved, ...merged];
  },
};

export default nextConfig;
