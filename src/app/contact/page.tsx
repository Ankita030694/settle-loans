import {
  AppPage, Arrow, Art, Faqs, Hero,
} from "@/components/app-style/parts";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";
import { OFFICE_MAP_HREF, OFFICE_SHORT } from "@/lib/office";

const PAGE = {
  title: "Contact SettleLoans | Free Loan Settlement Advice",
  description: "WhatsApp, email or visit SettleLoans in Gurugram for help with a personal loan, credit card or recovery agent. The first talk is free.",
  path: "/contact",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = pageJsonLd({
  ...PAGE,
  type: "ContactPage",
  crumbs: [["Contact", "/contact"]],
  published: "2026-10-27",
  modified: "2026-12-30",
});

const FAQS = [
  { q: "Is my information safe?", a: "Yes. We do not share your details with recovery agents." },
  { q: "Do you help people outside Gurugram?", a: "Yes. We help people across India. You can chat with us on WhatsApp." },
  { q: "What should I keep ready?", a: "Your loan or card statement and any notice from the bank. You can also start without them." },
];

export default function ContactPage() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="contact_form"
        title="Talk to us about your loan or card"
        lead="Personal loan, credit card or recovery agents: tell us in a minute, or chat with us on WhatsApp. The first talk is free."
        points={["No sign-in and no SMS code", "We never ask for PAN, Aadhaar or a bank OTP", "A SettleLoans adviser gets back to you"]}
      />

      <section>
        <div className="wrap">
          <h2>Message or visit us</h2>
          <ul className="link-cards three">
            <li>
              <a href="https://wa.me/919289622596?text=I%20want%20to%20settle%20my%20loans" target="_blank" rel="noopener noreferrer">
                <span className="art-circle"><Art name="wa" /></span>
                <div><b>WhatsApp</b><p>Chat with us</p></div>
                <Arrow size={22} />
              </a>
            </li>
            <li>
              <a href="mailto:help@settleloans.in">
                <span className="art-circle">
                  <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                    <rect x="6" y="14" width="52" height="38" rx="6" fill="#1F5EFF" />
                    <path d="M9 18l23 19 23-19" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div><b>Email</b><p>help@settleloans.in</p></div>
                <Arrow size={22} />
              </a>
            </li>
            <li>
              <a href={OFFICE_MAP_HREF} target="_blank" rel="noopener noreferrer">
                <span className="art-circle">
                  <svg className="art" viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
                    <ellipse cx="32" cy="57" rx="14" ry="3.500" fill="#0A2540" />
                    <path d="M32 54C20 40 14 33 14 24a18 18 0 0 1 36 0c0 9-6 16-18 30z" fill="#1F5EFF" />
                    <circle cx="32" cy="24" r="7.500" fill="#fff" />
                  </svg>
                </span>
                <div><b>Visit</b><p>{OFFICE_SHORT}</p></div>
                <Arrow size={22} />
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>When we are open</h2>
          <div className="week" role="img" aria-label="Open Monday to Saturday, 9 am to 7 pm. Closed on Sunday">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span className="off">Sun</span>
          </div>
          <p className="week-text"><b>Monday to Saturday, 9 am to 7 pm</b><br />Closed on Sundays and national holidays</p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What happens next</h2>
          <ol className="how-steps three">
            <li><b className="art-circle"><Art name="plan" /><i>1</i></b><div><h3>You send the form</h3><p>It takes about a minute.</p></div></li>
            <li>
              <b className="art-circle"><Art name="wa" /><i>2</i></b>
              <div><h3>We get back to you</h3><p>We ask about your loans and income.</p></div>
            </li>
            <li>
              <b className="art-circle"><Art name="ask" /><i>3</i></b>
              <div><h3>You get honest advice</h3><p>We tell you if settlement suits you.</p></div>
            </li>
          </ol>
        </div>
      </section>

      <Faqs items={FAQS} />
    </AppPage>
  );
}
