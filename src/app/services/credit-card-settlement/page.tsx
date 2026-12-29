import Link from "next/link";
import {
  AppPage, EndHelp, Faqs, Hero, No, RESULTS, Results, SettlementSources, SettlementSteps, WrittenBy, Yes,
} from "@/components/app-style/parts";
import SeeMore from "@/components/app-style/SeeMore";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "Credit Card Settlement in India | SettleLoans",
  description: "Unable to pay your credit card bill? See how credit card settlement works, what banks agreed to in 7 real letters and how to stay safe.",
  path: "/services/credit-card-settlement",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  crumbs: [["Services", "/services"], ["Credit card settlement", "/services/credit-card-settlement"]],
  published: "2026-01-29",
  modified: "2026-12-29",
});

const CARDS = RESULTS.filter((r) => r.loan.endsWith("credit card"));

const FAQS = [
  { q: "What happens if I do not pay my credit card bill?", a: "Late fees and interest are added every month. After 90 days, the bank marks it as a bad loan. It can also send you a legal notice." },
  { q: "Is credit card settlement legal in India?", a: "Yes. RBI rules let banks settle dues for less than the full amount. The bank decides each case." },
  { q: "Can I use the card after settlement?", a: "No. The bank closes the card once you settle." },
  { q: "I have more than one card. Can you help?", a: "Yes. Tell us about all your cards and loans, and we look at them together." },
  { q: "Will my CIBIL score fall after settlement?", a: "It can. Your report will say “Settled”, not “Closed”. Lenders see this when you apply again. Paying in full is better for your score." },
];

export default function CreditCardSettlementPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="credit_card_hero"
        title="Credit card settlement when the bill is too big"
        lead="Unable to pay your credit card bill? We ask the bank to close the card for one lower amount."
        points={["For bank credit cards", "Free first talk", "You get a letter from the bank before you pay"]}
      />

      <section>
        <div className="wrap">
          <h2>Why your credit card bill does not go down</h2>
          <p className="lead">If you pay only the minimum due, most of your money goes to interest.</p>
          <div className="bill">
            <div>
              <div className="bill-bars" role="img" aria-label="The bill falls only from 1,00,000 to about 87,800 in 12 months">
                <i style={{ height: "100.0%" }} className="end-bar"></i>
                <i style={{ height: "98.9%" }}></i>
                <i style={{ height: "97.9%" }}></i>
                <i style={{ height: "96.8%" }}></i>
                <i style={{ height: "95.8%" }}></i>
                <i style={{ height: "94.7%" }}></i>
                <i style={{ height: "93.7%" }}></i>
                <i style={{ height: "92.7%" }}></i>
                <i style={{ height: "91.7%" }}></i>
                <i style={{ height: "90.7%" }}></i>
                <i style={{ height: "89.7%" }}></i>
                <i style={{ height: "88.8%" }}></i>
                <i style={{ height: "87.8%" }} className="end-bar"></i>
              </div>
              <div className="bill-ends"><span>Bill today<b>₹1,00,000</b></span><span>After 12 months<b>₹87,800</b></span></div>
            </div>
            <div>
              <p className="cost-text">You pay about <b>₹58,900</b> in a year.</p>
              <div className="split-bar labelled">
                <span style={{ flex: 46.7, background: "#0A2540" }}><b>₹46,700</b>interest and tax</span>
                <span style={{ flex: 14, minWidth: "88px", background: "#1F5EFF" }}><b>₹12,200</b>off the bill</span>
              </div>
              <p className="note">Example: only the minimum due is paid (5% a month), 3.5% interest a month plus GST, no new spending.</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How much do banks settle a card for?</h2>
          <p className="lead">In 7 letters our clients received, banks agreed to take 14% to 37% of the card bill.</p>
          <div className="settle-range" role="img" aria-label="Settled at 14% to 37% of the amount owed">
            <div><i style={{ left: "14%", width: "23%" }}></i></div>
            <p><span style={{ left: "14%" }}>14%</span><span style={{ left: "37%" }}>37%</span><span style={{ left: "100%" }}>Full amount</span></p>
          </div>
          <Results list={CARDS.slice(0, 3)} />
          <SeeMore label="See 4 more"><Results list={CARDS.slice(3)} /></SeeMore>
          <p className="note">These 7 letters are examples, not an average. Our fees are not included. Your bank may offer more, less or nothing.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How credit card settlement works</h2>
          <SettlementSteps share="Your card statement and income papers." last="The bank closes the card" lastNote="You collect a No Dues Certificate." />
          <p className="also">Read more: <Link href="/sbi-card-credit-card-settlement-process">SBI Card settlement</Link>, <Link href="/credit-card-legal-notice-process-next-steps">credit card legal notice</Link>, <Link href="/will-loan-settlement-cause-banks-to-block-or-cancel-my-existing-credit-cards">your other cards</Link> and <Link href="/bank-one-time-settlement-ots-policy">bank OTS rules</Link>.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Can you pay a settlement in parts?</h2>
          <div className="five-parts">
            <p className="example-title">One HDFC Bank client could. ₹70,000 in 5 payments, 2025:</p>
            <ol>
              <li>Aug<b>₹14,000</b></li>
              <li>Sep<b>₹14,000</b></li>
              <li>Oct<b>₹14,000</b></li>
              <li>Nov<b>₹14,000</b></li>
              <li>Dec<b>₹14,000</b></li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Stay safe during card settlement</h2>
          <div className="do-dont">
            <div>
              <h3>Do this</h3>
              <ul>
                <li className="yes"><Yes /><span>Get the letter before you pay</span></li>
                <li className="yes"><Yes /><span>Pay only to the bank</span></li>
                <li className="yes"><Yes /><span>Keep every receipt</span></li>
              </ul>
            </div>
            <div>
              <h3>Do not do this</h3>
              <ul>
                <li className="no"><No /><span>Do not pay on a phone promise</span></li>
                <li className="no"><No /><span>Do not pay into a person’s account</span></li>
                <li className="no"><No /><span>Do not share your OTP</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Faqs items={FAQS} />
      <WrittenBy><SettlementSources /></WrittenBy>
      <EndHelp origin="credit_card_bottom" />
    </AppPage>
  );
}
