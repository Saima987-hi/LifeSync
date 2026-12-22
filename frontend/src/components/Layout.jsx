import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import PrefsSync from "./PrefsSync";

const links = [["/", "grid", "Dashboard"], ["/personal", "person", "Personal Life"], ["/academic", "mortarboard", "Academic Study"],
  ["/career", "briefcase", "Career & Growth"], ["/health", "heart", "Health & Wellness"], ["/religious", "moon-stars", "Religious Growth"],
  ["/goals", "bullseye", "Goals & Yearly Overview"], ["/ai", "stars", "AI Life Planner"], ["/settings", "gear", "Settings"]];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [photo, setPhoto] = useState(() => localStorage.getItem(`photo-${user.id}`) || "");
  const [open, setOpen] = useState(false);
  const [, setVersion] = useState(0);
  useEffect(() => {
    const close = (e) => { if (!e.target.closest(".profile-area")) setOpen(false); };
    const refresh = () => setVersion((v) => v + 1);
    document.addEventListener("mousedown", close);
    window.addEventListener("modules-changed", refresh);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("modules-changed", refresh); };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const search = (e) => {
    const q = e.target.value.trim().toLowerCase();
    const match = q && links.find(([, , text]) => text.toLowerCase().includes(q));
    if (e.key === "Enter" && match) navigate(match[0]);
  };
  const avatar = photo ? <img className="avatar" src={photo} alt="Profile" /> : <span className="avatar d-inline-block">{user.name[0].toUpperCase()}</span>;

  return (
    <div className="shell">
      <nav className="sidebar">
        <h4><i className="bi bi-arrow-repeat" /> LifeSync</h4>
        {links.filter(([to]) => !JSON.parse(localStorage.getItem(`hidden-${user.id}`) || "[]").includes(to)).map(([to, icon, text]) => <NavLink key={to} to={to} end><i className={`bi bi-${icon}`} /> {text}</NavLink>)}
        <button onClick={logout}><i className="bi bi-box-arrow-right" /> Logout</button>
      </nav>
      <div className="content">
        <header>
          <input className="form-control" placeholder="Search modules and press Enter..." onKeyDown={search} />
          <div className="d-flex align-items-center gap-2 profile-area position-relative">
            <button className="btn" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle theme">
              <i className={`bi bi-${theme === "light" ? "moon" : "sun"}`} />
            </button>
            <button className="btn" title="Notifications coming soon" disabled><i className="bi bi-bell" /></button>
            <button className="btn p-0" onClick={() => setOpen(!open)}>{avatar} <i className="bi bi-chevron-down" /></button>
            {open && (
              <div className="box menu profile-card text-center">
                {avatar}
                <b className="d-block mt-2">{user.name}</b><p className="muted small text-break">{user.email}</p>
                <Link className="btn btn-sm btn-main w-100 mb-2" to="/settings" onClick={() => setOpen(false)}><i className="bi bi-gear" /> Profile & Settings</Link>
                <button className="btn btn-sm btn-outline-danger w-100" onClick={logout}><i className="bi bi-box-arrow-right" /> Logout</button>
              </div>
            )}
          </div>
        </header>
        <PrefsSync id={user.id} setPhoto={setPhoto} />
        <main><Outlet context={{ theme, setTheme, photo, setPhoto, avatar }} /></main>
      </div>
    </div>
  );
}
