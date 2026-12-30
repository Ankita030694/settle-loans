import Link from "next/link";
import {
  AppPage, Arrow, Art, Faqs, Hero, No, WrittenBy, Yes,
} from "@/components/app-style/parts";
import { playStoreUrl } from "@/lib/app-links";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "Loan Settlement Services in India | SettleLoans",
  description: "Personal loan, credit card or recovery agents? See which loans SettleLoans can help with, what is included and what we never do.",
  path: "/services",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  crumbs: [["Services", "/services"]],
  published: "2026-12-29",
  modified: "2026-12-30",
});

const FAQS = [
  { q: "Which loans can you help with?", a: "Personal loans, credit cards, business loans, NBFC loans and app loans. For a car loan or any other loan, message us and we will tell you if we can help." },
  { q: "How much do your services cost?", a: "The first talk is free. If you go ahead, we charge a professional fee. We explain it before any work starts." },
  { q: "Do you give loans?", a: "No. We are not a bank or a lender. We help you settle the loans you already have." },
  { q: "Do I pay the settlement money to you?", a: "No. You pay it straight to your bank or finance company, after you get its letter." },
  { q: "Can you help me outside Gurugram?", a: "Yes. We help people across India. You can chat with us on WhatsApp." },
];

export default function ServicesPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="services_hero"
        title="Loan settlement services that help you close your loan"
        lead="Personal loan, credit card or recovery agents: pick your problem and we tell you honestly how we can help."
        points={["Free first talk", "We explain our fee before any work starts", "You pay the bank directly"]}
      />

      <section id="services">
        <div className="wrap">
          <h2>What do you need help with?</h2>
          <ul className="link-cards service-cards">
            <li>
              <Link href="/services/personal-loan-settlement">
                <span className="art-circle"><Art name="loan" /></span>
                <div><b>Personal loan settlement</b><p>Cannot pay your EMI? We ask the bank or NBFC to close the loan for one lower amount.</p></div>
                <Arrow size={22} />
              </Link>
            </li>
            <li>
              <Link href="/services/credit-card-settlement">
                <span className="art-circle"><Art name="card" /></span>
                <div><b>Credit card settlement</b><p>Bill too big to pay? We ask the bank to close the card for one lower amount.</p></div>
                <Arrow size={22} />
              </Link>
            </li>
            <li>
              <Link href="/how-to-stop-loan-recovery-harassment">
                <span className="art-circle"><Art name="ring" /></span>
                <div><b>Recovery agent harassment</b><p>Threats or late calls? We check what happened and complain to the bank for you.</p></div>
                <Arrow size={22} />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Other loans we can help with</h2>
          <ul className="tiles cols-4">
            <li>
              <span className="art-circle"><Art name="shop" /></span>
              <div><b>Business loans</b><p><Link href="/unsecured-business-loan-settlement">Read the guide</Link></p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="coin" /></span>
              <div><b>NBFC loans</b><p><Link href="/services/nbfc-loan-settlement">Read the guide</Link></p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="phone-app" /></span>
              <div><b>App loans</b><p><Link href="/app-loan-settlement">Read the guide</Link></p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="papers" /></span>
              <div><b>More than one loan</b><p><Link href="/multiple-personal-loan-settlement">Read the guide</Link></p></div>
            </li>
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What our loan settlement service includes</h2>
          <div className="do-dont">
            <div>
              <h3>We will</h3>
              <ul>
                <li className="yes"><Yes /><span>Give you a free first talk</span></li>
                <li className="yes"><Yes /><span>Talk to the bank in writing</span></li>
                <li className="yes"><Yes /><span>Share every offer with you</span></li>
                <li className="yes"><Yes /><span>Check the bank’s letter before you pay</span></li>
                <li className="yes"><Yes /><span>Check your No Dues Certificate</span></li>
              </ul>
            </div>
            <div>
              <h3>We will not</h3>
              <ul>
                <li className="no"><No /><span>Give you a new loan</span></li>
                <li className="no"><No /><span>Collect your settlement money</span></li>
                <li className="no"><No /><span>Promise a fixed discount or date</span></li>
              </ul>
            </div>
          </div>
          <Link className="text-link" href="/how-it-works">See the steps and fees <Arrow size={22} /></Link>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Is our service right for you?</h2>
          <ul className="choices">
            <li className="ours">
              <Art name="closed" />
              <div><span>You owe ₹3 lakh or more and cannot pay</span><b>Our team can help</b><p>Send the form or chat with us on WhatsApp.</p></div>
            </li>
            <li>
              <Art name="phone-app" />
              <div>
                <span>You owe less than ₹3 lakh</span>
                <b>Use the free help in our app</b>
                <p>
                  <a href={playStoreUrl("home")} target="_blank" rel="noopener noreferrer" aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)">Get the free app</a>
                </p>
              </div>
            </li>
            <li><Art name="emi" /><div><span>You can still pay the full EMI</span><b>Keep paying</b><p>Best for your CIBIL score.</p></div></li>
          </ul>
        </div>
      </section>

      <Faqs items={FAQS} />
      <WrittenBy />
    </AppPage>
  );
}
