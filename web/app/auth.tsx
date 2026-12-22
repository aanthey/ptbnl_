"use client";

import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { supabase } from "./supabase";

const SessionContext = createContext<Session | null | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => {
    const { auth } = supabase();
    let initial = true;
    auth.getSession().then(({ data }) => {
      if (initial) setSession(data.session);
    }).catch(() => { if (initial) setSession(null); });
    const { data } = auth.onAuthStateChange((_event, current) => {
      initial = false;
      setSession(current);
    });
    return () => {
      initial = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function Account() {
  const session = useContext(SessionContext);
  const [error, setError] = useState(false);
  if (session === undefined) return null;
  if (!session) return <Link href="/board">Log in</Link>;

  async function logout() {
    const { error } = await supabase().auth.signOut({ scope: "local" });
    setError(Boolean(error));
  }

  return (
    <div className="account">
      <span>{session.user.email}</span>
      <button onClick={logout}>Log out</button>
      {error && <span role="alert">Logout failed. Please retry.</span>}
    </div>
  );
}

export function PrivateBoard({ children }: { children: ReactNode }) {
  const session = useContext(SessionContext);
  if (session === undefined) return <p role="status">Checking your session…</p>;
  if (!session) return <AuthForm />;
  return <div key={session.user.id}>{children}</div>;
}

function AuthForm() {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const credentials = {
      email: String(fields.get("email")).trim(),
      password: String(fields.get("password")),
    };
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { auth } = supabase();
      const result = signup
        ? await auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin + "/board" } })
        : await auth.signInWithPassword(credentials);
      if (result.error) setError(result.error.message);
      else if (!result.data.session) {
        setNotice("Check your inbox to confirm your email, then log in here.");
        setSignup(false);
      }
    } catch {
      setError("Couldn’t reach the login service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sheet auth">
      <h1>{signup ? "Sign up" : "Log in"}</h1>
      <p>{signup ? "Create a private trade board for your MLB targets." : "Log in to see your private trade board and scouting notes."}</p>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <label className="wide">Email
            <input required name="email" type="email" autoComplete="email" />
          </label>
          <label className="wide">Password
            <input required name="password" type="password" minLength={signup ? 8 : undefined}
              autoComplete={signup ? "new-password" : "current-password"} />
            {signup && <small>Use at least 8 characters.</small>}
          </label>
          {error && <div className="wide" role="alert">{error}</div>}
          {notice && <div className="wide" role="status">{notice}</div>}
          <button className="button wide">{busy ? "Please wait…" : signup ? "Sign up" : "Log in"}</button>
          <div className="wide">
            {signup ? "Already registered? " : "New to PTBNL? "}
            <button type="button" className="auth-switch" onClick={() => {
              setSignup(!signup);
              setError("");
              setNotice("");
            }}>{signup ? "Log in" : "Sign up"}</button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
