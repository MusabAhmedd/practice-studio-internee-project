"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const prompts: Record<string, string> = {
  "Generative AI": "How would you tell whether a retrieval-augmented system gives useful answers?",
  "ML": "Your model does well offline but poorly in production. Where do you look first?",
  "Data": "A key metric dropped 15% overnight. How do you investigate?",
  "Full-Stack": "A page has become slow. How do you find the cause?",
};
const checks = [
  "I answered the question directly first",
  "I gave a concrete example",
  "I named a trade-off or a limit",
  "I finished with how I’d verify it",
];

export function Warmup() {
  const [role, setRole] = useState("Generative AI");
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(90);
  const [step, setStep] = useState<"ready" | "answer" | "review">("ready");
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    if (step !== "answer") return;
    // At zero the person can still finish their sentence; only the clock stops.
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [step]);
  function reset(next = role) {
    setRole(next);
    setStep("ready");
    setAnswer("");
    setDone([]);
    setLeft(90);
  }
  return (
    <div className="warmup">
      <div className="warmup-roles" role="group" aria-label="Choose a role">
        {Object.keys(prompts).map((r) => (
          <button key={r} type="button" className="pill" aria-pressed={r === role} onClick={() => reset(r)}>
            {r}
          </button>
        ))}
      </div>
      <p className="warmup-q">{prompts[role]}</p>
      {step === "ready" && (
        <button type="button" className="btn btn-cobalt" onClick={() => setStep("answer")}>
          Answer in 90 seconds
        </button>
      )}
      {step === "answer" && (
        <>
          <textarea className="field" rows={5} autoFocus aria-label="Your answer" placeholder="Type it, or say it out loud and jot key points." value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <div className="warmup-bar"><i style={{ width: `${(left / 90) * 100}%` }} /></div>
          <div className="warmup-row">
            <span>{left ? `${left}s left` : "Time. Wrap up your thought."}</span>
            <button type="button" className="btn btn-ink btn-sm" onClick={() => setStep("review")}>
              Check my answer
            </button>
          </div>
        </>
      )}
      {step === "review" && (
        <>
          {answer && <p className="warmup-said">{answer}</p>}
          <fieldset>
            <legend>Check yourself: {done.length} of {checks.length}</legend>
            {checks.map((c) => (
              <label key={c}>
                <input type="checkbox" checked={done.includes(c)} onChange={() => setDone(done.includes(c) ? done.filter((d) => d !== c) : [...done, c])} />
                {c}
              </label>
            ))}
          </fieldset>
          <div className="warmup-row">
            <button type="button" className="text-link underline" onClick={() => reset()}>Try again</button>
            <Link href="/setup" className="btn btn-cobalt btn-sm">Start a full session</Link>
          </div>
        </>
      )}
    </div>
  );
}
