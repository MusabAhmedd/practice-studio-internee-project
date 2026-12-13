"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { useState, type FormEvent } from "react";
import { firebaseClient } from "@/lib/firebase-client";
import { Header, Footer, Ribbon } from "../ui";
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [register, setRegister] = useState(false);
  const [show, setShow] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { auth } = firebaseClient();
      if (register)
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/setup");
    } catch (err) {
      setError(
        err instanceof Error &&
          err.message.startsWith("Firebase is not configured")
          ? err.message
          : "Sign-in failed. Check your email and password, or the Firebase authentication settings.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function googleLogin() {
    setBusy(true);
    setError("");
    try {
      await signInWithPopup(firebaseClient().auth, new GoogleAuthProvider());
      router.push("/setup");
    } catch {
      setError(
        "Google sign-in failed. Verify the provider and authorized domain in Firebase.",
      );
    } finally {
      setBusy(false);
    }
  }
  function mode(next: boolean) {
    setRegister(next);
    setError("");
  }
  return (
    <>
      <Header />
      <main className="auth">
        <div className="auth-side">
          <div>
            <Link href="/" className="back">
              <ArrowLeft size={15} aria-hidden="true" /> Back to home
            </Link>
            <h1 className="display">Good preparation is practice.</h1>
            <p className="lead">
              A little reflection goes a long way. Sign in to save your setup
              and keep your preparation in one place.
            </p>
          </div>
          <Ribbon count={90} />
          <div className="work-note">
            <b>Work in progress</b>
            Setup has been tested locally. A simulated interview demo is
            available locally; live provider integrations remain untested.
          </div>
        </div>
        <section className="auth-form" aria-labelledby="auth-title">
          <div className="auth-card">
            <div className="tabs" role="tablist" aria-label="Account">
              <button
                type="button"
                role="tab"
                aria-selected={!register}
                className="tab"
                onClick={() => mode(false)}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={register}
                className="tab"
                onClick={() => mode(true)}
              >
                Create account
              </button>
            </div>
            <h2 id="auth-title">
              {register ? "Create your account" : "Welcome back"}
            </h2>
            <p className="panel-intro">
              {register
                ? "Start by creating your practice account."
                : "Sign in to continue your preparation."}
            </p>
            <form onSubmit={submit}>
              <label className="form-label">
                Email
                <input
                  className="field"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <div className="form-label">
                <label htmlFor="pw">Password</label>
                <div className="pw">
                  <input
                    id="pw"
                    className="field"
                    type={show ? "text" : "password"}
                    minLength={6}
                    required
                    autoComplete={
                      register ? "new-password" : "current-password"
                    }
                    placeholder={
                      register ? "At least 6 characters" : "Enter your password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    aria-label={show ? "Hide password" : "Show password"}
                    aria-pressed={show}
                    onClick={() => setShow(!show)}
                  >
                    {show ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              {error && (
                <p role="alert" className="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-cobalt btn-block" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : register
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>
            <div className="or">or</div>
            <button
              type="button"
              className="btn btn-line btn-block"
              disabled={busy}
              onClick={googleLogin}
            >
              Continue with Google
            </button>
            <p className="auth-foot">
              <ShieldCheck size={16} aria-hidden="true" />
              Made for practice, not hiring decisions.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
