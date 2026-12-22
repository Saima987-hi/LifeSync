import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/b.css";

const day = (d) => new Date(d).toDateString();
const local = (d) => new Date(new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const blank = () => ({ title: "", category: "Personal", priority: "Medium", due: local(new Date().setHours(23, 0, 0, 0)) });
const fmt = (d, o) => new Date(d).toLocaleString("en-US", o);
const time = { hour: "2-digit", minute: "2-digit" };

export default function Personal() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(null);
  const [extra, setExtra] = useState(null);
  const [tab, setTab] = useState("All Tasks");
  const [f, setF] = useState({ q: "", priority: "", date: "" });
  const [limit, setLimit] = useState(6);
  const [error, setError] = useState("");

  const load = () => Promise.all(["/tasks", "/modules/routines", "/modules/events"].map((u) => api.get(u)))
    .then(([a, b, c]) => { setTasks(a.data); setRoutines(b.data); setEvents(c.data); });
  useEffect(() => { load().catch(() => setError("Could not load data. Restart the backend.")); }, []);
  const run = async (fn) => {
    setError("");
    try { await fn(); await load(); return true; }
    catch (e) { setError(e.response?.data?.message || "Server error"); return false; }
  };

  const now = day(new Date());
  const today = tasks.filter((t) => t.due && day(t.due) === now);
  const doneToday = today.filter((t) => t.done).length;
  const score = today.length ? Math.round((doneToday / today.length) * 100) : 0;
  const ticked = routines.filter((r) => r.doneDates.includes(now)).length;
  const upcoming = events.filter((e) => e.date && new Date(e.date) >= new Date().setHours(0, 0, 0, 0)).sort((a, b) => a.date.localeCompare(b.date));
  const week = upcoming.filter((e) => new Date(e.date) - Date.now() < 7 * 86400000).length;
  const used = new Set(routines.flatMap((r) => r.doneDates));
  let streak = 0;
  while (used.has(day(Date.now() - (streak + (used.has(now) ? 0 : 1)) * 86400000))) streak++;

  const tabs = { "All Tasks": () => true, Today: (t) => t.due && day(t.due) === now, Upcoming: (t) => !t.done && t.due && new Date(t.due) > new Date(), Routines: null, Events: null, Completed: (t) => t.done };
  const shown = tasks.filter((t) => (tabs[tab] || (() => true))(t) && t.title.toLowerCase().includes(f.q.toLowerCase()) && (!f.priority || t.priority === f.priority) && (!f.date || (t.due && local(t.due).startsWith(f.date))));

  const save = async (e) => {
    e.preventDefault();
    const { _id, ...rest } = form;
    const data = { ...rest, due: rest.due ? new Date(rest.due).toISOString() : null };
    if (await run(() => (_id ? api.put(`/tasks/${_id}`, data) : api.post("/tasks", data)))) { setForm(null); if (!_id) navigate("/"); }
  };
  const saveExtra = async (e) => {
    e.preventDefault();
    const { kind, ...data } = extra;
    if (await run(() => api.post(`/modules/${kind}`, data))) setExtra(null);
  };
  const del = (url) => window.confirm("Delete this item?") && run(() => api.delete(url));
  const input = (obj, set, key, type = "text") => <input className="form-control w-auto grow" type={type} placeholder={key} required={key === "title"} value={obj[key]} onChange={(e) => set({ ...obj, [key]: e.target.value })} />;
  const pick = (key, list) => <select className="form-select w-auto" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>{list.map((o) => <option key={o}>{o}</option>)}</select>;

  const Stat = ({ icon, name, value, children }) => <div className="box"><small><i className={`bi bi-${icon} accent`} /> {name}</small><h4>{value}</h4>{children}</div>;
  const routineCard = (
    <div className="box mb-3">
      <h6><i className="bi bi-arrow-repeat" />Daily Routines & Habits <button className="act float-end" onClick={() => setExtra({ kind: "routines", title: "", time: "" })}>+ Add</button></h6>
      {routines.map((r) => (
        <div className="row-line" key={r._id}>
          <input type="checkbox" checked={r.doneDates.includes(now)} onChange={() => run(() => api.put(`/modules/routines/${r._id}`, { doneDates: r.doneDates.includes(now) ? r.doneDates.filter((x) => x !== now) : [...r.doneDates, now] }))} />
          <span className="grow">{r.title}</span><small className="muted">{r.time && fmt(`2000-01-01T${r.time}`, time)}</small>
          <button className="act" onClick={() => del(`/modules/routines/${r._id}`)} aria-label="Delete"><i className="bi bi-x" /></button>
        </div>
      ))}
      <small>Routine Streak: <b>{streak} Days 🔥</b></small>
    </div>
  );
  const eventCard = (
    <div className="box mb-3">
      <h6><i className="bi bi-calendar-event" />Upcoming Personal Events <button className="act float-end" onClick={() => setExtra({ kind: "events", title: "", date: "" })}>+ Add</button></h6>
      {!upcoming.length && <small className="muted">No upcoming events.</small>}
      {upcoming.map((e) => (
        <div className="row-line" key={e._id}>
          <small className="muted">{fmt(e.date, { month: "short", day: "numeric" })}</small><span className="grow">{e.title}</span><small>{fmt(e.date, time)}</small>
          <button className="act" onClick={() => del(`/modules/events/${e._id}`)} aria-label="Delete"><i className="bi bi-x" /></button>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="title">
        <div><h3>Personal Life Management</h3><span className="muted">Organize your daily tasks, routines, events, and personal productivity</span></div>
        <button className="btn btn-main" onClick={() => setForm(blank())}>+ Create New Task</button>
      </div>
      {error && <div className="alert alert-danger mt-2">{error}</div>}
      <div className="filters justify-content-between mt-3">
        <div className="tabs">{Object.keys(tabs).map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="filters mb-0">
          <input className="form-control w-auto" placeholder="Search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          <select className="form-select w-auto" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option value="">Priority: All</option><option>High</option><option>Medium</option><option>Low</option></select>
          <input className="form-control w-auto" type="date" title="Filter by Date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        </div>
      </div>
      <div className="stats">
        <Stat icon="check-circle" name="Tasks Today" value={<>{doneToday} Completed <small className="muted">/ {today.length} Total</small></>}><div className="bar"><i style={{ width: `${score}%` }} /></div></Stat>
        <Stat icon="exclamation-triangle" name="High Priority" value={`${tasks.filter((t) => !t.done && t.priority === "High").length} Pending`} />
        <Stat icon="arrow-repeat" name="Active Routines" value={`${ticked}/${routines.length} Completed`} />
        <Stat icon="calendar-event" name="Upcoming Events" value={`${week} Scheduled this week`} />
      </div>
      {form && (
        <form className="box filters" onSubmit={save}>
          {input(form, setForm, "title")}
          {pick("category", ["Personal", "Home", "Finance", "Family", "Errand", "Academic", "Career", "Health", "Religious"])}
          {pick("priority", ["High", "Medium", "Low"])}
          {input(form, setForm, "due", "datetime-local")}
          <button className="btn btn-main">Save Task</button><button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
        </form>
      )}
      {extra && (
        <form className="box filters" onSubmit={saveExtra}>
          {input(extra, setExtra, "title")}
          {extra.kind === "routines" ? input(extra, setExtra, "time", "time") : input(extra, setExtra, "date", "datetime-local")}
          <button className="btn btn-main">Save</button><button type="button" className="btn btn-light" onClick={() => setExtra(null)}>Cancel</button>
        </form>
      )}
      <div className="gp">
        {tab === "Routines" ? routineCard : tab === "Events" ? eventCard : (
          <div className="box">
            <h6>Daily & Weekly Tasks</h6>
            <div className="d-flex justify-content-between align-items-center"><b><i className="bi bi-check-circle accent" /> {tab === "All Tasks" ? "Your Tasks" : tab} • {fmt(new Date(), { month: "short", day: "numeric", year: "numeric" })}</b><button className="btn btn-sm btn-outline-secondary" onClick={() => setForm(blank())}>+ Quick Add Task</button></div>
            {!shown.length && <p className="muted mt-3">No tasks found.</p>}
            {shown.slice(0, limit).map((t) => (
              <div className="row-line" key={t._id}>
                <input type="checkbox" checked={t.done} onChange={() => run(() => api.put(`/tasks/${t._id}`, { done: !t.done }))} />
                <span className="grow">{t.title}</span>
                <span className="tag">{t.category}</span><span className={`tag ${t.priority}`}>{t.priority}</span>
                <small className="muted">{t.done ? "Completed" : t.due ? `Deadline: ${day(t.due) === now ? `Today ${fmt(t.due, time)}` : fmt(t.due, { month: "short", day: "numeric" })}` : "No deadline"}</small>
                <button className="act" aria-label="Edit" onClick={() => setForm({ _id: t._id, title: t.title, category: t.category, priority: t.priority, due: t.due ? local(t.due) : "" })}><i className="bi bi-pencil" /></button>
                <button className="act" aria-label="Delete" onClick={() => del(`/tasks/${t._id}`)}><i className="bi bi-trash" /></button>
              </div>
            ))}
            {shown.length > limit && <button className="btn btn-outline-secondary w-100 mt-3" onClick={() => setLimit(limit + 6)}>Load More Tasks</button>}
          </div>
        )}
        <div>
          {tab !== "Routines" && routineCard}
          {tab !== "Events" && eventCard}
          <div className="box">
            <h6><i className="bi bi-graph-up-arrow" />Personal Productivity Score</h6>
            <div className="filters">
              <div className="text-center"><div className="gauge"><div style={{ background: `conic-gradient(from 270deg, #6366f1 ${score / 2}%, #e8e8f3 0)` }} /></div><b>{score}%</b></div>
              <div><b>{score >= 70 ? "Highly Productive today" : "Keep going today"}</b><br /><small className="muted">{doneToday} of {today.length} tasks completed</small></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
