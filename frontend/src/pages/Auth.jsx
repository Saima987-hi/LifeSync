import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Auth({ signup }) {
  const { user, login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const msg = useLocation().state?.msg;
  const navigate = useNavigate();
  const msg = useLocation().state?.msg;
  const navigate = useNavigate();
  const msg = useLocation().state?.msg;
  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await (signup ? register : login)(form);
      if (signup) navigate("/login", { state: { msg: "Account created. Please sign in." } });
      if (signup) navigate("/login", { state: { msg: "Account created. Please sign in." } });
      if (signup) navigate("/login", { state: { msg: "Account created. Please sign in." } });
    } catch (err) {
      setError(err.response?.data?.message || "Could not connect to the server");
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="hero">
        <h4><i className="bi bi-arrow-repeat accent" /> LifeSync</h4>
        <h1>Your entire year,<br />beautifully synchronized.</h1>
        <p>The all-in-one personal life management and growth system for university, career, health, routine and spiritual balance.</p>
        <div className="box">
          <b>Six areas, one place</b>
          <p className="m-0">✓ Study ✓ Career ✓ Health ✓ Prayer ✓ Goals ✓ Routine</p>
        </div>
      </section>
      <section className="side">
        <form className="box" onSubmit={submit}>
          <h3>{signup ? "Create your account" : "Welcome Back to LifeSync 👋"}</h3>
          <p className="muted">Sign in to your dashboard, daily tasks and life progress.</p>
          {msg && <div className="alert alert-success">{msg}</div>}
          {msg && <div className="alert alert-success">{msg}</div>}
          {msg && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {signup && <label>Full Name<input className="form-control" name="name" value={form.name} onChange={change} required /></label>}
          <label>Email Address<input className="form-control" type="email" name="email" value={form.email} onChange={change} required /></label>
          <label>Password
            <span className="input-group">
              <input className="form-control" type={show ? "text" : "password"} name="password" value={form.password} onChange={change} minLength={6} required />
              <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)} aria-label="Show password"><i className="bi bi-eye" /></button>
            </span>
          </label>
          <button className="btn btn-main w-100" disabled={busy}>{busy ? "Please wait..." : signup ? "Sign Up" : "Sign In to LifeSync"}</button>
          <p className="muted text-center mt-3 mb-0">{signup ? "Already have an account? " : "Don't have an account? "}<Link to={signup ? "/login" : "/register"}>{signup ? "Sign In" : "Sign Up"}</Link></p>
        </form>
      </section>
    </div>
  );
}
