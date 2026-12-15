import { useState, type FormEvent } from "react";
import { Link, createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Eye, EyeOff, Sparkles } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";

import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Sign in or join Designify" },
      { name: "description", content: "Sign in or create your free Designify student account." },
      { property: "og:title", content: "Join Designify" },
      { property: "og:description", content: "Your ideas, one creative studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("email");
    setMessage("");
    setErrorMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name.trim() },
          },
        });
        if (error) throw error;
        if (data.session) {
          await navigate({ to: "/dashboard" });
        } else {
          setMessage("Your account is ready. Check your email to confirm it, then come back to sign in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await navigate({ to: "/dashboard" });
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "We couldn't complete that request. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function socialSignIn(provider: "google" | "lovable") {
    setBusy(provider);
    setMessage("");
    setErrorMessage("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/dashboard" });
    } catch {
      setErrorMessage("That sign-in didn't finish. Please try again or use your email instead.");
    } finally {
      setBusy("");
    }
  }

  const isSignup = mode === "signup";

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/" className="auth-back-link"><ArrowLeft size={16} /> Back to Designify</Link>
        <div className="auth-story-content">
          <div className="eyebrow"><Sparkles size={14} /> MADE FOR STUDENT IDEAS</div>
          <h1>Your next<br /><span>great idea</span><br />starts here.</h1>
          <p>Keep your creative work in one place, pick up where you left off, and make something you’re proud to share.</p>
          <div className="auth-story-art" aria-hidden="true">
            <div className="auth-story-poster"><span>MAKE<br />IT<br /><em>MATTER</em></span><i>✳</i></div>
            <div className="auth-story-note"><span>YOUR IDEAS</span><strong>DESERVE<br />A CANVAS</strong></div>
            <div className="auth-story-spark">✳</div>
          </div>
          <div className="auth-story-caption"><span /> Posters · slides · resumes · so much more</div>
        </div>
      </section>

      <section className="auth-form-side">
        <Link to="/" className="brand-wordmark auth-mobile-brand">DESIGNIFY<span>.</span></Link>
        <div className="auth-card">
          <div className="auth-card-topline"><span className="auth-step">YOUR CREATIVE SPACE</span><span>01 <i>/ 01</i></span></div>
          <div className="auth-title-block">
            <span className="auth-title-icon"><Sparkles size={20} /></span>
            <h2>{isSignup ? "Create your account" : "Welcome back"}</h2>
            <p>{isSignup ? "Your next project is only a few clicks away." : "Your ideas are right where you left them."}</p>
          </div>

          <div className="auth-provider-list">
            <button type="button" className="auth-provider-button google-provider" onClick={() => void socialSignIn("google")} disabled={Boolean(busy)}>
              <GoogleMark /> <span>Continue with Google</span>
            </button>
            <button type="button" className="auth-provider-button lovable-provider" onClick={() => void socialSignIn("lovable")} disabled={Boolean(busy)}>
              <LovableMark className="auth-lovable-mark" /> <span>Continue with Lovable</span>
            </button>
          </div>

          <div className="auth-divider"><span /> <small>OR CONTINUE WITH EMAIL</small> <span /></div>

          <form className="auth-form" onSubmit={(event) => void submitEmail(event)}>
            {isSignup && (
              <label className="form-field">
                <span>Your name</span>
                <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aisha Rahman" required />
              </label>
            )}
            <label className="form-field">
              <span>Email address</span>
              <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" required />
            </label>
            <label className="form-field">
              <span>Password</span>
              <div className="password-input-wrap">
                <input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" minLength={6} required />
                <button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </label>
            {message && <p className="auth-success" role="status"><CheckCircle2 size={17} />{message}</p>}
            {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
            <button type="submit" className="button button-primary auth-submit" disabled={Boolean(busy)}>
              {busy === "email" ? "Please wait…" : isSignup ? "Create my account" : "Log in"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-mode-switch">
            {isSignup ? "Already have an account?" : "New to Designify?"}{" "}
            <button type="button" onClick={() => { setMode(isSignup ? "signin" : "signup"); setMessage(""); setErrorMessage(""); }}>
              {isSignup ? "Log in" : "Create an account"} <ArrowUpRight size={14} />
            </button>
          </p>
          <p className="auth-privacy-note">Your designs and student profile are private to your account.</p>
        </div>
        <p className="auth-legal">By continuing, you agree to use Designify respectfully and keep your account details safe.</p>
      </section>
    </main>
  );
}
