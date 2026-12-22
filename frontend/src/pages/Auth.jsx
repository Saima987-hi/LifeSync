import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { registerUser } from "../services/authService";
import "../styles/partb.css";

export default function Auth({ signup }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const msg = useLocation().state?.msg;
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (signup) {
        await registerUser(form);
        navigate("/login", { state: { msg: "Account created. Please sign in." } });
      } else await login(form);
    } catch (err) {
      setError(err.response?.data?.message || "Could not connect to the server");
      setBusy(false);
    }
  };
  const field = (label, name, type, icon, placeholder) => (
    <label>{label}
      <span className="input-group">
        <span className="input-group-text"><i className={`bi bi-${icon}`} /></span>
        <input className="form-control" name={name} type={name === "password" && show ? "text" : type} placeholder={placeholder} value={form[name]} onChange={change} minLength={name === "password" ? 6 : undefined} required />
        {name === "password" && <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)} aria-label="Show password"><i className="bi bi-eye" /></button>}
      </span>
    </label>
  );

  return (
    <div className="auth">
      <section className="hero">
        <h4><i className="bi bi-arrow-repeat accent" /> LifeSync</h4>
        <h1>Your entire year,<br />beautifully synchronized.</h1>
        <p>The all-in-one personal life management & growth system for university, career, health, routine, and spiritual balance.</p>
        <div className="box preview">
          <small className="muted">Sample preview</small>
          <h6>Daily Life Balance: 84%</h6>
          <div className="bar"><i style={{ width: "84%" }} /></div>
          <p className="mt-3 mb-1"><b>Today's Focus: Academic & Habits</b></p>
          <small>✓ Prayer 5/5 &nbsp; ✓ React Assignment &nbsp; ✓ 7.5 hrs Sleep</small>
        </div>
        <div className="box foot">Designed for CS-300 Full-Stack Semester Project • MERN Stack</div>
      </section>
      <section className="side">
        <form className="box shadow-sm" onSubmit={submit}>
          <h4 className="text-center">{signup ? "Create your account" : "Welcome Back to LifeSync 👋"}</h4>
          <p className="muted text-center">Access your personal dashboard, daily tasks, and life progress.</p>
          {msg && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {signup && field("Full Name", "name", "text", "person", "Your name")}
          {field("Email Address", "email", "email", "envelope", "you@example.com")}
          {field("Password", "password", "password", "lock", "At least 6 characters")}
          <button className="btn btn-main w-100" disabled={busy}>{busy ? "Please wait..." : signup ? "Sign Up" : "Sign In to LifeSync"}</button>
          <p className="muted text-center small mt-3">🔒 Secure JWT Session • Password Encrypted with bcrypt</p>
          <p className="text-center mb-0">{signup ? "Already have an account? " : "Don't have an account? "}<Link to={signup ? "/login" : "/register"}>{signup ? "Sign In" : "Sign Up"}</Link></p>
        </form>
      </section>
    </div>
  );
}
