import Navbar from "@/components/Navbar";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
// FontAwesome icon sizing for server-rendered pages (was injected at runtime by the old client Footer).
import "@/components/fontawesome-icons.css";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import WhatsAppLinkTagger from "@/components/WhatsAppLinkTagger";
import PageViewTracker from "@/components/PageViewTracker";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import ReCaptchaWrapper from "@/components/ReCaptchaWrapper";

// GA4 property previously initialised through Firebase Analytics on every page.
const GA_MEASUREMENT_ID = "G-RJHYN1MW8T";
const META_PIXEL_ID = "1508348043563735";

const satoshi = localFont({
  src: "../../public/font/WEB/fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.settleloans.in"),
  title: "Loan Settlement Services - Debt Relief & Legal Assistance in India",
  description: "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
  keywords: ["loan settlement", "debt settlement India", "debt relief services", "legal help for loan defaults", "bank loan settlement", "NPA settlement experts", "credit score improvement"],
  authors: [{ name: "SettleLoans" }],
  creator: "SettleLoans",
  publisher: "SettleLoans",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "Loan Settlement & Debt Relief Services | SettleLoans",
    description: "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
    url: "https://www.settleloans.in",
    siteName: "SettleLoans",
    images: [
      {
        url: "https://www.settleloans.in/og-image.jpg", // Ensure this image exists
        width: 1200,
        height: 630,
        alt: "SettleLoans - Professional Debt Settlement",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loan Settlement & Debt Relief Services | SettleLoans",
    description: "Resolve personal loans, credit card dues, and recovery harassment with legal debt settlement and RBI-compliant advisory across India.",
    images: ["https://www.settleloans.in/twitter-image.jpg"], // Ensure this image exists
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.settleloans.in/#organization",
    "name": "SettleLoans",
    "url": "https://www.settleloans.in",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.settleloans.in/logo/logo1.png",
      "width": 192,
      "height": 192
    },
    "email": "info@settleloans.in",
    "telephone": "+91-98212-19819",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Ground Floor, Platina Tower, Mehrauli-Gurgaon Rd, A Block, DLF Phase 1",
      "addressLocality": "Gurugram",
      "addressRegion": "Haryana",
      "postalCode": "122002",
      "addressCountry": "IN"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-98212-19819",
      "contactType": "customer service",
      "areaServed": "IN",
      "availableLanguage": "en"
    }
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
            aria-hidden="true"
          />
        </noscript>
      </head>
      <body
        className={`${satoshi.variable} antialiased`}
      >
        <ReCaptchaWrapper>
          <PageViewTracker />
          <Navbar />
          <div>
             {children}
          </div>
          <Footer />
          <WhatsAppWidget />
          <WhatsAppLinkTagger />
          <Analytics />
        </ReCaptchaWrapper>

        {/* Third-party tags load in browser idle time after onload, off the critical path. */}
        <Script
          id="ga4-gtag"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="lazyOnload"
        />
        <Script id="ga4-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <Script id="facebook-pixel" strategy="lazyOnload">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
      </body>
    </html>
  );
}
