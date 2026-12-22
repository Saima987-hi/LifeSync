import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";
import api from "../services/api";
import useAuth from "../hooks/useAuth";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
const cats = ["Personal", "Academic", "Career", "Health", "Religious"];
const urls = ["/tasks", "/modules/academic", "/modules/career", "/modules/health", "/modules/religious", "/modules/goals"];
const avg = (list, f) => (list.length ? Math.round(list.reduce((s, x) => s + f(x), 0) / list.length) : 0);
const isToday = (d) => d && new Date(d).toDateString() === new Date().toDateString();

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all(urls.map((u) => api.get(u))).then((r) => setData(r.map((x) => x.data))).catch(() => setError("Could not load data"));
  }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <p>Loading...</p>;

  const [tasks, academic, career, health, religious, goals] = data;
  const today = tasks.filter((t) => isToday(t.due));
  const water = health.filter((h) => isToday(h.date)).reduce((s, h) => s + (h.water || 0), 0);
  const sleep = health.find((h) => isToday(h.date) && h.sleep != null)?.sleep;
  const prayer = religious.find((r) => isToday(r.date));
  const activeDays = new Set([...health, ...religious]
    .filter((x) => x.date && Date.now() - new Date(x.date) < 7 * 86400000 && new Date(x.date) <= new Date())
    .map((x) => new Date(x.date).toDateString())).size;
  const year = new Date().getFullYear();
  const yearGoals = goals.filter((g) => new Date(g.due || g.createdAt).getFullYear() === year);
  const cards = [
    ["Overall Life Sync", `${avg(tasks, (t) => (t.done ? 100 : 0))}%`, "Tasks completed"],
    ["Today's Tasks", `${today.filter((t) => t.done).length} / ${today.length} Done`, "Due today"],
    ["Academic & Study", `${academic.filter((a) => a.status !== "Completed").length} Pending`, "Assignments, quizzes, exams"],
    ["Weekly Habits", `${Math.min(activeDays, 7)} / 7 days`, "Health or religious entries"],
    ["Career Progress", `${avg(career, (c) => c.progress || 0)}%`, `${career.length} items`],
  ];

  return (
    <>
      <div className="title">
        <div><h3>Hello, {user.name}! 👋 Welcome back to LifeSync</h3><p className="muted">{new Date().toDateString()}</p></div>
        <Link className="btn btn-main" to="/personal">+ Quick Add</Link>
      </div>
      <div className="cards">
        {cards.map(([n, v, note]) => <div className="box" key={n}><small>{n}</small><h3>{v}</h3><small className="muted">{note}</small></div>)}
      </div>
      <div className="two mb-3">
        <div className="box">
          <h6>Pending Tasks</h6>
          {!today.length && <p className="muted">Aaj koi task nahi.</p>}
          {today.map((t) => <div className="row-line" key={t._id}><span className="grow">{t.done ? "✅" : "⚪"} {t.title}</span><span className={`tag ${t.priority}`}>{t.priority}</span></div>)}
          <h6 className="mt-4">Health & Religious Sync</h6>
          <div className="cards mb-0">
            <div className="box">💧 <b>{water}</b> glasses</div>
            <div className="box">🌙 <b>{prayer?.prayers ?? 0}/5</b> prayers</div>
            <div className="box">😴 <b>{sleep ?? "—"}</b> hrs sleep</div>
          </div>
        </div>
        <div className="box">
          <h6>Yearly Life Overview {year}: goal progress</h6>
          {yearGoals.length ? (
            <Bar data={{ labels: cats, datasets: [{ label: "Progress %", backgroundColor: "#6366f1", data: cats.map((c) => avg(yearGoals.filter((g) => g.category === c), (g) => g.progress || 0)) }] }}
              options={{ scales: { y: { min: 0, max: 100 } } }} />
          ) : <p className="muted">Goals add karo to chart yahan aayega.</p>}
          {yearGoals.filter((g) => (g.progress || 0) < 100).slice(0, 5).map((g) => (
            <div className="mt-2" key={g._id}><div className="d-flex justify-content-between"><span>{g.title} ({g.period})</span><b>{g.progress || 0}%</b></div><div className="bar"><i style={{ width: `${g.progress || 0}%` }} /></div></div>
          ))}
        </div>
      </div>
    </>
  );
}
