"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from "firebase/auth";
import { useEffect, useState, type FormEvent } from "react";
import { firebaseClient } from "@/lib/firebase-client";
import { Header, Footer, Ribbon } from "../ui";
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";

const messages: Record<string, string> = {
  "auth/user-not-found":
    "No account exists for this email. Create your account first.",
  "auth/invalid-credential":
    "Email or password is incorrect. If you're new here, create your account first.",
  "auth/wrong-password": "That password is incorrect.",
  "auth/email-already-in-use":
    "An account with this email already exists. Sign in instead.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many attempts. Wait a moment, then try again.",
  "auth/network-request-failed": "No connection. Check your internet and retry.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups.",
  "auth/unauthorized-domain":
    "Google sign-in isn't enabled for this web address yet.",
  "auth/account-exists-with-different-credential":
    "This email uses a different sign-in method.",
};
const codeOf = (err: unknown) => (err as { code?: string })?.code ?? "";
const explain = (err: unknown) =>
  messages[codeOf(err)] ?? "Something went wrong. Please try again.";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [register, setRegister] = useState(false);
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState("");
  // Anyone already signed in (or who just signed in) goes straight to setup.
  useEffect(() => {
    try {
      return onAuthStateChanged(firebaseClient().auth, (user) => {
        if (user) router.replace("/setup");
      });
    } catch {
      // Not configured: the error is shown when the person submits.
    }
  }, [router]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { auth } = firebaseClient();
      if (register)
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(explain(err));
      setBusy(false);
    }
  }
  // No busy state here: Firebase is slow (or silent) to report a closed popup,
  // so the page must stay usable and the button clickable again.
  async function googleLogin() {
    setError("");
    setNotice("");
    try {
      await signInWithPopup(firebaseClient().auth, new GoogleAuthProvider());
    } catch (err) {
      const code = codeOf(err);
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      )
        setError(explain(err));
    }
  }
  async function resetPassword() {
    setError("");
    setNotice("");
    if (!email.trim()) return setError("Enter your email first.");
    try {
      await sendPasswordResetEmail(firebaseClient().auth, email.trim());
      setNotice("If an account exists for that email, a reset link is on its way.");
    } catch (err) {
      setError(explain(err));
    }
  }
  function mode(next: boolean) {
    setRegister(next);
    setError("");
    setNotice("");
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
              {notice && <p role="status">{notice}</p>}
              {!register && (
                <button type="button" className="text-link underline" onClick={resetPassword}>
                  Forgot password?
                </button>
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
