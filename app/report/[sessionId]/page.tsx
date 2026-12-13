"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { ChevronDown, Printer } from "lucide-react";
import { firebaseClient } from "@/lib/firebase-client";
import { Header, Footer, Bars } from "@/app/ui";
import type { Evaluation } from "@/lib/schemas";
type Report = {
  overall: number;
  subscores: Record<string, number>;
  strengths: string[];
  improvements: string[];
  practicePlan: string[];
  turns: {
    question: { text: string; topic: string };
    answer: { text: string; skipped?: boolean };
    evaluation: Evaluation;
  }[];
  demo: boolean;
  role: string;
  type: string;
  startedAt: string;
  answeredCount: number;
  skippedCount: number;
};
function Confetti() {
  const cols = ["#ffd43b", "#2438f5", "#f1f3f9", "#ff5a47"];
  return (
    <div className="confetti no-print" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: cols[i % 4],
            animationDelay: `${(i % 7) * 0.12}s`,
            animationDuration: `${2.2 + (i % 5) * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}
function ScoreRing({ value }: { value: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1300);
      setV(value * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  const r = 62,
    c = 2 * Math.PI * r;
  return (
    <div
      className="score-ring"
      role="img"
      aria-label={`Overall score ${value.toFixed(1)} out of 10`}
    >
      <svg viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={r} className="ring-bg" />
        <circle
          cx="75"
          cy="75"
          r={r}
          className="ring-fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 10)}
        />
      </svg>
      <div className="ring-num">
        <b>{v.toFixed(1)}</b>
        <span>out of 10</span>
      </div>
    </div>
  );
}
export default function ReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    try {
      return onAuthStateChanged(firebaseClient().auth, async (user) => {
        if (!user) {
          setError("Please sign in to view this report.");
          setLoading(false);
          return;
        }
        try {
          const token = await user.getIdToken();
          const response = await fetch("/api/session/finish", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ sessionId }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          setReport(data);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Could not load the report.",
          );
        } finally {
          setLoading(false);
        }
      });
    } catch {
      queueMicrotask(() => {
        setError("Firebase is not configured.");
        setLoading(false);
      });
    }
  }, [sessionId]);
  // Closed <details> hide their content when printing, so open everything first.
  useEffect(() => {
    const open = () =>
      document
        .querySelectorAll<HTMLDetailsElement>(".qa details")
        .forEach((d) => (d.open = true));
    window.addEventListener("beforeprint", open);
    return () => window.removeEventListener("beforeprint", open);
  }, []);
  const entries = report ? Object.entries(report.subscores) : [];
  return (
    <>
      <div className="no-print">
        <Header />
      </div>
      <main>
        {loading ? (
          <p className="screen form-hint" aria-live="polite">
            Preparing your report…
          </p>
        ) : error ? (
          <div className="screen">
            <p role="alert" className="alert">
              {error}{" "}
              <Link href="/login" className="text-link underline">
                Sign in
              </Link>
            </p>
          </div>
        ) : (
          report && (
            <>
              {report.overall >= 6 && <Confetti />}
              <section className="r-hero">
                <div className="page-wrap r-hero-inner">
                  <div>
                    <h1 className="display">Your practice, reflected.</h1>
                    <div className="chips">
                      {report.demo && (
                        <span className="chip sun">
                          Sample demo report, simulated scores
                        </span>
                      )}
                      <span className="chip">{report.role}</span>
                      <span className="chip">{report.type}</span>
                    </div>
                    <p className="r-note">
                      Practice only, not a hiring assessment.
                    </p>
                    <div className="r-stats">
                      <div className="r-stat">
                        <b>{report.answeredCount}</b>
                        <span>Answered</span>
                      </div>
                      <div className="r-stat">
                        <b>{report.skippedCount}</b>
                        <span>Skipped</span>
                      </div>
                    </div>
                    <div className="r-actions no-print">
                      <button
                        className="btn btn-sun"
                        onClick={() => window.print()}
                      >
                        <Printer size={17} aria-hidden="true" /> Print / save as
                        PDF
                      </button>
                      <Link className="btn btn-line-light" href="/setup">
                        New setup
                      </Link>
                    </div>
                  </div>
                  <div className="r-ring-col">
                    <ScoreRing value={report.overall} />
                    <p className="verdict">
                      {report.overall >= 8
                        ? "A strong session. Keep it sharp."
                        : report.overall >= 6
                          ? "A solid foundation to build on."
                          : "A good start. Your plan below shows where to go next."}
                    </p>
                  </div>
                </div>
              </section>
              <div className="page-wrap r-body">
                {report.demo && (
                  <p className="alert sample">
                    SAMPLE: Scores are simulated from answer length, not AI
                    assessment. Do not use them to judge performance.
                  </p>
                )}

                <section aria-labelledby="tl-h">
                  <h2 className="r-h" id="tl-h">
                    Your session
                  </h2>
                  <div className="timeline">
                    {report.turns.map((turn, i) => (
                      <a
                        key={i}
                        href={`#q${i + 1}`}
                        className={`tl-seg ${turn.answer.skipped ? "skipped" : ""}`}
                        onClick={() => {
                          const d = document.getElementById(
                            `q${i + 1}`,
                          ) as HTMLDetailsElement | null;
                          if (d) d.open = true;
                        }}
                      >
                        <div className="wf" aria-hidden="true">
                          <Bars count={14} seed={i * 11 + 2} />
                        </div>
                        <b>Question {i + 1}</b>
                        <span>
                          {turn.answer.skipped
                            ? "Skipped"
                            : turn.question.topic}
                        </span>
                      </a>
                    ))}
                  </div>
                </section>

                <div className="r-two">
                  <section aria-labelledby="skills-h">
                    <h2 className="r-h" id="skills-h">
                      Skill overview
                    </h2>
                    <div
                      className="radar"
                      role="img"
                      aria-label="Radar chart of rubric scores"
                    >
                      <ResponsiveContainer>
                        <RadarChart
                          data={entries.map(([skill, score]) => ({
                            skill,
                            score,
                          }))}
                        >
                          <PolarGrid stroke="rgba(11,18,51,.18)" />
                          <PolarAngleAxis
                            dataKey="skill"
                            tick={{
                              fontSize: 12,
                              fill: "#0b1233",
                              fontWeight: 600,
                            }}
                          />
                          <PolarRadiusAxis
                            domain={[0, 10]}
                            tick={{ fontSize: 10, fill: "#6b7396" }}
                            axisLine={false}
                          />
                          <Radar
                            dataKey="score"
                            stroke="#2438f5"
                            strokeWidth={2.5}
                            fill="#2438f5"
                            fillOpacity={0.22}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bars">
                      {entries.map(([skill, score]) => (
                        <div key={skill}>
                          <div className="bar-top">
                            <span>{skill}</span>
                            <b>{score.toFixed(1)}</b>
                          </div>
                          <div className="bar">
                            <i style={{ width: `${score * 10}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section aria-labelledby="hl-h">
                    <h2 className="r-h" id="hl-h">
                      Highlights
                    </h2>
                    <div className="points good">
                      <h3>
                        <i />
                        Strengths
                      </h3>
                      <ul className="tick-list">
                        {report.strengths.map((x, i) => (
                          <li key={i}>{x}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="points grow">
                      <h3>
                        <i />
                        Improvement areas
                      </h3>
                      <ul className="tick-list">
                        {report.improvements.map((x, i) => (
                          <li key={i}>{x}</li>
                        ))}
                      </ul>
                    </div>
                    <p className="points-note">
                      Ranked and deduplicated from per-answer feedback.
                    </p>
                  </section>
                </div>

                <section aria-labelledby="qb-h">
                  <h2 className="r-h" id="qb-h">
                    Question breakdown
                  </h2>
                  <div className="qa">
                    {report.turns.map((turn, i) => (
                      <details key={i} id={`q${i + 1}`} open={i === 0}>
                        <summary>
                          <span
                            className={`qa-n ${turn.answer.skipped ? "skip" : ""}`}
                          >
                            {i + 1}
                          </span>
                          <span>
                            <span className="qa-q">{turn.question.text}</span>
                            <span className="qa-topic">
                              {turn.question.topic}
                              {turn.answer.skipped ? ", skipped" : ""}
                            </span>
                          </span>
                          <ChevronDown size={20} aria-hidden="true" />
                        </summary>
                        <div className="qa-body">
                          <div className="span">
                            <h4>Your answer</h4>
                            {turn.answer.skipped ? (
                              <p>
                                <em style={{ color: "var(--muted)" }}>
                                  Question skipped
                                </em>
                              </p>
                            ) : (
                              <p>{turn.answer.text}</p>
                            )}
                          </div>
                          <div className="qa-tip">
                            <h4>Improvement tip</h4>
                            <p>{turn.evaluation.tip}</p>
                          </div>
                          <div>
                            <h4>Ideal answer outline</h4>
                            <ol>
                              {turn.evaluation.idealOutline.map(
                                (step: string, j: number) => (
                                  <li key={j}>{step}</li>
                                ),
                              )}
                            </ol>
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                </section>

                <section aria-labelledby="plan-h">
                  <h2 className="r-h" id="plan-h">
                    7-day practice plan
                  </h2>
                  <p
                    className="form-hint"
                    style={{ marginTop: -10, marginBottom: 22 }}
                  >
                    Personalized based on your improvement areas.
                  </p>
                  <ol className="plan">
                    {report.practicePlan.map((x, i) => (
                      <li key={i}>
                        <span>Day {i + 1}</span>
                        <p>{x}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </>
          )
        )}
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </>
  );
}
