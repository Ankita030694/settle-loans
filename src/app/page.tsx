import Image from "next/image";
import Link from "next/link";
import { Clock, Smartphone } from "lucide-react";
import Letters from "@/components/app-style/Letters";
import {
  AppPage, Arrow, Art, Faqs, Hero, No, RecoveryRules, RESULTS, Results, Yes,
} from "@/components/app-style/parts";
import SeeMore from "@/components/app-style/SeeMore";
import { playStoreUrl } from "@/lib/app-links";
import { pageJsonLd, pageMetadata } from "@/lib/app-style";

const PAGE = {
  title: "Loan Settlement Company in India | SettleLoans",
  description: "Unable to pay your personal loan or credit card? We ask your bank for a lower amount and act on recovery agent harassment. First talk is free.",
  path: "/",
};

export const metadata = pageMetadata(PAGE);

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.settleloans.in/#website",
  url: "https://www.settleloans.in/",
  name: "SettleLoans",
  inLanguage: "en-IN",
  publisher: { "@id": "https://www.settleloans.in/#organization" },
};

const BANKS = [
  ["HDFC Bank", "37.svg", "hdfc-bank"],
  ["Axis Bank", "7.svg", "axis-bank"],
  ["SBI Bank", "74.svg", "sbi"],
  ["ICICI Bank", "40.svg", "icici-bank"],
  ["Kotak Mahindra", "55.svg", "kotak-bank"],
  ["IDFC First Bank", "42.svg", "idfc-first-bank"],
  ["RBL Bank", "65.svg", "rbl-bank"],
  ["YES Bank", "83.svg", "yes-bank"],
  ["IndusInd Bank", "46.svg", "indusind-bank"],
  ["Kisetsu Saison Finance", "kisetsu.png", "kisetsu-saison-finance"],
  ["Bajaj Finance", "bajaj-finance.png", "bajaj-finance"],
  ["Fibe", "fibe.png", "fibe"],
];

const FAQS = [
  { q: "Is loan settlement legal in India?", a: "Yes. RBI rules allow it. The bank or finance company decides, so nobody can promise you a settlement." },
  { q: "Will the calls stop?", a: "Our legal team handles the calls and complains if agents break the rules. The bank can still contact you, but only within RBI rules." },
  { q: "Will my CIBIL score fall after settlement?", a: "It can. Your report will say “Settled”, not “Closed”. If you can pay in full, that is better for your score." },
  { q: "Is SettleLoans a bank?", a: "No. We are a loan settlement and legal advisory firm. We speak to the bank for you." },
];

