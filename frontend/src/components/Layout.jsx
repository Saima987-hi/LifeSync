import { NavLink, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const links = [["/", "grid", "Dashboard"], ["/personal", "person", "Personal Life"], ["/soon?a", "mortarboard", "Academic Study"],
  ["/soon?c", "briefcase", "Career & Growth"], ["/soon?h", "heart", "Health & Wellness"], ["/soon?r", "moon-stars", "Religious Growth"], ["/soon?g", "bullseye", "Goals & Yearly Overview"]];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <nav className="sidebar">
        <h4><i className="bi bi-arrow-repeat" /> LifeSync</h4>
        {links.map(([to, icon, text]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => (isActive && !to.includes("?") ? "active" : "")}>
            <i className={`bi bi-${icon}`} /> {text}
          </NavLink>
        ))}
        <button onClick={logout}><i className="bi bi-box-arrow-right" /> Logout</button>
      </nav>
      <div className="content">
        <header><span className="avatar">{user.name[0].toUpperCase()}</span> {user.name}</header>
        <main><Outlet /></main>
      </div>
    </div>
  );
}
