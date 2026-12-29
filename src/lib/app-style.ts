import type { Metadata } from "next";

/**
 * Pages that use the app-style design (owner, 2026-12-29). The shared menu and footer change their look on
 * these addresses only; every other page keeps the look it had.
 */
export const APP_STYLE_PATHS = [
  "/",
  "/services",
  "/services/personal-loan-settlement",
  "/services/credit-card-settlement",
  "/how-to-stop-loan-recovery-harassment",
  "/how-it-works",
  "/about",
  "/contact",
];

export function isAppStylePath(pathname: string | null): boolean {
  return pathname !== null && APP_STYLE_PATHS.includes(pathname);
}

const SITE = "https://www.settleloans.in";

interface PageInfo {
  title: string;
  description: string;
  /** "/" or "/about" */
  path: string;
}

/** Title, description, canonical address and share cards for one page. */
export function pageMetadata({ title, description, path }: PageInfo): Metadata {
  const url = `${SITE}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "SettleLoans",
      type: "website",
      images: [{ url: `${SITE}/og-image.jpg`, width: 1200, height: 630, alt: "SettleLoans" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE}/twitter-image.jpg`] },
  };
}

/** WebPage + breadcrumb. No FAQ, rating or review markup. */
export function pageJsonLd({ title, description, path, type = "WebPage", crumbs, published, modified }: PageInfo & {
  type?: "WebPage" | "AboutPage" | "ContactPage";
  /** Steps after Home: [name, path]. */
  crumbs: Array<[string, string]>;
  published: string;
  modified: string;
}) {
  const url = `${SITE}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: "en-IN",
        datePublished: published,
        dateModified: modified,
        publisher: { "@id": `${SITE}/#organization` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [["Home", "/"] as [string, string], ...crumbs].map(([name, item], i) => ({
          "@type": "ListItem", position: i + 1, name, item: `${SITE}${item}`,
        })),
      },
    ],
  };
}
