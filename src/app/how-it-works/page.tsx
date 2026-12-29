import {
  AppPage, Art, EndHelp, Faqs, Hero, Papers, SettlementSources, WrittenBy, Yes,
} from "@/components/app-style/parts";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "Loan Settlement Process and Fees | SettleLoans",
  description: "See the loan settlement process in 5 steps: who does what, how long it takes, the papers you need and who you pay. First talk is free.",
  path: "/how-it-works",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  crumbs: [["How it works", "/how-it-works"]],
  published: "2026-12-29",
  modified: "2026-12-29",
});

const FAQS = [
  { q: "Loan settlement kaise hota hai?", a: "Aap hume apna loan aur apni dikkat batate hain. Hum bank se likhit mein baat karte hain. Bank maan jaye to settlement letter deta hai. Phir aap paisa seedha bank ko dete hain." },
  { q: "Is loan settlement legal in India?", a: "Yes. RBI rules let banks and finance companies settle a loan for less than the full amount. The lender decides, so nobody can promise it." },
  { q: "How do I get a No Dues Certificate?", a: "Ask the bank for it in writing after your last payment. We check that it matches your settlement letter." },
  { q: "What if the bank says no?", a: "The bank can refuse. We then tell you your other choices, such as asking for more time to pay." },
  { q: "Do I have to visit your office?", a: "No. You can start on your phone. You can also visit us in Gurugram." },
  { q: "Will the calls stop?", a: "Our legal team handles the calls and complains if agents break the rules. The bank can still contact you within RBI rules." },
];

export default function HowItWorksPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="how_it_works_hero"
        title="How loan settlement works, step by step"
        lead="Five steps from your first message to a closed loan. You always know what happens next."
        points={["Free first talk", "We explain our fee before any work starts", "Usually takes 3 to 12 months"]}
      />

      <section id="steps">
        <div className="wrap">
          <h2>The loan settlement process in 5 steps</h2>
          <ol className="who-steps">
            <li className="by-you">
              <em className="art-circle"><Art name="wa" /></em>
              <div><span>You</span><h3>1. Tell us what you owe</h3><p>Loans, cards and any notices.</p></div>
            </li>
            <li className="by-us">
              <em className="art-circle"><Art name="notice" /></em>
              <div><span>We</span><h3>2. Check your papers</h3><p>We tell you honestly if settlement suits you.</p></div>
            </li>
            <li className="by-us">
              <em className="art-circle"><Art name="bank" /></em>
              <div><span>We</span><h3>3. Talk to the bank</h3><p>In writing. We share every offer with you.</p></div>
            </li>
            <li className="by-bank">
              <em className="art-circle"><Art name="reply" /></em>
              <div><span>Bank</span><h3>4. Gives a settlement letter</h3><p>Do not pay before you get it.</p></div>
            </li>
            <li className="by-you">
              <em className="art-circle"><Art name="closed" /></em>
              <div><span>You</span><h3>5. Pay the bank, and it closes</h3><p>You collect a No Dues Certificate.</p></div>
            </li>
          </ol>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How long does loan settlement take?</h2>
          <div className="months">
            <div className="months-bar" role="img" aria-label="Most settlements finish between month 3 and month 12">
              <i>1</i>
              <i>2</i>
              <i className="on">3</i>
              <i className="on">4</i>
              <i className="on">5</i>
              <i className="on">6</i>
              <i className="on">7</i>
              <i className="on">8</i>
              <i className="on">9</i>
              <i className="on">10</i>
              <i className="on">11</i>
              <i className="on">12</i>
            </div>
            <p>Usually <b>3 to 12 months</b>. It depends on how many loans you have and how the bank replies.</p>
          </div>
        </div>
      </section>

      <section id="fees">
        <div className="wrap">
          <h2>Loan settlement fees: who do you pay?</h2>
          <div className="fees">
            <div className="fees-you">You</div>
            <ul>
              <li><i></i><div><b>Settlement amount</b><p>Straight to your bank</p></div><span className="art-circle"><Art name="bank" /></span></li>
              <li>
                <i></i>
                <div><b>Our fee</b><p>To SettleLoans, only if you go ahead</p></div>
                <span className="art-circle"><Art name="coin" /></span>
              </li>
            </ul>
          </div>
          <ul className="ticks">
            <li><Yes />The first talk is free</li>
            <li><Yes />We explain the fee before work starts</li>
            <li><Yes />You decide if you want to go ahead</li>
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap"><h2>Papers to keep ready</h2><Papers /></div>
      </section>

      <Faqs items={FAQS} />
      <WrittenBy><SettlementSources /></WrittenBy>
      <EndHelp origin="how_it_works_bottom" />
    </AppPage>
  );
}
