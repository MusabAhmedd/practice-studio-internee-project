import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Check,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Header, Footer } from "./ui";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <div className="page-wrap">
          <section className="landing-hero">
            <div className="hero-eyebrow">
              <span className="dot" />
              Practice Studio
            </div>
            <h1 className="hero-title">
              Interviews worth preparing for
            </h1>
            <p className="hero-lead">
              A calmer way to practice. Choose a role, work through questions,
              and get structured feedback — built for learning, not hiring
              decisions.
            </p>
            <div className="hero-actions">
              <Link href="/setup" className="btn btn-cobalt btn-lg">
                Set up your practice <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="#approach" className="btn btn-outline btn-lg">
                How it works
              </Link>
            </div>
            <p className="hero-note">
              <ShieldCheck size={14} aria-hidden="true" />
              Sample interview below is illustrative only — not a live session.
            </p>
          </section>

          <div className="landing-divider" />

          <section id="approach" className="landing-section">
            <div className="section-intro">
              <div className="section-eyebrow">
                <span className="dot" />
                The approach
              </div>
              <h2 className="section-title">Practice with purpose.</h2>
              <p className="section-lead">
                A thoughtful workflow for turning preparation into progress.
                Features below are planned and not yet available.
              </p>
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon">
                  <Sparkles size={18} aria-hidden="true" />
                </div>
                <h3 className="feature-title">Make it yours</h3>
                <p className="feature-desc">
                  Choose a role, experience level and interview type. Add a job
                  description to give your practice context.
                </p>
              </article>
              <article className="feature-card">
                <div className="feature-icon">
                  <MessageCircle size={18} aria-hidden="true" />
                </div>
                <h3 className="feature-title">Think out loud</h3>
                <p className="feature-desc">
                  The planned interview experience adapts questions as you
                  answer, with space to find your own voice.
                </p>
              </article>
              <article className="feature-card">
                <div className="feature-icon">
                  <Check size={18} aria-hidden="true" />
                </div>
                <h3 className="feature-title">Keep improving</h3>
                <p className="feature-desc">
                  Planned feedback helps you reflect on strengths, identify
                  gaps, and decide what to practice next.
                </p>
              </article>
            </div>
          </section>

          <section className="landing-preview">
            <div className="preview-wrap">
              <div className="preview">
                <div className="preview-top">
                  <div>
                    <strong>Practice room</strong>
                    <small>Generative AI Engineer · Technical</small>
                  </div>
                  <span className="live-tag">SAMPLE PREVIEW</span>
                </div>
                <div className="preview-body">
                  <div className="preview-meta">
                    <span>Question 2 of 6</span>
                    <span>Illustration only</span>
                  </div>
                  <div className="progress-track">
                    <span className="progress-fill" />
                  </div>
                  <div className="chat-line">
                    <span className="avatar">
                      <AudioLines size={16} aria-hidden="true" />
                    </span>
                    <div className="chat-content">
                      <p className="chat-title">INTERVIEWER</p>
                      <div className="bubble">
                        How would you evaluate whether a retrieval-augmented
                        generation system is producing useful answers?
                      </div>
                    </div>
                  </div>
                  <div className="chat-line chat-gap">
                    <span className="avatar user">
                      <UserRound size={16} aria-hidden="true" />
                    </span>
                    <div className="chat-content">
                      <p className="chat-title">YOUR RESPONSE</p>
                      <div className="bubble answer">
                        I’d start by separating retrieval quality from answer
                        quality, then build a small set of representative
                        questions…
                      </div>
                    </div>
                  </div>
                </div>
                <div className="sample-note">
                  SAMPLE · Illustrative conversation, not a live or saved
                  interview.
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
