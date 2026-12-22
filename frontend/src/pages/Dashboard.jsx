import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import "../styles/b.css";

const day = (d) => new Date(d).toDateString();
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const ago = (n) => day(Date.now() - n * 86400000);
const curve = (v, max) => v.map((n, i) => {
  const x = i * 60 + 20, y = 110 - (n / max) * 95;
  if (!i) return `M${x},${y}`;
  const py = 110 - (v[i - 1] / max) * 95;
  return `C${x - 30},${py} ${x - 30},${y} ${x},${y}`;
}).join(" ");

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [tip, setTip] = useState("");
  const load = () => Promise.all(["/tasks", "/modules/academic", "/modules/health", "/modules/religious", "/modules/goals"].map((u) => api.get(u)))
    .then((r) => { const [tasks, academic, health, religious, goals] = r.map((x) => x.data); setD({ tasks, academic, health, religious, goals }); })
    .catch(() => setError("Could not load data. Check that the backend is running."));
  useEffect(() => { load(); }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!d) return <p>Loading...</p>;

  const { tasks, academic, health, religious, goals } = d;
  const today = tasks.filter((t) => t.due && day(t.due) === ago(0));
  const schedule = [...today, ...tasks.filter((t) => !t.done && !today.includes(t))].slice(0, 5);
  const pending = academic.filter((a) => ["Assignment", "Quiz", "Exam"].includes(a.type) && a.status !== "Completed");
  const next = pending.filter((a) => a.due && new Date(a.due) > new Date()).sort((a, b) => a.due.localeCompare(b.due))[0];
  const doneOn = (key) => tasks.filter((t) => t.completedAt && day(t.completedAt) === key).length;
  const consistency = pct([0, 1, 2, 3, 4, 5, 6].filter((i) => doneOn(ago(i))).length, 7);
  const overall = pct(tasks.filter((t) => t.done).length, tasks.length);
  const cats = ["Personal", "Academic", "Career", "Health", "Religious"];
  const count = (f) => [...cats.map((c) => tasks.filter((t) => t.category === c && f(t)).length), goals.filter((g) => f({ done: g.progress >= 100 })).length];
  const series = [["#6366f1", count(() => true), "Total"], ["#ef7d8b", count((t) => !t.done), "Pending"], ["#2fbf93", count((t) => t.done), "Done"]];
  const max = Math.max(1, ...series[0][1]);
  const latest = (list) => [...list].sort((a, b) => String(b.date || b.createdAt).localeCompare(String(a.date || a.createdAt)))[0] || {};
  const todayLog = (list) => list.find((x) => x.type === "Day" && day(x.date) === ago(0)) || {};
  const h = todayLog(health), r = todayLog(religious);
  const first = 34 - (6 - new Date().getDay());
  const toggle = (t) => api.put(`/tasks/${t._id}`, { done: !t.done }).then(load).catch(() => setTip("Could not update the task."));
  const askAI = () => { setTip("Thinking..."); api.post("/ai/insights").then((x) => setTip(x.data.text)).catch((e) => setTip(e.response?.data?.message || "AI is unavailable.")); };
  const Card = ({ icon, name, value, note, children }) => (
    <div className="box"><small><i className={`bi bi-${icon} accent`} /> {name}</small><h4>{value}</h4>{children}<small className="muted">{note}</small></div>
  );

  return (
    <>
      <div className="title">
        <div><h3>Hello, {user.name}! 👋 Welcome back to LifeSync</h3><span className="muted">Your personal life overview for today • {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></div>
        <Link className="btn btn-main" to="/personal">+ Quick Add</Link>
      </div>
      <div className="stats">
        <Card icon="activity" name="Overall Life Sync" value={`${overall}%`} note={overall >= 50 ? "On Track" : "Keep going"}><div className="bar mb-1"><i style={{ width: `${overall}%` }} /></div></Card>
        <Card icon="check2-square" name="Today's Tasks" value={`${today.filter((t) => t.done).length} / ${today.length} Done`} note={`High priority: ${today.filter((t) => !t.done && t.priority === "High").length} left`} />
        <Card icon="mortarboard" name="Academic & Study" value={`${pending.length} Pending`} note={next ? `${next.type} in ${Math.ceil((new Date(next.due) - Date.now()) / 86400000)} days` : "No upcoming deadline"} />
        <Card icon="calendar3" name="Weekly Habits" value={`${consistency}% Consistency`} note="Days with a completed task" />
      </div>
      <div className="g2">
        <div className="box">
          <h6><i className="bi bi-calendar3" />Today's Schedule & Tasks</h6>
          {!schedule.length && <p className="muted">No tasks yet. Use Quick Add.</p>}
          {schedule.map((t) => (
            <div className="row-line" key={t._id}>
              <small className="muted">{!t.due ? "No date" : day(t.due) === ago(0) ? new Date(t.due).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : new Date(t.due).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</small>
              <input type="checkbox" className="form-check-input rounded-circle" checked={t.done} onChange={() => toggle(t)} />
              <span className="grow">{t.title}</span><span className={`tag ${t.priority}`}>{t.priority}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <h6><i className="bi bi-bar-chart" />Weekly Life Sync Analytics</h6>
          <div className="filters align-items-start">
            <svg className="grow" viewBox="0 0 340 130">
              {series.map(([color, values, name]) => <g key={name}><title>{name}</title><path d={`${curve(values, max)} L320,110 L20,110 Z`} fill={color} opacity=".12" /><path d={curve(values, max)} fill="none" stroke={color} strokeWidth="2" /></g>)}
              {[...cats, "Goals"].map((c, i) => <text key={c} x={i * 60 + 20} y="126" fontSize="10" textAnchor="middle" fill="currentColor">{c}</text>)}
            </svg>
            <div>
              <small><b>Daily Consistency Streak</b></small>
              <div className="streak">
                {"SMTWTFS".split("").map((x, i) => <span key={i}>{x}</span>)}
                {Array.from({ length: 35 }, (_, i) => { const n = i > first ? 0 : doneOn(ago(first - i)); return <i key={i} className={n ? (n > 1 ? "l2" : "l1") : ""} />; })}
              </div>
            </div>
          </div>
          <small>{series.map(([color, , name]) => <span key={name} className="me-3" style={{ color }}>● {name}</span>)}</small>
        </div>
      </div>
      <div className="g3">
        <div className="box">
          <h6><i className="bi bi-bullseye" />Personal & Academic Goals</h6>
          {!goals.length && <Link to="/goals">Add your first goal</Link>}
          {goals.slice(0, 3).map((g) => <div className="mb-2" key={g._id}><div className="d-flex justify-content-between small"><span>{g.title}</span><b>{g.progress || 0}%</b></div><div className="bar"><i style={{ width: `${g.progress || 0}%` }} /></div></div>)}
        </div>
        <div className="box">
          <h6><i className="bi bi-heart" />Health & Religious Sync</h6>
          <div className="tiles">
            <div><i className="bi bi-cup-straw" /><b>{h.water ?? 0}/8</b><br /><small>Glasses</small></div>
            <div><i className="bi bi-moon-stars" /><b>{r.prayers ?? 0}/5</b><br /><small>Prayers Completed</small></div>
            <div><i className="bi bi-moon" /><b>{h.sleep ?? 0} hrs</b><br /><small>Sleep</small></div>
          </div>
        </div>
        <div className="box">
          <h6><i className="bi bi-stars" />AI Life Insights ✨</h6>
          <p style={{ whiteSpace: "pre-wrap" }}><b>💡 Tip:</b><br />{tip || (next ? `"${next.title}" is your next academic deadline. Plan time for it today.` : "Add your tasks and deadlines to get better tips.")}</p>
          <button className="btn btn-sm btn-outline-secondary" onClick={askAI}>Get AI insights</button>
        </div>
      </div>
    </>
  );
}
