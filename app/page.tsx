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
                  <Sparkles size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Make it yours</h3>
                <p className="ps-card-desc">
                  Choose a role, experience level and interview type. Add a job
                  description to give your practice context.
                </p>
              </article>
              <article className="ps-card">
                <div className="ps-icon">
                  <MessageCircle size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Think out loud</h3>
                <p className="ps-card-desc">
                  The planned interview experience adapts questions as you
                  answer, with space to find your own voice.
                </p>
              </article>
              <article className="ps-card">
                <div className="ps-icon">
                  <Check size={18} aria-hidden="true" />
                </div>
                <h3 className="ps-card-title">Keep improving</h3>
                <p className="ps-card-desc">
                  Planned feedback helps you reflect on strengths, identify
                  gaps, and decide what to practice next.
                </p>
              </article>
            </div>
          </section>

          <section className="ps-preview-section">
            <div className="ps-preview-wrap">
              <div className="ps-preview-card">
                <div className="ps-preview-top">
                  <div>
                    <strong>Practice room</strong>
                    <small>Generative AI Engineer · Technical</small>
                  </div>
                  <span className="ps-live-tag">SAMPLE PREVIEW</span>
                </div>
                <div className="ps-preview-body">
                  <div className="ps-preview-meta">
                    <span>Question 2 of 6</span>
                    <span>Illustration only</span>
                  </div>
                  <div className="ps-progress-track">
                    <span className="ps-progress-fill" />
                  </div>
                  <div className="ps-chat-line">
                    <span className="ps-avatar ps-avatar-bot">
                      <AudioLines size={16} aria-hidden="true" />
                    </span>
                    <div className="ps-chat-content">
                      <p className="ps-chat-title">INTERVIEWER</p>
                      <div className="ps-bubble ps-bubble-bot">
                        How would you evaluate whether a retrieval-augmented
                        generation system is producing useful answers?
                      </div>
                    </div>
                  </div>
                  <div className="ps-chat-line ps-chat-gap">
                    <span className="ps-avatar ps-avatar-user">
                      <UserRound size={16} aria-hidden="true" />
                    </span>
                    <div className="ps-chat-content">
                      <p className="ps-chat-title">YOUR RESPONSE</p>
                      <div className="ps-bubble ps-bubble-user">
                        I’d start by separating retrieval quality from answer
                        quality, then build a small set of representative
                        questions…
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ps-sample-note">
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
