import Link from "next/link";
import {
  AppPage, Arrow, EndHelp, Faqs, Hero, No, Papers, SettlementSources, SettlementSteps, WrittenBy, Yes,
} from "@/components/app-style/parts";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "Personal Loan Settlement in India | SettleLoans",
  description: "Cannot pay your personal loan EMI? See how personal loan settlement works, when banks agree, papers you need and the CIBIL effect.",
  path: "/services/personal-loan-settlement",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  crumbs: [["Services", "/services"], ["Personal loan settlement", "/services/personal-loan-settlement"]],
  published: "2026-01-29",
  modified: "2026-12-29",
});

const FAQS = [
  { q: "Is loan settlement legal in India?", a: "Yes. RBI rules let banks and finance companies settle a loan for less than the full amount. The lender decides, so nobody can promise it." },
  { q: "How much will I have to pay?", a: "The bank decides. It looks at your income, your loan and how late the payments are. We never promise a fixed amount." },
  { q: "Can I pay the settlement in parts?", a: "Sometimes. One client paid in 2 parts and another in 5. The dates are written in the bank’s letter." },
  { q: "Will my CIBIL score fall after settlement?", a: "It can. Your report will say “Settled”, not “Closed”. Lenders see this when you apply again. Paying in full is better for your score." },
  { q: "Can I get a loan after settlement?", a: "Yes, but not soon. Under RBI rules, the same bank must wait at least 12 months before giving you a new loan. Other lenders decide for themselves." },
];

export default function PersonalLoanSettlementPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="personal_loan_hero"
        title="Personal loan settlement when you cannot pay the EMI"
        lead="Settlement means your bank or NBFC agrees to take one lower amount and close the loan. We ask for it on your behalf."
        points={["For bank and NBFC personal loans", "Free first talk", "You get a letter from the bank before you pay"]}
      />

      <section>
        <div className="wrap">
          <h2>A real loan settlement, in numbers</h2>
          <div className="example">
            <div>
              <p className="example-title">Axis Finance loan, July 2025</p>
              <div className="example-bar"><span>Owed</span><i style={{ width: "100%", background: "#C7D9FF" }}></i><b>₹6,38,656</b></div>
              <div className="example-bar"><span>Settled at</span><i style={{ width: "39.1%", background: "#1F5EFF" }}></i><b>₹2,50,000</b></div>
            </div>
            <div>
              <p className="example-title">Paid in 2 parts</p>
              <ol className="pay-parts"><li><span>30 July</span><b>₹1,25,000</b></li><li><span>30 August</span><b>₹1,25,000</b></li></ol>
            </div>
          </div>
          <p className="note">Taken from the client’s letter. Our fees are not included. Every case is different.</p>
        </div>
      </section>

      <section id="fit">
        <div className="wrap">
          <h2>Should you settle your personal loan?</h2>
          <div className="do-dont">
            <div>
              <h3>Settlement can help if</h3>
              <ul>
                <li className="yes"><Yes /><span>You have already missed EMIs</span></li>
                <li className="yes"><Yes /><span>You lost your job or your income fell</span></li>
                <li className="yes"><Yes /><span>You can arrange a lower amount, at once or in parts</span></li>
              </ul>
            </div>
            <div>
              <h3>Do not settle if</h3>
              <ul>
                <li className="no"><No /><span>You can still pay the full EMI</span></li>
                <li className="no"><No /><span>You need a new loan very soon</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How personal loan settlement works</h2>
          <SettlementSteps share="Your loan statement and income papers." last="The loan closes" lastNote="You collect a No Dues Certificate." />
          <Link className="text-link" href="/how-it-works">See the time and fees <Arrow /></Link>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>When do banks agree to settle a loan?</h2>
          <div className="late-timeline">
            <div className="late-bar"><i></i><i></i><i></i><i></i></div>
            <ol>
              <li><b>Day 1 to 30</b>Reminder calls</li>
              <li><b>Day 31 to 60</b>More calls</li>
              <li><b>Day 61 to 90</b>Notices</li>
              <li><b>After day 90</b><Link href="/can-i-settle-my-personal-loan-before-it-becomes-an-npa">Settlement talks are more likely</Link></li>
            </ol>
          </div>
          <p className="warning">Do not stop paying only to get a settlement. It harms your CIBIL score.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Papers you need for loan settlement</h2>
          <Papers />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Settled or closed: what is the difference?</h2>
          <p className="lead"><b>Closed</b> means you paid in full. <b>Settled</b> means the bank took less. Your CIBIL report shows which one.</p>
          <p className="also">Read more: <Link href="/loan-settlement">what is loan settlement</Link>, <Link href="/bank-one-time-settlement-ots-policy">bank OTS rules</Link>, <Link href="/loan-settlement-for-salaried-vs-self-employed">salaried or self-employed</Link> and <Link href="/can-bank-file-case-for-personal-loan">can a bank file a case</Link>.</p>
        </div>
      </section>

      <Faqs items={FAQS} />
      <WrittenBy><SettlementSources /></WrittenBy>
      <EndHelp origin="personal_loan_bottom" />
    </AppPage>
  );
}
