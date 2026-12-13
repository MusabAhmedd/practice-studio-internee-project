"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  Lightbulb,
  Maximize2,
  Minimize2,
  SkipForward,
} from "lucide-react";
import {
  use,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { firebaseClient } from "@/lib/firebase-client";
import type { Question } from "@/lib/engine";
import type { Evaluation } from "@/lib/schemas";
import { VoiceInput } from "./voice";

type Turn = {
  question: Question;
  answer: {
    text: string;
    skipped?: boolean;
    mode?: string;
    durationSec?: number;
  };
  evaluation: Evaluation;
};
type Session = {
  role: string;
  type: string;
  status: string;
  startedAt: string;
  durationMin: number;
  currentQuestion: Question | null;
  turnCount: number;
  targetCount: number;
  demo: boolean;
};
export default function Interview({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [answer, setAnswer] = useState("");
  const [answerMode, setAnswerMode] = useState<"text" | "voice">("text");
  const [voiceDuration, setVoiceDuration] = useState<number | undefined>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const [focus, setFocus] = useState(false);
  const [now, setNow] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    try {
      return onAuthStateChanged(firebaseClient().auth, async (current) => {
        setUser(current);
        if (!current) {
          setLoading(false);
          return;
        }
        try {
          const token = await current.getIdToken();
          const response = await fetch(
            `/api/session/answer?sessionId=${encodeURIComponent(sessionId)}`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          setSession(data.session);
          setTurns(data.turns);
          setNow(Date.now());
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Could not load session.",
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
  const [count, setCount] = useState(3);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (go || !session || session.turnCount > 0 || session.status !== "active")
      return;
    const t = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          setGo(true);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [go, session]);
  const counting =
    !go && !!session && session.turnCount === 0 && session.status === "active";
  const currentText = session?.currentQuestion?.text;
  useEffect(() => {
    if (!counting && currentText) field.current?.focus({ preventScroll: true });
  }, [counting, currentText]);
  async function submitAnswer(text: string, skipped = false) {
    if (!user || !session) return;
    if (!skipped && !text.trim()) return;
    setError("");
    setBusy(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/session/answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId,
          answerText: text,
          skipped,
          mode: skipped ? "text" : answerMode,
          ...(answerMode === "voice" && !skipped && text !== "[Skipped]"
            ? { durationSec: voiceDuration }
            : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setTurns((prev) => [
        ...prev,
        {
          question: session.currentQuestion!,
          answer: { text, skipped, mode: skipped ? "text" : answerMode },
          evaluation: result.evaluation,
        },
      ]);
      setSession({
        ...session,
        turnCount: session.turnCount + 1,
        currentQuestion: result.nextQuestion,
        status: result.nextQuestion ? "active" : "completed",
      });
      setAnswer("");
      setAnswerMode("text");
      setVoiceDuration(undefined);
      setHint(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit answer.");
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void submitAnswer(answer);
  }
  function handleSkip() {
    void submitAnswer("", true);
  }
  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      e.key === "Enter" &&
      (e.metaKey || e.ctrlKey) &&
      !busy &&
      answer.trim()
    ) {
      e.preventDefault();
      void submitAnswer(answer);
    }
  }
  const remaining =
    session && now
      ? Math.max(
          0,
          Math.ceil(
            session.durationMin * 60 -
              (now - Date.parse(session.startedAt)) / 1000,
          ),
        )
      : 0;
  const isActive = session?.status === "active";
  const isComplete =
    session?.status === "completed" || session?.status === "done";
  const lowTime = isActive && remaining < 60;

  const topBar = (
    <div className="room-top">
      <div className="room-id">
        <Link className="back" href="/setup" aria-label="Back to setup">
          <ArrowLeft size={16} aria-hidden="true" />{" "}
          <span className="hide-sm">Setup</span>
        </Link>
        {session && (
          <>
            <strong>{session.role}</strong>
            <span className="tag">{session.type}</span>
            {session.demo && <span className="tag sfx">Sample demo</span>}
          </>
        )}
      </div>
      {session && (
        <div className="room-tools">
          <div
            className={`timer ${lowTime ? "low" : ""}`}
            role="timer"
            aria-label="Time remaining"
          >
            <Clock size={16} aria-hidden="true" />
            {Math.floor(remaining / 60)}:
            {String(remaining % 60).padStart(2, "0")}
          </div>
          <button
            className="icon-btn"
            onClick={() => setFocus(!focus)}
            aria-pressed={focus}
          >
            {focus ? (
              <Minimize2 size={15} aria-hidden="true" />
            ) : (
              <Maximize2 size={15} aria-hidden="true" />
            )}
            <span>{focus ? "Exit focus" : "Focus mode"}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="room">
      {counting && (
        <button
          className="countdown"
          aria-label="Get ready. Tap to skip the countdown"
          onClick={() => setGo(true)}
        >
          <p className="cd-title">
            Take a breath. Your first question is next.
          </p>
          <div className="cd-num display" key={count} aria-live="polite">
            {count || "Go"}
          </div>
          <p className="cd-tip">
            Answer out loud or in writing. Use a real example. Tap anywhere to
            skip.
          </p>
        </button>
      )}
      {topBar}
      <main className="room-body">
        {loading ? (
          <p className="room-msg" aria-live="polite">
            Loading your session…
          </p>
        ) : !user ? (
          <p className="room-msg">
            Please{" "}
            <Link className="text-link underline" href="/login">
              sign in
            </Link>{" "}
            to continue.
          </p>
        ) : !session ? (
          <p role="alert" className="alert">
            {error || "Session not found."}
          </p>
        ) : (
          <>
            <div
              className="segs"
              role="progressbar"
              aria-label="Interview progress"
              aria-valuemin={0}
              aria-valuemax={session.targetCount}
              aria-valuenow={session.turnCount}
            >
              {Array.from({ length: session.targetCount }).map((_, i) => (
                <span
                  key={i}
                  className={
                    i < session.turnCount
                      ? "done"
                      : i === session.turnCount && isActive
                        ? "now"
                        : ""
                  }
                />
              ))}
            </div>
            <div className={`room-grid ${focus ? "focus" : ""}`}>
              <section aria-label="Interview conversation">
                {session.currentQuestion && isActive ? (
                  <>
                    <div className="q-meta">
                      <span className="tag">
                        {session.currentQuestion.topic}
                      </span>
                      <span>
                        Question {session.turnCount + 1} of{" "}
                        {session.targetCount}
                      </span>
                    </div>
                    <h1 className="q-text" key={session.currentQuestion.text}>
                      {session.currentQuestion.text}
                    </h1>
                    <form onSubmit={submit}>
                      <div className="composer">
                        <label className="sr-only" htmlFor="answer">
                          Your answer
                        </label>
                        <textarea
                          id="answer"
                          ref={field}
                          className="field"
                          rows={6}
                          maxLength={5000}
                          required={!busy}
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                          onKeyDown={onKey}
                          placeholder="Take your time. Write your response here, or record it below…"
                          disabled={busy}
                        />
                        <div className="composer-mid">
                          <VoiceInput
                            user={user}
                            disabled={busy}
                            onTranscript={(text, duration) => {
                              setAnswer(text);
                              setAnswerMode("voice");
                              setVoiceDuration(duration);
                            }}
                          />
                          <span className="counter">
                            {answer.length.toLocaleString()} / 5,000
                          </span>
                        </div>
                        <div className="composer-actions">
                          <button
                            className="btn btn-sm btn-line"
                            type="button"
                            aria-expanded={hint}
                            onClick={() => setHint(!hint)}
                            disabled={busy}
                          >
                            <Lightbulb size={15} aria-hidden="true" />{" "}
                            {hint ? "Hide hint" : "Show hint"}
                          </button>
                          <button
                            className="btn btn-sm btn-line"
                            type="button"
                            disabled={busy}
                            onClick={handleSkip}
                          >
                            <SkipForward size={15} aria-hidden="true" /> Skip
                            question
                          </button>
                          <button
                            className="btn btn-cobalt submit"
                            disabled={busy || !answer.trim()}
                          >
                            {busy ? "Evaluating…" : "Submit answer"}
                          </button>
                        </div>
                      </div>
                      <p
                        className="form-hint hide-sm"
                        style={{ color: "var(--on-blue-soft)" }}
                      >
                        Press Ctrl or Cmd + Enter to submit.
                      </p>
                      {error && (
                        <p role="alert" className="alert">
                          {error}
                        </p>
                      )}
                      {hint && (
                        <p className="hint" role="status">
                          Think about the topic{" "}
                          <strong>{session.currentQuestion.topic}</strong> and
                          use a specific example.
                        </p>
                      )}
                    </form>
                  </>
                ) : isComplete ? (
                  <div className="finish">
                    <h2 className="display">Session complete</h2>
                    <p>
                      Your answers are saved. Review a practice report with your
                      answers and feedback.
                    </p>
                    <Link className="btn btn-ink" href={`/report/${sessionId}`}>
                      View report
                    </Link>
                  </div>
                ) : (
                  <div className="finish">
                    <h2 className="display">Session {session.status}</h2>
                    <p>This session is no longer active.</p>
                    <Link className="btn btn-ink" href="/setup">
                      Back to setup
                    </Link>
                  </div>
                )}
              </section>
              {!focus && (
                <aside className="room-side" aria-label="Session notes">
                  <div className="side-block">
                    <h2>
                      {turns.length ? "Session log" : "Make room to think"}
                    </h2>
                    {turns.length === 0 ? (
                      <ul className="tips">
                        <li>
                          Use the timer as a guide, not a deadline to rush
                          against.
                        </li>
                        <li>
                          Say the answer out loud first, then write it down if
                          you prefer.
                        </li>
                        <li>
                          Pick one real example and walk through what you did
                          and why.
                        </li>
                      </ul>
                    ) : (
                      <div className="log">
                        {[...turns].reverse().map((t, ri) => {
                          const i = turns.length - 1 - ri;
                          return (
                            <details key={i} open={ri === 0}>
                              <summary>
                                <span
                                  className={`qn ${t.answer.skipped ? "skip" : ""}`}
                                >
                                  {i + 1}
                                </span>
                                <span className="qt">{t.question.text}</span>
                                <ChevronDown size={16} aria-hidden="true" />
                              </summary>
                              <div className="log-body">
                                <div>
                                  <span className="lbl">Question</span>
                                  {t.question.text}
                                </div>
                                <div>
                                  <span className="lbl">
                                    Your answer
                                    {t.answer.mode === "voice"
                                      ? ", by voice"
                                      : ""}
                                  </span>
                                  {t.answer.skipped ? (
                                    <em>Skipped</em>
                                  ) : (
                                    t.answer.text
                                  )}
                                </div>
                                <div className="fb">
                                  <span className="lbl">
                                    {session.demo
                                      ? "Sample feedback"
                                      : "Feedback"}
                                  </span>
                                  {t.evaluation.tip}
                                </div>
                              </div>
                            </details>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <p className="practice-note">
                    <b>Practice only.</b>{" "}
                    {session.demo
                      ? "SAMPLE demo scores are simulated from answer length and do not evaluate your response."
                      : "Feedback is for practice, not a hiring decision."}{" "}
                    Streaming responses are not yet implemented. Voice
                    transcription requires a configured provider.
                  </p>
                </aside>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
