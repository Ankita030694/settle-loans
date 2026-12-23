import type { Metadata } from "next";
import MyRequest from "@/components/help/MyRequest";

// Shows private things about one person: never listed by Google, never in the sitemap.
export const metadata: Metadata = {
  title: "My Request | SettleLoans",
  description:
    "See the status of the help request you sent to SettleLoans from this browser, your safety code, and who will call or message you.",
  alternates: { canonical: "https://www.settleloans.in/my-request" },
  robots: { index: false, follow: false },
};

export default function MyRequestPage() {
  return <MyRequest />;
}
