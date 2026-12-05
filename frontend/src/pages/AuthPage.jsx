import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-card">
        <p className="eyebrow">FinSight AI</p>
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">{isRegister ? "Start organizing your financial life." : "Sign in to continue to your dashboard."}</p>
        <form onSubmit={submit} className="auth-form">
          {isRegister && <label>Full name<input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength="2" required /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength="8" required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button disabled={isSubmitting} type="submit">{isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</button>
        </form>
        <p className="muted switch-link">{isRegister ? "Already have an account?" : "New to FinSight?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create one"}</Link></p>
      </section>
    </main>
  );
}
