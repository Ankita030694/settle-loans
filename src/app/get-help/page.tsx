import type { Metadata } from "next";
import HelpForm from "@/components/help/HelpForm";

// A form page with little to read. Kept out of Google and the sitemap until the owner decides otherwise.
export const metadata: Metadata = {
  title: "Get Free Help With Your Loan | SettleLoans",
  description:
    "Tell us about your loan or credit card problem with a few quick taps. A SettleLoans adviser will call or message you. No sign-in needed.",
  alternates: { canonical: "https://www.settleloans.in/get-help" },
  robots: { index: false, follow: true },
};

export default function GetHelpPage() {
  return <HelpForm />;
}
