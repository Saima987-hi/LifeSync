import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import { Head } from "../components/items";

const tabs = ["Profile Information", "Preferences & Life Modules", "Security & Authentication", "Database & System Status", "AI Configuration"];
const modules = [["/personal", "Personal Life Management"], ["/academic", "Academic Study Tracker"], ["/career", "Career & Skill Growth"], ["/health", "Health & Wellness"], ["/religious", "Religious Growth"], ["/goals", "Goals & Yearly Life Overview"]];
const labels = { name: "Full Name", major: "Academic Major", university: "University / Institution", phone: "Phone Number", bio: "Bio / Tagline" };

export default function Settings() {
  const { user } = useAuth();
  const { theme, setTheme, photo, setPhoto, avatar } = useOutletContext();
  const [tab, setTab] = useState(tabs[0]);
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({});
  const [pass, setPass] = useState({ current: "", next: "" });
  const [hidden, setHidden] = useState(() => JSON.parse(localStorage.getItem(`hidden-${user.id}`) || "[]"));
  const [msg, setMsg] = useState("");
  useEffect(() => {
  if (!msg) return;
  const timer = setTimeout(() => setMsg(""), 3000);
  return () => clearTimeout(timer);
}, [msg]);
  const fail = (e) => setMsg(e.response?.data?.message || "Could not connect to the server");
  useEffect(() => { api.get("/profile").then((r) => { setInfo(r.data); setForm(r.data.user); }).catch(fail); }, []);
  const save = () => api.put("/profile", form).then(() => setMsg("Changes saved ✅")).catch(fail);
  const toggle = (path) => { const list = hidden.includes(path) ? hidden.filter((p) => p !== path) : [...hidden, path]; localStorage.setItem(`hidden-${user.id}`, JSON.stringify(list)); setHidden(list); window.dispatchEvent(new Event("modules-changed")); };
  const upload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2e6) return setMsg("Image must be under 2MB");
    const reader = new FileReader();
    reader.onload = () => { try { localStorage.setItem(`photo-${user.id}`, reader.result); setPhoto(reader.result); } catch { setMsg("Image is too large, choose a smaller one"); } };
    reader.readAsDataURL(file);
  };
  const exportData = async () => {
    const names = ["academic", "career", "health", "religious", "goals", "routines", "events"];
    const all = await Promise.all(["/tasks", ...names.map((n) => `/modules/${n}`)].map((u) => api.get(u)));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(["tasks", ...names].map((n, i) => [n, all[i].data])), null, 2)]));
    a.download = "lifesync-data.json";
    a.click();
  };
  const Row = ({ name, children }) => <div className="row-line small"><span className="grow">{name}</span>{children}</div>;

  return (
    <>
      <Head title="Settings & Profile Management" text="Manage account details, MERN system configuration, notification preferences, and application settings" button="Save Changes" onClick={save} />
      {msg && <div className="alert alert-info mt-2">{msg}</div>}
      <div className="tabs my-3">{tabs.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
      <div className="gp">
        <div className="box">
          {tab === tabs[0] && <>
            <h6>Account Details & Profile Settings</h6>
            <div className="filters">{avatar}<label className="btn btn-main">Change Photo<input type="file" accept="image/png,image/jpeg" hidden onChange={upload} /></label>{photo && <button className="btn btn-outline-secondary" onClick={() => { localStorage.removeItem(`photo-${user.id}`); setPhoto(""); }}>Remove</button>}<small className="muted">JPG or PNG. Max 2MB</small></div>
            <div className="g2">
              <label>Email Address<input className="form-control" value={user.email} readOnly /></label>
              {Object.entries(labels).map(([k, l]) => <label key={k}>{l}<input className="form-control" value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>)}
            </div>
          </>}
          {(tab === tabs[0] || tab === tabs[1]) && <>
            <h6><i className="bi bi-sliders" />LifeSync Modules Customization</h6>
            <div className="g2">{modules.map(([path, text]) => <label className="form-check form-switch" key={path}><input type="checkbox" className="form-check-input" checked={!hidden.includes(path)} onChange={() => toggle(path)} /> {text}</label>)}</div>
          </>}
          {tab === tabs[1] && <label className="form-check form-switch"><input type="checkbox" className="form-check-input" checked={theme === "dark"} onChange={() => setTheme(theme === "dark" ? "light" : "dark")} /> Dark mode</label>}
          {tab === tabs[2] && <>
            <h6>Change Password</h6>
            {[["current", "Current password"], ["next", "New password"]].map(([k, l]) => <input key={k} type="password" className="form-control mb-2" placeholder={l} value={pass[k]} onChange={(e) => setPass({ ...pass, [k]: e.target.value })} />)}
            <button className="btn btn-main" onClick={() => api.put("/profile/password", pass).then(() => { setMsg("Password changed ✅"); setPass({ current: "", next: "" }); }).catch(fail)}>Change Password</button>
          </>}
          {(tab === tabs[3] || tab === tabs[4]) && <p className="muted">See the status cards.</p>}
        </div>
        <div>
          <div className="box mb-3"><h6><i className="bi bi-database" />MERN Stack & Database Status</h6><Row name="Connected Database">{info?.db || "-"}</Row><Row name="Server URL">{api.defaults.baseURL}</Row><Row name="Status"><span className={`tag ${info ? "Low" : "High"}`}>{info ? "Connected" : "Offline"}</span></Row><Row name="Token Status">JWT (expires in 7 days)</Row><Row name="User ID">{user.id}</Row></div>
          <div className="box mb-3"><h6><i className="bi bi-lock" />Security & Account Actions</h6><Row name="Change Password"><button className="btn btn-sm btn-outline-secondary" onClick={() => setTab(tabs[2])}>Change Password</button></Row><Row name="Two-Factor Auth (2FA)"><small className="muted">Coming soon</small></Row><Row name="Export My LifeSync Data"><button className="btn btn-sm btn-outline-secondary" onClick={() => exportData().catch(fail)}>JSON</button></Row><Row name="Danger Zone"><button className="btn btn-sm btn-outline-danger" disabled title="Coming soon">Delete Account</button></Row></div>
          <div className="box"><h6><i className="bi bi-stars" />AI Configuration & API Status</h6><Row name="AI Model">{info?.model || "-"}</Row><Row name="API Key Status">{info?.ai ? "Configured in backend .env" : "Not configured"}</Row></div>
        </div>
      </div>
    </>
  );
}
