import type { ReactNode } from "react";
import Image from "next/image";
import { Check, ChevronRight, X } from "lucide-react";
import HelpStarter from "@/components/help/HelpStarter";
import "./app-style.css";

/** Shared parts of the app-style pages. The help form is the same HelpStarter as everywhere else. */

export function AppPage({ jsonLd, children }: { jsonLd: object; children: ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="sl-page">{children}</main>
    </>
  );
}

/** A picture from the app, in /public/app-style. Decorative: the words next to it say the same thing. */
export function Art({ name, size = 96 }: { name: string; size?: number }) {
  return <Image className="art" src={`/app-style/${name}.webp`} alt="" width={size} height={size} />;
}

export const Yes = () => <Check className="icon" size={20} strokeWidth={3} aria-hidden="true" />;
export const No = () => <X className="icon" size={20} strokeWidth={3} aria-hidden="true" />;
export const Arrow = ({ size = 20 }: { size?: number }) => <ChevronRight className="icon" size={size} strokeWidth={2.5} aria-hidden="true" />;

/** A tangled rope that turns into a straight arrow, from the app's first screen. */
function Rope() {
  return (
    <svg className="rope rope-line" viewBox="0 0 350 40" fill="none" aria-hidden="true">
      <path d="M4 33C43.6 33 49.6 6 34 6S24.4 33 64 33C103.6 33 109.6 6 94 6S84.4 33 124 33C163.6 33 169.6 6 154 6S144.4 33 184 33" stroke="#A9C2F7" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M184 33H336" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M338 36V7h-26l7 8-7 8h26" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** The blue block at the top: heading, one line, three points and the help form. */
export function Hero({ title, lead, points, origin, picture = <Rope /> }: {
  title: ReactNode;
  lead: string;
  points: string[];
  /** Kept on the request, so the team can see which form it came from. */
  origin: string;
  picture?: ReactNode;
}) {
  return (
    <section className="hero" aria-label="Get help">
      <div className="wrap hero-grid">
        <div>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <ul className="points">{points.map((p) => <li key={p}><Yes />{p}</li>)}</ul>
          {picture}
        </div>
        <div className="form-spot" id="get-help-start" data-help-start=""><HelpStarter origin={origin} askNeed /></div>
      </div>
    </section>
  );
}

/** About has no form at the top, so its blue block has a button and the logo instead. */
export function AboutHero({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="hero about">
      <div className="wrap hero-grid">
        <div>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <a className="main-button" href="#get-help-start">Talk to us free</a>
          <Rope />
        </div>
        <div className="logo-spot"><Image src="/logo/logo.svg" alt="SettleLoans logo" width={210} height={210} className="h-[66%] w-[66%] object-contain" /></div>
      </div>
    </section>
  );
}

/** Questions that open with a tap. Only one stays open at a time. */
export function Faqs({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <section className="faq" id="faq">
      <div className="wrap">
        <h2>Common questions</h2>
        <div className="faq-list">
          {items.map((f) => (
            <details key={f.q} name="faq-accordion">
              <summary>{f.q}<Arrow size={24} /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Who wrote the page and where its facts come from. */
export function WrittenBy({ children }: { children?: ReactNode }) {
  return (
    <section className="written-by">
      <div className="wrap"><p>Written by the SettleLoans team. {children}General information, not legal advice.</p></div>
    </section>
  );
}

/** The blue block at the end with the form again. */
export function EndHelp({ origin, id }: { origin: string; id?: string }) {
  return (
    <section className="end-help" aria-label="Get help" id={id}>
      <div className="wrap end-grid">
        <div>
          <h2>Tell us your problem</h2>
          <p className="lead">It takes a minute. We will get back to you.</p>
        </div>
        <div className="form-spot" data-help-start=""><HelpStarter origin={origin} askNeed /></div>
      </div>
    </section>
  );
}

export interface Result { loan: string; owed: number; settled: number }
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** What a client owed and what the bank agreed to take, as bars. */
export function Results({ list }: { list: Result[] }) {
  return (
    <ul className="results">
      {list.map((r) => (
        <li key={r.owed}>
          <b className="results-name">{r.loan}</b>
          <div className="results-bar"><i style={{ width: `${((r.settled / r.owed) * 100).toFixed(1)}%` }} /></div>
          <div className="results-amounts"><span>Settled at <b>{rupees(r.settled)}</b></span><span>Owed {rupees(r.owed)}</span></div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Read from the letters in /public/settlement-letters: every letter that shows both amounts, largest first
 * (letters 11, 12, 2, 10, 13, 7, 9 and 1). Do not add a figure that is not in a letter.
 */
export const RESULTS: Result[] = [
  { loan: "ICICI Bank credit card", owed: 813860.84, settled: 252000 },
  { loan: "Axis Finance loan", owed: 638656, settled: 250000 },
  { loan: "OneCard credit card", owed: 465225.05, settled: 110000 },
  { loan: "HDFC Bank credit card", owed: 227124.76, settled: 70000 },
  { loan: "ICICI Bank credit card", owed: 128415.28, settled: 47200 },
  { loan: "HDFC Bank credit card", owed: 115216.42, settled: 20000 },
  { loan: "HDFC Bank credit card", owed: 100682.9, settled: 14500 },
  { loan: "ICICI Bank credit card", owed: 67896.01, settled: 23100 },
];

const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

/** RBI's recovery directions that start on 1 January 2027 (read on rbi.org.in, December 2026). */
export const RecoveryRules = () => (
  <><Out href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13665&Mode=0">banks</Out> and <Out href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13672&Mode=0">NBFCs</Out></>
);

/** RBI's rules on settling loans (read on rbi.org.in, December 2026). */
export const SettlementSources = () => (
  <>Sources: RBI settlement rules for <Out href="https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13145">banks</Out> and <Out href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12513&Mode=0">other lenders</Out>, and our clients’ letters. </>
);

/** The five settlement steps, on the personal loan and credit card pages. */
export function SettlementSteps({ share, last, lastNote }: { share: string; last: string; lastNote: string }) {
  const steps = [
    ["notice", "You share your papers", share],
    ["bank", "We ask the bank for one lower amount", "This is also called a one-time settlement (OTS)."],
    ["letter", "The bank sends a settlement letter", "It shows the amount and the last date to pay."],
    ["coin", "You pay the bank", "Pay by the date in the letter."],
    ["closed", last, lastNote],
  ];
  return (
    <ol className="how-steps">
      {steps.map(([art, title, note], i) => (
        <li key={art}><b className="art-circle"><Art name={art} /><i>{i + 1}</i></b><div><h3>{title}</h3><p>{note}</p></div></li>
      ))}
    </ol>
  );
}

/** Papers to keep ready: on the personal loan page and on How it works. */
export function Papers() {
  return (
    <ul className="tiles cols-4">
      <li><span className="art-circle"><Art name="notice" /></span><div><b>Loan or card statement</b></div></li>
      <li><span className="art-circle"><Art name="purse" /></span><div><b>Salary slip or bank statement</b></div></li>
      <li><span className="art-circle"><Art name="papers" /></span><div><b>Proof of your problem</b><p>Job loss, illness or a pay cut</p></div></li>
      <li><span className="art-circle"><Art name="letter" /></span><div><b>Any notice you received</b></div></li>
    </ul>
  );
}
