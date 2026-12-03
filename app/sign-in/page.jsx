"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignIn() {
  const router = useRouter();
  const [mode, setMode] = useState("in");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.body.classList.add("page"); return () => document.body.classList.remove("page"); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const { error } = mode === "in"
      ? await authClient.signIn.email({ email: f.email, password: f.password })
      : await authClient.signUp.email({ name: f.name, email: f.email, password: f.password });
    setBusy(false);
    if (error) return setErr(error.message || "Could not sign in. Check your details and try again.");
    router.push("/account");
  }
  return (
    <form className="card" onSubmit={submit}>
      <h1>Kalapa</h1>
      <div className="script">{mode === "in" ? "welcome back" : "join the table"}</div>
      {mode === "up" && <input placeholder="Name" value={f.name} onChange={set("name")} required />}
      <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
      <input type="password" placeholder="Password (8+ characters)" minLength={8} value={f.password} onChange={set("password")} required />
      {err && <div className="err">{err}</div>}
      <button className="pill" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</button>
      <p style={{ marginTop: 14 }}>
        <button type="button" className="lnk" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
        {" · "}<a href="/">Back to the jars</a>
      </p>
    </form>
  );
}
