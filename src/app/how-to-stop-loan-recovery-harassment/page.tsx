import Image from "next/image";
import Link from "next/link";
import {
  AppPage, Art, EndHelp, Faqs, Hero, No, RecoveryRules, WrittenBy, Yes,
} from "@/components/app-style/parts";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "How to Stop Recovery Agent Harassment | SettleLoans",
  description: "Recovery agents calling at night, visiting home or troubling family? See what RBI rules allow, what proof to save and where to complain.",
  path: "/how-to-stop-loan-recovery-harassment",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  crumbs: [["Recovery agent harassment", "/how-to-stop-loan-recovery-harassment"]],
  published: "2026-04-02",
  modified: "2026-12-29",
});

const FAQS = [
  { q: "Can I go to jail for not paying a loan?", a: "Not being able to repay is not a crime by itself. Fraud or a bounced cheque is different, so tell us if you have either." },
  { q: "Can agents take things from my house?", a: "No. For a personal loan or card, nobody can take your things without a court order." },
  { q: "How do I complain about a recovery agent?", a: "Write to the bank’s grievance officer first and attach your proof. If you get no proper reply in 30 days, complain to the RBI Ombudsman within the next 90 days. It is free." },
  { q: "Will the calls stop if I settle the loan?", a: "Once you settle and pay, there is nothing left to recover. Keep the No Dues Certificate as proof. Until then, the bank can contact you within RBI rules." },
];