/** On phones the logos run by themselves. The copy makes the loop seamless; screen readers and the keyboard skip it. */
function BankLogos({ copy = false }: { copy?: boolean }) {
  return (
    <ul className={copy ? "copy" : undefined} aria-hidden={copy || undefined}>
      {BANKS.map(([name, logo, slug]) => (
        <li key={slug}>
          <Link href={`/loan-settlement/${slug}`} tabIndex={copy ? -1 : undefined}>
            <Image src={`/banks/${logo}`} alt={copy ? "" : name} width={112} height={34} unoptimized loading="eager" fetchPriority="low" className="w-auto" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <AppPage jsonLd={jsonLd}>
      <Hero
        origin="home_hero"
        title="Loan settlement and recovery harassment help"
        lead="We are a loan settlement company. We help you settle personal loans and credit cards, and act on recovery agent harassment."
        points={["No sign-in and no SMS code", "We never ask for PAN, Aadhaar or a bank OTP", "A SettleLoans adviser gets back to you"]}
        picture={<div className="rope rope-photo" aria-hidden="true"><Image src="/app-style/tangle.webp" alt="" width={1000} height={431} priority sizes="(max-width: 1023px) 100vw, 560px" /></div>}
      />

      <section className="banks" aria-label="Banks">
        <div className="wrap">
          <p>Tap your bank to read its guide</p>
          <div className="banks-run">
            <BankLogos />
            <BankLogos copy />
          </div>
        </div>
      </section>

      <section id="how">
        <div className="wrap">
          <h2>Real loan settlements</h2>
          <p className="lead">What our clients owed, and what the bank agreed to take.</p>
          <Results list={RESULTS.slice(0, 3)} />
          <SeeMore label="See 5 more"><Results list={RESULTS.slice(3)} /></SeeMore>
          <p className="note">Taken from the letters below. Our fees are not included. Every case is different.</p>
        </div>
      </section>

      <section id="services">
        <div className="wrap">
          <h2>Personal loan, credit card and harassment help</h2>
          <ul className="help-cards">
            <li>
              <figure className="photo">
                <Image src="/home/phone-call.jpg" alt="A person at home holding a ringing phone, with unpaid bills on the table" width={1280} height={720} sizes="(max-width: 1023px) 100vw, 600px" />
              </figure>
              <div>
                <h3>Recovery agents troubling you?</h3>
                <p>We check their calls and messages, and complain to the bank.</p>
                <Link className="text-link" href="/how-to-stop-loan-recovery-harassment">Get harassment help <Arrow /></Link>
              </div>
            </li>
            <li>
              <figure className="photo">
                <Image src="/home/signing.jpg" alt="A person signing a document beside a credit card and a calculator" width={1280} height={720} sizes="(max-width: 1023px) 100vw, 600px" />
              </figure>
              <div>
                <h3>Unable to pay your loan or card?</h3>
                <p>With <Link href="/services/personal-loan-settlement">personal loan settlement</Link> or <Link href="/services/credit-card-settlement">credit card settlement</Link>, we ask the bank to close it for one lower amount.</p>
                <Link className="text-link" href="/how-it-works">See the steps <Arrow /></Link>
              </div>
            </li>
          </ul>
          <p className="also">We also help with <Link href="/business-loan-settlement">business loans</Link>, <Link href="/services/nbfc-loan-settlement">NBFC loans</Link>, <Link href="/app-loan-settlement">app loans</Link> and <Link href="/contact">car loans</Link>.</p>
        </div>
      </section>

      <section id="wait">
        <div className="wrap">
          <h2>Why waiting costs you more</h2>
          <div className="wait-card">
            <p>Pay only the minimum on a ₹1,00,000 card bill, and in one year:</p>
            <ul>
              <li>You pay<b>₹58,900</b><i style={{ width: "100%", background: "#0A2540" }} /></li>
              <li>Your bill falls by only<b>₹12,200</b><i style={{ width: "20.7%", background: "#1F5EFF" }} /></li>
            </ul>
            <p className="note">Example: 3.5% interest a month plus GST, paying 5% each month.</p>
          </div>
        </div>
      </section>

      <section id="process">
        <div className="wrap process-grid">
          <div>
            <h2>How loan settlement works</h2>
            <ol className="steps">
              <li><b className="art-circle"><Art name="wa" /><i>1</i></b><div><h3>Tell us what you owe</h3></div></li>
              <li><b className="art-circle"><Art name="notice" /><i>2</i></b><div><h3>We check your papers</h3></div></li>
              <li><b className="art-circle"><Art name="bank" /><i>3</i></b><div><h3>We talk to the bank</h3></div></li>
              <li>
                <b className="art-circle"><Art name="reply" /><i>4</i></b>
                <div><h3>The bank gives a letter</h3><p>Do not pay before you get it.</p></div>
              </li>
              <li>
                <b className="art-circle"><Art name="closed" /><i>5</i></b>
                <div><h3>You pay, the loan closes</h3><p>You get a No Dues Certificate.</p></div>
              </li>
            </ol>
            <p className="time-note"><Clock className="icon" size={22} aria-hidden="true" /><span>Usually takes <b>3 to 12 months</b></span></p>
          </div>
          <figure className="photo process-photo">
            <Image src="/home/papers.jpg" alt="Two people going through loan papers together at a desk" width={1280} height={720} sizes="(max-width: 1023px) 100vw, 600px" />
          </figure>
        </div>
      </section>

      <section id="rights">
        <div className="wrap">
          <h2>Agents can call only from 8 am to 7 pm</h2>
          <div className="call-hours" role="img" aria-label="Agents may call or visit only from 8 am to 7 pm">
            <div className="call-ring">
              <svg viewBox="0 0 200 200" fill="none">
                <circle cx="100" cy="100" r="84" stroke="#0A2540" strokeWidth="22" />
                <path d="M27.250 58A84 84 0 0 1 181.140 121.740" stroke="#FFFDF4" strokeWidth="30" />
                <path d="M27.250 58A84 84 0 0 1 181.140 121.740" stroke="#1F5EFF" strokeWidth="22" />
              </svg>
              <div><Image src="/app-style/morning.webp" alt="" width={42} height={42} /><b>8 am</b><span>to</span><b>7 pm</b></div>
            </div>
            <ul><li>Calls allowed</li><li>No calls</li></ul>
          </div>
          <div className="rights-grid">
            <ul className="rights-list">
              <li><No /><span>No threats or abuse</span></li>
              <li><No /><span>No shaming in public</span></li>
              <li><No /><span>No harassing your family</span></li>
              <li><No /><span>No false information</span></li>
              <li className="yes"><Yes /><span>Must show an ID card</span></li>
              <li className="yes"><Yes /><span>Must carry the bank’s letter</span></li>
            </ul>
            <div className="rights-action">
              <h3>If they break these rules</h3>
              <ol className="action-steps">
                <li><span className="art-circle"><Art name="papers" /></span>You save the proof</li>
                <li><span className="art-circle"><Art name="complain" /></span>We complain to the bank</li>
                <li><span className="art-circle"><Art name="bank" /></span>Then to RBI Ombudsman</li>
              </ol>
              <a className="main-button" href="#get-help-start">Report harassment</a>
            </div>
          </div>
          <p className="source-note">RBI rules for <RecoveryRules />, from 1 January 2027. Calls at other times need your permission.</p>
        </div>
      </section>

      <section aria-label="Your options">
        <div className="wrap">
          <h2>Should you settle your loan?</h2>
          <ul className="choices">
            <li><Art name="emi" /><div><span>You can pay the full EMI</span><b>Keep paying</b><p>Best for your CIBIL score.</p></div></li>
            <li>
              <Art name="bank" />
              <div><span>You can pay a smaller EMI</span><b>Ask the bank for more time</b><p>You still pay the full loan.</p></div>
            </li>
            <li className="ours">
              <Art name="closed" />
              <div><span>You cannot pay the full loan</span><b>Settle it</b><p>One lower amount closes it. Your CIBIL score can fall.</p></div>
            </li>
          </ul>
        </div>
      </section>

      <section id="letter-check">
        <div className="wrap">
          <h2>How to check a settlement letter</h2>
          <div className="letter-parts">
            <figure>
              <Image src="/home/letter-parts.jpg" alt="Part of a settlement letter from ICICI Bank, with four parts marked" width={800} height={680} sizes="(max-width: 1023px) 100vw, 600px" />
              <i style={{ top: "20.8%", height: "7.2%" }}><b>1</b></i>
              <i style={{ top: "40.8%", height: "7.2%" }}><b>2</b></i>
              <i style={{ top: "67.4%", height: "4.2%" }}><b>3</b></i>
              <i style={{ top: "88%", height: "10%" }}><b>4</b></i>
            </figure>
            <ol>
              <li><b>1</b><div><h3>What you owe</h3></div></li>
              <li><b>2</b><div><h3>The lower amount agreed</h3></div></li>
              <li><b>3</b><div><h3>Last date to pay</h3></div></li>
              <li><b>4</b><div><h3>What CIBIL will show: “Settled”</h3></div></li>
            </ol>
          </div>
        </div>
      </section>

      <section id="letters">
        <div className="wrap"><h2>Settlement letters from banks</h2><p className="lead">Our clients received these. Names are hidden.</p></div>
        <Letters />
      </section>

      <Faqs items={FAQS} />

      <section className="app-block" aria-label="SettleLoans Android app">
        <div className="wrap">
          <div className="app-card">
            <div className="app-shot">
              <Image src="/app-style/app-screen.webp" alt="Home screen of the SettleLoans app" width={480} height={1067} sizes="230px" />
            </div>
            <div className="app-words">
              <p className="app-title">Get our free Android app</p>
              <p className="lead">Save proof of calls, understand notices and follow your case.</p>
            </div>
            <a className="app-button" href={playStoreUrl("home")} target="_blank" rel="noopener noreferrer" aria-label="Get the SettleLoans Android app on Google Play (opens in a new tab)">
              <Smartphone className="icon" size={24} aria-hidden="true" />
              <span><small>Get it on</small><b>Google Play</b></span>
            </a>
          </div>
        </div>
      </section>
    </AppPage>
  );
}
