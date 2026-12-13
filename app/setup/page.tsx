"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { useEffect, useState, type FormEvent } from "react";
import { firebaseClient } from "@/lib/firebase-client";
import { setupSchema, type Setup } from "@/lib/schemas";
import { Header, Footer, Choice, Bars } from "../ui";
import { ArrowLeft, LogOut, Play, ShieldCheck, Trash2 } from "lucide-react";

type Saved = Setup & { id: string; createdAt: string };
export default function SetupPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [role, setRole] = useState("Generative AI Engineer");
  const [seniority, setSeniority] = useState("junior");
  const [type, setType] = useState("technical");
  const [durationMin, setDuration] = useState("15");
  const [jdText, setJd] = useState("");
  async function load(uid: string) {
    const { db } = firebaseClient();
    const docs = await getDocs(
      query(collection(db, "configurations"), where("uid", "==", uid)),
    );
    setSaved(
      docs.docs
        .map((item) => {
          const data = item.data();
          const parsed = setupSchema.safeParse(data);
          return parsed.success
            ? [{ ...parsed.data, id: item.id, createdAt: data.createdAt }]
            : [];
        })
        .flat()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
  }
  useEffect(() => {
    try {
      const { auth } = firebaseClient();
      return onAuthStateChanged(auth, (current) => {
        setUser(current);
        if (!current) {
          setSaved([]);
          setLoading(false);
          return;
        }
        load(current.uid)
          .catch(() =>
            setError(
              "Could not load saved configurations. Check your Firestore rules and connection.",
            ),
          )
          .finally(() => setLoading(false));
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Firebase initialization failed.";
      queueMicrotask(() => {
        setError(message);
        setLoading(false);
      });
    }
  }, []);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const parsed = setupSchema.safeParse({
      role,
      seniority,
      type,
      durationMin,
      jdText,
    });
    if (!parsed.success) {
      setError(
        "Check the fields: duration must be 5–60 minutes and the job description at most 10,000 characters.",
      );
      return;
    }
    if (!user) {
      setError("Sign in first.");
      return;
    }
    setBusy(true);
    try {
      const submitter = (e.nativeEvent as SubmitEvent)
        .submitter as HTMLButtonElement | null;
      if (submitter?.value === "start") {
        const token = await user.getIdToken();
        const response = await fetch("/api/session/start", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(parsed.data),
        });
        const result: { sessionId?: string; error?: string } =
          await response.json();
        if (!response.ok || !result.sessionId) {
          setError(result.error ?? "Could not start the session.");
          return;
        }
        router.push(`/interview/${result.sessionId}`);
        return;
      }
      const { db } = firebaseClient();
      await addDoc(collection(db, "configurations"), {
        ...parsed.data,
        uid: user.uid,
        createdAt: new Date().toISOString(),
      });
      await load(user.uid);
      setSuccess(
        "Configuration saved. It will be available here when you return.",
      );
    } catch {
      setError(
        "Could not save the configuration. Check your connection and Firestore rules.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function deleteConfig(configId: string) {
    if (!user) return;
    setBusy(true);
    setConfirmId(null);
    try {
      const { db } = firebaseClient();
      await deleteDoc(doc(db, "configurations", configId));
      await load(user.uid);
      setSuccess("Configuration deleted.");
    } catch {
      setError("Could not delete configuration.");
    } finally {
      setBusy(false);
    }
  }
  async function startFromConfig(config: Saved) {
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const token = await user?.getIdToken();
      if (!token) return;
      const response = await fetch("/api/session/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });
      const result: { sessionId?: string; error?: string } =
        await response.json();
      if (!response.ok || !result.sessionId) {
        setError(result.error ?? "Could not start the session.");
        return;
      }
      router.push(`/interview/${result.sessionId}`);
    } catch {
      setError("Could not start the session. Check your connection.");
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <>
        <Header />
        <main className="screen" aria-live="polite">
          <p className="form-hint">Loading your practice space…</p>
        </main>
        <Footer />
      </>
    );
  if (!user)
    return (
      <>
        <Header />
        <main className="screen">
          <Link className="back" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to home
          </Link>
          <div className="screen-heading">
            <h1 className="display">Let&apos;s get you set up.</h1>
            <p>Sign in to save your interview configuration.</p>
          </div>
          {error && (
            <p
              role="alert"
              className="alert"
              style={{ marginBottom: 20, maxWidth: 520 }}
            >
              {error}
            </p>
          )}
          <Link className="btn btn-cobalt" href="/login">
            Continue to sign in
          </Link>
        </main>
        <Footer />
      </>
    );
  const minutes = Number(durationMin);
  const fill = Number.isFinite(minutes)
    ? Math.min(100, Math.max(0, ((minutes - 5) / 55) * 100))
    : 0;
  return (
    <>
      <Header />
      <main className="screen">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "center",
          }}
        >
          <Link className="back" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to home
          </Link>
          <button
            className="back"
            onClick={() => {
              signOut(firebaseClient().auth).catch(() =>
                setError("Sign out failed."),
              );
            }}
          >
            <LogOut size={15} aria-hidden="true" /> Sign out
          </button>
        </div>
        <div className="screen-heading">
          <h1 className="display">Let&apos;s get you set up.</h1>
          <p>
            Choose what you&apos;d like to practice. You can save more than one
            configuration.
          </p>
        </div>
        <div className="setup-layout">
          <form
            className="setup-form"
            onSubmit={save}
            aria-label="Interview details"
          >
            <Choice
              label="Role"
              cols={2}
              value={role}
              onChange={setRole}
              options={[
                "Generative AI Engineer",
                "ML Engineer",
                "Data Analyst",
                "Full-Stack Engineer",
              ]}
            />
            <Choice
              label="Seniority"
              cols={3}
              value={seniority}
              onChange={setSeniority}
              options={["junior", "mid", "senior"]}
            />
            <Choice
              label="Interview type"
              cols={4}
              value={type}
              onChange={setType}
              options={["technical", "behavioral", "system design", "mixed"]}
            />
            <div>
              <Choice
                label="Length"
                cols={4}
                value={durationMin}
                onChange={setDuration}
                options={["10", "15", "30", "45"]}
                suffix=" min"
              />
              <div className="range-row">
                <input
                  className="range"
                  type="range"
                  min="5"
                  max="60"
                  step="1"
                  aria-label="Exact length in minutes"
                  value={Number.isFinite(minutes) && minutes >= 5 ? minutes : 5}
                  style={{ ["--fill" as string]: `${fill}%` }}
                  onChange={(e) => setDuration(e.target.value)}
                />
                <span className="range-val">{durationMin || "–"} min</span>
              </div>
              <p className="form-hint">
                Or drag for an exact length, from 5 to 60 minutes.
              </p>
            </div>
            <label className="form-label">
              Job description (optional)
              <textarea
                className="field"
                rows={6}
                maxLength={10000}
                placeholder="Paste the role description to add context…"
                value={jdText}
                onChange={(e) => setJd(e.target.value)}
              />
              <span className="form-hint" style={{ display: "block" }}>
                {jdText.length.toLocaleString()} / 10,000 characters. Avoid
                including sensitive personal information.
              </span>
            </label>
            {error && (
              <p role="alert" className="alert">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="alert success">
                {success}
              </p>
            )}
            <div className="form-footer">
              <span className="form-hint" style={{ margin: 0 }}>
                Demo feedback is illustrative, not an assessment.
              </span>
              <div className="actions">
                <button
                  className="btn btn-line"
                  name="action"
                  value="save"
                  disabled={busy}
                >
                  {busy ? "Working…" : "Save configuration"}
                </button>
                <button
                  className="btn btn-cobalt"
                  name="action"
                  value="start"
                  disabled={busy}
                >
                  {busy ? "Working…" : "Start practice"}
                </button>
              </div>
            </div>
          </form>
          <aside className="summary" aria-label="Session summary">
            <p className="summary-title">Your session</p>
            <p className="summary-role">{role}</p>
            <div className="summary-wave" aria-hidden="true">
              <div className="wf">
                <Bars
                  count={Math.max(8, Math.round(minutes * 1.3) || 8)}
                  seed={3}
                />
              </div>
            </div>
            <dl className="summary-rows">
              <div>
                <dt>Level</dt>
                <dd>{seniority}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{type}</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>
                  {durationMin || "–"}
                  <span className="sfx"> min</span>
                </dd>
              </div>
              <div>
                <dt>Job description</dt>
                <dd>{jdText.trim() ? "Added" : "None"}</dd>
              </div>
            </dl>
            <p className="summary-note">
              <ShieldCheck size={16} aria-hidden="true" />
              Practice, not a verdict. Demo feedback is simulated; live
              evaluation is not yet verified.
            </p>
          </aside>
        </div>
        <section className="saved" aria-labelledby="saved-title">
          <h2 id="saved-title">Saved configurations</h2>
          {saved.length === 0 ? (
            <div className="empty">
              <b>Nothing here yet</b>
              Save your first configuration to come back to it later.
            </div>
          ) : (
            <ul className="saved-list">
              {saved.map((s) => (
                <li key={s.id} className="saved-item">
                  <div>
                    <strong>{s.role}</strong>
                    <div className="saved-tags">
                      <span className="tag">{s.seniority}</span>
                      <span className="tag">{s.type}</span>
                      <span className="tag">
                        {s.durationMin}
                        <span className="sfx"> min</span>
                      </span>
                    </div>
                  </div>
                  <div className="saved-actions">
                    {confirmId === s.id ? (
                      <>
                        <span className="form-hint" style={{ margin: 0 }}>
                          Delete this setup?
                        </span>
                        <button
                          className="btn btn-sm btn-danger"
                          disabled={busy}
                          onClick={() => deleteConfig(s.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Delete
                        </button>
                        <button
                          className="btn btn-sm btn-line"
                          onClick={() => setConfirmId(null)}
                        >
                          Keep
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn btn-sm btn-cobalt"
                          disabled={busy}
                          onClick={() => startFromConfig(s)}
                        >
                          <Play size={14} aria-hidden="true" /> Start
                        </button>
                        <button
                          className="btn btn-sm btn-line"
                          aria-label={`Delete saved setup for ${s.role}`}
                          disabled={busy}
                          onClick={() => setConfirmId(s.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Delete
                        </button>
                      </>
                    )}
                  </div>
                  {s.jdText && <p className="saved-jd">{s.jdText}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
