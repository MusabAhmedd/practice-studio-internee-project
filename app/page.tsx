import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Header, Footer, Bars, Ribbon } from "./ui";
import { Warmup } from "./warmup";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="page-wrap hero-top">
            <div className="stage">
              <div>
                <h1 className="display">
                  Practice interviews. Find your voice.
                </h1>
                <p className="lead">
                  A calmer place to rehearse technical, behavioral, and
                  system-design interviews—at your pace.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-sun" href="/setup">
                    Start practicing <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-line-light" href="#how-it-works">
                    How it works
                  </Link>
                </div>
                <p className="disclaimer">
                  <ShieldCheck size={16} aria-hidden="true" />
                  Practice Studio is for learning. Feedback is illustrative and
                  not a hiring assessment.
                </p>
              </div>
              <Warmup />
            </div>
            <Ribbon count={120} />
          </div>
        </section>

        <section className="section" id="how-it-works">
          <div className="page-wrap">
            <h2 className="section-title display">
              A clear rhythm for better preparation.
            </h2>
            <p className="section-intro">
              Set the context, answer in your own words, and review what to
              strengthen next.
            </p>
            <ol className="steps">
              <li className="step">
                <span className="step-n display">01</span>
                <div>
                  <h3>Choose your practice</h3>
                  <p>
                    Pick a role, seniority, interview type, and a length that
                    fits your day.
                  </p>
                </div>
                <div className="step-art">
                  <span className="pill on">Generative AI</span>
                  <span className="pill">Mid-level</span>
                  <span className="pill">Technical</span>
                </div>
              </li>
              <li className="step">
                <span className="step-n display">02</span>
                <div>
                  <h3>Answer without rushing</h3>
                  <p>
                    Write or record your answer. The timer is a guide, not a
                    verdict.
                  </p>
                </div>
                <div className="step-wave" aria-hidden="true">
                  <div className="wf">
                    <Bars count={52} seed={7} />
                  </div>
                </div>
              </li>
              <li className="step">
                <span className="step-n display">03</span>
                <div>
                  <h3>Review and try again</h3>
                  <p>
                    See your answer, a sample improvement tip, and a simple
                    plan for your next session.
                  </p>
                </div>
                <div className="mini-meters" aria-hidden="true">
                  {[
                    ["Clarity", 82],
                    ["Structure", 68],
                    ["Examples", 74],
                  ].map(([label, value]) => (
                    <div className="mini-meter" key={label}>
                      <span>{label}</span>
                      <span className="mini-meter-bar">
                        <i style={{ width: `${value}%` }} />
                      </span>
                      <b>{value}</b>
                    </div>
                  ))}
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="band-dark">
          <div className="page-wrap section sample">
            <div>
              <h2 className="section-title display">
                Reflection, without the pressure.
              </h2>
              <p className="section-intro">
                Every report separates what worked from what to try next. Sample
                scores are simulated and never used as hiring judgments.
              </p>
              <Link className="btn btn-sun" href="/setup">
                Build your first session <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <div className="sample-card" aria-label="Sample report preview">
              <div className="sample-card-head">
                <span>Practice report</span>
                <span className="sample-tag">SAMPLE</span>
              </div>
              <div className="sample-score">
                <b>7.4</b>
                <span>out of 10</span>
              </div>
              <div className="mini-meters">
                {[
                  ["Clarity", 86],
                  ["Structure", 72],
                  ["Examples", 64],
                ].map(([label, value]) => (
                  <div className="mini-meter" key={label}>
                    <span>{label}</span>
                    <span className="mini-meter-bar">
                      <i style={{ width: `${value}%` }} />
                    </span>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="close-band">
          <div className="page-wrap close-inner">
            <div>
              <h2 className="display">You don&apos;t have to be perfect.</h2>
              <p>
                You only need a safe place to rehearse, notice the gaps, and
                come back stronger.
              </p>
            </div>
            <Link className="btn btn-ink" href="/setup">
              Start a practice session <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
