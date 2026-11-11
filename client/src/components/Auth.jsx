import { useState } from "react";
import { api } from "../api";

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api(`/auth/${mode}`, { method: "POST", body: form });
      onAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark">C</div>
        <p className="eyebrow">YOUR SPACE TO CONNECT</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">{mode === "login" ? "Sign in and pick up the conversation." : "Join ConnectX and start chatting instantly."}</p>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <label>Username<input name="username" value={form.username} onChange={update} placeholder="Your name" minLength="2" maxLength="24" required /></label>
          )}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 6 characters" minLength="6" required /></label>
          {error && <div className="error-message">{error}</div>}
          <button className="primary-button" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="switch-auth">
          {mode === "login" ? "New to ConnectX?" : "Already have an account?"}
          <button className="text-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
      </section>
      <p className="auth-footer">ConnectX · Simple conversations, instantly.</p>
    </main>
  );
}