export default function RecoveryHarassmentPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="harassment_hero"
        title="How to stop recovery agent harassment"
        lead="You do not have to face them alone. We check what happened and complain to the bank for you."
        points={["Our legal team handles your case", "Free first talk", "We never ask for PAN, Aadhaar or a bank OTP"]}
      />

      <section id="signs">
        <div className="wrap">
          <h2>Is this recovery agent harassment?</h2>
          <ul className="tiles cols-3 not-allowed">
            <li><span className="art-circle"><Art name="ring" /></span><div><b>Calls before 8 am or after 7 pm</b></div></li>
            <li><span className="art-circle"><Art name="threat" /></span><div><b>Threats or bad language</b></div></li>
            <li>
              <span className="art-circle">
                <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                  <circle cx="22" cy="23" r="9" fill="#0A2540" />
                  <path d="M5 54c0-12 7-18 17-18s17 6 17 18z" fill="#0A2540" />
                  <circle cx="43" cy="26" r="8" fill="#1F5EFF" />
                  <path d="M28 54c0-11 6-16 15-16s16 5 16 16z" fill="#1F5EFF" stroke="#E3EDFF" strokeWidth="2.500" />
                </svg>
              </span>
              <div><b>Troubling your family or office</b></div>
            </li>
            <li><span className="art-circle"><Art name="shame" /></span><div><b>Shaming you in public or online</b></div></li>
            <li>
              <span className="art-circle">
                <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                  <rect x="6" y="14" width="52" height="38" rx="6" fill="#fff" stroke="#004C94" strokeWidth="3.500" />
                  <circle cx="21" cy="28" r="5.500" fill="#1F5EFF" />
                  <path d="M12 44c0-6 4-9 9-9s9 3 9 9z" fill="#1F5EFF" />
                  <path d="M37 27h14M37 35h14M37 43h8" stroke="#C7D9FF" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
              <div><b>An agent who shows no ID card</b></div>
            </li>
            <li><span className="art-circle"><Art name="fake" /></span><div><b>Calls that hide who they are</b></div></li>
          </ul>
          <p className="note">Agents are not allowed to do any of these. From RBI rules for <RecoveryRules />, from 1 January 2027. Calls at other times need your permission.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What can recovery agents do?</h2>
          <p className="lead">Short answers from RBI’s own rules.</p>
          <ul className="answers">
            <li><span className="no">No</span><div><h3>Can they call after 7 pm?</h3><p>No, <Link href="/rbi-guidelines-calling-after-7pm">unless you asked them to</Link>.</p></div></li>
            <li>
              <span className="yes">Yes</span>
              <div><h3>Can they call on Sunday?</h3><p>Yes. RBI does not ban Sundays. The 8 am to 7 pm limit still applies.</p></div>
            </li>
            <li>
              <span className="yes">Yes</span>
              <div>
                <h3>Can they come to my house?</h3>
                <p>Yes, from 8 am to 7 pm. The bank must tell you the agency’s details at least one day before the first visit.</p>
              </div>
            </li>
            <li>
              <span className="yes">Yes</span>
              <div><h3>Can they visit my office?</h3><p>Yes, but they should first use the meeting place you choose. See <Link href="/can-bank-recovery-agents-contact-my-employer-or-hr-about-loan-default">calls to your employer</Link>.</p></div>
            </li>
            <li>
              <span className="no">No</span>
              <div><h3>Can they talk to my family about my loan?</h3><p>No. They can discuss it only with you or your guarantor. See <Link href="/recovery-agents-calling-family-members-law">calls to family</Link> and <Link href="/can-bank-recovery-agents-call-references-and-relatives-for-loan-default">references</Link>.</p></div>
            </li>
            <li>
              <span className="no">No</span>
              <div><h3>Can they use photos or contacts from my phone?</h3><p>No. They cannot use them for recovery. See <Link href="/cyber-crime-complaint-illegal-loan-apps-blackmail">loan app blackmail</Link>.</p></div>
            </li>
          </ul>
          <p className="note">From RBI rules for <RecoveryRules />, from 1 January 2027.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What proof should you save?</h2>
          <div className="proof">
            <figure className="photo">
              <Image src="/home/phone-call.jpg" alt="A person at home holding a ringing phone, with unpaid bills on the table" width={1280} height={720} sizes="(max-width: 1023px) 100vw, 600px" />
            </figure>
            <ul className="tiles">
              <li><span className="art-circle"><Art name="call" /></span><div><b>Call log</b><p>Number, date and time</p></div></li>
              <li><span className="art-circle"><Art name="wa" /></span><div><b>Messages</b><p>Take a screenshot</p></div></li>
              <li>
                <span className="art-circle">
                  <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                    <rect x="23" y="6" width="18" height="32" rx="9" fill="#1F5EFF" />
                    <path d="M14 30a18 18 0 0 0 36 0M32 48v8M22 57h20" stroke="#0A2540" strokeWidth="4.500" strokeLinecap="round" />
                  </svg>
                </span>
                <div><b>Call recordings</b><p>Do not delete them</p></div>
              </li>
              <li><span className="art-circle"><Art name="door-open" /></span><div><b>Visits</b><p>Note the name, time and ID card</p></div></li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How we act against harassment</h2>
          <ol className="how-steps">
            <li>
              <b className="art-circle"><Art name="wa" /><i>1</i></b>
              <div><h3>You tell us what happened</h3><p>Share the proof you saved.</p></div>
            </li>
            <li>
              <b className="art-circle"><Art name="complain" /><i>2</i></b>
              <div><h3>We complain to the bank in writing</h3><p>It goes to the bank’s grievance officer.</p></div>
            </li>
            <li>
              <b className="art-circle">
                <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                  <rect x="8" y="12" width="48" height="44" rx="6" fill="#fff" stroke="#004C94" strokeWidth="3.500" />
                  <path d="M8 26V18a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v8z" fill="#004C94" />
                  <path d="M21 7v9M43 7v9" stroke="#0A2540" strokeWidth="4" strokeLinecap="round" />
                  <path d="M23 41l6 6 12-12" stroke="#1F5EFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <i>3</i>
              </b>
              <div><h3>The bank gets 30 days to reply</h3><div className="thirty-days"><i></i></div></div>
            </li>
            <li>
              <b className="art-circle"><Art name="bank" /><i>4</i></b>
              <div>
                <h3>No proper reply? We go to the RBI Ombudsman</h3>
                <p>It is free. You can also file it yourself at <a href="https://cms.rbi.org.in" target="_blank" rel="noopener noreferrer">cms.rbi.org.in</a>.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>When should you call the police?</h2>
          <p className="lead">If an agent threatens you, hits you or forces their way into your home, call <b>112</b>.</p>
          <p className="also">Read more: <Link href="/rbi-rules-for-recovery-agents">RBI rules for agents</Link>, <Link href="/recovery-agent-visiting-workplace-office">office visits</Link>, <Link href="/recovery-agent-harassment-complaint">how to complain</Link> and <Link href="/how-to-identify-fake-recovery-agents">fake agents</Link>.</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What we can and cannot do</h2>
          <div className="do-dont">
            <div>
              <h3>We can</h3>
              <ul>
                <li className="yes"><Yes /><span>Handle the calls for you</span></li>
                <li className="yes"><Yes /><span>Complain when agents break rules</span></li>
                <li className="yes"><Yes /><span>Help you settle the loan</span></li>
              </ul>
            </div>
            <div>
              <h3>We cannot</h3>
              <ul>
                <li className="no"><No /><span>Stop the bank from contacting you at all</span></li>
                <li className="no"><No /><span>Make the loan disappear</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Faqs items={FAQS} />
      <WrittenBy>Sources: RBI recovery rules for <RecoveryRules /> and the <a href="https://rbi.org.in/Scripts/FAQView.aspx?Id=153" target="_blank" rel="noopener noreferrer">RBI Ombudsman</a>. </WrittenBy>
      <EndHelp origin="harassment_bottom" />
    </AppPage>
  );
}
