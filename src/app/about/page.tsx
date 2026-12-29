import Link from "next/link";
import {
  AboutHero, AppPage, Arrow, Art, EndHelp, No, Yes,
} from "@/components/app-style/parts";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "About SettleLoans | Loan Settlement Company",
  description: "Meet the advocates and settlement team behind SettleLoans, see where our Gurugram office is, and read what we will never promise you.",
  path: "/about",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  type: "AboutPage",
  crumbs: [["About", "/about"]],
  published: "2026-12-10",
  modified: "2026-12-29",
});

export default function AboutPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <AboutHero
        title="We help people settle loans they cannot pay"
        lead="SettleLoans is a loan settlement company in Gurugram. Our advocates and settlement team talk to banks and NBFCs for you."
      />
      <section>
        <div className="wrap">
          <h2>What we do</h2>
          <ul className="tiles cols-3">
            <li>
              <span className="art-circle"><Art name="card" /></span>
              <div><b>Settle personal loans and credit cards</b><p>We ask the bank for one lower amount.</p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="complain" /></span>
              <div><b>Act on recovery agent harassment</b><p>We complain when agents break the rules.</p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="reply" /></span>
              <div><b>Check your papers</b><p>We match the letter, receipts and No Dues Certificate.</p></div>
            </li>
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Our promise to you</h2>
          <div className="do-dont">
            <div>
              <h3>We will</h3>
              <ul>
                <li className="yes"><Yes /><span>Tell you if settlement is not right for you</span></li>
                <li className="yes"><Yes /><span>Explain our fee before work starts</span></li>
                <li className="yes"><Yes /><span>Share every offer from the bank</span></li>
              </ul>
            </div>
            <div>
              <h3>We will never</h3>
              <ul>
                <li className="no"><No /><span>Promise a fixed discount or date</span></li>
                <li className="no"><No /><span>Ask for your PAN, Aadhaar or OTP on this site</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Who runs SettleLoans?</h2>
          <ul className="facts">
            <li><span>Our team</span><b>In-house advocates and a settlement team</b></li>
            <li><span>Our group</span><b>The same team runs AMA Legal Solutions and CredSettle</b></li>
            <li><span>Our office</span><b>Ground Floor, Platina Tower, Mehrauli-Gurgaon Road, DLF Phase 1, Gurugram</b></li>
          </ul>
          <a className="text-link" href="https://maps.app.goo.gl/Uqcz1TTYyiqjcQC7A" target="_blank" rel="noopener noreferrer">Open in Google Maps <Arrow /></a>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Who writes and checks this website?</h2>
          <ul className="tiles cols-3">
            <li>
              <span className="art-circle"><Art name="plan" /></span>
              <div><b>Our own team writes it</b><p>See our author <Link href="/authors/ashish-jhangra">Ashish Jhangra</Link>.</p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="notice" /></span>
              <div><b>Our advocates check legal pages</b><p>Before they go live, and when the law changes.</p></div>
            </li>
            <li>
              <span className="art-circle"><Art name="bank" /></span>
              <div><b>We use official sources</b><p>Read our <Link href="/editorial-policy">editorial policy</Link>.</p></div>
            </li>
          </ul>
        </div>
      </section>

      <EndHelp origin="about_bottom" id="get-help-start" />
    </AppPage>
  );
}
