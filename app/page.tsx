import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Header, Footer } from "./ui";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <div className="ps-page-wrap">
          <section className="ps-hero">
            <div className="ps-hero-inner">
              <div className="ps-eyebrow">
                <span className="ps-dot" /> Practice Studio
              </div>
              <h1 className="ps-title">Interviews worth preparing for</h1>
              <p className="ps-lead">
                A calmer way to practice. Choose a role, work through questions,
                and get structured feedback — built for learning, not hiring
                decisions.
              </p>
              <div className="ps-actions">
                <Link href="/setup" className="ps-btn ps-btn-cobalt">
                  Set up your practice <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="#approach" className="ps-btn ps-btn-outline">
                  How it works
                </Link>
              </div>
              <p className="ps-note">
                <ShieldCheck size={14} aria-hidden="true" />
                Sample interview below is illustrative only — not a live session.
              </p>
            </div>
          </section>

          <div className="ps-divider" />

          <section id="approach" className="ps-section">
            <div className="ps-section-intro">
              <div className="ps-eyebrow ps-eyebrow-section">
                <span className="ps-dot" /> The approach
              </div>
              <h2 className="ps-section-title">Practice with purpose.</h2>
              <p className="ps-section-lead">
                A thoughtful workflow for turning preparation into progress.
                Features below are planned and not yet available.
              </p>
            </div>
            <div className="ps-feature-grid">
              <article className="ps-card">
                <div className="ps-icon">
                  <ArrowRight size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Make it yours</h3>
                <p className="ps-card-desc">
                  Choose a role, experience level and interview type. Add a job
                  description to give your practice context.
                </p>
              </article>
              <article className="ps-card">
                <div className="ps-icon">
                  <ArrowRight size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Think out loud</h3>
                <p className="ps-card-desc">
                  The planned interview experience adapts questions as you
                  answer, with space to find your own voice.
                </p>
              </article>
              <article className="ps-card">
                <div className="ps-icon">
                  <ArrowRight size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Keep improving</h3>
                <p className="ps-card-desc">
                  Planned feedback helps you reflect on strengths, identify
                  gaps, and decide what to practice next.
                </p>
              </article>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
